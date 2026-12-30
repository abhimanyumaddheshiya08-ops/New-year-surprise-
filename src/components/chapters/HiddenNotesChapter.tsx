import React, { useState } from 'react';
import { ArrowRight, Mail, RotateCcw, Sparkles, X } from 'lucide-react';
import { ASSETS, HIDDEN_NOTES } from '../../data/wonderlandData';
import { HiddenNoteItem } from '../../types';
import { sfx } from '../../utils/sound';

interface HiddenNotesChapterProps {
  discoveredNotes: string[];
  onDiscoverNote: (id: string) => void;
  onResetNotes: () => void;
  onNext: () => void;
}

const SPOTS: Array<{ left: string; top: string }> = [
  { left: '14%', top: '24%' },
  { left: '34%', top: '18%' },
  { left: '54%', top: '36%' },
  { left: '78%', top: '22%' },
  { left: '86%', top: '52%' },
  { left: '16%', top: '66%' },
  { left: '38%', top: '60%' },
  { left: '66%', top: '72%' },
  { left: '28%', top: '82%' },
  { left: '50%', top: '82%' },
];

export const HiddenNotesChapter: React.FC<HiddenNotesChapterProps> = ({
  discoveredNotes,
  onDiscoverNote,
  onResetNotes,
  onNext,
}) => {
  const [active, setActive] = useState<HiddenNoteItem | null>(null);

  const openNote = (note: HiddenNoteItem) => {
    setActive(note);
    if (!discoveredNotes.includes(note.id)) {
      onDiscoverNote(note.id);
      sfx.giftOpen();
    } else {
      sfx.chime();
    }
  };

  return (
    <section className="relative min-h-[100svh] w-full pt-20 pb-24 px-4 text-[#eefaf2]">
      {/* Enchanted Forest backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <img
          src={ASSETS.enchantedForest}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(10, 28, 22, 0.35) 0%, rgba(7, 18, 15, 0.78) 100%)',
          }}
        />
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono tracking-[0.2em] text-[#7ae8b2]">
            Enchanted Forest · {discoveredNotes.length}/{HIDDEN_NOTES.length} found
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#f4fff7]">
            10 Secret Forest Notes
          </h1>
          <p className="mt-2 text-sm text-[#d4ece0]">
            Jungle ke glowing lanterns pe tap karo—har envelope ke andar bilkul fresh secret note hai.
          </p>
        </div>

        {/* Interactive Forest Map */}
        <div className="relative w-full h-[380px] sm:h-[430px] rounded-3xl overflow-hidden border border-[#62d99d]/30 bg-[#0b1f19]/52 backdrop-blur-xs shadow-2xl">
          {HIDDEN_NOTES.map((note, idx) => {
            const found = discoveredNotes.includes(note.id);
            const pos = SPOTS[idx];
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => openNote(note)}
                style={{
                  left: pos.left,
                  top: pos.top,
                  animationDelay: `${(idx * 0.55) % 4.4}s`,
                  animationDuration: `${5.2 + (idx % 3) * 0.9}s`,
                }}
                aria-label={`Forest note ${note.number}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-115 animate-firefly"
              >
                {!found && (
                  <span
                    className="absolute -inset-3 rounded-full blur-lg opacity-55 group-hover:opacity-85 transition-opacity pointer-events-none"
                    style={{ backgroundColor: note.accent }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center border-2 shadow-xl ${
                    found
                      ? 'bg-[#f6fff9] text-[#112e23] border-[#f2c46d]'
                      : 'text-[#0c1d16] border-white/85'
                  }`}
                  style={{ backgroundColor: found ? '#f6fff9' : note.accent }}
                >
                  {found ? <Sparkles className="w-4 h-4 text-[#b88329]" /> : <Mail className="w-5 h-5" />}
                  <span className="text-[10px] font-mono font-bold">{note.number}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Discovered Journal (zero duplicate locked cards) */}
        <div className="rounded-3xl bg-[#0c211b]/72 border border-white/12 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg text-[#e9fbf0]">
              Discovered Notes ({discoveredNotes.length}/{HIDDEN_NOTES.length})
            </h2>
            {discoveredNotes.length < HIDDEN_NOTES.length && (
              <p className="text-xs text-[#9de6be]/80">
                Tap glowing lanterns in the forest above to unlock more.
              </p>
            )}
          </div>
          {discoveredNotes.length === 0 ? (
            <p className="text-xs sm:text-sm text-white/65">
              Abhi koi secret note unlock nahi hua—upar kisi bhi glowing lantern pe tap karo!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HIDDEN_NOTES.filter((n) => discoveredNotes.includes(n.id)).map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => openNote(note)}
                  className="text-left p-4 rounded-2xl border bg-[#122e25]/90 border-[#f2c46d]/40 text-white hover:bg-[#163a2e] transition cursor-pointer"
                >
                  <div className="flex justify-between text-[10px] font-mono" style={{ color: note.accent }}>
                    <span>Note {String(note.number).padStart(2, '0')} · {note.category}</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="mt-1.5 font-display text-sm font-semibold">{note.title}</div>
                  <p className="mt-1 text-xs text-white/75 line-clamp-2">{note.message}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => { onResetNotes(); setActive(null); sfx.pageTurn(); }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-medium text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Hide All &amp; Replay
          </button>
          <button
            type="button"
            onClick={() => { sfx.pageTurn(); onNext(); }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#62d99d] text-[#0c2119] text-sm font-bold cursor-pointer hover:brightness-105"
          >
            <span>Royal Dream Palace (Scrapbook)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close note"
            onClick={() => setActive(null)}
            className="absolute inset-0 bg-[#071510]/68 backdrop-blur-xs cursor-pointer"
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#102920] border-2 border-[#62d99d]/55 p-7 text-white shadow-2xl animate-page-reveal space-y-4">
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close"
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="text-xs font-mono" style={{ color: active.accent }}>
              Note {String(active.number).padStart(2, '0')} · {active.category}
            </p>
            <h2 className="font-display text-2xl">{active.title}</h2>
            <p className="text-sm sm:text-base text-[#e4f7ec] leading-relaxed">{active.message}</p>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="px-5 py-2 rounded-xl bg-[#62d99d] text-[#0b2018] text-xs font-bold cursor-pointer"
            >
              Keep Exploring
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
