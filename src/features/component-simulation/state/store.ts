import { useCallback, useEffect, useRef, useState } from 'react';
import { LESSONS_BY_ID } from '../data/lessons';
import {
  Lang,
  MotorRampMode,
  ObstacleKind,
  PinMap,
  SimInteractionState,
  StepperVisualState,
} from '../data/types';
import { PIANO_NOTES } from '../scene/parts/AdvancedParts';
import { createInitialPins } from '../sim/pins';
import { ArduinoRuntime, SerialEntry } from '../sim/runtime';

const STORAGE_KEY = 'circuitlab_state_v1';

const LESSON_08_MELODY_CODE = `const int BUZZER = 8;
const int melody[] = {262, 294, 330, 392, 523};

void setup() {
  Serial.begin(9600);
  pinMode(BUZZER, OUTPUT);
}

void loop() {
  for (int i = 0; i < 5; i++) {
    tone(BUZZER, melody[i]);
    Serial.print("Melody note ");
    Serial.print(melody[i]);
    Serial.println(" Hz");
    delay({{freqHz:260}});
  }
  noTone(BUZZER);
  delay(600);
}`;

const MOTOR_CODES: Record<MotorRampMode, string> = {
  ramp: `const int MOTOR = 6; // PWM pin

void setup() {
  Serial.begin(9600);
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  analogWrite(MOTOR, {{lowSpeed:90}});
  Serial.println("analogWrite(6, 90)");
  delay(1500);

  analogWrite(MOTOR, {{midSpeed:180}});
  Serial.println("analogWrite(6, 180)");
  delay(1500);

  analogWrite(MOTOR, {{maxSpeed:255}});
  Serial.println("analogWrite(6, 255)");
  delay(1500);

  analogWrite(MOTOR, 0);
  Serial.println("analogWrite(6, 0)");
  delay(1200);
}`,
  steady: `const int MOTOR = 6; // Steady speed mode

void setup() {
  Serial.begin(9600);
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  analogWrite(MOTOR, {{maxSpeed:220}});
  Serial.println("Steady analogWrite(6, 220)");
  delay(1000);
}`,
  pulse: `const int MOTOR = 6; // Pulse mode

void setup() {
  Serial.begin(9600);
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  analogWrite(MOTOR, {{maxSpeed:255}});
  Serial.println("Pulse ON (255)");
  delay(700);
  analogWrite(MOTOR, 0);
  Serial.println("Pulse OFF (0)");
  delay(700);
}`,
};

interface PersistedState {
  done: number[];
  lang: Lang;
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { done: [], lang: 'en' };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      done: Array.isArray(parsed.done) ? parsed.done.filter((n) => typeof n === 'number') : [],
      lang: parsed.lang === 'bn' ? 'bn' : 'en',
    };
  } catch {
    return { done: [], lang: 'en' };
  }
}

function savePersisted(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
  rotStep: 0 | 1 | 2 | 3;
}

export type ActivePanelKind = null | 'schematic' | 'rgb' | 'obstacle' | 'servo' | 'wheel' | 'traffic';

export function useWorkbenchStore() {
  const initial = loadPersisted();

  const [lessonId, setLessonIdState] = useState<number>(1);
  const [doneLessons, setDoneLessons] = useState<number[]>(initial.done);
  const [lang, setLangState] = useState<Lang>(initial.lang);

  const [ranSet, setRanSet] = useState<Record<number, boolean>>({});
  const [interactedSet, setInteractedSet] = useState<Record<number, boolean>>({});

  const [codeByLesson, setCodeByLesson] = useState<Record<number, string>>({});
  const [chipsByLesson, setChipsByLesson] = useState<Record<number, Record<string, number>>>({});

  const [phase, setPhase] = useState<'idle' | 'compiling' | 'running'>('idle');
  const [pins, setPins] = useState<PinMap>(() => createInitialPins());
  const [stepper, setStepper] = useState<StepperVisualState>({ steps: 0, activeCoil: -1, moving: false });
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [serialLog, setSerialLog] = useState<SerialEntry[]>([]);
  const [serialOpen, setSerialOpen] = useState<boolean>(false);
  const [txActive, setTxActive] = useState<boolean>(false);

  const [view, setView] = useState<ViewState>({ zoom: 1, panX: 0, panY: 0, rotStep: 0 });
  const [showCallouts, setShowCallouts] = useState<boolean>(true);
  const [showLiveOverlay, setShowLiveOverlay] = useState<boolean>(true);
  const [activePanel, setActivePanel] = useState<ActivePanelKind>(null);

  const [interaction, setInteraction] = useState<SimInteractionState>({
    ledColorIndex: 0,
    resistorIndex: 0,
    buttonPressed: false,
    buttonToggleMode: false,
    buttonLatched: false,
    potAngle: 0.61,
    rgbOverride: null,
    obstacleKind: 'car',
    obstacleDistanceCm: 29,
    obstacleAutoDrive: false,
    buzzerButtonPressed: false,
    buzzerMelodyMode: false,
    pianoKeysDown: [false, false, false, false, false],
    motorRampMode: 'ramp',
    dryerDistance: 0.78,
    tempC: 22,
    servoAngleManual: 90,
    servoAutoSweep: true,
    wheelSpinPressed: false,
    wheelRpm: 24,
    wheelAccel: 1200,
    wheelExtraTurns: 2,
    wheelDirection: 1,
    jugDistance: 0.85,
    soilMoisturePct: 48,
    fsrDragForce: 0,
    activeWeights: [false, false, false],
    forceResetCounter: 0,
    soundMuted: false,
  });

  const lesson = LESSONS_BY_ID[lessonId] ?? LESSONS_BY_ID[1];
  const currentCode = codeByLesson[lesson.id] ?? lesson.code;

  const currentChips: Record<string, number> = (() => {
    const defaults: Record<string, number> = {};
    for (const c of lesson.chips) defaults[c.id] = c.defaultValue;
    return { ...defaults, ...(chipsByLesson[lesson.id] ?? {}) };
  })();

  const chipsRef = useRef<Record<string, number>>(currentChips);
  chipsRef.current = currentChips;

  const interactionRef = useRef<SimInteractionState>(interaction);
  interactionRef.current = interaction;

  const runtimeRef = useRef<ArduinoRuntime | null>(null);
  if (!runtimeRef.current) {
    runtimeRef.current = new ArduinoRuntime(
      () => chipsRef.current,
      () => interactionRef.current
    );
  }

  useEffect(() => {
    savePersisted({ done: doneLessons, lang });
  }, [doneLessons, lang]);

  const checkComplete = useCallback((id: number, ran: boolean, interacted: boolean) => {
    const target = LESSONS_BY_ID[id];
    if (!target) return;
    const qualifies = target.completeWhen === 'run' ? ran : ran && interacted;
    if (qualifies) {
      setDoneLessons((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  }, []);

  const markInteracted = useCallback(
    (id: number) => {
      setInteractedSet((prev) => {
        if (prev[id]) return prev;
        const next = { ...prev, [id]: true };
        checkComplete(id, Boolean(ranSet[id]), true);
        return next;
      });
    },
    [checkComplete, ranSet]
  );

  const txTimerRef = useRef<number | null>(null);
  const triggerTxPulse = useCallback(() => {
    setTxActive(true);
    if (txTimerRef.current) window.clearTimeout(txTimerRef.current);
    txTimerRef.current = window.setTimeout(() => setTxActive(false), 120);
  }, []);

  const stopSketch = useCallback(() => {
    runtimeRef.current?.stop({
      onPinsChange: setPins,
      onStepperChange: setStepper,
      onActiveLine: setActiveLine,
      onSerial: () => {},
      onTxPulse: () => {},
      onPhaseChange: setPhase,
    });
  }, []);

  const runSketchWithCode = useCallback(
    (codeOverride?: string) => {
      runtimeRef.current?.unlockAudio();
      setSerialLog([]);
      setSerialOpen(true);
      setRanSet((prev) => {
        const next = { ...prev, [lesson.id]: true };
        checkComplete(lesson.id, true, Boolean(interactedSet[lesson.id]));
        return next;
      });

      runtimeRef.current?.start(lesson.id, codeOverride ?? currentCode, {
        onPinsChange: setPins,
        onStepperChange: setStepper,
        onActiveLine: setActiveLine,
        onSerial: (entry) => {
          setSerialLog((prev) => {
            const next = [...prev, entry];
            return next.length > 200 ? next.slice(next.length - 200) : next;
          });
        },
        onTxPulse: triggerTxPulse,
        onPhaseChange: setPhase,
      });
    },
    [checkComplete, currentCode, interactedSet, lesson.id, triggerTxPulse]
  );

  const runSketch = useCallback(() => runSketchWithCode(), [runSketchWithCode]);

  // Smooth camera glide animation for "Zoom to it" and "Reset view"
  const camAnimRef = useRef<number>(0);
  const animateViewTo = useCallback((target: Partial<ViewState>) => {
    cancelAnimationFrame(camAnimRef.current);
    const startMs = performance.now();
    const duration = 380;
    setView((startView) => {
      const dest: ViewState = {
        zoom: target.zoom ?? startView.zoom,
        panX: target.panX ?? startView.panX,
        panY: target.panY ?? startView.panY,
        rotStep: target.rotStep ?? startView.rotStep,
      };
      const tick = (now: number) => {
        const raw = Math.min(1, (now - startMs) / duration);
        const ease = 1 - Math.pow(1 - raw, 3);
        setView({
          zoom: Number((startView.zoom + (dest.zoom - startView.zoom) * ease).toFixed(3)),
          panX: startView.panX + (dest.panX - startView.panX) * ease,
          panY: startView.panY + (dest.panY - startView.panY) * ease,
          rotStep: dest.rotStep,
        });
        if (raw < 1) camAnimRef.current = requestAnimationFrame(tick);
      };
      camAnimRef.current = requestAnimationFrame(tick);
      return startView;
    });
  }, []);

  const selectLesson = useCallback(
    (id: number) => {
      if (!LESSONS_BY_ID[id]) return;
      stopSketch();
      setLessonIdState(id);
      setSerialOpen(false);
      setSerialLog([]);
      setActivePanel(null);
      setView({ zoom: 1, panX: 0, panY: 0, rotStep: 0 });
    },
    [stopSketch]
  );

  const updateCode = useCallback(
    (newCode: string) => {
      setCodeByLesson((prev) => ({ ...prev, [lesson.id]: newCode }));
    },
    [lesson.id]
  );

  const updateChip = useCallback(
    (chipId: string, value: number) => {
      setChipsByLesson((prev) => ({
        ...prev,
        [lesson.id]: { ...(prev[lesson.id] ?? {}), [chipId]: value },
      }));
      markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const resetLessonCode = useCallback(() => {
    setCodeByLesson((prev) => {
      const next = { ...prev };
      delete next[lesson.id];
      return next;
    });
    setChipsByLesson((prev) => {
      const next = { ...prev };
      delete next[lesson.id];
      return next;
    });
  }, [lesson.id]);

  // Auto-drive car in Lessons 7 & 16
  useEffect(() => {
    if ((lesson.id !== 7 && lesson.id !== 16) || phase !== 'running' || !interaction.obstacleAutoDrive) {
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const cm = Math.round(30 + Math.sin(t * 1.25) * 23);
      setInteraction((prev) => ({ ...prev, obstacleDistanceCm: cm }));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [lesson.id, phase, interaction.obstacleAutoDrive]);

  // Thermal physics loop for Lesson 11 (heats near hair dryer, cools toward 22 °C when far)
  useEffect(() => {
    if (lesson.id !== 11) return;
    const id = window.setInterval(() => {
      setInteraction((prev) => {
        const targetC = 22 + Math.pow(1 - prev.dryerDistance, 1.55) * 48;
        const delta = (targetC - prev.tempC) * 0.16;
        if (Math.abs(delta) < 0.08) return prev;
        return { ...prev, tempC: Number((prev.tempC + delta).toFixed(1)) };
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [lesson.id]);

  // Moisture physics loop for Lesson 14 (waters when jug is over pot, slowly evaporates otherwise)
  useEffect(() => {
    if (lesson.id !== 14) return;
    const id = window.setInterval(() => {
      setInteraction((prev) => {
        const pouring = prev.jugDistance < 0.38;
        const next = pouring
          ? Math.min(100, prev.soilMoisturePct + 3.2)
          : Math.max(8, prev.soilMoisturePct - 0.35);
        if (Math.abs(next - prev.soilMoisturePct) < 0.05) return prev;
        return { ...prev, soilMoisturePct: Number(next.toFixed(1)) };
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [lesson.id]);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(camAnimRef.current);
      runtimeRef.current?.stop();
    };
  }, []);

  /* ========== Per-lesson interactive handlers ========== */
  const cycleLedColor = useCallback(() => {
    setInteraction((prev) => ({ ...prev, ledColorIndex: (prev.ledColorIndex + 1) % 5 }));
    markInteracted(lesson.id);
  }, [lesson.id, markInteracted]);

  const cycleResistor = useCallback(() => {
    setInteraction((prev) => ({ ...prev, resistorIndex: (prev.resistorIndex + 1) % 4 }));
    markInteracted(lesson.id);
  }, [lesson.id, markInteracted]);

  const setButtonDown = useCallback(
    (down: boolean) => {
      runtimeRef.current?.unlockAudio();
      if (lesson.id === 8) {
        setInteraction((prev) => ({ ...prev, buzzerButtonPressed: down }));
        if (down) markInteracted(8);
        return;
      }
      if (lesson.id === 13) {
        setInteraction((prev) => ({ ...prev, wheelSpinPressed: down }));
        if (down) markInteracted(13);
        return;
      }
      setInteraction((prev) => {
        if (prev.buttonToggleMode) {
          return down
            ? { ...prev, buttonPressed: true, buttonLatched: !prev.buttonLatched }
            : { ...prev, buttonPressed: false };
        }
        return { ...prev, buttonPressed: down };
      });
      if (down) markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const toggleBuzzerMelody = useCallback(() => {
    const nextMelody = !interactionRef.current.buzzerMelodyMode;
    setInteraction((prev) => ({ ...prev, buzzerMelodyMode: nextMelody }));
    const nextCode = nextMelody ? LESSON_08_MELODY_CODE : LESSONS_BY_ID[8].code;
    setCodeByLesson((prev) => ({ ...prev, 8: nextCode }));
    markInteracted(8);
    if (phase === 'running') {
      runSketchWithCode(nextCode);
    }
  }, [markInteracted, phase, runSketchWithCode]);

  const setPianoKey = useCallback(
    (idx: number, down: boolean) => {
      runtimeRef.current?.unlockAudio();
      setInteraction((prev) => {
        const next = [...prev.pianoKeysDown];
        next[idx] = down;
        return { ...prev, pianoKeysDown: next };
      });
      if (down) {
        markInteracted(9);
        if (phase !== 'running') {
          runtimeRef.current?.previewTone(PIANO_NOTES[idx]?.freq ?? 262, interactionRef.current.soundMuted);
        }
      } else if (phase !== 'running') {
        runtimeRef.current?.stopPreviewTone();
      }
    },
    [markInteracted, phase]
  );

  const setMotorRampMode = useCallback(
    (mode: MotorRampMode) => {
      setInteraction((prev) => ({ ...prev, motorRampMode: mode }));
      const nextCode = MOTOR_CODES[mode];
      setCodeByLesson((prev) => ({ ...prev, 10: nextCode }));
      markInteracted(10);
      if (phase === 'running') {
        runSketchWithCode(nextCode);
      }
    },
    [markInteracted, phase, runSketchWithCode]
  );

  const cycleMotorRamp = useCallback(() => {
    const order: MotorRampMode[] = ['ramp', 'steady', 'pulse'];
    const cur = order.indexOf(interactionRef.current.motorRampMode);
    setMotorRampMode(order[(cur + 1) % order.length]);
  }, [setMotorRampMode]);

  const setDryerDistance = useCallback(
    (d: number) => {
      const clamped = Math.max(0, Math.min(1, d));
      setInteraction((prev) => ({ ...prev, dryerDistance: clamped }));
      markInteracted(11);
    },
    [markInteracted]
  );

  const setServoAngleManual = useCallback(
    (deg: number) => {
      const clamped = Math.max(0, Math.min(180, Math.round(deg)));
      setInteraction((prev) => ({ ...prev, servoAngleManual: clamped, servoAutoSweep: false }));
      markInteracted(12);
    },
    [markInteracted]
  );

  const setServoAutoSweep = useCallback(
    (auto: boolean) => {
      setInteraction((prev) => ({ ...prev, servoAutoSweep: auto }));
      markInteracted(12);
    },
    [markInteracted]
  );

  const setWheelSetting = useCallback(
    (patch: Partial<Pick<SimInteractionState, 'wheelRpm' | 'wheelAccel' | 'wheelExtraTurns' | 'wheelDirection'>>) => {
      setInteraction((prev) => ({ ...prev, ...patch }));
      if (patch.wheelRpm !== undefined) updateChip('rpm', patch.wheelRpm);
      if (patch.wheelAccel !== undefined) updateChip('accel', patch.wheelAccel);
      if (patch.wheelExtraTurns !== undefined) updateChip('turns', patch.wheelExtraTurns);
      markInteracted(13);
    },
    [markInteracted, updateChip]
  );

  const setJugDistance = useCallback(
    (d: number) => {
      const clamped = Math.max(0, Math.min(1, d));
      setInteraction((prev) => ({ ...prev, jugDistance: clamped }));
      markInteracted(14);
    },
    [markInteracted]
  );

  const setFsrDragForce = useCallback(
    (force: number) => {
      const clamped = Math.max(0, Math.min(1, force));
      setInteraction((prev) => ({ ...prev, fsrDragForce: clamped }));
      if (clamped > 0.05) markInteracted(15);
    },
    [markInteracted]
  );

  const toggleWeight = useCallback(
    (idx: 0 | 1 | 2) => {
      setInteraction((prev) => {
        const next: [boolean, boolean, boolean] = [...prev.activeWeights];
        next[idx] = !next[idx];
        return { ...prev, activeWeights: next };
      });
      markInteracted(15);
    },
    [markInteracted]
  );

  const resetForcePeak = useCallback(() => {
    setInteraction((prev) => ({
      ...prev,
      fsrDragForce: 0,
      activeWeights: [false, false, false],
      forceResetCounter: prev.forceResetCounter + 1,
    }));
    if (phase === 'running') {
      runSketch();
    }
  }, [phase, runSketch]);

  const setButtonToggleMode = useCallback(
    (toggle: boolean) => {
      setInteraction((prev) => ({
        ...prev,
        buttonToggleMode: toggle,
        buttonLatched: false,
        buttonPressed: false,
      }));
      markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const setPotAngle = useCallback(
    (angle: number) => {
      setInteraction((prev) => ({ ...prev, potAngle: Math.max(0, Math.min(1, angle)) }));
      markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const setRgbChannel = useCallback(
    (channel: 'red' | 'green' | 'blue', value: number) => {
      updateChip(channel, Math.max(0, Math.min(255, Math.round(value))));
    },
    [updateChip]
  );

  const setObstacleKind = useCallback(
    (kind: ObstacleKind) => {
      setInteraction((prev) => ({ ...prev, obstacleKind: kind }));
      markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const setObstacleDistance = useCallback(
    (cm: number) => {
      setInteraction((prev) => ({ ...prev, obstacleDistanceCm: Math.max(5, Math.min(60, Math.round(cm))) }));
      markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const setObstacleAutoDrive = useCallback(
    (enabled: boolean) => {
      setInteraction((prev) => ({ ...prev, obstacleAutoDrive: enabled }));
      markInteracted(lesson.id);
    },
    [lesson.id, markInteracted]
  );

  const setSoundMuted = useCallback((muted: boolean) => {
    setInteraction((prev) => ({ ...prev, soundMuted: muted }));
    runtimeRef.current?.syncMute(muted);
  }, []);

  const zoomBy = useCallback((delta: number) => {
    setView((v) => ({
      ...v,
      zoom: Math.max(0.6, Math.min(2.0, Number((v.zoom + delta).toFixed(2)))),
    }));
  }, []);

  const rotateBy = useCallback((dir: -1 | 1) => {
    setView((v) => ({
      ...v,
      rotStep: ((((v.rotStep + dir) % 4) + 4) % 4) as 0 | 1 | 2 | 3,
    }));
  }, []);

  const resetView = useCallback(() => {
    animateViewTo({ zoom: 1, panX: 0, panY: 0, rotStep: 0 });
  }, [animateViewTo]);

  const zoomToPart = useCallback(
    (part: 'obstacle' | 'servo' | 'wheel' | 'traffic') => {
      if (part === 'obstacle') animateViewTo({ zoom: 1.48, panX: -65, panY: -70 });
      else if (part === 'servo') animateViewTo({ zoom: 1.52, panX: -125, panY: 20 });
      else if (part === 'wheel') animateViewTo({ zoom: 1.46, panX: -95, panY: -85 });
      else if (part === 'traffic') animateViewTo({ zoom: 1.5, panX: -155, panY: -10 });
    },
    [animateViewTo]
  );

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'bn' : 'en'));
  }, []);

  const resetProgress = useCallback(() => {
    setDoneLessons([]);
    setRanSet({});
    setInteractedSet({});
  }, []);

  return {
    lesson,
    lessonId,
    selectLesson,
    doneLessons,
    resetProgress,
    lang,
    toggleLang,
    currentCode,
    updateCode,
    resetLessonCode,
    currentChips,
    updateChip,
    phase,
    pins,
    stepper,
    activeLine,
    serialLog,
    serialOpen,
    setSerialOpen,
    clearSerial: () => setSerialLog([]),
    txActive,
    runSketch,
    stopSketch,
    view,
    setView,
    zoomBy,
    rotateBy,
    resetView,
    zoomToPart,
    showCallouts,
    setShowCallouts,
    showLiveOverlay,
    setShowLiveOverlay,
    activePanel,
    setActivePanel,
    interaction,
    markInteracted,
    cycleLedColor,
    cycleResistor,
    setButtonDown,
    setButtonToggleMode,
    setPotAngle,
    setRgbChannel,
    setObstacleKind,
    setObstacleDistance,
    setObstacleAutoDrive,
    toggleBuzzerMelody,
    setPianoKey,
    setMotorRampMode,
    cycleMotorRamp,
    setDryerDistance,
    setServoAngleManual,
    setServoAutoSweep,
    setWheelSetting,
    setJugDistance,
    setFsrDragForce,
    toggleWeight,
    resetForcePeak,
    setSoundMuted,
  };
}
