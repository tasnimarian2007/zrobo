import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Gamepad2,
  RotateCw,
  Terminal,
  X,
} from 'lucide-react';
import { PlaygroundController } from './controller/PlaygroundController';
import { BottomPanel } from './ui/BottomPanel';
import { PlaygroundErrorBoundary } from './ui/ErrorBoundary';
import { LeftPanel } from './ui/LeftPanel';
import { RightPanel } from './ui/RightPanel';
import { Toolbar } from './ui/Toolbar';
import { ViewportHost } from './ui/ViewportHost';
import { usePlaygroundUI } from './ui/useTelemetry';

type LayoutTier = 'desktop' | 'tablet' | 'mobile';
type ActiveDrawer = 'none' | 'left' | 'right' | 'bottom';

function getLayoutTier(width: number): LayoutTier {
  if (width >= 1200) return 'desktop';
  if (width >= 768) return 'tablet';
  return 'mobile';
}

const PlaygroundContent: React.FC = () => {
  const controller = useMemo(() => new PlaygroundController(), []);
  const ui = usePlaygroundUI(controller);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const [tier, setTier] = useState<LayoutTier>(() =>
    typeof window !== 'undefined' ? getLayoutTier(window.innerWidth) : 'desktop'
  );
  const [isPortraitPhone, setIsPortraitPhone] = useState(false);

  // Desktop panel state (resizable 240–360 px, default 280 px)
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [bottomOpen, setBottomOpen] = useState(true);
  const [leftWidth, setLeftWidth] = useState(280);
  const [rightWidth, setRightWidth] = useState(280);

  // Tablet/mobile drawer state (only one open at a time on mobile)
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>('none');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const fullscreenSupported =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  useEffect(() => {
    return () => {
      controller.dispose();
    };
  }, [controller]);

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setTier(getLayoutTier(w));
      setIsPortraitPhone(w < 768 && h > w);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    if (!fullscreenSupported || !rootRef.current) return;
    if (!document.fullscreenElement) {
      void rootRef.current.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleToggleLeft = () => {
    if (tier === 'desktop') {
      setLeftOpen((v) => !v);
    } else {
      setActiveDrawer((d) => (d === 'left' ? 'none' : 'left'));
    }
  };

  const handleToggleRight = () => {
    if (tier === 'desktop') {
      setRightOpen((v) => !v);
    } else {
      setActiveDrawer((d) => (d === 'right' ? 'none' : 'right'));
    }
  };

  const handleToggleBottom = () => {
    if (tier === 'desktop') {
      setBottomOpen((v) => !v);
    } else {
      setActiveDrawer((d) => (d === 'bottom' ? 'none' : 'bottom'));
    }
  };

  // Drag-resize side panels on desktop (240–360 px)
  const startResizeSide = (side: 'left' | 'right', startX: number) => {
    const initial = side === 'left' ? leftWidth : rightWidth;
    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - startX;
      const next = side === 'left' ? initial + dx : initial - dx;
      const clamped = Math.max(240, Math.min(360, next));
      if (side === 'left') setLeftWidth(clamped);
      else setRightWidth(clamped);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const effectiveLeftOpen = tier === 'desktop' ? leftOpen : activeDrawer === 'left';
  const effectiveRightOpen = tier === 'desktop' ? rightOpen : activeDrawer === 'right';
  const effectiveBottomOpen = tier === 'desktop' ? bottomOpen : activeDrawer === 'bottom';

  return (
    <div
      ref={rootRef}
      className="flex h-[calc(100vh-4.5rem)] w-full flex-col overflow-hidden bg-[#0f1218] text-[#e8ecf3]"
    >
      {/* Screen-reader polite status region (Section 5.3) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {ui.announcement}
      </div>

      {/* A. Top Toolbar */}
      <Toolbar
        controller={controller}
        isFullscreen={isFullscreen}
        fullscreenSupported={fullscreenSupported}
        onToggleFullscreen={handleToggleFullscreen}
        leftOpen={effectiveLeftOpen}
        rightOpen={effectiveRightOpen}
        bottomOpen={effectiveBottomOpen}
        onToggleLeft={handleToggleLeft}
        onToggleRight={handleToggleRight}
        onToggleBottom={handleToggleBottom}
      />

      {/* Non-blocking portrait recommendation on mobile phones (Section 15) */}
      {isPortraitPhone && (
        <div className="flex items-center justify-center gap-2 border-b border-[#242c3d] bg-[#141a26] px-3 py-1.5 text-[11px] text-[#9fb0cc]">
          <RotateCw className="h-3.5 w-3.5 text-[#60a5fa]" />
          <span>Tip: Rotate to landscape for a wider 3D arena view.</span>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        {/* B. Left Panel — Desktop persistent or Tablet icon rail */}
        {tier === 'desktop' && leftOpen && (
          <div className="relative flex shrink-0" style={{ width: leftWidth }}>
            <aside
              aria-label="Mission and Arena Builder"
              className="h-full w-full border-r border-[#232b3b] overflow-hidden"
            >
              <LeftPanel controller={controller} />
            </aside>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize left panel"
              onPointerDown={(e) => startResizeSide('left', e.clientX)}
              className="absolute top-0 right-0 h-full w-1.5 cursor-col-resize hover:bg-[#3b82f6]/40 transition-colors"
            />
          </div>
        )}

        {tier === 'tablet' && (
          <div className="flex w-11 shrink-0 flex-col items-center gap-2 border-r border-[#232b3b] bg-[#121620] py-3">
            <button
              type="button"
              onClick={handleToggleLeft}
              aria-label="Open Mission and Objects drawer"
              className={`flex h-9 w-9 items-center justify-center rounded-md ${
                activeDrawer === 'left'
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:bg-[#1b2232] hover:text-white'
              }`}
            >
              <Box className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* C. Center 3D Viewport */}
        <main className="relative flex-1 min-w-0 min-h-0">
          <ViewportHost
            controller={controller}
            isMobile={tier === 'mobile'}
            onClearMobileDrawer={() => setActiveDrawer('none')}
          />
        </main>

        {/* D. Right Panel — Desktop persistent or Tablet icon rail */}
        {tier === 'desktop' && rightOpen && (
          <div className="relative flex shrink-0" style={{ width: rightWidth }}>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize right panel"
              onPointerDown={(e) => startResizeSide('right', e.clientX)}
              className="absolute top-0 left-0 z-10 h-full w-1.5 cursor-col-resize hover:bg-[#3b82f6]/40 transition-colors"
            />
            <aside
              aria-label="Controls, Sensor, and Telemetry"
              className="h-full w-full border-l border-[#232b3b] overflow-hidden"
            >
              <RightPanel controller={controller} />
            </aside>
          </div>
        )}

        {tier === 'tablet' && (
          <div className="flex w-11 shrink-0 flex-col items-center gap-2 border-l border-[#232b3b] bg-[#121620] py-3">
            <button
              type="button"
              onClick={handleToggleRight}
              aria-label="Open Controls and Telemetry drawer"
              className={`flex h-9 w-9 items-center justify-center rounded-md ${
                activeDrawer === 'right'
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:bg-[#1b2232] hover:text-white'
              }`}
            >
              <Gamepad2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleBottom}
              aria-label="Open Console drawer"
              className={`flex h-9 w-9 items-center justify-center rounded-md ${
                activeDrawer === 'bottom'
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-[#94a3b8] hover:bg-[#1b2232] hover:text-white'
              }`}
            >
              <Terminal className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Tablet Overlay Drawers (<= 320 px wide) */}
        {tier === 'tablet' && activeDrawer === 'left' && (
          <div className="absolute inset-y-0 left-11 z-30 flex w-[310px] max-w-[85vw] flex-col border-r border-[#2b354a] bg-[#131822] shadow-2xl">
            <div className="flex h-9 items-center justify-between border-b border-[#222a3a] px-3 text-xs font-semibold">
              <span>Missions & Objects</span>
              <button
                type="button"
                onClick={() => setActiveDrawer('none')}
                aria-label="Close drawer"
                className="rounded p-1 text-[#94a3b8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <LeftPanel controller={controller} />
            </div>
          </div>
        )}

        {tier === 'tablet' && activeDrawer === 'right' && (
          <div className="absolute inset-y-0 right-11 z-30 flex w-[310px] max-w-[85vw] flex-col border-l border-[#2b354a] bg-[#131822] shadow-2xl">
            <div className="flex h-9 items-center justify-between border-b border-[#222a3a] px-3 text-xs font-semibold">
              <span>Controls & Telemetry</span>
              <button
                type="button"
                onClick={() => setActiveDrawer('none')}
                aria-label="Close drawer"
                className="rounded p-1 text-[#94a3b8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <RightPanel controller={controller} />
            </div>
          </div>
        )}

        {/* Mobile Bottom-Sheet Drawer (only one open at a time, clears stuck inputs) */}
        {tier === 'mobile' && activeDrawer !== 'none' && (
          <div className="absolute inset-x-0 bottom-0 z-30 flex h-[62vh] flex-col rounded-t-xl border-t border-[#2b354a] bg-[#131822] shadow-2xl">
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#222a3a] px-4 text-xs font-semibold">
              <span>
                {activeDrawer === 'left'
                  ? 'Objects & Missions'
                  : activeDrawer === 'right'
                    ? 'Controls, Sensor & Telemetry'
                    : 'Console & Sensor Readings'}
              </span>
              <button
                type="button"
                onClick={() => setActiveDrawer('none')}
                aria-label="Close sheet"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#94a3b8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {activeDrawer === 'left' && <LeftPanel controller={controller} />}
              {activeDrawer === 'right' && <RightPanel controller={controller} />}
              {activeDrawer === 'bottom' && (
                <BottomPanel
                  controller={controller}
                  collapsed={false}
                  onToggleCollapse={() => setActiveDrawer('none')}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* E. Bottom Panel (Desktop persistent collapsible, Tablet status bar / overlay) */}
      {tier === 'desktop' && (
        <div
          className="shrink-0 transition-[height] duration-150"
          style={{ height: bottomOpen ? 168 : 36 }}
        >
          <BottomPanel
            controller={controller}
            collapsed={!bottomOpen}
            onToggleCollapse={handleToggleBottom}
          />
        </div>
      )}

      {tier === 'tablet' && (
        <div
          className="shrink-0 transition-[height] duration-150"
          style={{ height: activeDrawer === 'bottom' ? 180 : 36 }}
        >
          <BottomPanel
            controller={controller}
            collapsed={activeDrawer !== 'bottom'}
            onToggleCollapse={handleToggleBottom}
          />
        </div>
      )}
    </div>
  );
};

export const RoboPlaygroundPage: React.FC = () => {
  const [mountKey, setMountKey] = useState(0);
  return (
    <PlaygroundErrorBoundary onResetApp={() => setMountKey((k) => k + 1)}>
      <PlaygroundContent key={mountKey} />
    </PlaygroundErrorBoundary>
  );
};

export default RoboPlaygroundPage;
