import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lesson, PinMap, SimInteractionState, StepperVisualState } from '../data/types';
import { computeWireTelemetry } from '../sim/circuit';
import { forceNormToFsrAnalog } from '../sim/physics';
import { getPinLedBrightness } from '../sim/pins';
import { depthKey, IsoCamera, project, screenDeltaToWorld } from './iso';
import {
  DcMotorPart,
  dryerWorldPos,
  ForcePadPart,
  GoldWeightsPart,
  HairDryerPart,
  jugWorldPos,
  PianoKeysPart,
  PlantPotPart,
  PrizeWheelPart,
  ServoPart,
  StepperDriverPart,
  StrengthGaugePart,
  TempSensorPart,
  TrafficLightPart,
  TransistorPart,
  WaterJugPart,
} from './parts/AdvancedParts';
import { Breadboard } from './parts/Breadboard';
import {
  BuzzerPart,
  HcSr04Part,
  LedPart,
  ObstaclePart,
  obstacleWorldPos,
  PotentiometerPart,
  PushButtonPart,
  RESISTOR_VALUES,
  ResistorPart,
  RgbLedPart,
} from './parts/Components';
import { UnoBoard } from './parts/UnoBoard';
import { IsoWire } from './primitives';
import { ActivePanelKind, ViewState } from '../state/store';

export interface ProjectedAnchor {
  id: string;
  xPct: number;
  yPct: number;
}

interface SceneProps {
  lesson: Lesson;
  view: ViewState;
  setView: React.Dispatch<React.SetStateAction<ViewState>>;
  pins: PinMap;
  stepper: StepperVisualState;
  isRunning: boolean;
  txActive: boolean;
  showLiveOverlay: boolean;
  activePanel: ActivePanelKind;
  interaction: SimInteractionState;
  chips: Record<string, number>;
  onZoomWheel: (delta: number) => void;
  onHotspotInteract: (id: string) => void;
  onCycleLed: () => void;
  onCycleResistor: () => void;
  onButtonDown: (down: boolean) => void;
  onPotAngleChange: (angle: number) => void;
  onOpenPanel: (panel: ActivePanelKind) => void;
  onObstacleDistanceChange: (cm: number) => void;
  onToggleBuzzerMelody: () => void;
  onPianoKey: (idx: number, down: boolean) => void;
  onCycleMotorRamp: () => void;
  onDryerDistanceChange: (d: number) => void;
  onServoAngleChange: (deg: number) => void;
  onJugDistanceChange: (d: number) => void;
  onFsrDragForceChange: (force: number) => void;
  onToggleWeight: (idx: 0 | 1 | 2) => void;
  onAnchorsChange: (anchors: Record<string, ProjectedAnchor>) => void;
}

const VB_W = 860;
const VB_H = 540;

export const Scene: React.FC<SceneProps> = ({
  lesson,
  view,
  setView,
  pins,
  stepper,
  isRunning,
  txActive,
  showLiveOverlay,
  activePanel,
  interaction,
  chips,
  onZoomWheel,
  onHotspotInteract,
  onCycleLed,
  onCycleResistor,
  onButtonDown,
  onPotAngleChange,
  onOpenPanel,
  onObstacleDistanceChange,
  onToggleBuzzerMelody,
  onPianoKey,
  onCycleMotorRamp,
  onDryerDistanceChange,
  onServoAngleChange,
  onJugDistanceChange,
  onFsrDragForceChange,
  onToggleWeight,
  onAnchorsChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [tooltip, setTooltip] = useState<{ title: string; body: string; x: number; y: number } | null>(null);

  const dragRef = useRef<
    | { mode: 'pan'; startX: number; startY: number; origPanX: number; origPanY: number }
    | { mode: 'pot'; startX: number; startY: number; origAngle: number }
    | { mode: 'obstacle'; startX: number; startY: number; origCm: number; moved: boolean }
    | { mode: 'dryer'; startX: number; startY: number; origDist: number }
    | { mode: 'jug'; startX: number; startY: number; origDist: number }
    | { mode: 'servo'; startX: number; startY: number; origDeg: number; moved: boolean }
    | { mode: 'fsr'; startY: number }
    | null
  >(null);

  const cam: IsoCamera = useMemo(() => {
    const isSolo = !lesson.scene.breadboard;
    const baseScale = isSolo ? 1.72 : 1.32;
    const scale = baseScale * view.zoom;
    const originX = VB_W * (isSolo ? 0.5 : 0.44) + view.panX;
    const originY = VB_H * (isSolo ? 0.5 : 0.44) + view.panY;
    const pivotX = isSolo ? 0 : 48;
    const pivotY = isSolo ? 0 : 12;
    return { rotStep: view.rotStep, scale, originX, originY, pivotX, pivotY };
  }, [lesson.scene.breadboard, view]);

  useEffect(() => {
    setTooltip(null);
  }, [lesson.id]);

  // Project callout anchor 3D coordinates into stage %
  useEffect(() => {
    const next: Record<string, ProjectedAnchor> = {};
    const sonarPart = lesson.scene.parts.find((p) => p.kind === 'hcsr04');
    const tempPart = lesson.scene.parts.find((p) => p.kind === 'temp-sensor');
    const plantPart = lesson.scene.parts.find((p) => p.kind === 'plant-pot');

    for (const c of lesson.callouts) {
      let worldAnchor = c.anchor3D;
      if ((lesson.id === 7 || lesson.id === 16) && c.id === 'c-car' && sonarPart) {
        const dyn = obstacleWorldPos(sonarPart.pos, interaction.obstacleDistanceCm);
        worldAnchor = { x: dyn.x, y: dyn.y, z: 18 };
      } else if (lesson.id === 11 && c.id === 'c-dryer' && tempPart) {
        const dyn = dryerWorldPos(tempPart.pos, interaction.dryerDistance);
        worldAnchor = { x: dyn.x, y: dyn.y, z: 22 };
      } else if (lesson.id === 14 && c.id === 'c-plant' && plantPart) {
        worldAnchor = { x: plantPart.pos.x, y: plantPart.pos.y, z: 22 };
      }
      const sp = project(worldAnchor, cam);
      next[c.id] = {
        id: c.id,
        xPct: (sp.x / VB_W) * 100,
        yPct: (sp.y / VB_H) * 100,
      };
    }
    onAnchorsChange(next);
  }, [cam, interaction.dryerDistance, interaction.obstacleDistanceCm, lesson, onAnchorsChange]);

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (e.button !== 0) return;
      (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
      dragRef.current = {
        mode: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        origPanX: view.panX,
        origPanY: view.panY,
      };
    },
    [view.panX, view.panY]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const rect = svgRef.current?.getBoundingClientRect();
      const pxToVbX = rect ? VB_W / rect.width : 1;
      const pxToVbY = rect ? VB_H / rect.height : 1;

      if (drag.mode === 'pan') {
        const dx = (e.clientX - drag.startX) * pxToVbX;
        const dy = (e.clientY - drag.startY) * pxToVbY;
        setView((v) => ({
          ...v,
          panX: Math.max(-340, Math.min(340, drag.origPanX + dx)),
          panY: Math.max(-240, Math.min(240, drag.origPanY + dy)),
        }));
      } else if (drag.mode === 'pot') {
        const dx = e.clientX - drag.startX;
        const dy = drag.startY - e.clientY;
        onPotAngleChange(drag.origAngle + (dx + dy * 0.7) / 145);
      } else if (drag.mode === 'obstacle') {
        const dsx = (e.clientX - drag.startX) * pxToVbX;
        const dsy = (e.clientY - drag.startY) * pxToVbY;
        if (Math.abs(dsx) > 3 || Math.abs(dsy) > 3) drag.moved = true;
        const { dy } = screenDeltaToWorld(dsx, dsy, cam);
        onObstacleDistanceChange(drag.origCm + (dy / 94) * 55);
      } else if (drag.mode === 'dryer') {
        const dsx = (e.clientX - drag.startX) * pxToVbX;
        const dsy = (e.clientY - drag.startY) * pxToVbY;
        const { dy } = screenDeltaToWorld(dsx, dsy, cam);
        onDryerDistanceChange(drag.origDist + dy / 88);
      } else if (drag.mode === 'jug') {
        const dsx = (e.clientX - drag.startX) * pxToVbX;
        const dsy = (e.clientY - drag.startY) * pxToVbY;
        const { dy } = screenDeltaToWorld(dsx, dsy, cam);
        onJugDistanceChange(drag.origDist + dy / 78);
      } else if (drag.mode === 'servo') {
        const dx = e.clientX - drag.startX;
        if (Math.abs(dx) > 3) drag.moved = true;
        onServoAngleChange(drag.origDeg + dx * 1.15);
      } else if (drag.mode === 'fsr') {
        // Pressing and dragging down increases force 0..1 smoothly
        const dy = Math.max(0, e.clientY - drag.startY);
        onFsrDragForceChange(Math.min(1, 0.25 + dy / 110));
      }
    },
    [
      cam,
      onDryerDistanceChange,
      onFsrDragForceChange,
      onJugDistanceChange,
      onObstacleDistanceChange,
      onPotAngleChange,
      onServoAngleChange,
      setView,
    ]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      try {
        (e.currentTarget as SVGSVGElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (drag.mode === 'obstacle' && !drag.moved) {
        onOpenPanel(activePanel === 'obstacle' ? null : 'obstacle');
      } else if (drag.mode === 'servo' && !drag.moved) {
        onOpenPanel(activePanel === 'servo' ? null : 'servo');
      } else if (drag.mode === 'fsr') {
        onFsrDragForceChange(0);
      }
      dragRef.current = null;
    },
    [activePanel, onFsrDragForceChange, onOpenPanel]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<SVGSVGElement>) => {
      e.preventDefault();
      onZoomWheel(e.deltaY < 0 ? 0.12 : -0.12);
    },
    [onZoomWheel]
  );

  const sonarPart = lesson.scene.parts.find((p) => p.kind === 'hcsr04');
  const tempPart = lesson.scene.parts.find((p) => p.kind === 'temp-sensor');
  const plantPart = lesson.scene.parts.find((p) => p.kind === 'plant-pot');

  const sortedParts = useMemo(() => {
    return [...lesson.scene.parts].sort((a, b) => {
      const posOf = (p: typeof a) => {
        if (p.kind === 'obstacle' && sonarPart) return obstacleWorldPos(sonarPart.pos, interaction.obstacleDistanceCm);
        if (p.kind === 'hair-dryer' && tempPart) return dryerWorldPos(tempPart.pos, interaction.dryerDistance);
        if (p.kind === 'water-jug' && plantPart) return jugWorldPos(plantPart.pos, interaction.jugDistance);
        return p.pos;
      };
      return depthKey(posOf(a), cam) - depthKey(posOf(b), cam);
    });
  }, [
    cam,
    interaction.dryerDistance,
    interaction.jugDistance,
    interaction.obstacleDistanceCm,
    lesson.scene.parts,
    plantPart,
    sonarPart,
    tempPart,
  ]);

  const boardDepth = depthKey(
    { x: lesson.scene.boardPos.x + 78, y: lesson.scene.boardPos.y + 56, z: 0 },
    cam
  );
  const bbDepth = lesson.scene.breadboardPos
    ? depthKey(
        { x: lesson.scene.breadboardPos.x + 64, y: lesson.scene.breadboardPos.y + 43, z: 0 },
        cam
      )
    : -9999;

  const builtinLedBrightness = getPinLedBrightness(pins, 'D13');
  const resistorFactor = lesson.id === 2 ? RESISTOR_VALUES[interaction.resistorIndex]?.brightnessFactor ?? 1 : 1;
  const rgbR = isRunning ? (pins.D9?.pwm ?? (pins.D9?.digital ? 255 : 0)) : 0;
  const rgbG = isRunning ? (pins.D10?.pwm ?? (pins.D10?.digital ? 255 : 0)) : 0;
  const rgbB = isRunning ? (pins.D11?.pwm ?? (pins.D11?.digital ? 255 : 0)) : 0;

  // Lesson 15 live FSR analog preview even while idle
  const liveFsrAnalog = isRunning
    ? (pins.A0?.analog ?? 0)
    : forceNormToFsrAnalog(
        Math.min(
          1,
          interaction.fsrDragForce +
            (interaction.activeWeights[0] ? 0.16 : 0) +
            (interaction.activeWeights[1] ? 0.3 : 0) +
            (interaction.activeWeights[2] ? 0.56 : 0)
        )
      );

  const boardElement = (
    <UnoBoard
      key="uno-board"
      pos={lesson.scene.boardPos}
      cam={cam}
      builtinLedBrightness={builtinLedBrightness}
      isPowered
      txActive={txActive}
      showHotspots={lesson.id === 1}
      onHoverPart={(info) => setTooltip(info)}
      onInteractHotspot={(id) => onHotspotInteract(id)}
    />
  );

  const breadboardElement =
    lesson.scene.breadboard && lesson.scene.breadboardPos ? (
      <Breadboard key="breadboard" pos={lesson.scene.breadboardPos} cam={cam} />
    ) : null;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="xMidYMid meet"
      className="w-full h-full select-none touch-none"
      style={{ cursor: dragRef.current ? 'grabbing' : 'grab' }}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
    >
      <defs>
        <pattern id="isoGridPattern" width="52" height="30" patternUnits="userSpaceOnUse">
          <path d="M0 15 L26 0 L52 15 L26 30 Z" fill="none" stroke="#dfd3bc" strokeWidth="0.7" opacity="0.58" />
        </pattern>
      </defs>

      <rect width={VB_W} height={VB_H} fill="#f4ecda" />
      <rect width={VB_W} height={VB_H} fill="url(#isoGridPattern)" />

      {/* Subtle blueprint circuit traces in stage corners */}
      <g stroke="#d5c6aa" strokeWidth="1.2" fill="none" opacity="0.78">
        <path d="M 0,48 L 62,48 L 96,14 L 180,14" />
        <path d="M 28,0 L 28,94 L 56,122" />
        <circle cx="56" cy="122" r="3" fill="#f4ecda" />
        <circle cx="180" cy="14" r="3" fill="#f4ecda" />
        <path d="M 860,36 L 760,36 L 728,68 L 680,68" />
        <circle cx="680" cy="68" r="3" fill="#f4ecda" />
        <path d="M 0,468 L 78,468 L 116,506 L 116,540" />
        <path d="M 52,540 L 52,492 L 32,472" />
        <circle cx="32" cy="472" r="3" fill="#f4ecda" />
        <path d="M 860,478 L 782,478 L 748,512 L 690,512" />
        <circle cx="690" cy="512" r="3" fill="#f4ecda" />
      </g>
      <g fill="#d7c8ac" opacity="0.65">
        <rect x="404" y="18" width="6" height="6" />
        <rect x="412" y="18" width="6" height="6" />
        <rect x="408" y="25" width="6" height="6" />
        <rect x="24" y="420" width="5" height="5" />
        <rect x="31" y="427" width="5" height="5" />
        <rect x="814" y="424" width="6" height="6" />
      </g>

      <rect x="8" y="8" width={VB_W - 16} height={VB_H - 16} rx="12" fill="none" stroke="#e0d4be" strokeWidth="1" opacity="0.85" />

      {boardDepth <= bbDepth ? (
        <>
          {boardElement}
          {breadboardElement}
        </>
      ) : (
        <>
          {breadboardElement}
          {boardElement}
        </>
      )}

      {/* Depth-sorted parts */}
      {sortedParts.map((part) => {
        const showTip = (x: number, y: number) =>
          setTooltip({ title: part.tooltipTitle, body: part.tooltipBody, x, y });
        const hideTip = () => setTooltip(null);

        switch (part.kind) {
          case 'led': {
            const pinKey = String(part.pins?.anode ?? 'D13');
            const rawB = getPinLedBrightness(pins, pinKey);
            const effB = rawB * resistorFactor;
            const colorIdx =
              lesson.id === 2
                ? interaction.ledColorIndex
                : part.color === '#3b82f6'
                  ? 2
                  : 0;
            const badge =
              isRunning && showLiveOverlay && lesson.id === 4
                ? `PWM ${pins.D9?.pwm ?? 0}`
                : undefined;
            return (
              <LedPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                colorIndex={colorIdx}
                brightness={effB}
                onClick={lesson.id === 2 ? onCycleLed : undefined}
                onHover={showTip}
                onLeave={hideTip}
                badgeText={badge}
              />
            );
          }

          case 'resistor':
            return (
              <ResistorPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                valueIndex={interaction.resistorIndex}
                fixedLabel={part.label}
                onClick={lesson.id === 2 ? onCycleResistor : undefined}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'button': {
            const isPressed =
              lesson.id === 8
                ? interaction.buzzerButtonPressed
                : lesson.id === 13
                  ? interaction.wheelSpinPressed
                  : interaction.buttonToggleMode
                    ? interaction.buttonLatched
                    : interaction.buttonPressed;
            const badge = isRunning && showLiveOverlay ? (isPressed ? 'HIGH' : 'LOW') : undefined;
            return (
              <PushButtonPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                pressed={isPressed}
                onPressStart={() => onButtonDown(true)}
                onPressEnd={() => onButtonDown(false)}
                onHover={showTip}
                onLeave={hideTip}
                badgeText={badge}
              />
            );
          }

          case 'potentiometer': {
            const raw = Math.round(interaction.potAngle * 1023);
            const pwm = Math.floor(raw / 4);
            const badge = isRunning && showLiveOverlay ? `${raw} → ${pwm}` : undefined;
            return (
              <PotentiometerPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                angle={interaction.potAngle}
                onDragStart={(e) => {
                  svgRef.current?.setPointerCapture(e.pointerId);
                  dragRef.current = {
                    mode: 'pot',
                    startX: e.clientX,
                    startY: e.clientY,
                    origAngle: interaction.potAngle,
                  };
                }}
                onHover={showTip}
                onLeave={hideTip}
                badgeText={badge}
              />
            );
          }

          case 'rgb-led': {
            const badge =
              isRunning && showLiveOverlay
                ? `R:${chips.red ?? 170} G:${chips.green ?? 40} B:${chips.blue ?? 255}`
                : undefined;
            return (
              <RgbLedPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                r={rgbR}
                g={rgbG}
                b={rgbB}
                onClick={() => onOpenPanel(activePanel === 'rgb' ? null : 'rgb')}
                onHover={showTip}
                onLeave={hideTip}
                badgeText={badge}
              />
            );
          }

          case 'hcsr04':
            return (
              <HcSr04Part
                key={part.id}
                pos={part.pos}
                cam={cam}
                pingActive={isRunning}
                distanceCm={interaction.obstacleDistanceCm}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'obstacle':
            return sonarPart ? (
              <ObstaclePart
                key={part.id}
                sensorPos={sonarPart.pos}
                distanceCm={interaction.obstacleDistanceCm}
                kind={interaction.obstacleKind}
                cam={cam}
                showBeam={isRunning && showLiveOverlay}
                onDragStart={(e) => {
                  svgRef.current?.setPointerCapture(e.pointerId);
                  dragRef.current = {
                    mode: 'obstacle',
                    startX: e.clientX,
                    startY: e.clientY,
                    origCm: interaction.obstacleDistanceCm,
                    moved: false,
                  };
                }}
                onHover={showTip}
                onLeave={hideTip}
              />
            ) : null;

          case 'buzzer':
            return (
              <g
                key={part.id}
                onClick={
                  lesson.id === 8
                    ? (e) => {
                        e.stopPropagation();
                        onToggleBuzzerMelody();
                      }
                    : undefined
                }
              >
                <BuzzerPart
                  pos={part.pos}
                  cam={cam}
                  toneHz={pins.D8?.toneHz ?? 0}
                  onHover={showTip}
                  onLeave={hideTip}
                />
              </g>
            );

          case 'piano-keys':
            return (
              <PianoKeysPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                keysDown={interaction.pianoKeysDown}
                onKeyDown={(idx) => onPianoKey(idx, true)}
                onKeyUp={(idx) => onPianoKey(idx, false)}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'transistor':
            return (
              <TransistorPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                active={(pins.D6?.pwm ?? 0) > 4}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'dc-motor':
            return (
              <DcMotorPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                duty={isRunning ? (pins.D6?.pwm ?? (pins.D6?.digital ? 255 : 0)) : 0}
                onClick={onCycleMotorRamp}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'temp-sensor':
            return (
              <TempSensorPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                tempC={interaction.tempC}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'hair-dryer':
            return tempPart ? (
              <HairDryerPart
                key={part.id}
                sensorPos={tempPart.pos}
                distNorm={interaction.dryerDistance}
                cam={cam}
                onDragStart={(e) => {
                  svgRef.current?.setPointerCapture(e.pointerId);
                  dragRef.current = {
                    mode: 'dryer',
                    startX: e.clientX,
                    startY: e.clientY,
                    origDist: interaction.dryerDistance,
                  };
                }}
                onHover={showTip}
                onLeave={hideTip}
              />
            ) : null;

          case 'servo': {
            const targetDeg =
              isRunning && interaction.servoAutoSweep
                ? (pins.D9?.servoAngle ?? interaction.servoAngleManual)
                : interaction.servoAngleManual;
            return (
              <ServoPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                angleDeg={targetDeg}
                selected={activePanel === 'servo'}
                onDragStart={(e) => {
                  svgRef.current?.setPointerCapture(e.pointerId);
                  dragRef.current = {
                    mode: 'servo',
                    startX: e.clientX,
                    startY: e.clientY,
                    origDeg: interaction.servoAngleManual,
                    moved: false,
                  };
                }}
                onHover={showTip}
                onLeave={hideTip}
              />
            );
          }

          case 'stepper-driver':
            return (
              <StepperDriverPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                activeCoil={stepper.activeCoil}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'prize-wheel':
            return (
              <PrizeWheelPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                steps={stepper.steps}
                selected={activePanel === 'wheel'}
                onClick={() => onOpenPanel(activePanel === 'wheel' ? null : 'wheel')}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'plant-pot':
            return (
              <PlantPotPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                moisturePct={interaction.soilMoisturePct}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'water-jug':
            return plantPart ? (
              <WaterJugPart
                key={part.id}
                potPos={plantPart.pos}
                distNorm={interaction.jugDistance}
                cam={cam}
                onDragStart={(e) => {
                  svgRef.current?.setPointerCapture(e.pointerId);
                  dragRef.current = {
                    mode: 'jug',
                    startX: e.clientX,
                    startY: e.clientY,
                    origDist: interaction.jugDistance,
                  };
                }}
                onHover={showTip}
                onLeave={hideTip}
              />
            ) : null;

          case 'strength-gauge':
            return (
              <StrengthGaugePart
                key={part.id}
                pos={part.pos}
                cam={cam}
                needleAngle={pins.D9?.servoAngle ?? Math.round((liveFsrAnalog / 1023) * 180)}
                bellRinging={(pins.D8?.toneHz ?? 0) > 0}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'force-pad':
            return (
              <ForcePadPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                analogVal={liveFsrAnalog}
                activeWeights={interaction.activeWeights}
                onPressDragStart={(e) => {
                  svgRef.current?.setPointerCapture(e.pointerId);
                  dragRef.current = { mode: 'fsr', startY: e.clientY };
                  onFsrDragForceChange(0.32);
                }}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'gold-weights':
            return (
              <GoldWeightsPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                activeWeights={interaction.activeWeights}
                onToggleWeight={onToggleWeight}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          case 'traffic-light':
            return (
              <TrafficLightPart
                key={part.id}
                pos={part.pos}
                cam={cam}
                redOn={isRunning && pins.D4?.digital === 1}
                yellowOn={isRunning && pins.D3?.digital === 1}
                greenOn={isRunning && pins.D2?.digital === 1}
                onClick={() => onOpenPanel(activePanel === 'traffic' ? null : 'traffic')}
                onHover={showTip}
                onLeave={hideTip}
              />
            );

          default:
            return null;
        }
      })}

      {/* Jumper wires with staggered live signal labels */}
      {lesson.scene.wires.map((wire) => {
        const telemetry = computeWireTelemetry(wire, pins, interaction, isRunning);
        return (
          <IsoWire
            key={wire.id}
            from={wire.from}
            to={wire.to}
            arcHeight={wire.arcHeight}
            color={wire.color}
            cam={cam}
            liveActive={telemetry.active}
            liveLabel={telemetry.label}
            showOverlay={isRunning && showLiveOverlay}
            labelT={wire.labelT}
          />
        );
      })}

      {/* Floating dark hardware hover tooltip */}
      {tooltip && (
        <g
          transform={`translate(${Math.max(115, Math.min(VB_W - 115, tooltip.x)).toFixed(1)}, ${Math.max(46, tooltip.y - 24).toFixed(1)})`}
          pointerEvents="none"
        >
          <rect x={-110} y={-28} width={220} height={44} rx={8} fill="#182338" stroke="#1fb5b0" strokeWidth={1.1} opacity={0.96} />
          <text
            x={-100}
            y={-12}
            fill="#7ef9f3"
            fontSize={9.5}
            fontWeight={700}
            fontFamily="Chakra Petch, sans-serif"
            letterSpacing="0.5"
          >
            {tooltip.title}
          </text>
          <text x={-100} y={3} fill="#e2e8f0" fontSize={8.5} fontFamily="Sarabun, sans-serif">
            {tooltip.body.length > 46 ? `${tooltip.body.slice(0, 45)}…` : tooltip.body}
          </text>
        </g>
      )}
    </svg>
  );
};
