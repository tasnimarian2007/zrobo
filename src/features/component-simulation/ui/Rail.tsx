import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Globe,
  Home,
  PlaySquare,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { UiStrings } from '../data/i18n';
import { LESSON_CATALOG } from '../data/lessons';
import { Lang } from '../data/types';
import { LessonThumbnail } from '../scene/parts/Thumbnails';

export type RailModalKind = null | 'lessons' | 'components' | 'guide' | 'settings';

interface RailProps {
  strings: UiStrings;
  lang: Lang;
  onToggleLang: () => void;
  expanded: boolean;
  onToggleExpand: () => void;
  activeLessonId: number;
  doneLessons: number[];
  onSelectLesson: (id: number) => void;
  activeModal: RailModalKind;
  onOpenModal: (m: RailModalKind) => void;
  soundMuted: boolean;
  onToggleMute: (muted: boolean) => void;
  showCallouts: boolean;
  onToggleCallouts: (v: boolean) => void;
  showLiveOverlay: boolean;
  onToggleLiveOverlay: (v: boolean) => void;
  onResetProgress: () => void;
}

const KIT_COMPONENTS = [
  { key: 'meet', name: 'Uno R3 Board', spec: 'ATmega328P · 16 MHz · 14 Digital / 6 Analog pins', desc: 'The programmable microcontroller heart of every circuit.' },
  { key: 'blink', name: '5mm LED', spec: '2.0 V forward · 20 mA max', desc: 'Light-emitting diode; always pair with a series resistor.' },
  { key: 'button', name: '12mm Tactile Button', spec: 'SPST momentary switch', desc: 'Connects two legs while pressed; pair with a 10 kΩ pull-down resistor.' },
  { key: 'knob', name: '10 kΩ Potentiometer', spec: '270° rotary voltage divider', desc: 'Outputs a smooth 0–5 V analog voltage read as 0–1023.' },
  { key: 'rgb', name: 'RGB LED (Common Cathode)', spec: '4 pins · 3 PWM channels', desc: 'Blends red, green, and blue light inside a frosted lens.' },
  { key: 'sonar', name: 'HC-SR04 Ultrasonic Sensor', spec: '40 kHz · 2–400 cm range', desc: 'Times ultrasound echo pulses (≈ 58 µs per centimetre).' },
  { key: 'sound', name: 'Passive Piezo Buzzer', spec: '31 Hz – 65 kHz square wave', desc: 'Vibrates a ceramic element to play musical tones via tone().' },
  { key: 'motor', name: 'DC Motor + TIP120 Transistor', spec: '5 V PWM · 1 kΩ base resistor', desc: 'Transistor switches higher motor current safely from a single PWM pin.' },
  { key: 'heat', name: 'TMP36 Temperature Sensor', spec: '10 mV / °C · 500 mV @ 0 °C', desc: 'Outputs an analog voltage proportional to ambient temperature.' },
  { key: 'servo', name: 'SG90 Micro Servo', spec: '0°–180° · 50 Hz PWM control', desc: 'Internal feedback gearhead moves its horn to an exact commanded angle.' },
  { key: 'wheel', name: '28BYJ-48 Stepper + ULN2003', spec: '2048 steps / rev · 4 coils', desc: 'Fires four coils in sequence for repeatable multi-turn angular positioning.' },
  { key: 'plant', name: 'Soil Moisture Probe', spec: 'Resistive fork · A0 analog', desc: 'Conductivity rises with water content so the board knows when to water.' },
  { key: 'force', name: 'FSR-402 Force Sensor', spec: 'Thin-film · 10 kΩ pull-down', desc: 'Resistance falls as you press harder, paired with a voltage divider on A0.' },
  { key: 'project', name: '3-Light Traffic Module', spec: 'Red / Yellow / Green · D2–D4', desc: 'Three indicator LEDs driven by distance thresholds for parking feedback.' },
];

export const Rail: React.FC<RailProps> = ({
  strings,
  lang,
  onToggleLang,
  expanded,
  onToggleExpand,
  activeLessonId,
  doneLessons,
  onSelectLesson,
  activeModal,
  onOpenModal,
  soundMuted,
  onToggleMute,
  showCallouts,
  onToggleCallouts,
  showLiveOverlay,
  onToggleLiveOverlay,
  onResetProgress,
}) => {
  const [resetToast, setResetToast] = useState(false);

  const navBtnClass = (active: boolean) =>
    `flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
      active
        ? 'bg-[#fcf9f2] text-[#19243b] shadow-xs border border-[#dfd2ba]'
        : 'text-[#4e4940] hover:bg-[#e5dac2] hover:text-[#19243b] border border-transparent'
    }`;

  return (
    <>
      <aside
        className="cl-rail flex flex-col justify-between py-3 px-2.5 border-r select-none z-20 transition-all duration-200"
        style={{
          width: expanded ? 184 : 64,
          backgroundColor: 'var(--bg-cream-deep)',
          borderColor: 'var(--border-tan)',
        }}
      >
        {/* Top Expand Toggle + Main Nav */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onToggleExpand}
            className="flex items-center justify-center w-10 h-9 rounded-xl border bg-[#f7f1e3] border-[#dcd0b8] text-[#19243b] hover:bg-white transition-colors cursor-pointer mb-2"
            title={expanded ? strings.rail.collapse : strings.rail.expand}
            aria-label={expanded ? strings.rail.collapse : strings.rail.expand}
          >
            {expanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenModal(null);
              onSelectLesson(1);
            }}
            className={navBtnClass(activeModal === null && activeLessonId === 1)}
            title={strings.rail.home}
          >
            <Home className="w-[18px] h-[18px] shrink-0" />
            {expanded && <span className="text-sm font-semibold">{strings.rail.home}</span>}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'lessons' ? null : 'lessons')}
            className={navBtnClass(activeModal === 'lessons')}
            title={strings.rail.lessons}
          >
            <BookOpen className="w-[18px] h-[18px] shrink-0" />
            {expanded && <span className="text-sm font-semibold">{strings.rail.lessons}</span>}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'components' ? null : 'components')}
            className={navBtnClass(activeModal === 'components')}
            title={strings.rail.components}
          >
            <Cpu className="w-[18px] h-[18px] shrink-0" />
            {expanded && <span className="text-sm font-semibold">{strings.rail.components}</span>}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'guide' ? null : 'guide')}
            className={navBtnClass(activeModal === 'guide')}
            title={strings.rail.guide}
          >
            <PlaySquare className="w-[18px] h-[18px] shrink-0" />
            {expanded && <span className="text-sm font-semibold">{strings.rail.guide}</span>}
          </button>

          <button
            type="button"
            onClick={() => onOpenModal(activeModal === 'settings' ? null : 'settings')}
            className={navBtnClass(activeModal === 'settings')}
            title={strings.rail.settings}
          >
            <Settings className="w-[18px] h-[18px] shrink-0" />
            {expanded && <span className="text-sm font-semibold">{strings.rail.settings}</span>}
          </button>
        </div>

        {/* Bottom Language Switcher (EN / BN) */}
        <div className="pt-2 border-t border-[#dcd0b8]">
          <button
            type="button"
            onClick={onToggleLang}
            className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl hover:bg-[#e5dac2] text-[#19243b] transition-colors cursor-pointer"
            title={`${strings.rail.language}: ${lang.toUpperCase()}`}
          >
            <div className="relative shrink-0">
              <Globe className="w-[18px] h-[18px]" />
              <span className="absolute -bottom-1 -right-2 px-1 rounded bg-[#19243b] text-[#faf6ec] font-mono-code text-[8px] font-bold leading-tight">
                {lang.toUpperCase()}
              </span>
            </div>
            {expanded && (
              <span className="text-xs font-semibold ml-1">
                {lang === 'en' ? 'English / বাংলা' : 'বাংলা / EN'}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Working Modals for Rail Actions */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#19243b]/35 p-4"
          onClick={() => onOpenModal(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[82vh] flex flex-col rounded-2xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-tan-strong)',
              boxShadow: 'var(--shadow-float)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#e4d8c1]">
              <h2 className="font-display font-bold text-base tracking-[0.06em] text-[#19243b] uppercase">
                {activeModal === 'lessons' && strings.rail.lessons}
                {activeModal === 'components' && strings.rail.components}
                {activeModal === 'guide' && strings.rail.guide}
                {activeModal === 'settings' && strings.settingsModal.title}
              </h2>
              <button
                type="button"
                onClick={() => onOpenModal(null)}
                className="p-1.5 rounded-lg text-[#5d574c] hover:bg-[#ece3cf] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {activeModal === 'lessons' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LESSON_CATALOG.map((item) => {
                    const isDone = doneLessons.includes(item.id);
                    const isActive = activeLessonId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={!item.available}
                        onClick={() => {
                          onSelectLesson(item.id);
                          onOpenModal(null);
                        }}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all ${
                          !item.available
                            ? 'opacity-50 cursor-not-allowed bg-[#f4eddd] border-[#e2d7c2]'
                            : isActive
                              ? 'bg-white border-[#1fb5b0] ring-1 ring-[#1fb5b0] cursor-pointer'
                              : 'bg-white border-[#dfd2ba] hover:border-[#1fb5b0] cursor-pointer'
                        }`}
                      >
                        <LessonThumbnail thumbKey={item.thumbKey} muted={!item.available} />
                        <div className="min-w-0 flex-1">
                          <div className="font-display text-xs font-bold text-[#19243b] truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[#7c7364]">
                            {!item.available
                              ? strings.comingSoon
                              : isDone
                                ? 'Completed'
                                : 'Interactive lab'}
                          </div>
                        </div>
                        {isDone && (
                          <span className="w-5 h-5 rounded-full bg-[#1fb5b0] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeModal === 'components' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {KIT_COMPONENTS.map((comp) => (
                    <div
                      key={comp.key}
                      className="flex items-start gap-3 p-3 rounded-xl bg-white border border-[#e3d7c0]"
                    >
                      <LessonThumbnail thumbKey={comp.key} />
                      <div className="min-w-0">
                        <div className="font-display text-xs font-bold text-[#19243b]">{comp.name}</div>
                        <div className="font-mono-code text-[10.5px] text-[#158f8b] mt-0.5">{comp.spec}</div>
                        <p className="text-xs text-[#5d574c] mt-1 leading-snug">{comp.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeModal === 'guide' && (
                <div className="space-y-3 text-sm text-[#433e36] leading-relaxed">
                  <div className="p-3.5 rounded-xl bg-white border border-[#e3d7c0]">
                    <div className="font-display text-xs font-bold text-[#19243b] mb-1">1. RUN & INSPECT LIVE SIGNALS</div>
                    Press the navy <strong>Play</strong> button in the editor to compile and upload the sketch. Watch the yellow active-line highlight, live Serial Monitor output, and animated teal signal badges along the jumper wires.
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#e3d7c0]">
                    <div className="font-display text-xs font-bold text-[#19243b] mb-1">2. EDIT HIGHLIGHTED NUMBER CHIPS LIVE</div>
                    Click any boxed number chip in the sketch (like delay timing, RGB channels, or buzzer Hz) to change its value — the running sketch picks up your new number immediately on the next loop.
                  </div>
                  <div className="p-3.5 rounded-xl bg-white border border-[#e3d7c0]">
                    <div className="font-display text-xs font-bold text-[#19243b] mb-1">3. INTERACT DIRECTLY WITH HARDWARE</div>
                    Click the LED or resistor in Lesson 2, press the button in Lessons 3 &amp; 8, drag the rotary knob in Lesson 4, open the colour mixer in Lesson 5, and drag the toy car in Lesson 7!
                  </div>
                </div>
              )}

              {activeModal === 'settings' && (
                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#e3d7c0] cursor-pointer">
                    <span className="flex items-center gap-2.5 text-sm font-medium text-[#19243b]">
                      {soundMuted ? <VolumeX className="w-4 h-4 text-[#d94343]" /> : <Volume2 className="w-4 h-4 text-[#1fb5b0]" />}
                      {strings.settingsModal.soundOutput}
                    </span>
                    <input
                      type="checkbox"
                      checked={!soundMuted}
                      onChange={(e) => onToggleMute(!e.target.checked)}
                      className="w-4 h-4 accent-[#1fb5b0]"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#e3d7c0] cursor-pointer">
                    <span className="text-sm font-medium text-[#19243b]">
                      {strings.settingsModal.showCallouts}
                    </span>
                    <input
                      type="checkbox"
                      checked={showCallouts}
                      onChange={(e) => onToggleCallouts(e.target.checked)}
                      className="w-4 h-4 accent-[#1fb5b0]"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#e3d7c0] cursor-pointer">
                    <span className="text-sm font-medium text-[#19243b]">
                      {strings.settingsModal.liveOverlay}
                    </span>
                    <input
                      type="checkbox"
                      checked={showLiveOverlay}
                      onChange={(e) => onToggleLiveOverlay(e.target.checked)}
                      className="w-4 h-4 accent-[#1fb5b0]"
                    />
                  </label>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setResetToast(true);
                        setTimeout(() => setResetToast(false), 2000);
                      }}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#e2c2c2] text-[#b93838] bg-[#fff5f5] hover:bg-[#fee2e2] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {strings.settingsModal.resetProgress}
                    </button>
                    {resetToast && (
                      <span className="text-xs font-semibold text-[#158f8b]">
                        {strings.settingsModal.resetDone}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
