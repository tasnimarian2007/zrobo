import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Info,
  OctagonAlert,
  Square,
} from 'lucide-react';
import {
  NAMED_SENSOR_MOUNTS,
  ROBOT_CONFIG_BOUNDS,
  ULTRASONIC_DEFAULTS,
} from '../config/defaults';
import { KEYBOARD_HELP_ITEMS } from '../config/keymap';
import type { PlaygroundController } from '../controller/PlaygroundController';
import { degToRad, radToDeg } from '../core/math/angles';
import type { MountPresetId } from '../core/sensors/sensorTypes';
import type { DriveInput } from '../core/types';
import { usePlaygroundUI, useTelemetrySnapshot } from './useTelemetry';

interface RightPanelProps {
  controller: PlaygroundController;
}

/**
 * Isolated telemetry widget subscribed exclusively to the <=10 Hz telemetry store.
 */
const TelemetryReadout: React.FC<{ controller: PlaygroundController }> = ({ controller }) => {
  const snap = useTelemetrySnapshot(controller);
  const headingDeg = radToDeg(snap.pose.theta);
  const omegaDeg = radToDeg(snap.velocity.w);

  const rows: Array<{ label: string; value: string }> = [
    { label: 'Linear velocity', value: `${snap.velocity.v.toFixed(3)} m/s` },
    {
      label: 'Angular velocity',
      value: `${snap.velocity.w.toFixed(2)} rad/s (${omegaDeg.toFixed(0)}°/s)`,
    },
    {
      label: 'Wheel L / R',
      value: `${snap.wheels.omegaL.toFixed(1)} / ${snap.wheels.omegaR.toFixed(1)} rad/s`,
    },
    {
      label: 'Position (x, y)',
      value: `${snap.pose.x.toFixed(2)}, ${snap.pose.y.toFixed(2)} m`,
    },
    { label: 'Heading θ', value: `${headingDeg.toFixed(1)}°` },
    { label: 'Sim time', value: `${snap.simTime.toFixed(2)} s` },
    { label: 'Collisions', value: String(snap.collisionCount) },
  ];

  return (
    <dl className="space-y-1.5 font-mono text-[11px] tabular-nums">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center justify-between gap-2 border-b border-[#1b2230] pb-1 last:border-b-0 last:pb-0"
        >
          <dt className="font-sans text-[#8d9cb5]">{row.label}</dt>
          <dd className="text-[#e8ecf3] text-right">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
};

const PanelSection: React.FC<{
  title: string;
  badge?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, badge, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-[#222a3a]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-[#d6deeb] hover:bg-[#19202e] transition-colors"
      >
        <span className="flex items-center gap-2">
          <span>{title}</span>
          {badge}
        </span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-[#64748b]" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-[#64748b]" />
        )}
      </button>
      {open && <div className="px-3.5 pb-3.5 pt-1 space-y-3">{children}</div>}
    </section>
  );
};

export const RightPanel: React.FC<RightPanelProps> = ({ controller }) => {
  const ui = usePlaygroundUI(controller);
  const [aboutSensorOpen, setAboutSensorOpen] = useState(false);
  const [advancedRobot, setAdvancedRobot] = useState(false);

  const sensor = ui.sensorConfig;
  const robotCfg = ui.snapshot.robotConfig;
  const maxLinearAtScale =
    ui.speedScale * robotCfg.wheelRadius * robotCfg.maxWheelOmega;

  const handlePadDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    input: DriveInput
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    controller.setDriveInput(input);
  };

  const handlePadUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    controller.setDriveInput({ forward: 0, turn: 0 });
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#131822] text-xs text-[#cbd5e1]">
      {/* 1. MOVEMENT CONTROLS */}
      <PanelSection title="Movement Controls" defaultOpen={true}>
        {/* On-screen D-Pad */}
        <div className="flex flex-col items-center gap-2">
          <div className="grid grid-cols-3 gap-1.5">
            <div />
            <button
              type="button"
              aria-label="Drive forward"
              onPointerDown={(e) => handlePadDown(e, { forward: 1, turn: 0 })}
              onPointerUp={handlePadUp}
              onPointerCancel={handlePadUp}
              onLostPointerCapture={handlePadUp}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2a3448] bg-[#1a2130] text-[#e8ecf3] hover:border-[#3b82f6] active:bg-[#3b82f6] touch-none"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Rotate left"
              onPointerDown={(e) => handlePadDown(e, { forward: 0, turn: 1 })}
              onPointerUp={handlePadUp}
              onPointerCancel={handlePadUp}
              onLostPointerCapture={handlePadUp}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2a3448] bg-[#1a2130] text-[#e8ecf3] hover:border-[#3b82f6] active:bg-[#3b82f6] touch-none"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Stop robot"
              title="Stop (decelerate smoothly)"
              onClick={() => controller.stopMotors()}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2a3448] bg-[#161c28] text-[#94a3b8] hover:text-white active:bg-[#252e40]"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Rotate right"
              onPointerDown={(e) => handlePadDown(e, { forward: 0, turn: -1 })}
              onPointerUp={handlePadUp}
              onPointerCancel={handlePadUp}
              onLostPointerCapture={handlePadUp}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2a3448] bg-[#1a2130] text-[#e8ecf3] hover:border-[#3b82f6] active:bg-[#3b82f6] touch-none"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Drive backward"
              onPointerDown={(e) => handlePadDown(e, { forward: -1, turn: 0 })}
              onPointerUp={handlePadUp}
              onPointerCancel={handlePadUp}
              onLostPointerCapture={handlePadUp}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2a3448] bg-[#1a2130] text-[#e8ecf3] hover:border-[#3b82f6] active:bg-[#3b82f6] touch-none"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <div />
          </div>
        </div>

        {/* Speed Scale Slider */}
        <label className="block space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#94a3b8]">Drive speed</span>
            <span className="font-mono tabular-nums text-[#e8ecf3]">
              {Math.round(ui.speedScale * 100)}% ({maxLinearAtScale.toFixed(2)} m/s)
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={Math.round(ui.speedScale * 100)}
            onChange={(e) => controller.setSpeedScale(Number(e.target.value) / 100)}
            className="w-full accent-[#3b82f6]"
          />
        </label>

        {/* Emergency Stop Button */}
        <button
          type="button"
          onClick={() => controller.toggleEstop()}
          className={`flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-red-500 ${
            ui.snapshot.estop
              ? 'border-red-400 bg-red-600 text-white hover:bg-red-500'
              : 'border-red-500/40 bg-red-500/15 text-red-300 hover:bg-red-500/25'
          }`}
        >
          <OctagonAlert className="h-4 w-4" />
          <span>{ui.snapshot.estop ? 'Release E-Stop (Space)' : 'Emergency Stop (Space)'}</span>
        </button>

        {/* Keymap help */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 border-t border-[#1e2636] pt-2 text-[10px] text-[#7c8ba3]">
          {KEYBOARD_HELP_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-1">
              <span className="font-mono text-[#a6b3c9]">{item.keys}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </PanelSection>

      {/* 2. LIVE TELEMETRY (Throttled <= 10 Hz) */}
      <PanelSection title="Telemetry" defaultOpen={true}>
        <TelemetryReadout controller={controller} />
      </PanelSection>

      {/* 3. ULTRASONIC SENSOR SETTINGS */}
      {sensor && (
        <PanelSection
          title="Ultrasonic Sensor"
          badge={
            <span className="rounded border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-amber-300">
              SIM
            </span>
          }
          defaultOpen={true}
        >
          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-center justify-between text-xs">
              <span>Sensor enabled</span>
              <input
                type="checkbox"
                checked={sensor.enabled}
                onChange={(e) => controller.updateSensorConfig({ enabled: e.target.checked })}
                className="h-3.5 w-3.5 accent-[#3b82f6]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-xs">
              <span>Show beam cone</span>
              <input
                type="checkbox"
                checked={sensor.showBeam}
                onChange={(e) => controller.updateSensorConfig({ showBeam: e.target.checked })}
                className="h-3.5 w-3.5 accent-[#3b82f6]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] text-[#94a3b8]">Mount position</span>
            <select
              value={sensor.mount.preset}
              onChange={(e) =>
                controller.updateSensorConfig({
                  mount: { preset: e.target.value as MountPresetId },
                })
              }
              className="w-full rounded border border-[#263044] bg-[#161c29] px-2 py-1.5 text-xs text-[#e8ecf3]"
            >
              {NAMED_SENSOR_MOUNTS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
              <option value="custom">Custom offset</option>
            </select>
          </label>

          {/* Range */}
          <SliderField
            label="Max range"
            value={sensor.maxRange}
            display={`${sensor.maxRange.toFixed(2)} m`}
            min={ULTRASONIC_DEFAULTS.bounds.maxRange.min}
            max={ULTRASONIC_DEFAULTS.bounds.maxRange.max}
            step={0.1}
            onChange={(v) => controller.updateSensorConfig({ maxRange: v })}
          />

          {/* Yaw */}
          <SliderField
            label="Orientation yaw"
            value={Math.round(radToDeg(sensor.mount.yaw))}
            display={`${Math.round(radToDeg(sensor.mount.yaw))}°`}
            min={ULTRASONIC_DEFAULTS.bounds.yawDeg.min}
            max={ULTRASONIC_DEFAULTS.bounds.yawDeg.max}
            step={5}
            onChange={(v) => controller.updateSensorConfig({ mount: { yaw: degToRad(v) } })}
          />

          {/* Beam half-angle */}
          <SliderField
            label="Beam half-angle"
            value={sensor.beamHalfAngleDeg}
            display={`±${sensor.beamHalfAngleDeg.toFixed(1)}°`}
            min={ULTRASONIC_DEFAULTS.bounds.beamHalfAngleDeg.min}
            max={ULTRASONIC_DEFAULTS.bounds.beamHalfAngleDeg.max}
            step={0.5}
            onChange={(v) => controller.updateSensorConfig({ beamHalfAngleDeg: v })}
          />

          {/* Sample rate */}
          <SliderField
            label="Sample rate"
            value={sensor.sampleHz}
            display={`${sensor.sampleHz} Hz`}
            min={ULTRASONIC_DEFAULTS.bounds.sampleHz.min}
            max={ULTRASONIC_DEFAULTS.bounds.sampleHz.max}
            step={5}
            onChange={(v) => controller.updateSensorConfig({ sampleHz: v })}
          />

          {/* Mount X / Y / Z */}
          <div className="grid grid-cols-3 gap-1.5">
            <label className="space-y-1">
              <span className="block text-[10px] text-[#8d9cb5]">X (m)</span>
              <input
                type="number"
                step={0.01}
                min={ULTRASONIC_DEFAULTS.bounds.x.min}
                max={ULTRASONIC_DEFAULTS.bounds.x.max}
                value={Number(sensor.mount.x.toFixed(2))}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (Number.isFinite(v)) controller.updateSensorConfig({ mount: { x: v } });
                }}
                className="w-full rounded border border-[#263044] bg-[#161c29] px-1.5 py-1 font-mono text-[11px] text-[#e8ecf3]"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[10px] text-[#8d9cb5]">Y (m)</span>
              <input
                type="number"
                step={0.01}
                min={ULTRASONIC_DEFAULTS.bounds.y.min}
                max={ULTRASONIC_DEFAULTS.bounds.y.max}
                value={Number(sensor.mount.y.toFixed(2))}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (Number.isFinite(v)) controller.updateSensorConfig({ mount: { y: v } });
                }}
                className="w-full rounded border border-[#263044] bg-[#161c29] px-1.5 py-1 font-mono text-[11px] text-[#e8ecf3]"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[10px] text-[#8d9cb5]">Height Z</span>
              <input
                type="number"
                step={0.01}
                min={ULTRASONIC_DEFAULTS.bounds.z.min}
                max={ULTRASONIC_DEFAULTS.bounds.z.max}
                value={Number(sensor.mount.z.toFixed(2))}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (Number.isFinite(v)) controller.updateSensorConfig({ mount: { z: v } });
                }}
                className="w-full rounded border border-[#263044] bg-[#161c29] px-1.5 py-1 font-mono text-[11px] text-[#e8ecf3]"
              />
            </label>
          </div>

          {/* Optional Seeded Noise */}
          <SliderField
            label="Seeded noise σ"
            value={sensor.noiseSigmaMm}
            display={sensor.noiseSigmaMm === 0 ? 'Off (0 mm)' : `${sensor.noiseSigmaMm} mm`}
            min={0}
            max={ULTRASONIC_DEFAULTS.bounds.noiseSigmaMm.max}
            step={1}
            onChange={(v) => controller.updateSensorConfig({ noiseSigmaMm: v })}
          />

          {/* Collapsible About this sensor note (Section 11.6) */}
          <div className="rounded border border-[#222b3d] bg-[#0f141e]">
            <button
              type="button"
              onClick={() => setAboutSensorOpen((o) => !o)}
              aria-expanded={aboutSensorOpen}
              className="flex w-full items-center justify-between px-2.5 py-1.5 text-[11px] font-medium text-[#9fb0cc] hover:text-white"
            >
              <span className="flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-[#60a5fa]" />
                About this sensor (SIM vs Real)
              </span>
              {aboutSensorOpen ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
            {aboutSensorOpen && (
              <p className="border-t border-[#1e2636] px-2.5 py-2 text-[11px] leading-relaxed text-[#8d9cb5]">
                This ultrasonic sensor is an <strong className="text-[#cbd5e1]">idealised geometric simulation</strong>{' '}
                computed from multi-ray intersection against arena shapes. Unlike physical ultrasonic
                transducers, it ignores air temperature and speed-of-sound drift, soft-surface acoustic
                absorption, specular deflection off angled walls, multipath echoes, cross-talk, and
                electrical noise. Real hardware exhibits jitter, blind dead zones, and occasional false
                echoes.
              </p>
            )}
          </div>
        </PanelSection>
      )}

      {/* 4. ROBOT PROPERTIES */}
      <PanelSection title="Robot Properties" defaultOpen={false}>
        <label className="flex cursor-pointer items-center justify-between text-[11px] text-[#94a3b8]">
          <span>Advanced editing</span>
          <input
            type="checkbox"
            checked={advancedRobot}
            onChange={(e) => setAdvancedRobot(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#3b82f6]"
          />
        </label>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#8d9cb5]">Wheel radius (r)</span>
            {advancedRobot ? (
              <input
                type="number"
                step={0.002}
                min={ROBOT_CONFIG_BOUNDS.wheelRadius.min}
                max={ROBOT_CONFIG_BOUNDS.wheelRadius.max}
                value={Number(robotCfg.wheelRadius.toFixed(3))}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (Number.isFinite(v)) controller.updateRobotConfig({ wheelRadius: v });
                }}
                className="w-20 rounded border border-[#263044] bg-[#161c29] px-1.5 py-0.5 text-right font-mono text-xs text-white"
              />
            ) : (
              <span className="font-mono text-[#e8ecf3]">{robotCfg.wheelRadius.toFixed(3)} m</span>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#8d9cb5]">Track width (L)</span>
            {advancedRobot ? (
              <input
                type="number"
                step={0.01}
                min={ROBOT_CONFIG_BOUNDS.trackWidth.min}
                max={ROBOT_CONFIG_BOUNDS.trackWidth.max}
                value={Number(robotCfg.trackWidth.toFixed(3))}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (Number.isFinite(v)) controller.updateRobotConfig({ trackWidth: v });
                }}
                className="w-20 rounded border border-[#263044] bg-[#161c29] px-1.5 py-0.5 text-right font-mono text-xs text-white"
              />
            ) : (
              <span className="font-mono text-[#e8ecf3]">{robotCfg.trackWidth.toFixed(3)} m</span>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#8d9cb5]">Max wheel speed</span>
            <span className="font-mono text-[#e8ecf3]">{robotCfg.maxWheelOmega.toFixed(1)} rad/s</span>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#8d9cb5]">Wheel accel limit</span>
            <span className="font-mono text-[#e8ecf3]">{robotCfg.maxWheelAlpha.toFixed(0)} rad/s²</span>
          </div>
        </div>
      </PanelSection>
    </div>
  );
};

const SliderField: React.FC<{
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}> = ({ label, value, display, min, max, step, onChange }) => (
  <label className="block space-y-1">
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-[#94a3b8]">{label}</span>
      <span className="font-mono tabular-nums text-[#e8ecf3]">{display}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#3b82f6]"
    />
  </label>
);
