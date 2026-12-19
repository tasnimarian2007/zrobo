import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { awardZRoboGems } from '@/lib/progress';
import './component-simulation.css';
import { UI_STRINGS } from './data/i18n';
import { LESSON_CATALOG } from './data/lessons';
import { ProjectedAnchor, Scene } from './scene/Scene';
import { ActivePanelKind, useWorkbenchStore } from './state/store';
import { CalloutLayer } from './ui/CalloutLayer';
import { Carousel } from './ui/Carousel';
import { Editor } from './ui/Editor';
import { InfoPanel, InfoTab } from './ui/InfoPanel';
import { LessonControls } from './ui/LessonControls';
import { Minimap } from './ui/Minimap';
import { Rail, RailModalKind } from './ui/Rail';
import { SchematicPanel } from './ui/SchematicPanel';
import { Toolbar } from './ui/Toolbar';
import { TopBar } from './ui/TopBar';

const PIANO_KEY_MAP: Record<string, number> = {
  a: 0,
  s: 1,
  d: 2,
  f: 3,
  g: 4,
};

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export default function App() {
  const store = useWorkbenchStore();
  const strings = UI_STRINGS[store.lang];

  const [railExpanded, setRailExpanded] = useState(false);
  const [railModal, setRailModal] = useState<RailModalKind>(null);
  const [infoTab, setInfoTab] = useState<InfoTab>('overview');
  const [anchors, setAnchors] = useState<Record<string, ProjectedAnchor>>({});

  // Global keyboard shortcuts: Escape closes panels, Space toggles Run/Stop, A-G plays Lesson 9 piano
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setRailModal(null);
        store.setActivePanel(null);
        return;
      }

      if (isEditableElement(e.target)) return;

      if (e.code === 'Space' && !e.repeat) {
        if (e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        if (store.phase === 'idle') {
          store.runSketch();
        } else {
          store.stopSketch();
        }
        return;
      }

      if (store.lesson.id === 9 && !e.repeat) {
        const idx = PIANO_KEY_MAP[e.key.toLowerCase()];
        if (idx !== undefined) {
          e.preventDefault();
          store.setPianoKey(idx, true);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (store.lesson.id === 9) {
        const idx = PIANO_KEY_MAP[e.key.toLowerCase()];
        if (idx !== undefined) {
          store.setPianoKey(idx, false);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [store]);

  const handleAnchorsChange = useCallback((next: Record<string, ProjectedAnchor>) => {
    setAnchors(next);
  }, []);

  const handleOpenPanel = useCallback(
    (panel: ActivePanelKind) => {
      store.setActivePanel((cur) => (cur === panel ? null : panel));
      if (panel && panel !== 'schematic') {
        store.markInteracted(store.lesson.id);
      }
    },
    [store]
  );

  const topLeftPanelOpen = store.activePanel !== null;

  useEffect(() => {
    if (store.phase === 'running') {
      const key = `componentsim:lesson-${store.lesson.id}`;
      if (awardZRoboGems(15, key)) {
        toast.success(`+15 Gems — CircuitCamp Lesson ${store.lesson.id} simulated!`);
      }
    }
  }, [store.phase, store.lesson.id]);

  return (
    <div
      className="cl-shell"
      style={{ ['--rail-w' as string]: railExpanded ? '184px' : '64px' }}
    >
      {/* Left Navigation Rail */}
      <Rail
        strings={strings}
        lang={store.lang}
        onToggleLang={store.toggleLang}
        expanded={railExpanded}
        onToggleExpand={() => setRailExpanded((e) => !e)}
        activeLessonId={store.lessonId}
        doneLessons={store.doneLessons}
        onSelectLesson={(id) => {
          store.selectLesson(id);
          setInfoTab('overview');
        }}
        activeModal={railModal}
        onOpenModal={setRailModal}
        soundMuted={store.interaction.soundMuted}
        onToggleMute={store.setSoundMuted}
        showCallouts={store.showCallouts}
        onToggleCallouts={store.setShowCallouts}
        showLiveOverlay={store.showLiveOverlay}
        onToggleLiveOverlay={store.setShowLiveOverlay}
        onResetProgress={store.resetProgress}
      />

      {/* Top Header Bar */}
      <TopBar
        strings={strings}
        doneCount={store.doneLessons.length}
        totalCount={LESSON_CATALOG.length}
        onClickProgress={() => setRailModal('lessons')}
      />

      {/* Center Stage + Right Column */}
      <main className="cl-main">
        {/* Interactive Isometric Workbench Stage */}
        <div className="cl-stage-wrap relative rounded-2xl overflow-hidden min-h-0 flex-1">
          <Scene
            lesson={store.lesson}
            view={store.view}
            setView={store.setView}
            pins={store.pins}
            stepper={store.stepper}
            isRunning={store.phase === 'running'}
            txActive={store.txActive}
            showLiveOverlay={store.showLiveOverlay}
            activePanel={store.activePanel}
            interaction={store.interaction}
            chips={store.currentChips}
            onZoomWheel={store.zoomBy}
            onHotspotInteract={() => store.markInteracted(store.lesson.id)}
            onCycleLed={store.cycleLedColor}
            onCycleResistor={store.cycleResistor}
            onButtonDown={store.setButtonDown}
            onPotAngleChange={store.setPotAngle}
            onOpenPanel={handleOpenPanel}
            onObstacleDistanceChange={store.setObstacleDistance}
            onToggleBuzzerMelody={store.toggleBuzzerMelody}
            onPianoKey={store.setPianoKey}
            onCycleMotorRamp={store.cycleMotorRamp}
            onDryerDistanceChange={store.setDryerDistance}
            onServoAngleChange={store.setServoAngleManual}
            onJugDistanceChange={store.setJugDistance}
            onFsrDragForceChange={store.setFsrDragForce}
            onToggleWeight={store.toggleWeight}
            onAnchorsChange={handleAnchorsChange}
          />

          {/* Floating Callouts & Leader Lines */}
          <CalloutLayer
            lessonId={store.lesson.id}
            callouts={store.lesson.callouts}
            anchors={anchors}
            visible={store.showCallouts}
            hideTopLeft={topLeftPanelOpen}
          />

          {/* Floating Electrical Schematic Card */}
          {store.activePanel === 'schematic' && (
            <SchematicPanel
              lesson={store.lesson}
              strings={strings}
              onClose={() => store.setActivePanel(null)}
            />
          )}

          {/* Contextual Per-Lesson Floating Controls & Interactive Bars */}
          <LessonControls
            lessonId={store.lesson.id}
            strings={strings}
            interaction={store.interaction}
            pins={store.pins}
            chips={store.currentChips}
            activePanel={store.activePanel}
            onOpenPanel={handleOpenPanel}
            onClosePanel={() => store.setActivePanel(null)}
            onSetButtonToggleMode={store.setButtonToggleMode}
            onSetButtonDown={store.setButtonDown}
            onSetRgbChannel={store.setRgbChannel}
            onSetObstacleKind={store.setObstacleKind}
            onSetObstacleDistance={store.setObstacleDistance}
            onSetObstacleAutoDrive={store.setObstacleAutoDrive}
            onZoomToPart={store.zoomToPart}
            onSetChip={store.updateChip}
            onCycleLed={store.cycleLedColor}
            onCycleResistor={store.cycleResistor}
            onToggleBuzzerMelody={store.toggleBuzzerMelody}
            onPianoKey={store.setPianoKey}
            onSetMotorRampMode={store.setMotorRampMode}
            onSetDryerDistance={store.setDryerDistance}
            onSetServoAngleManual={store.setServoAngleManual}
            onSetServoAutoSweep={store.setServoAutoSweep}
            onSetWheelSetting={store.setWheelSetting}
            onSetJugDistance={store.setJugDistance}
            onToggleWeight={store.toggleWeight}
            onResetForcePeak={store.resetForcePeak}
          />

          {/* Minimap (visible when zoom > 1.2x) */}
          <Minimap
            view={store.view}
            hasBreadboard={Boolean(store.lesson.scene.breadboard)}
            onReset={store.resetView}
          />

          {/* Bottom-Center Stage Toolbar */}
          <Toolbar
            strings={strings}
            showCallouts={store.showCallouts}
            showLiveOverlay={store.showLiveOverlay}
            showSchematic={store.activePanel === 'schematic'}
            zoom={store.view.zoom}
            onRotateLeft={() => store.rotateBy(-1)}
            onRotateRight={() => store.rotateBy(1)}
            onZoomOut={() => store.zoomBy(-0.15)}
            onZoomIn={() => store.zoomBy(0.15)}
            onToggleCallouts={() => store.setShowCallouts((v) => !v)}
            onToggleLiveOverlay={() => store.setShowLiveOverlay((v) => !v)}
            onToggleSchematic={() => handleOpenPanel('schematic')}
          />
        </div>

        {/* Right Column: Info Tabs (top) + Try It Yourself Editor (bottom) */}
        <aside className="flex flex-col gap-3 min-h-0">
          <div className="flex-[1.04] min-h-[210px]">
            <InfoPanel
              lesson={store.lesson}
              strings={strings}
              activeTab={infoTab}
              onTabChange={setInfoTab}
            />
          </div>

          <div className="flex-[1.08] min-h-[225px]">
            <Editor
              strings={strings}
              code={store.currentCode}
              chips={store.lesson.chips}
              chipValues={store.currentChips}
              phase={store.phase}
              activeLine={store.activeLine}
              serialLog={store.serialLog}
              serialOpen={store.serialOpen}
              onCodeChange={store.updateCode}
              onChipChange={store.updateChip}
              onResetCode={store.resetLessonCode}
              onRun={store.runSketch}
              onStop={store.stopSketch}
              onCloseSerial={() => store.setSerialOpen(false)}
              onClearSerial={store.clearSerial}
            />
          </div>
        </aside>
      </main>

      {/* Bottom 5-Tile Paginated Lessons Carousel */}
      <Carousel
        strings={strings}
        activeLessonId={store.lessonId}
        doneLessons={store.doneLessons}
        onSelectLesson={(id) => {
          store.selectLesson(id);
          setInfoTab('overview');
        }}
      />
    </div>
  );
}
