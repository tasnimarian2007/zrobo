import React from 'react';
import {
  Droplets,
  Flame,
  Focus,
  Music,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  X,
} from 'lucide-react';
import { UiStrings } from '../data/i18n';
import { MotorRampMode, ObstacleKind, PinMap, SimInteractionState } from '../data/types';
import { PIANO_NOTES } from '../scene/parts/AdvancedParts';
import { LED_PALETTE, RESISTOR_VALUES } from '../scene/parts/Components';
import { motorRpm } from '../sim/physics';
import { ActivePanelKind } from '../state/store';

interface LessonControlsProps {
  lessonId: number;
  strings: UiStrings;
  interaction: SimInteractionState;
  pins: PinMap;
  chips: Record<string, number>;
  activePanel: ActivePanelKind;
  onOpenPanel: (panel: ActivePanelKind) => void;
  onClosePanel: () => void;
  onSetButtonToggleMode: (toggle: boolean) => void;
  onSetButtonDown: (down: boolean) => void;
  onSetRgbChannel: (ch: 'red' | 'green' | 'blue', val: number) => void;
  onSetObstacleKind: (k: ObstacleKind) => void;
  onSetObstacleDistance: (cm: number) => void;
  onSetObstacleAutoDrive: (auto: boolean) => void;
  onZoomToPart: (part: 'obstacle' | 'servo' | 'wheel' | 'traffic') => void;
  onSetChip: (chipId: string, val: number) => void;
  onCycleLed: () => void;
  onCycleResistor: () => void;
  onToggleBuzzerMelody: () => void;
  onPianoKey: (idx: number, down: boolean) => void;
  onSetMotorRampMode: (mode: MotorRampMode) => void;
  onSetDryerDistance: (d: number) => void;
  onSetServoAngleManual: (deg: number) => void;
  onSetServoAutoSweep: (auto: boolean) => void;
  onSetWheelSetting: (
    patch: Partial<Pick<SimInteractionState, 'wheelRpm' | 'wheelAccel' | 'wheelExtraTurns' | 'wheelDirection'>>
  ) => void;
  onSetJugDistance: (d: number) => void;
  onToggleWeight: (idx: 0 | 1 | 2) => void;
  onResetForcePeak: () => void;
}

const OBSTACLE_LABELS: Record<ObstacleKind, { title: string; subtitle: string }> = {
  car: { title: 'TOY CAR', subtitle: 'Its flat bumper sends back a clear echo.' },
  box: { title: 'CARDBOARD BOX', subtitle: 'Flat matte face reflects ultrasound evenly.' },
  ball: { title: 'RUBBER BALL', subtitle: 'Curved surface narrows the returning echo.' },
  wall: { title: 'BRICK WALL', subtitle: 'Wide solid barrier gives strong returns.' },
};

const RGB_PRESETS: { name: string; rgb: [number, number, number] }[] = [
  { name: 'Violet', rgb: [170, 40, 255] },
  { name: 'Cyan', rgb: [0, 220, 220] },
  { name: 'Amber', rgb: [255, 165, 0] },
  { name: 'Coral', rgb: [255, 70, 90] },
  { name: 'Mint', rgb: [40, 240, 140] },
];

const BUZZER_NOTES = [
  { note: 'C4', hz: 262 },
  { note: 'E4', hz: 330 },
  { note: 'G4', hz: 392 },
  { note: 'A4', hz: 440 },
  { note: 'C5', hz: 523 },
];

const WEIGHT_LABELS = ['100g', '200g', '500g'] as const;

/** Reusable top-left floating control card used across Lessons 5, 7, 12, 13, and 16. */
const FloatingPanelShell: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, onClose, children }) => (
  <div
    className="absolute top-3 left-3 z-20 w-[264px] rounded-xl border p-3.5 select-none callout-enter"
    style={{
      backgroundColor: 'rgba(255, 253, 248, 0.97)',
      borderColor: 'var(--border-tan)',
      boxShadow: 'var(--shadow-float)',
    }}
  >
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="font-display font-bold text-[12.5px] tracking-[0.06em] text-[#19243b]">
          {title}
        </div>
        {subtitle && (
          <div className="text-[11px] text-[#6d665a] leading-snug mt-0.5">{subtitle}</div>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        className="p-1 rounded hover:bg-[#efe6d2] text-[#6d665a] cursor-pointer shrink-0"
        aria-label={`Close ${title}`}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
    {children}
  </div>
);

export const LessonControls: React.FC<LessonControlsProps> = ({
  lessonId,
  strings,
  interaction,
  pins,
  chips,
  activePanel,
  onOpenPanel,
  onClosePanel,
  onSetButtonToggleMode,
  onSetButtonDown,
  onSetRgbChannel,
  onSetObstacleKind,
  onSetObstacleDistance,
  onSetObstacleAutoDrive,
  onZoomToPart,
  onSetChip,
  onCycleLed,
  onCycleResistor,
  onToggleBuzzerMelody,
  onPianoKey,
  onSetMotorRampMode,
  onSetDryerDistance,
  onSetServoAngleManual,
  onSetServoAutoSweep,
  onSetWheelSetting,
  onSetJugDistance,
  onToggleWeight,
  onResetForcePeak,
}) => {
  /* ==================== TOP-LEFT FLOATING PANELS ==================== */
  let topLeftPanel: React.ReactNode = null;

  if (lessonId === 5 && activePanel === 'rgb') {
    const r = chips.red ?? 170;
    const g = chips.green ?? 40;
    const b = chips.blue ?? 255;
    topLeftPanel = (
      <FloatingPanelShell
        title={strings.controls.rgbMixer}
        subtitle="Slide R, G, and B channels to tune the live PWM mix."
        onClose={onClosePanel}
      >
        <div className="flex items-center gap-2 mt-2.5 mb-2">
          <span
            className="w-5 h-5 rounded-full border border-[#19243b]/30 shrink-0"
            style={{ backgroundColor: `rgb(${r},${g},${b})` }}
          />
          <span className="font-mono-code text-[11px] text-[#5d574c]">
            rgb({r}, {g}, {b})
          </span>
        </div>

        <div className="space-y-2">
          {(
            [
              { key: 'red', label: 'R', val: r, color: '#dc2626' },
              { key: 'green', label: 'G', val: g, color: '#16a34a' },
              { key: 'blue', label: 'B', val: b, color: '#2563eb' },
            ] as const
          ).map((ch) => (
            <div key={ch.key} className="flex items-center gap-2">
              <span className="font-mono-code text-xs font-bold w-4" style={{ color: ch.color }}>
                {ch.label}
              </span>
              <input
                type="range"
                min={0}
                max={255}
                value={ch.val}
                onChange={(e) => onSetRgbChannel(ch.key, Number(e.target.value))}
                className="flex-1 accent-[#19243b] cursor-pointer"
              />
              <span className="font-mono-code text-[11px] font-semibold w-7 text-right text-[#19243b]">
                {ch.val}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-[#e7dcc6]">
          {RGB_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => {
                onSetRgbChannel('red', p.rgb[0]);
                onSetRgbChannel('green', p.rgb[1]);
                onSetRgbChannel('blue', p.rgb[2]);
              }}
              className="w-6 h-6 rounded-full border border-[#19243b]/30 hover:scale-110 transition-transform cursor-pointer"
              style={{ backgroundColor: `rgb(${p.rgb[0]},${p.rgb[1]},${p.rgb[2]})` }}
              title={p.name}
            />
          ))}
        </div>
      </FloatingPanelShell>
    );
  }

  if ((lessonId === 7 || lessonId === 16) && activePanel === 'obstacle') {
    const meta = OBSTACLE_LABELS[interaction.obstacleKind];
    topLeftPanel = (
      <FloatingPanelShell title={meta.title} subtitle={meta.subtitle} onClose={onClosePanel}>
        <div className="mt-3">
          <div className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f] mb-1">
            {strings.controls.obstacle}
          </div>
          <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-[#f1e9d6] border border-[#e3d7c0]">
            {(['car', 'box', 'ball', 'wall'] as ObstacleKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onSetObstacleKind(k)}
                className={`py-1 rounded-md text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                  interaction.obstacleKind === k
                    ? 'bg-[#19243b] text-white'
                    : 'text-[#5d574c] hover:text-[#19243b]'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f]">
              {strings.controls.distance}
            </span>
            <span className="font-mono-code text-[11.5px] font-bold text-[#19243b]">
              {interaction.obstacleDistanceCm} cm
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={60}
            value={interaction.obstacleDistanceCm}
            onChange={(e) => onSetObstacleDistance(Number(e.target.value))}
            className="w-full accent-[#1fb5b0] cursor-pointer"
          />
          <div className="flex justify-between font-mono-code text-[9.5px] text-[#857d6f]">
            <span>5 cm</span>
            <span>60 cm</span>
          </div>
        </div>

        <label className="mt-3 pt-2.5 border-t border-[#e7dcc6] flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-[11.5px] text-[#433e36] leading-tight">
            {strings.controls.driveBackForth}
          </span>
          <input
            type="checkbox"
            checked={interaction.obstacleAutoDrive}
            onChange={(e) => onSetObstacleAutoDrive(e.target.checked)}
            className="w-4 h-4 accent-[#1fb5b0] shrink-0"
          />
        </label>

        <button
          type="button"
          onClick={() => onZoomToPart('obstacle')}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#dfd2ba] bg-white hover:bg-[#f4eddd] font-display text-[11px] font-bold tracking-[0.06em] text-[#19243b] cursor-pointer"
        >
          <Focus className="w-3.5 h-3.5 text-[#1fb5b0]" />
          {strings.controls.zoomToIt}
        </button>
        <div className="mt-1.5 text-[10.5px] text-center text-[#857d6f]">
          or drag the object in the scene
        </div>
      </FloatingPanelShell>
    );
  }

  if (lessonId === 12 && activePanel === 'servo') {
    const liveAngle =
      interaction.servoAutoSweep && pins.D9.servoAngle !== null
        ? pins.D9.servoAngle
        : interaction.servoAngleManual;
    topLeftPanel = (
      <FloatingPanelShell
        title="SG90 MICRO SERVO"
        subtitle="Commands a gearhead horn to hold any angle from 0° to 180°."
        onClose={onClosePanel}
      >
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f]">
              TARGET ANGLE
            </span>
            <span className="font-mono-code text-[12px] font-bold text-[#19243b]">
              {Math.round(liveAngle)}°
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={180}
            value={Math.round(liveAngle)}
            onChange={(e) => onSetServoAngleManual(Number(e.target.value))}
            className="w-full accent-[#1fb5b0] cursor-pointer"
          />
          <div className="flex justify-between font-mono-code text-[9.5px] text-[#857d6f]">
            <span>0°</span>
            <span>90°</span>
            <span>180°</span>
          </div>
        </div>

        <label className="mt-3 pt-2.5 border-t border-[#e7dcc6] flex items-center justify-between gap-2 cursor-pointer">
          <span className="text-[11.5px] text-[#433e36] leading-tight">
            Sweep automatically with sketch
          </span>
          <input
            type="checkbox"
            checked={interaction.servoAutoSweep}
            onChange={(e) => onSetServoAutoSweep(e.target.checked)}
            className="w-4 h-4 accent-[#1fb5b0] shrink-0"
          />
        </label>

        <button
          type="button"
          onClick={() => onZoomToPart('servo')}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#dfd2ba] bg-white hover:bg-[#f4eddd] font-display text-[11px] font-bold tracking-[0.06em] text-[#19243b] cursor-pointer"
        >
          <Focus className="w-3.5 h-3.5 text-[#1fb5b0]" />
          {strings.controls.zoomToIt}
        </button>
        <div className="mt-1.5 text-[10.5px] text-center text-[#857d6f]">
          or drag the white horn in the scene
        </div>
      </FloatingPanelShell>
    );
  }

  if (lessonId === 13 && activePanel === 'wheel') {
    topLeftPanel = (
      <FloatingPanelShell
        title="28BYJ-48 STEPPER MOTOR"
        subtitle="Four coils step the wheel 2048 steps per full revolution."
        onClose={onClosePanel}
      >
        {/* Top speed (RPM) */}
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f]">
              TOP SPEED
            </span>
            <span className="font-mono-code text-[11.5px] font-bold text-[#19243b]">
              {interaction.wheelRpm} RPM
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={45}
            step={1}
            value={interaction.wheelRpm}
            onChange={(e) => onSetWheelSetting({ wheelRpm: Number(e.target.value) })}
            className="w-full accent-[#1fb5b0] cursor-pointer"
          />
        </div>

        {/* Acceleration */}
        <div className="mt-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f]">
              ACCELERATION
            </span>
            <span className="font-mono-code text-[11.5px] font-bold text-[#19243b]">
              {interaction.wheelAccel} st/s²
            </span>
          </div>
          <input
            type="range"
            min={300}
            max={3000}
            step={100}
            value={interaction.wheelAccel}
            onChange={(e) => onSetWheelSetting({ wheelAccel: Number(e.target.value) })}
            className="w-full accent-[#1fb5b0] cursor-pointer"
          />
        </div>

        {/* Whole turns first */}
        <div className="mt-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f]">
              WHOLE TURNS FIRST
            </span>
            <span className="font-mono-code text-[11.5px] font-bold text-[#19243b]">
              {interaction.wheelExtraTurns} {interaction.wheelExtraTurns === 1 ? 'turn' : 'turns'}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={interaction.wheelExtraTurns}
            onChange={(e) => onSetWheelSetting({ wheelExtraTurns: Number(e.target.value) })}
            className="w-full accent-[#1fb5b0] cursor-pointer"
          />
        </div>

        {/* Direction segmented picker */}
        <div className="mt-3 pt-2.5 border-t border-[#e7dcc6]">
          <div className="font-display text-[10px] font-bold tracking-[0.07em] text-[#857d6f] mb-1">
            DIRECTION
          </div>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#f1e9d6] border border-[#e3d7c0]">
            <button
              type="button"
              onClick={() => onSetWheelSetting({ wheelDirection: 1 })}
              className={`py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                interaction.wheelDirection === 1
                  ? 'bg-[#19243b] text-white'
                  : 'text-[#5d574c] hover:text-[#19243b]'
              }`}
            >
              Clockwise
            </button>
            <button
              type="button"
              onClick={() => onSetWheelSetting({ wheelDirection: -1 })}
              className={`py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                interaction.wheelDirection === -1
                  ? 'bg-[#19243b] text-white'
                  : 'text-[#5d574c] hover:text-[#19243b]'
              }`}
            >
              Anticlockwise
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onZoomToPart('wheel')}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#dfd2ba] bg-white hover:bg-[#f4eddd] font-display text-[11px] font-bold tracking-[0.06em] text-[#19243b] cursor-pointer"
        >
          <Focus className="w-3.5 h-3.5 text-[#1fb5b0]" />
          {strings.controls.zoomToIt}
        </button>
      </FloatingPanelShell>
    );
  }

  if (lessonId === 16 && activePanel === 'traffic') {
    const redCm = chips.redCm ?? 15;
    const yelCm = chips.yelCm ?? 35;
    topLeftPanel = (
      <FloatingPanelShell
        title="TRAFFIC LIGHT THRESHOLDS"
        subtitle="Adjust the red and yellow parking zones directly in your sketch."
        onClose={onClosePanel}
      >
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.07em] text-[#b91c1c]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
              RED STOP ZONE
            </span>
            <span className="font-mono-code text-[11.5px] font-bold text-[#19243b]">
              &lt; {redCm} cm
            </span>
          </div>
          <input
            type="range"
            min={6}
            max={Math.min(35, yelCm - 4)}
            value={redCm}
            onChange={(e) => onSetChip('redCm', Number(e.target.value))}
            className="w-full accent-[#ef4444] cursor-pointer"
          />
        </div>

        <div className="mt-2.5">
          <div className="flex items-center justify-between mb-1">
            <span className="flex items-center gap-1.5 font-display text-[10px] font-bold tracking-[0.07em] text-[#a16207]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#eab308]" />
              YELLOW SLOW ZONE
            </span>
            <span className="font-mono-code text-[11.5px] font-bold text-[#19243b]">
              &lt; {yelCm} cm
            </span>
          </div>
          <input
            type="range"
            min={Math.max(14, redCm + 4)}
            max={55}
            value={yelCm}
            onChange={(e) => onSetChip('yelCm', Number(e.target.value))}
            className="w-full accent-[#eab308] cursor-pointer"
          />
        </div>

        <div className="mt-2.5 pt-2 border-t border-[#e7dcc6] flex items-center justify-between text-[11px] text-[#433e36]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
            Green clear zone
          </span>
          <span className="font-mono-code font-semibold">&ge; {yelCm} cm</span>
        </div>

        <button
          type="button"
          onClick={() => onZoomToPart('traffic')}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[#dfd2ba] bg-white hover:bg-[#f4eddd] font-display text-[11px] font-bold tracking-[0.06em] text-[#19243b] cursor-pointer"
        >
          <Focus className="w-3.5 h-3.5 text-[#1fb5b0]" />
          {strings.controls.zoomToIt}
        </button>
      </FloatingPanelShell>
    );
  }

  /* ==================== BOTTOM-LEFT INLINE BAR / LAUNCHERS ==================== */
  let bottomLeftBar: React.ReactNode = null;

  if (lessonId === 2) {
    const pal = LED_PALETTE[interaction.ledColorIndex % LED_PALETTE.length];
    const res = RESISTOR_VALUES[interaction.resistorIndex % RESISTOR_VALUES.length];
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[11.5px] select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.94)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <button
          type="button"
          onClick={onCycleLed}
          className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-[#f4eddd] hover:bg-[#ebe1ca] font-semibold text-[#19243b] cursor-pointer"
        >
          <span className="w-2.5 h-2.5 rounded-full border border-[#19243b]/30" style={{ backgroundColor: pal.hex }} />
          LED: {pal.name}
        </button>
        <button
          type="button"
          onClick={onCycleResistor}
          className="px-2 py-1 rounded-lg bg-[#f4eddd] hover:bg-[#ebe1ca] font-mono-code font-semibold text-[#19243b] cursor-pointer"
        >
          R: {res.label}
        </button>
      </div>
    );
  } else if (lessonId === 3) {
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-1 p-1 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <button
          type="button"
          onClick={() => onSetButtonToggleMode(false)}
          className={`px-3 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
            !interaction.buttonToggleMode
              ? 'bg-[#19243b] text-white'
              : 'text-[#5d574c] hover:text-[#19243b]'
          }`}
        >
          {strings.controls.holdMode}
        </button>
        <button
          type="button"
          onClick={() => onSetButtonToggleMode(true)}
          className={`px-3 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
            interaction.buttonToggleMode
              ? 'bg-[#19243b] text-white'
              : 'text-[#5d574c] hover:text-[#19243b]'
          }`}
        >
          {strings.controls.toggleMode}
        </button>
      </div>
    );
  } else if (lessonId === 5 && activePanel !== 'rgb') {
    bottomLeftBar = (
      <button
        type="button"
        onClick={() => onOpenPanel('rgb')}
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11.5px] font-semibold text-[#19243b] bg-[#fffdf8]/95 border-[#dfd2ba] hover:bg-white shadow-xs cursor-pointer"
      >
        <span
          className="w-3 h-3 rounded-full border border-[#19243b]/30"
          style={{
            backgroundColor: `rgb(${chips.red ?? 170}, ${chips.green ?? 40}, ${chips.blue ?? 255})`,
          }}
        />
        Open Colour Mixer
      </button>
    );
  } else if (lessonId === 7 && activePanel !== 'obstacle') {
    bottomLeftBar = (
      <button
        type="button"
        onClick={() => onOpenPanel('obstacle')}
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11.5px] font-semibold text-[#19243b] bg-[#fffdf8]/95 border-[#dfd2ba] hover:bg-white shadow-xs cursor-pointer"
      >
        <span className="font-mono-code text-[#158f8b] font-bold">
          {interaction.obstacleDistanceCm} cm
        </span>
        Obstacle Controls
      </button>
    );
  } else if (lessonId === 8) {
    const activeHz = chips.freqHz ?? 440;
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {!interaction.buzzerMelodyMode && (
          <button
            type="button"
            onPointerDown={() => onSetButtonDown(true)}
            onPointerUp={() => onSetButtonDown(false)}
            onPointerLeave={() => onSetButtonDown(false)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
              interaction.buzzerButtonPressed
                ? 'bg-[#8b5cf6] text-white'
                : 'bg-[#19243b] text-white hover:bg-[#2a3959]'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Hold to Play
          </button>
        )}
        <button
          type="button"
          onClick={onToggleBuzzerMelody}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
            interaction.buzzerMelodyMode
              ? 'bg-[#8b5cf6] text-white'
              : 'bg-[#f4eddd] text-[#19243b] hover:bg-[#ebe1ca]'
          }`}
        >
          <Music className="w-3.5 h-3.5" />
          {interaction.buzzerMelodyMode ? 'Melody Mode' : 'Single Tone'}
        </button>
        {!interaction.buzzerMelodyMode && (
          <>
            <div className="w-px h-4 bg-[#dfd2ba] mx-0.5" />
            {BUZZER_NOTES.map((n) => (
              <button
                key={n.note}
                type="button"
                onClick={() => onSetChip('freqHz', n.hz)}
                className={`px-2 py-0.5 rounded-md font-mono-code text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeHz === n.hz
                    ? 'bg-[#ede9fe] text-[#6d28d9] border border-[#c4b5fd]'
                    : 'text-[#5d574c] hover:bg-[#f1e9d6]'
                }`}
              >
                {n.note}
              </button>
            ))}
          </>
        )}
      </div>
    );
  } else if (lessonId === 9) {
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#7c7364] mr-1">
          KEYS A–G
        </span>
        {PIANO_NOTES.map((n, idx) => {
          const isDown = Boolean(interaction.pianoKeysDown[idx]);
          return (
            <button
              key={n.note}
              type="button"
              onPointerDown={() => onPianoKey(idx, true)}
              onPointerUp={() => onPianoKey(idx, false)}
              onPointerLeave={() => {
                if (isDown) onPianoKey(idx, false);
              }}
              className="flex flex-col items-center px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-transform cursor-pointer"
              style={{
                backgroundColor: isDown ? n.top : '#ffffff',
                borderColor: isDown ? '#19243b' : '#dfd2ba',
                color: isDown ? '#ffffff' : '#19243b',
                transform: isDown ? 'translateY(1px)' : 'none',
              }}
            >
              <span>{n.note}</span>
              <span className="font-mono-code text-[9px] opacity-75">{n.keyLabel}</span>
            </button>
          );
        })}
      </div>
    );
  } else if (lessonId === 10) {
    const duty = pins.D6.pwm ?? (pins.D6.digital ? 255 : 0);
    const rpm = motorRpm(duty);
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[#f1e9d6] border border-[#e3d7c0]">
          {(
            [
              { id: 'ramp', label: 'Ramp' },
              { id: 'steady', label: 'Steady' },
              { id: 'pulse', label: 'Pulse' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSetMotorRampMode(m.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                interaction.motorRampMode === m.id
                  ? 'bg-[#19243b] text-white'
                  : 'text-[#5d574c] hover:text-[#19243b]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="font-mono-code text-[11.5px] font-bold text-[#ea580c]">
          {rpm} RPM
        </span>
      </div>
    );
  } else if (lessonId === 11) {
    const warm = interaction.tempC >= (chips.hotC ?? 35);
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2.5 px-3 py-1.5 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <Flame className={`w-4 h-4 ${warm ? 'text-[#ef4444]' : 'text-[#f59e0b]'}`} />
        <span className="font-mono-code text-[12px] font-bold text-[#19243b] w-14">
          {interaction.tempC.toFixed(1)} °C
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round((1 - interaction.dryerDistance) * 100)}
          onChange={(e) => onSetDryerDistance(1 - Number(e.target.value) / 100)}
          className="w-28 accent-[#ef4444] cursor-pointer"
          aria-label="Hair dryer heat proximity"
        />
        <span className="text-[11px] text-[#6d665a]">Heat</span>
      </div>
    );
  } else if (lessonId === 12 && activePanel !== 'servo') {
    const liveAngle =
      interaction.servoAutoSweep && pins.D9.servoAngle !== null
        ? pins.D9.servoAngle
        : interaction.servoAngleManual;
    bottomLeftBar = (
      <button
        type="button"
        onClick={() => onOpenPanel('servo')}
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[11.5px] font-semibold text-[#19243b] bg-[#fffdf8]/95 border-[#dfd2ba] hover:bg-white shadow-xs cursor-pointer"
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-[#1fb5b0]" />
        <span className="font-mono-code text-[#158f8b] font-bold">{Math.round(liveAngle)}°</span>
        Servo Controls
      </button>
    );
  } else if (lessonId === 13) {
    bottomLeftBar = (
      <div className="absolute bottom-14 left-3 z-20 flex items-center gap-2 select-none">
        <button
          type="button"
          onPointerDown={() => onSetButtonDown(true)}
          onPointerUp={() => onSetButtonDown(false)}
          onPointerLeave={() => onSetButtonDown(false)}
          className={`px-3 py-1.5 rounded-xl border text-[11.5px] font-bold transition-colors cursor-pointer ${
            interaction.wheelSpinPressed
              ? 'bg-[#1fb5b0] text-white border-[#158f8b]'
              : 'bg-[#19243b] text-white border-[#19243b] hover:bg-[#2a3959]'
          }`}
        >
          Spin Wheel!
        </button>
        {activePanel !== 'wheel' && (
          <button
            type="button"
            onClick={() => onOpenPanel('wheel')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11.5px] font-semibold text-[#19243b] bg-[#fffdf8]/95 border-[#dfd2ba] hover:bg-white shadow-xs cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1fb5b0]" />
            Motor Tuning
          </button>
        )}
      </div>
    );
  } else if (lessonId === 14) {
    const pouring = interaction.jugDistance < 0.38;
    const dry = interaction.soilMoisturePct < 35;
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-2.5 px-3 py-1.5 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <Droplets className={`w-4 h-4 ${dry ? 'text-[#d97706]' : 'text-[#0284c7]'}`} />
        <span className="font-mono-code text-[12px] font-bold text-[#19243b] w-11">
          {Math.round(interaction.soilMoisturePct)}%
        </span>
        <button
          type="button"
          onPointerDown={() => onSetJugDistance(0.15)}
          onPointerUp={() => onSetJugDistance(0.85)}
          onPointerLeave={() => onSetJugDistance(0.85)}
          className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${
            pouring
              ? 'bg-[#0284c7] text-white'
              : 'bg-[#19243b] text-white hover:bg-[#2a3959]'
          }`}
        >
          {pouring ? 'Pouring...' : 'Hold to Water'}
        </button>
      </div>
    );
  } else if (lessonId === 15) {
    bottomLeftBar = (
      <div
        className="absolute bottom-14 left-3 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border select-none"
        style={{
          backgroundColor: 'rgba(255, 253, 248, 0.95)',
          borderColor: 'var(--border-tan)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <span className="font-display text-[10px] font-bold tracking-[0.07em] text-[#7c7364] mr-0.5">
          WEIGHTS
        </span>
        {WEIGHT_LABELS.map((lbl, idx) => {
          const active = interaction.activeWeights[idx];
          return (
            <button
              key={lbl}
              type="button"
              onClick={() => onToggleWeight(idx as 0 | 1 | 2)}
              className={`px-2.5 py-1 rounded-lg font-mono-code text-[11px] font-bold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#f59e0b] text-white border-[#b45309]'
                  : 'bg-[#f4eddd] text-[#19243b] border-[#dfd2ba] hover:bg-[#ebe1ca]'
              }`}
            >
              {lbl}
            </button>
          );
        })}
        <div className="w-px h-4 bg-[#dfd2ba] mx-0.5" />
        <button
          type="button"
          onClick={onResetForcePeak}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#5d574c] hover:bg-[#f1e9d6] hover:text-[#19243b] cursor-pointer"
          title="Reset peak needle and bell"
        >
          <RotateCcw className="w-3 h-3" />
          Reset Best
        </button>
      </div>
    );
  } else if (lessonId === 16) {
    bottomLeftBar = (
      <div className="absolute bottom-14 left-3 z-20 flex items-center gap-2 select-none">
        {activePanel !== 'obstacle' && (
          <button
            type="button"
            onClick={() => onOpenPanel('obstacle')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11.5px] font-semibold text-[#19243b] bg-[#fffdf8]/95 border-[#dfd2ba] hover:bg-white shadow-xs cursor-pointer"
          >
            <span className="font-mono-code text-[#158f8b] font-bold">
              {interaction.obstacleDistanceCm} cm
            </span>
            Car Controls
          </button>
        )}
        {activePanel !== 'traffic' && (
          <button
            type="button"
            onClick={() => onOpenPanel('traffic')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11.5px] font-semibold text-[#19243b] bg-[#fffdf8]/95 border-[#dfd2ba] hover:bg-white shadow-xs cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#1fb5b0]" />
            Thresholds
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {topLeftPanel}
      {bottomLeftBar}
    </>
  );
};
