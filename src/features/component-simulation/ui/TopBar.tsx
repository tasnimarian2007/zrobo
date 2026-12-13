import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { UiStrings } from '../data/i18n';

interface TopBarProps {
  strings: UiStrings;
  doneCount: number;
  totalCount: number;
  onClickProgress: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  strings,
  doneCount,
  totalCount,
  onClickProgress,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const dateLabel = now
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
    .toUpperCase();

  const timeLabel = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const pct = Math.min(100, Math.round((doneCount / totalCount) * 100));

  return (
    <header className="cl-topbar flex items-center justify-between gap-4 px-4 sm:px-5 py-2 select-none">
      {/* Original CircuitLab Brand Lockup */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
          style={{
            backgroundColor: '#19243b',
            borderColor: '#19243b',
          }}
          aria-hidden="true"
        >
          {/* Original geometric circuit loop emblem */}
          <svg viewBox="0 0 36 36" className="w-7 h-7">
            <rect
              x="5"
              y="9"
              width="26"
              height="18"
              rx="6"
              fill="none"
              stroke="#faf6ec"
              strokeWidth="2.4"
            />
            <circle cx="13" cy="18" r="3" fill="#1fb5b0" />
            <circle cx="23" cy="18" r="3" fill="#faf6ec" />
            <line x1="16" y1="18" x2="20" y2="18" stroke="#1fb5b0" strokeWidth="2.2" />
            <line x1="13" y1="5" x2="13" y2="9" stroke="#1fb5b0" strokeWidth="2" strokeLinecap="round" />
            <line x1="23" y1="27" x2="23" y2="31" stroke="#faf6ec" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <div className="leading-tight min-w-0">
          <div className="font-display font-bold text-[19px] tracking-[0.08em] text-[#19243b] truncate">
            {strings.brandName}
          </div>
          <div className="text-[10.5px] font-semibold tracking-[0.18em] text-[#7c7364] truncate">
            {strings.tagline}
          </div>
        </div>
      </div>

      {/* Right Progress Card + Live Clock */}
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="flex items-center gap-3.5 px-3.5 py-1.5 rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-tan)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <button
            type="button"
            onClick={onClickProgress}
            className="flex items-center gap-2.5 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1fb5b0] rounded-md"
            title={strings.rail.lessons}
          >
            <BookOpen className="w-4 h-4 text-[#19243b] shrink-0" />
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-[11px] font-bold tracking-[0.06em] text-[#19243b] whitespace-nowrap">
                  {strings.basics}
                </span>
                <span className="font-mono-code text-[11px] font-semibold text-[#19243b] whitespace-nowrap">
                  {doneCount}/{totalCount}
                </span>
              </div>
              <div className="w-24 h-1.5 rounded-full bg-[#e6dcc6] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: 'var(--teal)' }}
                />
              </div>
            </div>
          </button>

          <div className="w-px h-7 bg-[#e2d6be] hidden sm:block" />

          <div className="hidden sm:flex flex-col text-right font-mono-code text-[11px] leading-tight text-[#5d574c] whitespace-nowrap">
            <span className="font-semibold text-[#19243b]">{dateLabel}</span>
            <span>{timeLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
