import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { UiStrings } from '../data/i18n';
import { LESSON_CATALOG } from '../data/lessons';
import { LessonThumbnail } from '../scene/parts/Thumbnails';

interface CarouselProps {
  strings: UiStrings;
  activeLessonId: number;
  doneLessons: number[];
  onSelectLesson: (id: number) => void;
}

/** Three balanced 5-tile pages across the 15 built lessons (Lesson 6 stays in the full directory modal). */
const CAROUSEL_PAGES: number[][] = [
  [1, 2, 3, 4, 5],
  [7, 8, 9, 10, 11],
  [12, 13, 14, 15, 16],
];

export const Carousel: React.FC<CarouselProps> = ({
  strings,
  activeLessonId,
  doneLessons,
  onSelectLesson,
}) => {
  const [page, setPage] = useState(0);
  const maxPage = CAROUSEL_PAGES.length - 1;

  // Automatically jump carousel to the page containing the active lesson
  useEffect(() => {
    const foundPage = CAROUSEL_PAGES.findIndex((ids) => ids.includes(activeLessonId));
    if (foundPage >= 0) {
      setPage(foundPage);
    }
  }, [activeLessonId]);

  const pageIds = CAROUSEL_PAGES[page] ?? CAROUSEL_PAGES[0];
  const visibleItems = pageIds
    .map((id) => LESSON_CATALOG.find((item) => item.id === id))
    .filter((item): item is (typeof LESSON_CATALOG)[number] => Boolean(item));

  const firstId = pageIds[0];
  const lastId = pageIds[pageIds.length - 1];

  return (
    <section className="cl-bottom flex flex-col justify-end select-none">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-display font-bold text-[12px] tracking-[0.08em] text-[#19243b]">
          {strings.lessonsHeading}
        </span>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1">
            {CAROUSEL_PAGES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPage(idx)}
                aria-label={`Lessons page ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  page === idx ? 'w-5 bg-[#1fb5b0]' : 'w-1.5 bg-[#d5c8b0] hover:bg-[#b8a98f]'
                }`}
              />
            ))}
          </div>
          <span className="font-mono-code text-[11px] text-[#7c7364]">
            {firstId}–{lastId} / {LESSON_CATALOG.length}
          </span>
        </div>
      </div>

      <div className="relative flex items-center gap-2.5">
        {/* Left page arrow */}
        {page > 0 && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="w-8 h-8 rounded-full border bg-[#fcf9f2] border-[#dcd0b8] text-[#19243b] hover:bg-white shadow-sm flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            aria-label="Previous lessons"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 flex-1 min-w-0">
          {visibleItems.map((item) => {
            const isActive = item.id === activeLessonId;
            const isDone = doneLessons.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={!item.available}
                onClick={() => item.available && onSelectLesson(item.id)}
                className={`relative flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-left transition-all min-w-0 ${
                  !item.available
                    ? 'bg-[#f4eddc] border-[#e2d7c2] opacity-60 cursor-not-allowed'
                    : isActive
                      ? 'bg-[#fcf9f2] border-[#1fb5b0] ring-1 ring-[#1fb5b0] shadow-sm cursor-pointer'
                      : 'bg-[#fcf9f2] border-[#dfd2ba] hover:border-[#b9aa8f] hover:bg-white cursor-pointer'
                }`}
              >
                <LessonThumbnail thumbKey={item.thumbKey} muted={!item.available} />

                <div className="min-w-0 flex-1">
                  <div className="font-display font-bold text-[11.5px] tracking-[0.03em] text-[#19243b] leading-tight line-clamp-2">
                    {item.title}
                  </div>
                  {!item.available && (
                    <div className="text-[10px] text-[#847c6e] mt-0.5">
                      {strings.comingSoon}
                    </div>
                  )}
                </div>

                {item.available && (
                  <ChevronRight className="w-3.5 h-3.5 text-[#857d6f] shrink-0" />
                )}

                {isDone && (
                  <span
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#1fb5b0] text-white border-2 border-[#f4ecda] flex items-center justify-center shadow-xs"
                    title="Lesson completed"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right page arrow */}
        {page < maxPage && (
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
            className="w-8 h-8 rounded-full border bg-[#fcf9f2] border-[#dcd0b8] text-[#19243b] hover:bg-white shadow-sm flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            aria-label="Next lessons"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </section>
  );
};
