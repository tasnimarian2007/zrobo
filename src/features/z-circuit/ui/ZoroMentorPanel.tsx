import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Bot,
  Eye,
  Lightbulb,
  Loader2,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  AIContext,
  CircuitPatch,
  DiagnosticResult,
  MentorMessage,
  MentorMode,
} from '../core/types';

interface ZoroMentorPanelProps {
  isEditMode: boolean;
  aiContext: AIContext;
  messages: MentorMessage[];
  isLoading: boolean;
  onSendPrompt: (mode: MentorMode, prompt: string, diagnosticId?: string) => void;
  onHighlightEntity: (labelOrId: string) => void;
  onApplyFix: (patch: CircuitPatch, label: string) => void;
}

const QUICK_MODES: { mode: MentorMode; label: string; prompt: string }[] = [
  { mode: 'inspect', label: 'Inspect', prompt: 'Inspect my current circuit and summarize how it is wired.' },
  { mode: 'diagnose', label: 'Find Mistakes', prompt: 'Check my circuit for electrical or wiring mistakes.' },
  { mode: 'hint', label: 'Give Hint', prompt: 'Give me a progressive hint for the top issue without spoiling the full fix.' },
  { mode: 'check_code', label: 'Check Code', prompt: 'Compare my Arduino code against my breadboard wiring and flag mismatches.' },
  { mode: 'guide', label: 'Step-by-Step', prompt: 'Guide me step by step to fix or improve this circuit.' },
  { mode: 'explain_circuit', label: 'Explain Flow', prompt: 'Explain how current and signals flow through my circuit.' },
];

export const ZoroMentorPanel: React.FC<ZoroMentorPanelProps> = ({
  isEditMode,
  aiContext,
  messages,
  isLoading,
  onSendPrompt,
  onHighlightEntity,
  onApplyFix,
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isLoading]);

  const topDiagnostic: DiagnosticResult | undefined = aiContext.diagnostics.find(
    (d) => d.severity === 'error' || d.severity === 'warning'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    onSendPrompt('chat', trimmed);
  };

  // Highlight clickable component labels (e.g., LED1, R1, UNO1, BTN1, POT1) inside AI replies
  const renderInteractiveContent = (text: string) => {
    const knownLabels = aiContext.inventory.map((c) => c.label).filter(Boolean);
    if (knownLabels.length === 0) return <span className="whitespace-pre-wrap">{text}</span>;

    const escaped = knownLabels
      .sort((a, b) => b.length - a.length)
      .map((l) => l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`\\b(${escaped.join('|')})\\b`, 'g');
    const parts = text.split(re);

    return (
      <span className="whitespace-pre-wrap">
        {parts.map((part, idx) => {
          if (knownLabels.includes(part)) {
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onHighlightEntity(part)}
                title={`Highlight ${part} on breadboard`}
                className="inline font-mono font-semibold text-sky-700 dark:text-sky-400 underline decoration-sky-400/50 hover:decoration-sky-500 cursor-pointer mx-0.5"
              >
                {part}
              </button>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
      </span>
    );
  };

  const activeNetCount = aiContext.nets.length;

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-white dark:bg-slate-900">
      {/* Zoro Header with Live Auto-Read Context Summary */}
      <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Zoro Active Mentor
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
            <Eye className="w-3 h-3" />
            Auto-reading live
          </span>
        </div>

        {/* Unboxed live graph context digest */}
        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1.5 flex-wrap">
          <span>{aiContext.inventory.length} parts</span>
          <span aria-hidden="true">·</span>
          <span>{activeNetCount} nets</span>
          <span aria-hidden="true">·</span>
          <span>{aiContext.diagnostics.length} checks</span>
          <span aria-hidden="true">·</span>
          <span>rev {aiContext.revision.slice(0, 6)}</span>
        </div>
      </div>

      {/* Proactive Live Observation Banner (updates automatically on every wire/edit!) */}
      {topDiagnostic && (
        <div className="mx-3 mt-2.5 p-2.5 rounded-lg border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/30 space-y-1.5">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="min-w-0 text-xs">
              <div className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {topDiagnostic.title}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                {topDiagnostic.ruleId} ({topDiagnostic.certainty}) — detected automatically as you edit.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 pl-5 flex-wrap">
            <button
              type="button"
              onClick={() =>
                onSendPrompt(
                  'hint',
                  `Give me a hint about ${topDiagnostic.ruleId}: ${topDiagnostic.title}`,
                  topDiagnostic.id
                )
              }
              disabled={isLoading}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors cursor-pointer"
            >
              <Lightbulb className="w-3 h-3 text-amber-500" />
              Hint
            </button>
            <button
              type="button"
              onClick={() =>
                onSendPrompt(
                  'diagnose',
                  `Explain ${topDiagnostic.ruleId} (${topDiagnostic.title}) in my current circuit and how to fix it.`,
                  topDiagnostic.id
                )
              }
              disabled={isLoading}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-sky-500" />
              Explain
            </button>
            {topDiagnostic.fix && (
              <button
                type="button"
                disabled={!isEditMode}
                title={isEditMode ? topDiagnostic.fix.summary : 'Unlock EDIT in top bar to apply fixes'}
                onClick={() => onApplyFix(topDiagnostic.fix!.patch, topDiagnostic.fix!.summary)}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white transition-colors cursor-pointer"
              >
                <Wrench className="w-3 h-3" />
                Apply Fix
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick Action Mode Buttons */}
      <div className="px-3 pt-2.5 pb-1.5 flex flex-wrap gap-1.5 border-b border-slate-100 dark:border-slate-800/80">
        {QUICK_MODES.map((item) => (
          <button
            key={item.mode}
            type="button"
            disabled={isLoading}
            onClick={() => onSendPrompt(item.mode, item.prompt)}
            className="px-2 py-1 text-[11px] font-medium rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 hover:text-sky-700 dark:hover:bg-sky-950/60 dark:hover:text-sky-300 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Chat Conversation Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {messages.length === 0 ? (
          <div className="py-6 px-2 text-center space-y-2">
            <p className="font-medium text-slate-800 dark:text-slate-200">
              Zoro reads your live breadboard, wires, diagnostics, and code automatically.
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Make any wiring change or ask a question below—no manual sync or screenshots needed. Click any part label in Zoro&apos;s reply to highlight it on the canvas.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isStale = msg.role === 'assistant' && msg.revision !== aiContext.revision;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-lg px-3 py-2 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-sky-600 text-white'
                      : msg.error
                      ? 'bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                      : 'bg-slate-50 dark:bg-slate-800/75 border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.role === 'assistant'
                    ? renderInteractiveContent(msg.content)
                    : msg.content}
                  {msg.error && (
                    <div className="mt-2">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => {
                          const idx = messages.findIndex((m) => m.id === msg.id);
                          const prevUser = [...messages.slice(0, idx)]
                            .reverse()
                            .find((m) => m.role === 'user');
                          if (prevUser) {
                            onSendPrompt('chat', prevUser.content);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-red-300 dark:border-red-700 bg-white/80 dark:bg-red-900/40 px-2.5 py-1 text-[11px] font-medium text-red-700 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900/60 disabled:opacity-50 transition"
                      >
                        Retry
                      </button>
                    </div>
                  )}
                </div>
                {isStale && (
                  <span className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                    Circuit updated since this reply · ask again for fresh analysis
                  </span>
                )}
              </div>
            );
          })
        )}

        {isLoading && (
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 px-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600 dark:text-sky-400" />
            <span>Reading live circuit graph…</span>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
      >
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Zoro about your wiring, LEDs, or code..."
            className="flex-1 px-2.5 py-2 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 dark:focus:border-sky-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send message to Zoro Mentor"
            className="p-2 rounded-md bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
};
