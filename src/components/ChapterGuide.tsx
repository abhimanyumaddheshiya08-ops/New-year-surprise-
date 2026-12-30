import React, { useEffect, useRef } from 'react';
import { ChapterId, ChapterMeta } from '../types';
import { CHAPTERS } from '../data/wonderlandData';
import { Sparkles } from 'lucide-react';

interface ChapterGuideProps {
  currentChapter: ChapterMeta;
  completedChapters: ChapterId[];
  onSelectChapter: (id: ChapterId) => void;
}

export const ChapterGuide: React.FC<ChapterGuideProps> = ({
  currentChapter,
  completedChapters,
  onSelectChapter,
}) => {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const dark = currentChapter.navTheme === 'dark';

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentChapter.id]);

  return (
    <nav
      aria-label="10 Wonderland Realms"
      className={`no-print fixed bottom-0 left-0 right-0 z-30 pb-safe backdrop-blur-md border-t transition-colors duration-300 ${
        dark
          ? 'bg-[#0f1428]/78 border-white/10'
          : 'bg-white/88 border-[#23263d]/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-5 py-1.5 overflow-x-auto no-scrollbar">
        <div className="flex items-center justify-start md:justify-center gap-1 min-w-max">
          {CHAPTERS.map((ch) => {
            const active = ch.id === currentChapter.id;
            const visited = completedChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                ref={active ? activeRef : undefined}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? dark
                      ? 'bg-white/16 text-white'
                      : 'bg-[#23263d] text-white'
                    : dark
                    ? 'text-white/65 hover:text-white hover:bg-white/8'
                    : 'text-[#565b75] hover:text-[#23263d] hover:bg-black/5'
                }`}
              >
                <span
                  className="font-mono text-[10px] tabular-nums opacity-80"
                  style={active ? { color: dark ? ch.accent : '#f5d080' } : undefined}
                >
                  {String(ch.number).padStart(2, '0')}
                </span>
                <span>{ch.shortTitle}</span>
                {visited && !active && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: ch.accent }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export const ReminderToast: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#1f243b]/94 text-white text-xs font-medium shadow-xl border border-white/15 flex items-center gap-2 animate-fade-up max-w-[92vw]"
    >
      <Sparkles className="w-3.5 h-3.5 text-[#f2c46d] shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
};
