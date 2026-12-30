import React, { useEffect, useState } from 'react';
import {
  Home,
  ArrowLeft,
  Compass,
  Volume2,
  VolumeX,
  Music2,
  X,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { ChapterId, ChapterMeta } from '../types';
import { CHAPTERS } from '../data/wonderlandData';

interface TopNavProps {
  currentChapter: ChapterMeta;
  completedChapters: ChapterId[];
  canGoBack: boolean;
  sfxMuted: boolean;
  musicOpen: boolean;
  onHome: () => void;
  onBack: () => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onResetProgress: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentChapter,
  completedChapters,
  canGoBack,
  sfxMuted,
  musicOpen,
  onHome,
  onBack,
  onToggleSfx,
  onToggleMusic,
  onSelectChapter,
  onResetProgress,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dark = currentChapter.navTheme === 'dark';

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const progressPct = Math.round((completedChapters.length / CHAPTERS.length) * 100);

  return (
    <>
      <header
        className={`no-print fixed top-0 left-0 right-0 z-40 transition-colors duration-300 backdrop-blur-md border-b ${
          dark
            ? 'bg-[#0f1428]/72 text-[#f4f7ff] border-white/10'
            : 'bg-white/82 text-[#23263d] border-[#23263d]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Brand & Quick Return */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onHome}
              aria-label="Home"
              className={`p-2 rounded-lg transition cursor-pointer ${
                dark ? 'hover:bg-white/10 text-white/90' : 'hover:bg-black/5 text-[#23263d]'
              }`}
            >
              <Home className="w-4 h-4" />
            </button>
            {canGoBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className={`p-2 rounded-lg transition cursor-pointer ${
                  dark ? 'hover:bg-white/10 text-white/80' : 'hover:bg-black/5 text-[#3f4460]'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <span className="font-display text-sm sm:text-base font-semibold tracking-tight whitespace-nowrap truncate ml-1">
              Parita&apos;s Wonderland
            </span>
          </div>

          {/* Zone 2: Clean text metadata (zero pills) */}
          {currentChapter.id !== 'welcome' && (
            <div
              className={`hidden md:flex items-center gap-2 text-xs whitespace-nowrap ${
                dark ? 'text-white/70' : 'text-[#555a75]'
              }`}
            >
              <span className="font-mono tabular-nums">
                {String(currentChapter.number).padStart(2, '0')}/{CHAPTERS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentChapter.realm}</span>
            </div>
          )}

          {/* Zone 3: Real audio & map controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              className={`p-2 rounded-lg transition cursor-pointer ${
                dark
                  ? sfxMuted
                    ? 'text-white/45 hover:bg-white/10'
                    : 'text-[#f2c46d] hover:bg-white/10'
                  : sfxMuted
                  ? 'text-[#8b8fa6] hover:bg-black/5'
                  : 'text-[#23263d] hover:bg-black/5'
              }`}
            >
              {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label="Toggle music"
              className={`p-2 rounded-lg transition cursor-pointer ${
                dark
                  ? musicOpen
                    ? 'bg-white/14 text-[#f2c46d]'
                    : 'text-white/80 hover:bg-white/10'
                  : musicOpen
                  ? 'bg-[#23263d]/10 text-[#23263d]'
                  : 'text-[#3e425b] hover:bg-black/5'
              }`}
            >
              <Music2 className="w-4 h-4" />
            </button>
            {currentChapter.id !== 'welcome' && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap border ${
                  dark
                    ? 'border-white/20 bg-white/10 text-white hover:bg-white/18'
                    : 'border-[#23263d]/18 bg-[#23263d] text-white hover:bg-[#353a5a]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Realms</span>
                <span className="tabular-nums opacity-75">{progressPct}%</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Wonderland Realms Map">
          <button
            type="button"
            aria-label="Close map"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#0d1122]/55 backdrop-blur-xs cursor-pointer"
          />
          <aside className="relative z-10 w-full max-w-sm h-full bg-[#fafbfe] text-[#22263d] shadow-2xl border-l border-[#22263d]/10 flex flex-col">
            <div className="px-5 py-4 border-b border-[#22263d]/10 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#6d728f]">
                  10 Fantasy Realms
                </p>
                <h2 className="font-display text-lg text-[#22263d]">World Map</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg hover:bg-black/5 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#22263d]/8">
              <div className="flex justify-between text-xs text-[#595f7a] mb-1.5">
                <span>Explored</span>
                <span className="font-mono tabular-nums font-semibold">
                  {completedChapters.length}/{CHAPTERS.length}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#e6e9f4] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    background: 'linear-gradient(90deg, #56c2f5 0%, #9b72cf 50%, #e0b059 100%)',
                  }}
                />
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {CHAPTERS.map((ch) => {
                const active = ch.id === currentChapter.id;
                const done = completedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      onSelectChapter(ch.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                      active ? 'bg-[#edf1fb] text-[#1c2038]' : 'hover:bg-[#f4f6fc] text-[#414764]'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold text-white shrink-0"
                      style={{ backgroundColor: ch.accent }}
                    >
                      {String(ch.number).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{ch.title}</div>
                      <div className="text-[11px] text-[#6d728f] truncate">{ch.realm}</div>
                    </div>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#2d8a64] shrink-0" />}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#22263d]/10 flex items-center justify-between">
              <span className="text-[11px] text-[#707693]">Saved on this device</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setDrawerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#b83b62] hover:underline font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset progress
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
