import { describe, expect, it } from "vitest";
import { transpileArduinoSketch } from "../transpile";

describe("Component Simulation Arduino transpiler", () => {
  it("transpiles a standard setup/loop blink sketch with line instrumentation", () => {
    const sketch = `
#define LED_PIN 13
void setup() {
  pinMode(LED_PIN, OUTPUT);
}
void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
}`;
    const res = transpileArduinoSketch(sketch);
    expect(res.ok).toBe(true);
    expect(res.jsCode).toContain("const LED_PIN = 13;");
    expect(res.jsCode).toContain("async function setup()");
    expect(res.jsCode).toContain("async function loop()");
    expect(res.jsCode).toContain("await delay(500)");
  });

  it("shims <Servo.h> and converts editable chip markers {{id:val}}", () => {
    const sketch = `
#include <Servo.h>
Servo arm;
void setup() {
  arm.attach(9);
}
void loop() {
  arm.write({{angle:90}});
  delay({{waitMs:250}});
}`;
    const res = transpileArduinoSketch(sketch);
    expect(res.ok).toBe(true);
    expect(res.jsCode).toContain("let arm = new Servo();");
    expect(res.jsCode).toContain('__chip("angle", 90)');
    expect(res.jsCode).toContain('__chip("waitMs", 250)');
  });

  it("rejects unsupported C++ constructs such as class, struct, or inline asm", () => {
    const res = transpileArduinoSketch(`
class Motor { public: int pin; };
void setup() {}
void loop() {}`);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/not supported/i);
  });
});
