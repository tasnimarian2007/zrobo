import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { UiStrings } from '../data/i18n';
import { CodeChipMeta } from '../data/types';
import { SerialEntry } from '../sim/runtime';

interface EditorProps {
  strings: UiStrings;
  code: string;
  chips: CodeChipMeta[];
  chipValues: Record<string, number>;
  phase: 'idle' | 'compiling' | 'running';
  activeLine: number | null;
  serialLog: SerialEntry[];
  serialOpen: boolean;
  onCodeChange: (newCode: string) => void;
  onChipChange: (chipId: string, val: number) => void;
  onResetCode: () => void;
  onRun: () => void;
  onStop: () => void;
  onCloseSerial: () => void;
  onClearSerial: () => void;
}

const KEYWORDS = new Set([
  'void', 'const', 'int', 'long', 'unsigned', 'float', 'double', 'bool', 'boolean',
  'if', 'else', 'for', 'while', 'return', 'HIGH', 'LOW', 'INPUT', 'OUTPUT',
  'INPUT_PULLUP', 'LED_BUILTIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5',
]);

const BUILTINS = new Set([
  'setup', 'loop', 'pinMode', 'digitalWrite', 'digitalRead', 'analogWrite',
  'analogRead', 'delay', 'delayMicroseconds', 'pulseIn', 'tone', 'noTone',
  'map', 'constrain', 'millis', 'random', 'Serial', 'begin', 'print', 'println',
]);

/** Hand-rolled tokenizer for crisp Arduino syntax highlighting */
function tokenizeLine(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex =
    /(\/\/.*$)|("(?:\\.|[^"])*")|(\{\{\w+:-?\d+(?:\.\d+)?\}\})|\b([A-Za-z_]\w*)\b|\b(\d+(?:\.\d+)?)\b/g;

  let last = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > last) {
      nodes.push(<span key={keyIdx++}>{line.slice(last, match.index)}</span>);
    }

    const [full, comment, str, chipToken, ident, num] = match;
    if (comment) {
      nodes.push(
        <span key={keyIdx++} className="text-[#8a8275] italic">
          {comment}
        </span>
      );
    } else if (str) {
      nodes.push(
        <span key={keyIdx++} className="text-[#187a59]">
          {str}
        </span>
      );
    } else if (chipToken) {
      nodes.push(
        <span key={keyIdx++} data-chip={chipToken}>
          {chipToken}
        </span>
      );
    } else if (ident) {
      if (KEYWORDS.has(ident)) {
        nodes.push(
          <span key={keyIdx++} className="text-[#2348a0] font-semibold">
            {ident}
          </span>
        );
      } else if (BUILTINS.has(ident)) {
        nodes.push(
          <span key={keyIdx++} className="text-[#b8531b] font-semibold">
            {ident}
          </span>
        );
      } else {
        nodes.push(
          <span key={keyIdx++} className="text-[#19243b]">
            {ident}
          </span>
        );
      }
    } else if (num) {
      nodes.push(
        <span key={keyIdx++} className="text-[#0f7e7a] font-semibold">
          {num}
        </span>
      );
    } else {
      nodes.push(<span key={keyIdx++}>{full}</span>);
    }

    last = match.index + full.length;
  }

  if (last < line.length) {
    nodes.push(<span key={keyIdx++}>{line.slice(last)}</span>);
  }

  return nodes.length > 0 ? nodes : [<span key="empty">&nbsp;</span>];
}

export const Editor: React.FC<EditorProps> = ({
  strings,
  code,
  chips,
  chipValues,
  phase,
  activeLine,
  serialLog,
  serialOpen,
  onCodeChange,
  onChipChange,
  onResetCode,
  onRun,
  onStop,
  onCloseSerial,
  onClearSerial,
}) => {
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [rawEditMode, setRawEditMode] = useState(false);
  const [editingChipId, setEditingChipId] = useState<string | null>(null);
  const [chipDraft, setChipDraft] = useState<string>('');

  const serialEndRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Auto-scroll Serial Monitor to bottom
  useEffect(() => {
    serialEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [serialLog]);

  // Keep active executing line visible inside the code container
  useEffect(() => {
    if (activeLine && lineRefs.current[activeLine]) {
      lineRefs.current[activeLine]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeLine]);

  // Resolved code string for copy-to-clipboard (replaces {{id:default}} with current live values)
  const resolvedPlainCode = code.replace(
    /\{\{(\w+):(-?\d+(?:\.\d+)?)\}\}/g,
    (_m, id: string, def: string) => String(chipValues[id] ?? def)
  );

  const handleCopy = () => {
    navigator.clipboard?.writeText(resolvedPlainCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const commitChip = (meta: CodeChipMeta | undefined, chipId: string) => {
    const parsed = Number(chipDraft);
    if (!Number.isNaN(parsed)) {
      const clamped = meta
        ? Math.max(meta.min, Math.min(meta.max, Math.round(parsed)))
        : parsed;
      onChipChange(chipId, clamped);
    }
    setEditingChipId(null);
  };

  const renderInteractiveLine = (line: string) => {
    // Split on editable chip tokens {{id:default}}
    const parts = line.split(/(\{\{\w+:-?\d+(?:\.\d+)?\}\})/g);
    return parts.map((part, i) => {
      const m = part.match(/^\{\{(\w+):(-?\d+(?:\.\d+)?)\}\}$/);
      if (!m) {
        return <React.Fragment key={i}>{tokenizeLine(part)}</React.Fragment>;
      }
      const chipId = m[1];
      const defVal = Number(m[2]);
      const val = chipValues[chipId] ?? defVal;
      const meta = chips.find((c) => c.id === chipId);

      if (editingChipId === chipId) {
        return (
          <input
            key={i}
            type="number"
            autoFocus
            value={chipDraft}
            min={meta?.min}
            max={meta?.max}
            step={meta?.step ?? 1}
            onChange={(e) => setChipDraft(e.target.value)}
            onBlur={() => commitChip(meta, chipId)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitChip(meta, chipId);
              if (e.key === 'Escape') setEditingChipId(null);
            }}
            className="inline-block w-16 px-1.5 py-0 mx-0.5 rounded bg-white border-2 border-[#1fb5b0] font-mono-code text-[12px] font-bold text-[#19243b] outline-none"
          />
        );
      }

      return (
        <button
          key={i}
          type="button"
          onClick={() => {
            setEditingChipId(chipId);
            setChipDraft(String(val));
          }}
          title={`Click to edit ${meta?.label ?? chipId} (${meta?.min ?? 0}–${meta?.max ?? 3000}${meta?.unit ? ` ${meta.unit}` : ''})`}
          className="inline-flex items-center px-1.5 py-0 mx-0.5 rounded bg-white border border-[#1fb5b0] text-[#0e7470] font-mono-code text-[12px] font-bold hover:bg-[#e5f8f7] transition-colors cursor-pointer shadow-2xs"
        >
          {val}
        </button>
      );
    });
  };

  const lines = code.split('\n');
  const isBusy = phase === 'running' || phase === 'compiling';

  const card = (
    <div
      className="flex flex-col rounded-xl border overflow-hidden h-full"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-tan)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#e5d9c3] bg-[#f8f3e6] shrink-0">
        <div className="flex items-center gap-2">
          <span className="font-display font-bold text-[12px] tracking-[0.07em] text-[#19243b]">
            {strings.tryItYourself}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRawEditMode((r) => !r)}
            className={`h-7 px-2 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
              rawEditMode
                ? 'bg-[#e6f7f6] border-[#1fb5b0] text-[#0f7470]'
                : 'bg-white border-[#dfd2ba] text-[#5d574c] hover:text-[#19243b]'
            }`}
            title={rawEditMode ? 'Switch back to interactive chip view' : 'Edit full sketch source'}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{rawEditMode ? 'Chips' : 'Edit'}</span>
          </button>

          {rawEditMode && (
            <button
              type="button"
              onClick={onResetCode}
              className="w-7 h-7 rounded-lg border bg-white border-[#dfd2ba] text-[#5d574c] hover:text-[#19243b] flex items-center justify-center cursor-pointer"
              title="Reset sketch to default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="w-7 h-7 rounded-lg border bg-white border-[#dfd2ba] text-[#5d574c] hover:text-[#19243b] flex items-center justify-center cursor-pointer"
            title={fullscreen ? strings.exitFullscreen : strings.fullscreen}
            aria-label={fullscreen ? strings.exitFullscreen : strings.fullscreen}
          >
            {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-7 h-7 rounded-lg border bg-white border-[#dfd2ba] text-[#5d574c] hover:text-[#19243b] flex items-center justify-center cursor-pointer"
            title={copied ? strings.copied : strings.copy}
            aria-label={strings.copy}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#158f8b]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Primary Play / Stop Button */}
          <button
            type="button"
            onClick={isBusy ? onStop : onRun}
            className="h-7 px-3 rounded-lg text-white font-display font-bold text-[11px] tracking-[0.06em] flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              backgroundColor: isBusy ? 'var(--stop-red)' : '#19243b',
            }}
            title={isBusy ? strings.stop : strings.run}
            aria-label={isBusy ? strings.stop : strings.run}
          >
            {isBusy ? (
              <Square className="w-3 h-3 fill-current" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
          </button>
        </div>
      </div>

      {/* Code Viewport */}
      <div className="relative flex-1 min-h-0 overflow-auto bg-[#faf5e8] font-mono-code text-[12.5px] leading-[1.62]">
        {rawEditMode ? (
          <textarea
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            spellCheck={false}
            className="w-full h-full min-h-[160px] p-3 bg-[#faf5e8] text-[#19243b] font-mono-code text-[12.5px] leading-[1.62] resize-none outline-none"
          />
        ) : (
          <div className="py-2.5 min-w-max">
            {lines.map((line, i) => {
              const ln = i + 1;
              const isExec = activeLine === ln && phase === 'running';
              return (
                <div
                  key={ln}
                  ref={(el) => {
                    lineRefs.current[ln] = el;
                  }}
                  className={`flex items-baseline px-3 transition-colors duration-75 ${
                    isExec ? 'bg-[#faeab4]' : ''
                  }`}
                >
                  <span className="w-7 pr-3 text-right select-none text-[11px] text-[#9b9282] shrink-0">
                    {ln}
                  </span>
                  <span className="whitespace-pre">{renderInteractiveLine(line)}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Slide-Up Serial Monitor Drawer */}
      {serialOpen && (
        <div className="border-t border-[#dfd2ba] bg-[#f5eedc] flex flex-col shrink-0 h-[112px]">
          <div className="flex items-center justify-between px-3 py-1 border-b border-[#e5d9c3] bg-[#efe6d2]">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  phase === 'running'
                    ? 'bg-[#1fb5b0]'
                    : phase === 'compiling'
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#94a3b8]'
                }`}
              />
              <span className="font-display text-[10.5px] font-bold tracking-[0.06em] text-[#19243b]">
                {strings.serialMonitor}
              </span>
              <span className="font-mono-code text-[10px] font-semibold text-[#158f8b]">
                {phase === 'running'
                  ? strings.running
                  : phase === 'compiling'
                    ? strings.compiling
                    : strings.idle}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onClearSerial}
                className="p-1 rounded hover:bg-[#e2d6bc] text-[#6d665a] cursor-pointer"
                title="Clear serial output"
              >
                <Trash2 className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={onCloseSerial}
                className="p-1 rounded hover:bg-[#e2d6bc] text-[#6d665a] cursor-pointer"
                title="Close serial monitor"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-1.5 font-mono-code text-[11.5px] leading-[1.45] space-y-0.5">
            {serialLog.length === 0 ? (
              <div className="text-[#948b7c]">Waiting for serial output...</div>
            ) : (
              serialLog.map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.kind === 'error'
                      ? 'text-[#c43232] font-semibold'
                      : entry.kind === 'system'
                        ? 'text-[#736b5e]'
                        : 'text-[#19243b]'
                  }
                >
                  {entry.text}
                </div>
              ))
            )}
            <div ref={serialEndRef} />
          </div>
        </div>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#19243b]/40 p-6"
        onClick={() => setFullscreen(false)}
      >
        <div className="w-full max-w-3xl h-[82vh]" onClick={(e) => e.stopPropagation()}>
          {card}
        </div>
      </div>
    );
  }

  return card;
};
