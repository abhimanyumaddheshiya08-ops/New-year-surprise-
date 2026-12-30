import React, { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { ChapterId } from '../types';
import { CHAPTERS } from '../data/wonderlandData';

interface ChapterCurtainProps {
  chapterId: ChapterId | null;
  onDone: () => void;
}

export const ChapterCurtain: React.FC<ChapterCurtainProps> = ({ chapterId, onDone }) => {
  useEffect(() => {
    if (!chapterId) return;
    const t = window.setTimeout(onDone, 560);
    return () => window.clearTimeout(t);
  }, [chapterId, onDone]);

  if (!chapterId) return null;
  const meta = CHAPTERS.find((c) => c.id === chapterId);
  if (!meta) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center animate-curtain overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${meta.accent}38 0%, rgba(18, 16, 38, 0.94) 58%, rgba(8, 9, 22, 0.98) 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Subtle golden halo ring */}
      <div
        className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#f2c46d]/40 absolute animate-ring-spin"
        style={{
          boxShadow: `0 0 80px ${meta.accent}33, inset 0 0 50px rgba(242,196,109,0.16)`,
        }}
      />
      <div className="relative text-center px-6 text-white space-y-2.5">
        <div className="inline-flex items-center gap-2 text-[#f7dca0]">
          <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#f2c46d]" />
          <Sparkles className="w-4 h-4 animate-twinkle" />
          <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#f2c46d]" />
        </div>
        <p className="text-[11px] font-mono tracking-[0.28em] uppercase text-[#ffe9bc]/85">
          {String(meta.number).padStart(2, '0')} · {meta.realm}
        </p>
        <h2 className="font-display text-3xl sm:text-5xl tracking-tight text-gold-gradient drop-shadow-lg">
          {meta.title}
        </h2>
        <div className="mx-auto mt-2 w-28 h-[1.5px] bg-gradient-to-r from-transparent via-[#f2c46d]/90 to-transparent" />
      </div>
    </div>
  );
};
