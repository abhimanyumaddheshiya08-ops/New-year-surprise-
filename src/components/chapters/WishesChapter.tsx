import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  Sparkles,
  X,
} from 'lucide-react';
import { ASSETS, WISHES } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface WishesChapterProps {
  viewedWishes: number[];
  onViewWish: (id: number) => void;
  onNext: () => void;
}

const WISH_EMOJIS = ['🌸', '✨', '🌍', '🌿', '💗'];

export const WishesChapter: React.FC<WishesChapterProps> = ({
  viewedWishes,
  onViewWish,
  onNext,
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const openWish = (idx: number) => {
    setOpenIdx(idx);
    onViewWish(WISHES[idx].id);
    sfx.giftOpen();
  };

  const activeWish = openIdx !== null ? WISHES[openIdx] : null;
  const topRow = WISHES.slice(0, 3);
  const bottomRow = WISHES.slice(3, 5);

  const renderCard = (w: typeof WISHES[number], idx: number) => {
    const seen = viewedWishes.includes(w.id);
    const emoji = WISH_EMOJIS[idx % WISH_EMOJIS.length];
    return (
      <button
        key={w.id}
        type="button"
        onClick={() => openWish(idx)}
        className="group relative text-left rounded-[26px] p-6 sm:p-7 border border-white/95 shadow-[0_14px_38px_rgba(72,56,112,0.12)] hover:shadow-[0_22px_50px_rgba(72,56,112,0.2)] hover:-translate-y-1.5 active:scale-[0.98] transition cursor-pointer overflow-hidden flex flex-col justify-between min-h-[190px] w-full"
        style={{ background: w.surface }}
      >
        <div
          className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-35 blur-2xl pointer-events-none"
          style={{ backgroundColor: w.accent }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-3xl group-hover:scale-110 transition-transform select-none">
            {emoji}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono" style={{ color: w.accent }}>
            {seen ? (
              <>
                <MailOpen className="w-3.5 h-3.5" />
                <span>Read</span>
              </>
            ) : (
              <span>0{w.id}</span>
            )}
          </span>
        </div>

        <div
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 mt-6 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em]" style={{ color: w.accent }}>
            {w.theme}
          </p>
          <h2 className="font-display text-xl sm:text-2xl text-[#25243c] leading-snug">
            {w.title}
          </h2>
          <p className="pt-1 text-xs font-semibold" style={{ color: w.accent }}>
            {seen ? 'Open again →' : 'Tap to unwrap wish →'}
          </p>
        </div>
      </button>
    );
  };

  return (
    <section className="relative min-h-[100svh] w-full pt-20 pb-28 px-4 text-[#25243c]">
      {/* Butterfly Dreamland Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <img
          src={ASSETS.butterflyDreamland}
          alt=""
          className="w-full h-full object-cover opacity-72 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 18%, rgba(255,190,220,0.34), transparent 44%), radial-gradient(circle at 78% 22%, rgba(168,216,255,0.32), transparent 44%), linear-gradient(175deg, rgba(247,243,255,0.84) 0%, rgba(238,247,252,0.8) 55%, rgba(253,242,248,0.9) 100%)',
          }}
        />
      </div>

      {/* Gentle Floating Butterflies */}
      <span className="fixed top-28 left-[8%] text-2xl animate-butterfly pointer-events-none opacity-75" aria-hidden="true">🦋</span>
      <span className="fixed top-48 right-[9%] text-xl animate-butterfly pointer-events-none opacity-65" style={{ animationDelay: '2s' }} aria-hidden="true">🦋</span>

      <div className="max-w-5xl mx-auto space-y-9">
        <header className="text-center max-w-2xl mx-auto animate-fade-up space-y-2.5">
          <p className="text-xs font-mono tracking-[0.2em] text-[#6d55b8]">
            05 · Butterfly Dreamland · {viewedWishes.length} of {WISHES.length} opened
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#25243c] leading-tight">
            Five Special Wishes for 2027
          </h1>
          <p className="text-sm sm:text-base text-[#4e4b6d] leading-relaxed">
            Bas 5 bilkul special aur dil se likhi hui wishes—har card apna alag New Year blessing lekar aata hai!
          </p>
        </header>

        {/* Refined Progress Strip */}
        <div className="max-w-sm mx-auto space-y-2">
          <div className="h-2 rounded-full bg-white/80 overflow-hidden shadow-inner">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((viewedWishes.length / WISHES.length) * 100))}%`,
                background: 'linear-gradient(90deg, #e86da3 0%, #7c62b8 55%, #4cb8eb 100%)',
              }}
            />
          </div>
          <p className="text-center text-xs text-[#5d597a]">
            {viewedWishes.length >= WISHES.length
              ? 'All 5 wishes opened — may every single one come true! ✨'
              : `${WISHES.length - viewedWishes.length} more wish${WISHES.length - viewedWishes.length === 1 ? '' : 'es'} waiting to be opened`}
          </p>
        </div>

        {/* Balanced Luxury 3 + 2 Envelope Grid */}
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topRow.map((w, idx) => renderCard(w, idx))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {bottomRow.map((w, idx) => renderCard(w, idx + 3))}
          </div>
        </div>

        <div className="text-center pt-3">
          <button
            type="button"
            onClick={() => {
              sfx.pageTurn();
              onNext();
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#25243c] text-white text-sm font-semibold cursor-pointer hover:bg-[#383657] shadow-lg transition"
          >
            <span>Next: Secret Forest Notes 🌿</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Opened Wish Letter Modal */}
      {activeWish && openIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeWish.title}
        >
          <button
            type="button"
            aria-label="Close wish"
            onClick={() => setOpenIdx(null)}
            className="absolute inset-0 bg-[#17132a]/68 backdrop-blur-xs cursor-pointer"
          />
          <article
            key={activeWish.id}
            className="relative z-10 w-full max-w-lg rounded-[30px] p-7 sm:p-10 shadow-2xl border-2 border-white animate-bloom-pop"
            style={{ background: activeWish.surface }}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(null)}
              aria-label="Close"
              className="absolute top-4 right-4 p-2 rounded-full bg-white/80 hover:bg-white text-[#25243c] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono" style={{ color: activeWish.accent }}>
              <span className="text-2xl">{WISH_EMOJIS[openIdx % WISH_EMOJIS.length]}</span>
              <span>Wish 0{activeWish.id} of 0{WISHES.length} · {activeWish.theme}</span>
            </div>

            <h2 className="mt-3 font-display text-2xl sm:text-3xl text-[#25243c] leading-snug">
              {activeWish.title}
            </h2>

            <div className="gold-divider my-5">
              <Sparkles className="w-3.5 h-3.5" style={{ color: activeWish.accent }} />
            </div>

            <p className="text-base sm:text-lg text-[#35324e] leading-relaxed">
              {activeWish.body}
            </p>

            <p
              className="mt-6 pt-4 border-t border-black/10 font-serif-accent italic text-xl sm:text-2xl"
              style={{ color: activeWish.accent }}
            >
              {activeWish.closing}
            </p>

            <div className="mt-7 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => openWish((openIdx - 1 + WISHES.length) % WISHES.length)}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white/90 text-xs font-semibold text-[#2e2c48] hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => openWish((openIdx + 1) % WISHES.length)}
                className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[#25243c] text-white text-xs font-semibold hover:bg-[#383657] cursor-pointer"
              >
                Next Wish <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      )}
    </section>
  );
};
