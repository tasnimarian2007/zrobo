import {
  CircuitGraph,
  CircuitProject,
  ComponentInstance,
  DiagnosticResult,
  FirmwareFacts,
  Net,
} from './types';
import { getComponentDef, getLedForwardVoltage } from './registry';
import { terminalKey } from './graph';

interface PotentialResolution {
  kind: 'fixed' | 'mcu-io' | 'unknown';
  voltage?: number;
  seriesResistanceOhm: number;
  resistorComp?: ComponentInstance;
  evidence: string[];
  pinRef?: string;
}

/**
 * Walks from a starting net through 2-terminal resistors and closed switches to find
 * whether it reaches a fixed supply/ground rail or an Arduino I/O pin, accumulating
 * total series resistance.
 */
function resolvePathPotential(
  startNetId: string,
  excludeComponentId: string,
  project: CircuitProject,
  graph: CircuitGraph
): PotentialResolution {
  const netMap = new Map<string, Net>(graph.nets.map((n) => [n.id, n]));
  const compMap = new Map<string, ComponentInstance>(project.components.map((c) => [c.id, c]));

  type QueueItem = {
    netId: string;
    resistance: number;
    resistorComp?: ComponentInstance;
    evidence: string[];
  };

  const visited = new Set<string>([startNetId]);
  const queue: QueueItem[] = [{ netId: startNetId, resistance: 0, evidence: [] }];

  let bestMcu: PotentialResolution | null = null;

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const net = netMap.get(curr.netId);
    if (!net) continue;

    if (net.role === 'gnd') {
      return {
        kind: 'fixed',
        voltage: 0,
        seriesResistanceOhm: curr.resistance,
        resistorComp: curr.resistorComp,
        evidence: [...curr.evidence, net.label],
      };
    }
    if (net.role === 'supply' && net.nominalV !== undefined) {
      return {
        kind: 'fixed',
        voltage: net.nominalV,
        seriesResistanceOhm: curr.resistance,
        resistorComp: curr.resistorComp,
        evidence: [...curr.evidence, net.label],
      };
    }

    // Check if an Arduino I/O pin sits on this net
    for (const term of net.terminals) {
      if (term.kind !== 'pin') continue;
      const comp = compMap.get(term.componentId);
      if (!comp || comp.id === excludeComponentId) continue;
      if (comp.definitionId === 'arduino-uno' && (term.pinId.startsWith('D') || term.pinId.startsWith('A'))) {
        if (!bestMcu) {
          bestMcu = {
            kind: 'mcu-io',
            voltage: 5,
            seriesResistanceOhm: curr.resistance,
            resistorComp: curr.resistorComp,
            evidence: [...curr.evidence, `${comp.label}.${term.pinId}`],
            pinRef: term.pinId,
          };
        }
      }
    }

    // Traverse through resistors or photoresistors connected to this net
    for (const term of net.terminals) {
      if (term.kind !== 'pin') continue;
      const comp = compMap.get(term.componentId);
      if (!comp || comp.id === excludeComponentId) continue;

      if (comp.definitionId === 'resistor' || comp.definitionId === 'photoresistor') {
        const otherPinId = term.pinId === 't1' ? 't2' : 't1';
        const otherNetId = graph.componentPins[comp.id]?.[otherPinId];
        if (!otherNetId || visited.has(otherNetId)) continue;
        visited.add(otherNetId);
        const rVal =
          comp.definitionId === 'resistor'
            ? Number(comp.properties.resistance ?? 220)
            : Math.round(100000 - Number(comp.properties.lightPct ?? 50) * 990);
        queue.push({
          netId: otherNetId,
          resistance: curr.resistance + rVal,
          resistorComp: curr.resistorComp ?? comp,
          evidence: [...curr.evidence, `${comp.label} (${rVal}Ω)`],
        });
      }
    }
  }

  return bestMcu ?? { kind: 'unknown', seriesResistanceOhm: 0, evidence: [] };
}

/**
 * Deterministic Electrical Rule Check (ERC) Engine.
 * Never uses an LLM to decide correctness; assigns strict certainty classes.
 */
export function runDiagnostics(
  project: CircuitProject,
  graph: CircuitGraph,
  firmwareFacts?: FirmwareFacts
): DiagnosticResult[] {
  const results: DiagnosticResult[] = [];
  const compMap = new Map(project.components.map((c) => [c.id, c]));
  const netMap = new Map(graph.nets.map((n) => [n.id, n]));

  // 1. ERC-010: Direct short between different-voltage supply / GND nets
  for (const net of graph.nets) {
    const supplyVoltages = new Set<number>();
    let hasGnd = false;
    const sources: string[] = [];

    for (const term of net.terminals) {
      if (term.kind !== 'pin') continue;
      const comp = compMap.get(term.componentId);
      if (!comp) continue;
      const def = getComponentDef(comp.definitionId);
      const pin = def?.pins.find((p) => p.id === term.pinId);
      if (!def || !pin) continue;

      if (def.category === 'boards' || def.category === 'power') {
        if (pin.type === 'ground') {
          hasGnd = true;
          sources.push(`${comp.label}.${pin.name}`);
        } else if (pin.type === 'power') {
          const v =
            def.category === 'power' && typeof comp.properties.voltage === 'number'
              ? comp.properties.voltage
              : pin.electrical?.nominalV;
          if (v !== undefined) {
            supplyVoltages.add(v);
            sources.push(`${comp.label}.${pin.name} (${v}V)`);
          }
        }
      }
    }

    if ((hasGnd && supplyVoltages.size > 0) || supplyVoltages.size > 1) {
      // Find wire on this net if removable
      const offendingWire = project.wires.find(
        (w) => graph.netOfTerminal[terminalKey(w.a)] === net.id
      );
      results.push({
        id: `ERC-010:${net.id}`,
        ruleId: 'ERC-010',
        severity: 'error',
        certainty: 'confirmed',
        category: 'short',
        netId: net.id,
        wireId: offendingWire?.id,
        title: 'Direct Power-to-Ground Short Circuit',
        explanation: `Sources at different potentials (${sources.join(' and ')}) are directly joined on the same net with zero resistance.`,
        evidence: sources.map((s) => ({ kind: 'terminal', ref: s, detail: 'Connected directly on net ' + net.id })),
        recommendation: 'Remove the jumper wire bridging power and ground before energizing a real board.',
        safetyWarning: true,
        fix: offendingWire
          ? {
              summary: `Remove shorting wire (${offendingWire.id})`,
              patch: { ops: [{ op: 'removeWire', id: offendingWire.id }] },
            }
          : undefined,
      });
    }
  }

  // 2. Per-component rules
  for (const comp of project.components) {
    const def = getComponentDef(comp.definitionId);
    if (!def) continue;
    const pinNets = graph.componentPins[comp.id] ?? {};

    // ERC-020: Partially inserted breadboard component
    if (def.snapsToBreadboard) {
      const compAtts = project.attachments.filter((a) => a.componentId === comp.id);
      if (compAtts.length > 0 && compAtts.length < def.pins.length) {
        results.push({
          id: `ERC-020:${comp.id}`,
          ruleId: 'ERC-020',
          severity: 'error',
          certainty: 'confirmed',
          category: 'placement',
          componentId: comp.id,
          title: `${comp.label} is partially inserted into breadboard`,
          explanation: `${compAtts.length} of ${def.pins.length} pins are seated in breadboard holes while the remaining lead(s) are floating.`,
          evidence: [{ kind: 'component', ref: comp.label, detail: `${compAtts.length}/${def.pins.length} leads seated` }],
          recommendation: `Drag ${comp.label} so all pins snap cleanly onto breadboard holes (or place it off the board and wire directly).`,
        });
      }
    }

    // ERC-021: Two distinct terminals of a 2-pin part landed in the same strip/net
    if (def.pins.length === 2 && def.category !== 'power') {
      const n0 = pinNets[def.pins[0].id];
      const n1 = pinNets[def.pins[1].id];
      if (n0 && n1 && n0 === n1) {
        results.push({
          id: `ERC-021:${comp.id}`,
          ruleId: 'ERC-021',
          severity: 'error',
          certainty: 'confirmed',
          category: 'placement',
          componentId: comp.id,
          netId: n0,
          title: `${comp.label} leads are shorted together`,
          explanation: `Both pins of ${comp.label} (${def.pins[0].name} and ${def.pins[1].name}) share the same breadboard strip or net (${n0}). Current will bypass the component.`,
          evidence: [{ kind: 'net', ref: n0, detail: 'Both terminals belong to this net' }],
          recommendation: `Rotate ${comp.label} (press R) or move one leg to a different breadboard column or across the center gap.`,
          fix: {
            summary: `Rotate ${comp.label} 90° to span different columns`,
            patch: {
              ops: [
                {
                  op: 'moveComponent',
                  id: comp.id,
                  to: {
                    x: comp.placement.x,
                    y: comp.placement.y,
                    rotation: ((comp.placement.rotation + 90) % 360) as 0 | 90 | 180 | 270,
                  },
                },
              ],
            },
          },
        });
      }
    }

    // ERC-001 & ERC-002: Required power / ground pins unconnected
    for (const pin of def.pins) {
      if (!pin.required) continue;
      const nId = pinNets[pin.id];
      const net = nId ? netMap.get(nId) : undefined;
      const isIsolated = !net || net.terminals.filter((t) => t.kind === 'pin').length <= 1;

      if (pin.type === 'power' && isIsolated) {
        results.push({
          id: `ERC-001:${comp.id}:${pin.id}`,
          ruleId: 'ERC-001',
          severity: 'error',
          certainty: 'confirmed',
          category: 'power',
          componentId: comp.id,
          pinId: pin.id,
          title: `${comp.label} missing ${pin.name} supply`,
          explanation: `Required power pin ${comp.label}.${pin.name} is not connected to any voltage source.`,
          evidence: [{ kind: 'terminal', ref: `${comp.label}.${pin.name}`, detail: 'Unconnected required power pin' }],
          recommendation: `Wire ${comp.label}.${pin.name} to a ${pin.electrical?.nominalV ?? 5}V supply rail.`,
        });
      }

      if (pin.type === 'ground' && isIsolated) {
        results.push({
          id: `ERC-002:${comp.id}:${pin.id}`,
          ruleId: 'ERC-002',
          severity: 'error',
          certainty: 'confirmed',
          category: 'power',
          componentId: comp.id,
          pinId: pin.id,
          title: `${comp.label} missing Ground (GND) return`,
          explanation: `Required ground pin ${comp.label}.${pin.name} is floating. Without a shared ground reference, the module cannot operate.`,
          evidence: [{ kind: 'terminal', ref: `${comp.label}.${pin.name}`, detail: 'Unconnected required ground pin' }],
          recommendation: `Connect ${comp.label}.${pin.name} to the common GND rail.`,
        });
      }
    }

    // ERC-040 & ERC-041: Overvoltage / 5V into 3.3V-only part
    if (def.electrical.maxSupplyV !== undefined) {
      for (const pin of def.pins) {
        const nId = pinNets[pin.id];
        const net = nId ? netMap.get(nId) : undefined;
        if (!net) continue;
        const limit = pin.electrical?.maxV ?? def.electrical.maxSupplyV;
        if (net.role === 'supply' && net.nominalV !== undefined && limit !== undefined && net.nominalV > limit + 0.1) {
          results.push({
            id: `ERC-040:${comp.id}:${pin.id}`,
            ruleId: 'ERC-040',
            severity: 'error',
            certainty: 'confirmed',
            category: 'voltage',
            componentId: comp.id,
            pinId: pin.id,
            netId: net.id,
            title: `Overvoltage on ${comp.label}.${pin.name} (${net.nominalV}V > ${limit}V max)`,
            explanation: `${comp.label}.${pin.name} is rated for at most ${limit}V, but it is wired to a ${net.nominalV}V supply (${net.label}).`,
            evidence: [{ kind: 'net', ref: net.label, detail: `Supply ${net.nominalV}V exceeds ${limit}V rating` }],
            recommendation: `Connect ${comp.label}.${pin.name} to a 3.3V supply or insert a logic level shifter.`,
            safetyWarning: true,
          });
        }
      }
    }

    // LED-specific rules (ERC-030 polarity, ERC-031 missing resistor, ERC-032 overcurrent, ERC-033 dim)
    if (comp.definitionId === 'led') {
      const anodeNet = pinNets['anode'];
      const cathodeNet = pinNets['cathode'];
      if (anodeNet && cathodeNet && anodeNet !== cathodeNet) {
        const aRes = resolvePathPotential(anodeNet, comp.id, project, graph);
        const cRes = resolvePathPotential(cathodeNet, comp.id, project, graph);

        const aV = aRes.voltage;
        const cV = cRes.voltage;

        // ERC-030: Reversed polarity
        if (
          aV !== undefined &&
          cV !== undefined &&
          aV < cV
        ) {
          const isConfirmed = aRes.kind === 'fixed' && cRes.kind === 'fixed';
          results.push({
            id: `ERC-030:${comp.id}`,
            ruleId: 'ERC-030',
            severity: isConfirmed ? 'error' : 'warning',
            certainty: isConfirmed ? 'confirmed' : 'potential',
            category: 'led',
            componentId: comp.id,
            title: `${comp.label} polarity is reversed`,
            explanation: `Cathode (-) of ${comp.label} resolves to a higher potential (${cV}V via ${cRes.evidence.join(' → ')}) than its Anode (+) (${aV}V via ${aRes.evidence.join(' → ')}). LEDs only conduct from Anode to Cathode.`,
            evidence: [
              { kind: 'path', ref: `${comp.label}.anode`, detail: `${aV}V (${aRes.evidence.join(' → ')})` },
              { kind: 'path', ref: `${comp.label}.cathode`, detail: `${cV}V (${cRes.evidence.join(' → ')})` },
            ],
            unknowns: isConfirmed ? undefined : ['Depends on whether the driving MCU pin is driven HIGH or LOW in firmware'],
            recommendation: `Rotate ${comp.label} 180° (press R twice) or swap the wires to Anode and Cathode.`,
            fix: {
              summary: `Flip ${comp.label} 180° to correct polarity`,
              patch: {
                ops: [
                  {
                    op: 'moveComponent',
                    id: comp.id,
                    to: {
                      x: comp.placement.x,
                      y: comp.placement.y,
                      rotation: ((comp.placement.rotation + 180) % 360) as 0 | 90 | 180 | 270,
                    },
                  },
                ],
              },
            },
          });
        }

        // Forward-biased LED checks
        if (aV !== undefined && cV !== undefined && aV > cV) {
          const vf = getLedForwardVoltage(String(comp.properties.color ?? 'red'));
          const totalR = aRes.seriesResistanceOhm + cRes.seriesResistanceOhm;
          const vDrop = aV - cV;

          if (totalR === 0 && vDrop > vf) {
            const isConfirmed = aRes.kind === 'fixed' && cRes.kind === 'fixed';
            const targetR = Math.ceil(((vDrop - vf) / 0.015) / 10) * 10;
            const stdR = targetR <= 220 ? 220 : targetR <= 330 ? 330 : 470;
            results.push({
              id: `ERC-031:${comp.id}`,
              ruleId: 'ERC-031',
              severity: 'error',
              certainty: isConfirmed ? 'confirmed' : 'potential',
              category: 'led',
              componentId: comp.id,
              title: `${comp.label} has no current-limiting resistor`,
              explanation: `${comp.label} is wired between ${aV}V and ${cV}V with 0 Ω in series. Without a resistor, excessive current can destroy the LED${aRes.kind === 'mcu-io' ? ' and overload the Arduino I/O pin' : ''}.`,
              evidence: [
                { kind: 'path', ref: `${comp.label} series loop`, detail: `V_supply=${aV}V, V_f≈${vf}V, R_series=0 Ω` },
              ],
              unknowns: isConfirmed ? undefined : ['Depends on whether the MCU pin is driven HIGH'],
              recommendation: `Insert a ${stdR} Ω resistor in series with ${comp.label} (R = (${aV}V − ${vf}V) / 15mA ≈ ${targetR} Ω).`,
              safetyWarning: true,
            });
          } else if (totalR > 0 && vDrop > vf) {
            const estCurrentMa = ((vDrop - vf) / totalR) * 1000;
            const maxMa = (def.electrical.maxCurrentA ?? 0.025) * 1000;
            if (estCurrentMa > maxMa) {
              const badResistor = aRes.resistorComp ?? cRes.resistorComp;
              results.push({
                id: `ERC-032:${comp.id}`,
                ruleId: 'ERC-032',
                severity: 'warning',
                certainty: 'warning',
                category: 'led',
                componentId: comp.id,
                title: `${comp.label} current exceeds rating (~${estCurrentMa.toFixed(1)} mA)`,
                explanation: `Estimated current I = (${vDrop}V − ${vf}V) / ${totalR} Ω ≈ ${estCurrentMa.toFixed(1)} mA exceeds the ${maxMa} mA limit.`,
                evidence: [{ kind: 'value', ref: `${comp.label}`, detail: `Est. ${estCurrentMa.toFixed(1)} mA > ${maxMa} mA max` }],
                recommendation: `Increase series resistor ${badResistor?.label ?? ''} to at least 220 Ω or 330 Ω.`,
                safetyWarning: true,
                fix: badResistor
                  ? {
                      summary: `Change ${badResistor.label} to 330 Ω`,
                      patch: { ops: [{ op: 'setProperty', id: badResistor.id, key: 'resistance', value: 330 }] },
                    }
                  : undefined,
              });
            } else if (estCurrentMa < 0.8) {
              const bigResistor = aRes.resistorComp ?? cRes.resistorComp;
              results.push({
                id: `ERC-033:${comp.id}`,
                ruleId: 'ERC-033',
                severity: 'info',
                certainty: 'info',
                category: 'led',
                componentId: comp.id,
                title: `${comp.label} resistor is large — LED may look very dim`,
                explanation: `With ${totalR} Ω in series, estimated LED current is only ~${estCurrentMa.toFixed(2)} mA.`,
                evidence: [{ kind: 'value', ref: `${comp.label}`, detail: `Est. ${estCurrentMa.toFixed(2)} mA` }],
                recommendation: `Consider lowering ${bigResistor?.label ?? 'the resistor'} to 220 Ω–470 Ω for normal brightness.`,
                fix: bigResistor
                  ? {
                      summary: `Set ${bigResistor.label} to 220 Ω`,
                      patch: { ops: [{ op: 'setProperty', id: bigResistor.id, key: 'resistance', value: 220 }] },
                    }
                  : undefined,
              });
            }
          }
        }
      }
    }

    // ERC-061: DC motor driven directly from Arduino I/O pin
    if (comp.definitionId === 'dc-motor') {
      for (const pin of def.pins) {
        const nId = pinNets[pin.id];
        const net = nId ? netMap.get(nId) : undefined;
        if (!net) continue;
        const mcuTerm = net.terminals.find((t) => {
          if (t.kind !== 'pin') return false;
          const c = compMap.get(t.componentId);
          return c?.definitionId === 'arduino-uno' && t.pinId.startsWith('D');
        });
        if (mcuTerm && mcuTerm.kind === 'pin') {
          results.push({
            id: `ERC-061:${comp.id}`,
            ruleId: 'ERC-061',
            severity: 'warning',
            certainty: 'warning',
            category: 'motor',
            componentId: comp.id,
            netId: net.id,
            title: `${comp.label} connected directly to Arduino pin ${mcuTerm.pinId}`,
            explanation: `A DC motor draws 150–400 mA plus inductive kickback spikes, far above an Arduino pin's 20 mA recommended limit.`,
            evidence: [{ kind: 'terminal', ref: `${comp.label}.${pin.id}`, detail: `Directly wired to ${mcuTerm.pinId}` }],
            recommendation: 'Drive the motor through an NPN transistor (with a flyback diode) or a dedicated H-bridge motor driver.',
            safetyWarning: true,
          });
          break;
        }
      }
    }
  }

  // 3. Code-vs-circuit deterministic checks (ERC-050)
  const uno = project.components.find((c) => c.definitionId === 'arduino-uno');
  if (uno && firmwareFacts) {
    const writtenPins = new Set([...firmwareFacts.pinsWritten, ...firmwareFacts.pinsAnalogWritten]);
    for (const pinId of writtenPins) {
      if (pinId === 'D13') continue; // D13 has onboard LED_BUILTIN
      const netId = graph.componentPins[uno.id]?.[pinId];
      const net = netId ? netMap.get(netId) : undefined;
      const externalPins = net
        ? net.terminals.filter((t) => t.kind === 'pin' && t.componentId !== uno.id)
        : [];
      if (externalPins.length === 0) {
        results.push({
          id: `ERC-050:unwired:${pinId}`,
          ruleId: 'ERC-050',
          severity: 'info',
          certainty: 'potential',
          category: 'code',
          componentId: uno.id,
          pinId,
          title: `Sketch writes to ${pinId}, but nothing is wired to ${pinId}`,
          explanation: `Your Arduino code calls digitalWrite/analogWrite on ${pinId}, yet ${uno.label}.${pinId} has no external components connected on the breadboard.`,
          evidence: [{ kind: 'firmware', ref: pinId, detail: 'Referenced in sketch but isolated on canvas' }],
          unknowns: ['You may still be in the middle of wiring this pin'],
          recommendation: `Wire an output component to ${uno.label}.${pinId} or update the pin number in your sketch.`,
        });
      }
    }
  }

  // 4. INFO-002: Redundant wire (both ends already on same strip/net even without wire)
  // Light check: identical terminal endpoints
  for (const wire of project.wires) {
    if (terminalKey(wire.a) === terminalKey(wire.b)) {
      results.push({
        id: `INFO-002:${wire.id}`,
        ruleId: 'INFO-002',
        severity: 'info',
        certainty: 'info',
        category: 'wiring',
        wireId: wire.id,
        title: 'Redundant wire loop',
        explanation: 'Both ends of this wire connect to the exact same terminal.',
        evidence: [{ kind: 'wire', ref: wire.id, detail: 'Self-looping connection' }],
        recommendation: 'Remove the redundant wire to keep your breadboard clean.',
        fix: {
          summary: 'Remove redundant wire',
          patch: { ops: [{ op: 'removeWire', id: wire.id }] },
        },
      });
    }
  }

  const order = { error: 0, warning: 1, info: 2 };
  return results.sort((a, b) => order[a.severity] - order[b.severity] || a.id.localeCompare(b.id));
}
