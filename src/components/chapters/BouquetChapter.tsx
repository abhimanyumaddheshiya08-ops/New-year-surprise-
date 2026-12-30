import React, { useMemo, useState } from 'react';
import { ArrowRight, Flower2, Sparkles } from 'lucide-react';
import { ASSETS, BOUQUET_MESSAGE } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface BouquetChapterProps {
  onNext: () => void;
}

interface PetalBurst {
  id: number;
  x: number;
  y: number;
  char: string;
}

const PETAL_EMOJIS = ['🌸', '🌷', '🌺', '✨', '💗', '🌼'];

export const BouquetChapter: React.FC<BouquetChapterProps> = ({ onNext }) => {
  const [unwrapped, setUnwrapped] = useState(false);
  const [bloomCount, setBloomCount] = useState(0);
  const [bursts, setBursts] = useState<PetalBurst[]>([]);

  const fallingPetals = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        id: i,
        left: `${(i * 19 + 4) % 96}%`,
        delay: `${(i * 0.65) % 8.5}s`,
        duration: `${8.2 + (i % 5) * 1.3}s`,
        size: 16 + (i % 4) * 5,
        char: i % 3 === 0 ? '🌸' : i % 3 === 1 ? '💗' : '🌼',
      })),
    []
  );

  const spawnTapBurst = (x: number, y: number) => {
    const idBase = Date.now() + Math.random();
    const newItems: PetalBurst[] = Array.from({ length: 4 }).map((_, i) => ({
      id: idBase + i,
      x: x + (Math.random() - 0.5) * 54,
      y: y + (Math.random() - 0.5) * 44,
      char: PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)],
    }));
    setBursts((prev) => [...prev.slice(-16), ...newItems]);
    window.setTimeout(() => {
      const ids = new Set(newItems.map((n) => n.id));
      setBursts((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 900);
  };

  const handleStageClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    sfx.sparkle();
    spawnTapBurst(e.clientX, e.clientY);
  };

  const handleUnwrap = (e: React.MouseEvent<HTMLButtonElement>) => {
    sfx.giftOpen();
    setUnwrapped(true);
    setBloomCount((c) => c + 1);
    const rect = e.currentTarget.getBoundingClientRect();
    spawnTapBurst(rect.left + rect.width / 2, rect.top);
    window.setTimeout(() => spawnTapBurst(rect.left + rect.width * 0.25, rect.top - 40), 160);
    window.setTimeout(() => spawnTapBurst(rect.left + rect.width * 0.75, rect.top - 40), 300);
  };

  return (
    <section
      onClick={handleStageClick}
      className="relative min-h-[100svh] pt-20 pb-28 px-4 overflow-x-clip text-[#33202a] cursor-pointer"
    >
      {/* Sunlit Parisian Glass Flower Conservatory Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <img
          src={ASSETS.blossomConservatory}
          alt=""
          className="w-full h-full object-cover opacity-72 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 28%, rgba(255,244,232,0.45) 0%, rgba(255,242,248,0.78) 65%, rgba(255,249,242,0.88) 100%)',
          }}
        />
      </div>

      {/* Gentle animated falling flower petals */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {fallingPetals.map((p) => (
          <span
            key={p.id}
            className="absolute -top-8 animate-petal-fall select-none"
            style={{
              left: p.left,
              fontSize: `${p.size}px`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          >
            {p.char}
          </span>
        ))}
      </div>

      {/* Tap flower bursts */}
      {bursts.map((b) => (
        <span
          key={b.id}
          style={{ left: b.x, top: b.y }}
          className="fixed text-2xl pointer-events-none z-30 animate-petal-burst drop-shadow-sm"
          aria-hidden="true"
        >
          {b.char}
        </span>
      ))}

      <div className="relative z-10 max-w-5xl mx-auto">
        <header className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#be4e77]">
            02 · Blossom Conservatory
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#2f1d27]">
            A Bouquet for New Year 2027
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#634552]">
            Screen pe kahin bhi tap karo—phool aur sparkles barasne lagenge!
          </p>
        </header>

        <div className="mt-9 rounded-3xl bg-white/88 backdrop-blur-md border border-[#e3b2c4]/55 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 items-center">
          {/* Animated Bouquet Visual */}
          <div className="relative p-7 sm:p-10 bg-gradient-to-br from-[#fff0f5] via-[#fde7f0] to-[#fff6ea] flex flex-col items-center justify-center min-h-[340px] sm:min-h-[420px] overflow-hidden">
            {/* Ambient rotating aura behind flowers */}
            <div
              className={`absolute w-64 h-64 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none ${
                unwrapped ? 'opacity-70' : 'opacity-35'
              }`}
              style={{
                background:
                  'radial-gradient(circle, rgba(255,158,194,0.65) 0%, rgba(255,214,153,0.45) 55%, transparent 75%)',
              }}
              aria-hidden="true"
            />

            <div
              key={bloomCount}
              className={`relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white transition-all duration-700 ${
                unwrapped ? 'animate-bloom-pop' : 'animate-float-slow scale-95'
              }`}
            >
              <img
                src={ASSETS.flowerBouquet}
                alt="Fresh blooming flower bouquet for Parita"
                className="w-full max-w-[300px] sm:max-w-[320px] aspect-[4/5] object-cover block"
              />
              {unwrapped && (
                <div
                  className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent animate-foil-shimmer pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </div>

            {unwrapped && (
              <div className="mt-4 flex items-center gap-2 text-lg select-none" aria-hidden="true">
                <span className="animate-bounce" style={{ animationDelay: '0s' }}>🌸</span>
                <span className="animate-bounce" style={{ animationDelay: '0.15s' }}>💗</span>
                <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>✨</span>
                <span className="animate-bounce" style={{ animationDelay: '0.45s' }}>🌷</span>
              </div>
            )}
          </div>

          {/* Bouquet Note */}
          <div className="p-7 sm:p-11 cursor-default">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#be4e77]">
              For Bestieee Jiii
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl text-[#2f1d27] leading-snug">
              {BOUQUET_MESSAGE.title}
            </h2>
            <div className="gold-divider my-5">
              <Sparkles className="w-4 h-4 text-[#d4a146]" />
            </div>

            {!unwrapped ? (
              <div className="space-y-5">
                <p className="text-sm sm:text-base text-[#5b414e] leading-relaxed">
                  Phoolon pe ribbon bandha hua hai—ek tap karo aur bouquet ko full bloom mein dekho!
                </p>
                <button
                  type="button"
                  onClick={handleUnwrap}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#d45483] to-[#b8406d] text-white text-sm font-semibold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
                >
                  <Flower2 className="w-4 h-4" />
                  <span>Unwrap &amp; Bloom Flowers</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-up">
                {BOUQUET_MESSAGE.lines.map((line, i) => (
                  <p key={i} className="text-sm sm:text-base text-[#442c38] leading-relaxed">
                    {line}
                  </p>
                ))}
                <div className="pt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleUnwrap}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#fff0f5] text-[#be4e77] text-xs font-semibold border border-[#e3b2c4] hover:bg-[#fde2ec] transition cursor-pointer"
                  >
                    <Flower2 className="w-3.5 h-3.5" />
                    Bloom Again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.pageTurn();
                      onNext();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2f1d27] text-white text-xs sm:text-sm font-semibold hover:bg-[#472d3b] transition cursor-pointer"
                  >
                    <span>Next: 15 Arcade Games</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Always-accessible Next button even before unwrapping */}
        {!unwrapped && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => {
                sfx.pageTurn();
                onNext();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2f1d27] text-white text-sm font-semibold hover:bg-[#472d3b] transition cursor-pointer"
            >
              <span>Continue to Arcade Galaxy (15 Games)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
