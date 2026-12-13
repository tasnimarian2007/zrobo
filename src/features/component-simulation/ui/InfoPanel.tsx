import React, { useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { UiStrings } from '../data/i18n';
import { Lesson } from '../data/types';
import { FeatureIcon } from './Icons';

export type InfoTab = 'overview' | 'pinout' | 'example' | 'specs';

interface InfoPanelProps {
  lesson: Lesson;
  strings: UiStrings;
  activeTab: InfoTab;
  onTabChange: (tab: InfoTab) => void;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({
  lesson,
  strings,
  activeTab,
  onTabChange,
}) => {
  const [expanded, setExpanded] = useState(false);

  const tabs: { key: InfoTab; label: string }[] = [
    { key: 'overview', label: strings.tabs.overview },
    { key: 'pinout', label: strings.tabs.pinout },
    { key: 'example', label: strings.tabs.example },
    { key: 'specs', label: strings.tabs.specs },
  ];

  const renderBody = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-3.5">
            <div>
              <h2 className="font-display font-bold text-[19px] tracking-[0.04em] text-[#19243b]">
                {lesson.overview.title}
              </h2>
              <p className="text-[13.5px] leading-[1.55] text-[#4b463d] mt-1.5">
                {lesson.overview.body}
              </p>
            </div>
            <div className="space-y-2 pt-0.5">
              {lesson.overview.rows.map((row, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#f4eddd] border border-[#e3d7c0] flex items-center justify-center text-[#19243b] shrink-0">
                    <FeatureIcon name={row.icon} className="w-4 h-4" />
                  </span>
                  <div className="text-[13px] text-[#3f3a32] leading-snug">
                    {row.text}
                    {row.code && (
                      <code className="font-mono-code text-[12px] px-1.5 py-0.5 rounded bg-[#f1e9d6] border border-[#dfd2ba] text-[#244394] font-semibold">
                        {row.code}
                      </code>
                    )}
                    {row.suffix ?? ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'pinout':
        return (
          <div className="space-y-3">
            <div>
              <h2 className="font-display font-bold text-[19px] tracking-[0.04em] text-[#19243b]">
                {strings.tabs.pinout}
              </h2>
              <p className="text-[12.5px] text-[#6d665a] mt-0.5">{lesson.pinoutSubtitle}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e5d9c3] text-[10px] font-display font-bold tracking-[0.07em] text-[#857d6f]">
                    <th className="py-1.5 pr-2">{strings.pinoutCols.pin}</th>
                    <th className="py-1.5 pr-2">{strings.pinoutCols.connects}</th>
                    <th className="py-1.5">{strings.pinoutCols.does}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee4d0]">
                  {lesson.pinout.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-2 pr-2 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 font-mono-code text-[12px] font-semibold text-[#19243b]">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#19243b]/30"
                            style={{ backgroundColor: row.color }}
                          />
                          {row.pin}
                        </span>
                      </td>
                      <td className="py-2 pr-2 text-[12.5px] font-semibold text-[#19243b]">
                        {row.connects}
                      </td>
                      <td className="py-2 text-[12px] text-[#565046] leading-snug">
                        {row.does}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'example':
        return (
          <div className="space-y-3">
            <h2 className="font-display font-bold text-[19px] tracking-[0.04em] text-[#19243b]">
              {lesson.exampleTitle}
            </h2>
            <ol className="space-y-2.5">
              {lesson.exampleSteps.map((st) => (
                <li key={st.step} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#efe6d2] border border-[#dfd2ba] text-[#19243b] font-mono-code text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {st.step}
                  </span>
                  <div className="text-[12.5px] text-[#433e36] leading-relaxed">
                    {st.code && (
                      <code className="font-mono-code text-[11.5px] px-1.5 py-0.5 rounded bg-[#f1e9d6] border border-[#dfd2ba] text-[#244394] font-semibold mr-1.5">
                        {st.code}
                      </code>
                    )}
                    <span>{st.text}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        );

      case 'specs':
        return (
          <div className="space-y-3">
            <h2 className="font-display font-bold text-[19px] tracking-[0.04em] text-[#19243b]">
              {strings.tabs.specs}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {lesson.specs.map((sp, idx) => (
                <div
                  key={idx}
                  className="px-3 py-2 rounded-lg bg-[#f6f0e2] border border-[#e4d8c1]"
                >
                  <div className="font-display text-[10px] font-bold tracking-[0.06em] text-[#847c6e]">
                    {sp.label}
                  </div>
                  <div className="text-[13px] font-semibold text-[#19243b] mt-0.5 tabular-nums">
                    {sp.value}{' '}
                    {sp.code && (
                      <code className="font-mono-code text-[11px] text-[#244394]">{sp.code}</code>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  const cardContent = (
    <div
      className="flex flex-col rounded-xl border overflow-hidden h-full"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-tan)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* Tabs Header */}
      <div className="flex items-center justify-between px-3.5 pt-1.5 border-b border-[#e5d9c3] bg-[#f8f3e6] shrink-0">
        <div className="flex items-center gap-3 overflow-x-auto" role="tablist">
          {tabs.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(t.key)}
                className={`relative py-2 font-display text-[11px] font-bold tracking-[0.06em] whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-[#19243b]' : 'text-[#7c7364] hover:text-[#19243b]'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full bg-[#19243b]" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="p-1.5 rounded-lg text-[#6e675b] hover:bg-[#ebe1ca] hover:text-[#19243b] transition-colors cursor-pointer shrink-0 ml-1"
          title={expanded ? strings.exitFullscreen : strings.fullscreen}
          aria-label={expanded ? strings.exitFullscreen : strings.fullscreen}
        >
          {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Scrollable Tab Body */}
      <div className="p-4 overflow-y-auto flex-1 min-h-0">{renderBody()}</div>
    </div>
  );

  if (expanded) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#19243b]/40 p-6"
        onClick={() => setExpanded(false)}
      >
        <div className="w-full max-w-2xl h-[75vh]" onClick={(e) => e.stopPropagation()}>
          {cardContent}
        </div>
      </div>
    );
  }

  return cardContent;
};
