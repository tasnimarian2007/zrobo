import {
  CircuitGraph,
  CircuitProject,
  ComponentInstance,
  Net,
  SimulationState,
} from './types';
import { getComponentDef, getLedForwardVoltage } from './registry';
import { evaluateSketchAtTime } from './firmware';

/**
 * Evaluates electrical node voltages, series resistances, LED brightness/overcurrent,
 * behavioral sensor/actuator models, and Arduino sketch I/O from the live CircuitGraph.
 */
export function evaluateSimulationTick(
  project: CircuitProject,
  graph: CircuitGraph,
  tSimSec: number,
  prevState: SimulationState,
  lastSerialTickRef: { lastBucket: number }
): SimulationState {
  const netVoltages: SimulationState['netVoltages'] = {};
  const branchCurrents: SimulationState['branchCurrents'] = {};
  const pinStates: SimulationState['pinStates'] = {};
  const componentVisuals: SimulationState['componentVisuals'] = {};
  const newSerial: SimulationState['serial'] = [...prevState.serial];
  const consoleLogs = [...prevState.consoleLogs];

  const netMap = new Map<string, Net>(graph.nets.map((n) => [n.id, n]));
  const compMap = new Map<string, ComponentInstance>(project.components.map((c) => [c.id, c]));

  // 1. Seed fixed supply and ground nets
  for (const net of graph.nets) {
    if (net.role === 'gnd') {
      netVoltages[net.id] = { v: 0, source: 'dc-solver' };
    } else if (net.role === 'supply' && net.nominalV !== undefined) {
      netVoltages[net.id] = { v: net.nominalV, source: 'dc-solver' };
    }
  }

  // 2. Evaluate Potentiometers (voltage divider wiper output)
  for (const comp of project.components) {
    if (comp.definitionId !== 'potentiometer') continue;
    const pins = graph.componentPins[comp.id] ?? {};
    const v1 = pins.t1 ? netVoltages[pins.t1]?.v : undefined;
    const v2 = pins.t2 ? netVoltages[pins.t2]?.v : undefined;
    const pct = Number(comp.properties.wiperPos ?? 50) / 100;
    if (v1 !== undefined && v2 !== undefined && pins.wiper) {
      const vw = v1 + (v2 - v1) * pct;
      netVoltages[pins.wiper] = { v: Number(vw.toFixed(2)), source: 'dc-solver' };
      componentVisuals[comp.id] = { wiperPos: Number(comp.properties.wiperPos ?? 50), wiperV: Number(vw.toFixed(2)) };
    }
  }

  // 3. Evaluate Arduino Uno firmware sketch (if present & powered)
  const uno = project.components.find((c) => c.definitionId === 'arduino-uno');
  const ultrasonic = project.components.find((c) => c.definitionId === 'hcsr04');

  if (uno && uno.properties.powered !== false) {
    const unoPins = graph.componentPins[uno.id] ?? {};
    const digitalInputs: Record<string, boolean> = {};
    const analogInputs: Record<string, number> = {};

    // Read digital & analog inputs from net voltages (propagating through pull-down/pull-up resistors)
    for (const [pinId, netId] of Object.entries(unoPins)) {
      const v = netVoltages[netId]?.v;
      if (pinId.startsWith('D')) {
        digitalInputs[pinId] = (v ?? 0) >= 2.5;
      } else if (pinId.startsWith('A')) {
        analogInputs[pinId] = Math.round(((v ?? 0) / 5) * 1023);
      }
    }

    const sketchOut = evaluateSketchAtTime(
      project.code.source,
      tSimSec,
      {
        digitalInputs,
        analogInputs,
        ultrasonicCm: ultrasonic ? Number(ultrasonic.properties.distanceCm ?? 42) : undefined,
      },
      lastSerialTickRef
    );

    // Apply digital outputs
    for (const [pinId, level] of Object.entries(sketchOut.digitalOutputs)) {
      pinStates[`${uno.id}:${pinId}`] = level;
      const netId = unoPins[pinId];
      if (netId && netVoltages[netId]?.source !== 'dc-solver') {
        netVoltages[netId] = { v: level === 'HIGH' ? 5 : 0, source: 'firmware' };
      }
    }

    // Apply PWM outputs
    for (const [pinId, pwm] of Object.entries(sketchOut.pwmOutputs)) {
      pinStates[`${uno.id}:${pinId}`] = pwm;
      const netId = unoPins[pinId];
      if (netId && netVoltages[netId]?.source !== 'dc-solver') {
        const effV = Number(((pwm / 255) * 5).toFixed(2));
        netVoltages[netId] = { v: effV, source: 'firmware' };
      }
    }

    // Onboard LED_BUILTIN (D13) + PWR visual state
    const d13High =
      sketchOut.digitalOutputs['D13'] === 'HIGH' || (sketchOut.pwmOutputs['D13'] ?? 0) > 10;
    componentVisuals[uno.id] = {
      powered: true,
      ledBuiltin: d13High,
      txActive: sketchOut.serialLines.length > 0,
    };

    // Pass servo angles onto servo components wired to those pins
    for (const [pinId, angle] of Object.entries(sketchOut.servoAngles)) {
      const netId = unoPins[pinId];
      if (!netId) continue;
      for (const comp of project.components) {
        if (comp.definitionId === 'servo' && graph.componentPins[comp.id]?.sig === netId) {
          componentVisuals[comp.id] = { angle, powered: true };
        }
      }
    }

    // Append serial lines
    for (const line of sketchOut.serialLines) {
      newSerial.push({
        id: `ser_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        t: Number(tSimSec.toFixed(2)),
        text: line,
      });
    }
  }

  // Helper: trace from a net through series resistors to a known driven voltage
  const resolveNodeWithSeriesR = (
    startNetId: string,
    excludeId: string
  ): { v?: number; r: number; source: 'dc-solver' | 'firmware' | 'behavioral' } => {
    const visited = new Set<string>([startNetId]);
    const queue: Array<{ netId: string; r: number }> = [{ netId: startNetId, r: 0 }];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const known = netVoltages[curr.netId];
      if (known !== undefined) {
        return { v: known.v, r: curr.r, source: known.source };
      }
      const net = netMap.get(curr.netId);
      if (!net) continue;
      for (const term of net.terminals) {
        if (term.kind !== 'pin') continue;
        const comp = compMap.get(term.componentId);
        if (!comp || comp.id === excludeId) continue;
        if (comp.definitionId === 'resistor' || comp.definitionId === 'photoresistor') {
          const otherPin = term.pinId === 't1' ? 't2' : 't1';
          const otherNet = graph.componentPins[comp.id]?.[otherPin];
          if (!otherNet || visited.has(otherNet)) continue;
          visited.add(otherNet);
          const rVal =
            comp.definitionId === 'resistor'
              ? Number(comp.properties.resistance ?? 220)
              : Math.round(100000 - Number(comp.properties.lightPct ?? 50) * 990);
          queue.push({ netId: otherNet, r: curr.r + rVal });
        }
      }
    }
    return { r: 0, source: 'behavioral' };
  };

  // 4. Evaluate LEDs, Buzzers, DC Motors, Servos, Ultrasonic
  for (const comp of project.components) {
    const pins = graph.componentPins[comp.id] ?? {};
    const def = getComponentDef(comp.definitionId);
    if (!def) continue;

    if (comp.definitionId === 'led') {
      const aNet = pins.anode;
      const cNet = pins.cathode;
      if (aNet && cNet && aNet !== cNet) {
        const aVal = resolveNodeWithSeriesR(aNet, comp.id);
        const cVal = resolveNodeWithSeriesR(cNet, comp.id);
        if (aVal.v !== undefined && cVal.v !== undefined) {
          const vDiff = aVal.v - cVal.v;
          const vf = getLedForwardVoltage(String(comp.properties.color ?? 'red'));
          const totalR = aVal.r + cVal.r;

          if (vDiff > vf * 0.7) {
            const effR = totalR > 0 ? totalR : 10; // internal parasitic 10 ohm for overcurrent estimate
            const currentA = Math.max(0, (vDiff - vf) / effR);
            const currentMa = currentA * 1000;
            const overcurrent = totalR === 0 || currentMa > 25;
            const brightness = Math.min(1, Math.max(0.08, currentMa / 15));

            branchCurrents[comp.id] = { a: Number(currentA.toFixed(4)), source: aVal.source };
            componentVisuals[comp.id] = {
              lit: true,
              brightness,
              currentMa: Number(currentMa.toFixed(1)),
              overcurrent,
            };

            // Populate intermediate net voltage between resistor & LED
            if (netVoltages[aNet] === undefined && aVal.r > 0) {
              netVoltages[aNet] = { v: Number((cVal.v + vf).toFixed(2)), source: 'dc-solver' };
            }
          } else {
            componentVisuals[comp.id] = { lit: false, brightness: 0, currentMa: 0, overcurrent: false };
          }
        }
      }
    } else if (comp.definitionId === 'buzzer') {
      const pNet = pins.pos;
      const nNet = pins.neg;
      if (pNet && nNet && pNet !== nNet) {
        const pVal = resolveNodeWithSeriesR(pNet, comp.id);
        const nVal = resolveNodeWithSeriesR(nNet, comp.id);
        const vDiff = (pVal.v ?? 0) - (nVal.v ?? 0);
        const active = vDiff >= 2.2;
        componentVisuals[comp.id] = {
          active,
          frequencyHz: Number(comp.properties.frequencyHz ?? 1200),
        };
      }
    } else if (comp.definitionId === 'dc-motor') {
      const n1 = pins.t1;
      const n2 = pins.t2;
      if (n1 && n2 && n1 !== n2) {
        const v1 = resolveNodeWithSeriesR(n1, comp.id).v ?? 0;
        const v2 = resolveNodeWithSeriesR(n2, comp.id).v ?? 0;
        const vDiff = v1 - v2;
        const spinning = Math.abs(vDiff) >= 1.5;
        componentVisuals[comp.id] = {
          spinning,
          rpm: spinning ? Math.round((vDiff / 6) * 240) : 0,
          angle: spinning ? (tSimSec * (vDiff / 6) * 720) % 360 : 0,
        };
      }
    } else if (comp.definitionId === 'servo') {
      const vcc = pins.vcc ? netVoltages[pins.vcc]?.v ?? 0 : 0;
      const gnd = pins.gnd ? netVoltages[pins.gnd]?.v : undefined;
      const powered = vcc >= 4.0 && gnd === 0;
      if (!componentVisuals[comp.id]) {
        componentVisuals[comp.id] = {
          powered,
          angle: powered ? Number(comp.properties.angle ?? 90) : 90,
        };
      }
    } else if (comp.definitionId === 'hcsr04') {
      const vcc = pins.vcc ? netVoltages[pins.vcc]?.v ?? 0 : 0;
      const gnd = pins.gnd ? netVoltages[pins.gnd]?.v : undefined;
      const dist = Number(comp.properties.distanceCm ?? 42);
      componentVisuals[comp.id] = {
        powered: vcc >= 4.0 && gnd === 0,
        distanceCm: dist,
        echoUs: Math.round(dist * 58.3),
      };
    }
  }

  return {
    status: 'running',
    tSim: Number(tSimSec.toFixed(2)),
    netVoltages,
    branchCurrents,
    pinStates,
    componentVisuals,
    serial: newSerial.slice(-60),
    consoleLogs: consoleLogs.slice(-60),
  };
}

export function createInitialSimulationState(): SimulationState {
  return {
    status: 'stopped',
    tSim: 0,
    netVoltages: {},
    branchCurrents: {},
    pinStates: {},
    componentVisuals: {},
    serial: [],
    consoleLogs: [],
  };
}
