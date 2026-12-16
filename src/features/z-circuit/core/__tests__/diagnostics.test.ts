import { describe, expect, it } from "vitest";
import { deriveCircuitGraph } from "../graph";
import { runDiagnostics } from "../diagnostics";
import { STARTER_PROJECTS } from "../starters";
import type { CircuitProject } from "../types";

describe("Z Circuit deterministic diagnostics", () => {
  it("reports zero electrical rule errors on the Arduino LED Blink starter", () => {
    const starter = STARTER_PROJECTS.find((p) => p.id === "led-blink");
    expect(starter).toBeDefined();

    const project = starter!.build();
    const graph = deriveCircuitGraph(project);
    const results = runDiagnostics(project, graph);
    const errors = results.filter((d) => d.severity === "error");

    expect(errors).toHaveLength(0);
  });

  it("detects a direct 5V-to-GND short circuit (ERC-010)", () => {
    const project: CircuitProject = {
      schemaVersion: 1,
      id: "test-short",
      name: "Direct Short",
      breadboards: [],
      components: [
        {
          id: "uno1",
          definitionId: "arduino-uno",
          label: "UNO1",
          placement: { x: 80, y: 100, rotation: 0 },
          properties: {},
        },
      ],
      wires: [
        {
          id: "w-short",
          a: { kind: "pin", componentId: "uno1", pinId: "5V" },
          b: { kind: "pin", componentId: "uno1", pinId: "GND_TOP" },
          color: "#ef4444",
        },
      ],
      attachments: [],
      code: { language: "arduino-cpp", source: "" },
      metadata: {},
      updatedAt: new Date().toISOString(),
    };

    const graph = deriveCircuitGraph(project);
    const results = runDiagnostics(project, graph);
    const shortError = results.find((d) => d.ruleId === "ERC-010");

    expect(shortError).toBeDefined();
    expect(shortError?.severity).toBe("error");
    expect(shortError?.certainty).toBe("confirmed");
  });

  it("flags an LED wired directly across 5V and GND without a current-limiting resistor", () => {
    const project: CircuitProject = {
      schemaVersion: 1,
      id: "test-led-no-resistor",
      name: "LED Missing Resistor",
      breadboards: [],
      components: [
        {
          id: "uno1",
          definitionId: "arduino-uno",
          label: "UNO1",
          placement: { x: 80, y: 100, rotation: 0 },
          properties: {},
        },
        {
          id: "led1",
          definitionId: "led",
          label: "LED1",
          placement: { x: 420, y: 120, rotation: 0 },
          properties: { color: "red" },
        },
      ],
      wires: [
        {
          id: "w1",
          a: { kind: "pin", componentId: "uno1", pinId: "5V" },
          b: { kind: "pin", componentId: "led1", pinId: "anode" },
          color: "#ef4444",
        },
        {
          id: "w2",
          a: { kind: "pin", componentId: "led1", pinId: "cathode" },
          b: { kind: "pin", componentId: "uno1", pinId: "GND_TOP" },
          color: "#111827",
        },
      ],
      attachments: [],
      code: { language: "arduino-cpp", source: "" },
      metadata: {},
      updatedAt: new Date().toISOString(),
    };

    const graph = deriveCircuitGraph(project);
    const results = runDiagnostics(project, graph);
    const ledIssue = results.find(
      (d) =>
        (d.severity === "error" || d.severity === "warning") &&
        /resistor|overcurrent|led/i.test(`${d.title} ${d.explanation}`),
    );

    expect(ledIssue).toBeDefined();
  });
});
