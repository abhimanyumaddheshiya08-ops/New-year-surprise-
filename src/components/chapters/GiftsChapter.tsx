import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gift,
  MailOpen,
  RotateCw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  ASSETS,
  GIFTS,
  HAPPINESS_CAPSULES,
  INFINITY_STARS,
  MEMORY_BOX_CARDS,
  MEMORY_BOX_LETTER,
} from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface GiftsChapterProps {
  openedGifts: string[];
  onOpenGift: (id: string) => void;
  onNext: () => void;
}

type GiftId = 'memory-box' | 'happiness-machine' | 'infinity-star';

const GIFT_VISUALS: Record<
  GiftId,
  { emoji: string; grad: string; ribbon: string; btnText: string; tag: string }
> = {
  'memory-box': {
    emoji: '💝',
    grad: 'linear-gradient(145deg, #ff7eb3 0%, #c93b6f 100%)',
    ribbon: '#ffe3ef',
    btnText: 'Unwrap Box',
    tag: '4 Flip Cards + Secret Letter',
  },
  'happiness-machine': {
    emoji: '🎰',
    grad: 'linear-gradient(145deg, #ffc46b 0%, #d46d1e 100%)',
    ribbon: '#fff1d1',
    btnText: 'Pull Slot Lever',
    tag: '3-Reel Slots + Bubble Pop',
  },
  'infinity-star': {
    emoji: '🌟',
    grad: 'linear-gradient(145deg, #867bf5 0%, #3d2c8d 100%)',
    ribbon: '#e6e1ff',
    btnText: 'Light the Sky',
    tag: 'Interactive Constellation',
  },
};

const SLOT_ICONS = ['🎉', '😂', '✨', '🍫', '🌸', '🎀', '💫'];

const BUBBLES = [
  { label: 'Chill', emoji: '🧊', color: '#ff7aa8' },
  { label: 'Laugh', emoji: '😂', color: '#f5a623' },
  { label: 'Snack', emoji: '🍕', color: '#26a69a' },
  { label: 'Peace', emoji: '🌿', color: '#7e57c2' },
  { label: 'Spark', emoji: '✨', color: '#42a5f5' },
  { label: 'Magic', emoji: '🪄', color: '#ef5350' },
  { label: 'Vibe', emoji: '🎵', color: '#ec407a' },
  { label: 'Dream', emoji: '🌙', color: '#5c6bc0' },
  { label: 'Shine', emoji: '🌟', color: '#ffa726' },
];

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

export const GiftsChapter: React.FC<GiftsChapterProps> = ({
  openedGifts,
  onOpenGift,
  onNext,
}) => {
  const [openGiftId, setOpenGiftId] = useState<GiftId | null>(null);
  const [shakingId, setShakingId] = useState<GiftId | null>(null);
  const [unwrappingTaps, setUnwrappingTaps] = useState<Record<string, number>>({});
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  // Gift 1: Memory Box
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [sealBroken, setSealBroken] = useState(false);

  // Gift 2: 3-Reel Slot Machine + Bubble Pop
  const [reels, setReels] = useState<[string, string, string]>(['🎉', '✨', '🌸']);
  const [capsuleIdx, setCapsuleIdx] = useState<number | null>(null);
  const [capsuleSeq, setCapsuleSeq] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [popCount, setPopCount] = useState(0);

  // Gift 3: Infinity Star Constellation
  const [activeStarIdx, setActiveStarIdx] = useState(0);
  const [litStars, setLitStars] = useState<number[]>([0]);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearInterval(spinTimerRef.current);
    };
  }, []);

  const spawnBurst = (emojiList: string[]) => {
    const now = Date.now();
    const created: BurstParticle[] = Array.from({ length: 10 }, (_, i) => ({
      id: now + i,
      x: 20 + Math.random() * 60,
      y: 25 + Math.random() * 45,
      emoji: emojiList[i % emojiList.length],
    }));
    setBursts((prev) => [...prev, ...created]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => !created.some((c) => c.id === b.id)));
    }, 950);
  };

  const handleGiftTap = (id: GiftId) => {
    if (openedGifts.includes(id)) {
      sfx.giftOpen();
      setOpenGiftId(id);
      return;
    }
    const nextTap = (unwrappingTaps[id] ?? 0) + 1;
    setUnwrappingTaps((p) => ({ ...p, [id]: nextTap }));
    setShakingId(id);
    window.setTimeout(() => setShakingId(null), 260);

    if (nextTap < 2) {
      sfx.ribbonSnap();
      spawnBurst(['🎀', '✨', '💫']);
      return;
    }

    sfx.giftOpen();
    sfx.applause();
    spawnBurst(['🎉', '✨', '💗', '🎊', '🌟']);
    onOpenGift(id);
    setOpenGiftId(id);
  };

  const handlePull = () => {
    if (spinning) return;
    setSpinning(true);
    sfx.coin();
    let tick = 0;
    if (spinTimerRef.current !== null) window.clearInterval(spinTimerRef.current);
    spinTimerRef.current = window.setInterval(() => {
      tick++;
      setReels([
        SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
        SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
        SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
      ]);
      sfx.click();
      if (tick >= 9) {
        if (spinTimerRef.current !== null) {
          window.clearInterval(spinTimerRef.current);
          spinTimerRef.current = null;
        }
        const lucky = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
        const isJackpot = Math.random() < 0.45;
        setReels(
          isJackpot
            ? [lucky, lucky, lucky]
            : [lucky, SLOT_ICONS[(tick + 2) % SLOT_ICONS.length], lucky]
        );
        setCapsuleIdx((prev) => (prev === null ? 0 : (prev + 1) % HAPPINESS_CAPSULES.length));
        setCapsuleSeq((n) => n + 1);
        setSpinning(false);
        if (isJackpot) {
          sfx.victory();
          spawnBurst(['🎊', '⭐', '🎉', '✨']);
        } else {
          sfx.sparkle();
        }
      }
    }, 85);
  };

  const handlePickStar = (idx: number) => {
    sfx.note(idx + 2);
    setActiveStarIdx(idx);
    setLitStars((prev) => {
      const next = prev.includes(idx) ? prev : [...prev, idx];
      if (next.length === 5 && prev.length < 5) {
        sfx.victory();
        spawnBurst(['🌟', '✨', '💫', '🎆']);
      }
      return next;
    });
  };

  const currentCapsule = capsuleIdx !== null ? HAPPINESS_CAPSULES[capsuleIdx] : null;
  const activeStar = INFINITY_STARS[activeStarIdx];
  const flippedCount = Object.values(flipped).filter(Boolean).length;

  return (
    <section className="relative min-h-[100svh] pt-20 pb-28 overflow-x-clip bg-[#eef7fc] text-[#1f3042]">
      {/* Cloud Paradise Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <img src={ASSETS.cloudParadise} alt="" className="w-full h-full object-cover opacity-72 animate-ken-burns" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(255,190,220,0.28), transparent 40%), radial-gradient(circle at 80% 15%, rgba(255,225,150,0.28), transparent 40%), linear-gradient(180deg, rgba(240,249,255,0.82) 0%, rgba(226,242,253,0.78) 55%, rgba(240,247,255,0.92) 100%)',
          }}
        />
      </div>

      {/* Floating confetti/sparkle bursts */}
      <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
        {bursts.map((b) => (
          <span
            key={b.id}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            className="absolute text-3xl animate-bloom-pop drop-shadow-md"
          >
            {b.emoji}
          </span>
        ))}
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <header className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#2276aa]">
            08 · Cloud Paradise · {openedGifts.length}/3 Unwrapped
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#1a2b3d]">
            Three Curated Keepsake Gifts 🎁
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#445b70]">
            {openGiftId === null
              ? 'Pehle ribbon todne ke liye box pe 2 baar tap karo—har box mein alag game & surprise chhupa hai!'
              : 'Kamaal! Upar wale button se wapas jaake baaki surprises bhi unlock karo.'}
          </p>
        </header>

        {/* STEP A: Interactive Unwrap Gift Boxes */}
        {openGiftId === null && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-up">
            {GIFTS.map((gift) => {
              const vis = GIFT_VISUALS[gift.id];
              const opened = openedGifts.includes(gift.id);
              const taps = unwrappingTaps[gift.id] ?? 0;
              const isShaking = shakingId === gift.id;
              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => handleGiftTap(gift.id)}
                  className={`group rounded-3xl bg-white/95 border-2 border-white shadow-xl hover:shadow-2xl hover:-translate-y-1.5 transition p-6 text-center cursor-pointer flex flex-col items-center justify-between gap-5 ${
                    isShaking ? 'scale-95 rotate-2' : ''
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[11px] font-mono font-bold text-[#5e7386]">
                    <span>GIFT 0{gift.number}</span>
                    {opened ? (
                      <span className="inline-flex items-center gap-1 text-[#1c8a5e]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Unwrapped
                      </span>
                    ) : taps === 1 ? (
                      <span className="text-[#d94878] animate-pulse">1 more tap!</span>
                    ) : (
                      <span className="text-[#2c7eb0]">Tap x2</span>
                    )}
                  </div>

                  {/* Tactile Ribbon-Wrapped Gift Box */}
                  <div className="relative">
                    <div
                      className="w-32 h-32 rounded-3xl flex items-center justify-center text-5xl shadow-xl group-hover:scale-108 group-hover:-rotate-2 transition-transform relative overflow-hidden"
                      style={{ background: vis.grad }}
                    >
                      {!opened && (
                        <>
                          <span
                            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3.5 opacity-80"
                            style={{ backgroundColor: vis.ribbon }}
                          />
                          <span
                            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3.5 opacity-80"
                            style={{ backgroundColor: vis.ribbon }}
                          />
                        </>
                      )}
                      <span
                        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent animate-foil-shimmer"
                        aria-hidden="true"
                      />
                      <span className="relative z-10 drop-shadow-md">
                        {opened ? vis.emoji : taps === 1 ? '✨' : '🎁'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2c7eb0]">
                      {vis.tag}
                    </p>
                    <h2 className="font-display text-2xl text-[#1a2b3d]">{gift.title}</h2>
                    <p className="text-xs sm:text-sm text-[#4e657a] leading-relaxed">
                      {gift.subtitle}
                    </p>
                  </div>

                  <span
                    className="w-full py-3 rounded-2xl text-white text-sm font-bold shadow-md inline-flex items-center justify-center gap-2"
                    style={{ background: vis.grad }}
                  >
                    <Gift className="w-4 h-4" />
                    <span>
                      {opened ? 'Open Again' : taps === 1 ? 'Tap to Pop Open! ✨' : vis.btnText}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* STEP B: Opened Gift Stage */}
        {openGiftId !== null && (
          <div className="space-y-5 animate-bloom-pop">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setOpenGiftId(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 text-[#1f3042] text-xs sm:text-sm font-bold border border-[#1f3042]/15 shadow-sm hover:bg-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Saare 3 Gifts Dikhao
            </button>

            {/* GIFT 1: MEMORY BOX + WAX-SEAL LETTER */}
            {openGiftId === 'memory-box' && (
              <div className="rounded-3xl bg-white/96 border-2 border-[#f2b8cc] shadow-2xl p-6 sm:p-9 space-y-7">
                <div className="text-center space-y-1">
                  <p className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#c93b6f]">
                    Gift 01 · The Magical Memory Box 💝 · {flippedCount}/4 Flipped
                  </p>
                  <p className="text-sm text-[#614552]">
                    Saare 4 cards flip karo aur neeche wala secret wax-seal letter kholo!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {MEMORY_BOX_CARDS.map((card, i) => {
                    const isOpen = !!flipped[card.id];
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          sfx.cardFlip();
                          if (!isOpen) spawnBurst(['💗', '✨']);
                          setFlipped((p) => ({ ...p, [card.id]: !p[card.id] }));
                        }}
                        className={`min-h-[180px] rounded-2xl p-5 border-2 text-left flex flex-col justify-between transition cursor-pointer hover:-translate-y-1 shadow-md ${
                          isOpen ? 'scale-[1.02]' : ''
                        }`}
                        style={{
                          backgroundColor: isOpen ? '#ffffff' : card.tint,
                          borderColor: isOpen ? card.accent : `${card.accent}55`,
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold" style={{ color: card.accent }}>
                            Card 0{i + 1}
                          </span>
                          <span className="text-lg">{isOpen ? '💌' : '🔒'}</span>
                        </div>
                        {!isOpen ? (
                          <div>
                            <h3 className="font-display text-lg text-[#24202e]">{card.title}</h3>
                            <p className="mt-1.5 text-xs font-bold" style={{ color: card.accent }}>
                              Tap to reveal →
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-[#3c3645] leading-relaxed animate-fade-up">
                            {card.caption}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Wax-Seal Secret Envelope */}
                {!sealBroken ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.ribbonSnap();
                      sfx.sparkle();
                      spawnBurst(['💌', '🌸', '✨', '💗']);
                      setSealBroken(true);
                    }}
                    className="w-full rounded-3xl bg-gradient-to-r from-[#fff0f6] via-[#ffe8f1] to-[#fff5e8] border-2 border-dashed border-[#d96b90] p-7 text-center hover:scale-[1.01] transition cursor-pointer space-y-2"
                  >
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#c93b6f] text-white flex items-center justify-center shadow-lg text-2xl">
                      💌
                    </div>
                    <p className="font-display text-xl text-[#5a2037]">
                      Secret Wax-Seal Letter
                    </p>
                    <p className="text-xs font-bold text-[#c93b6f]">
                      Tap seal to break open &amp; read →
                    </p>
                  </button>
                ) : (
                  <div className="rounded-3xl bg-gradient-to-br from-[#fff5f9] to-[#fffbf0] border-2 border-[#f2c4d4] p-6 sm:p-8 shadow-inner animate-bloom-pop space-y-3">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#c93b6f]">
                      <MailOpen className="w-4 h-4" /> A Letter From the Heart 💗
                    </div>
                    <p className="text-sm sm:text-base text-[#443139] leading-relaxed">
                      {MEMORY_BOX_LETTER}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* GIFT 2: 3-REEL SLOT MACHINE + BUBBLE POP */}
            {openGiftId === 'happiness-machine' && (
              <div className="rounded-3xl bg-white/96 border-2 border-[#f2c88f] shadow-2xl p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div className="rounded-3xl bg-gradient-to-b from-[#fff5e3] to-[#ffeacc] border-2 border-[#e8a956] p-6 text-center space-y-5 shadow-inner">
                  <p className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#b85d0f]">
                    Gift 02 · Lucky Smile Slots 🎰
                  </p>

                  {/* 3 Spinning Reels */}
                  <div className="grid grid-cols-3 gap-2.5 bg-[#2a1d11] p-3.5 rounded-2xl border-4 border-[#d99536] shadow-inner">
                    {reels.map((icon, i) => (
                      <div
                        key={i}
                        className={`h-20 rounded-xl bg-gradient-to-b from-[#fff] to-[#fff2d9] flex items-center justify-center text-4xl shadow-md transition-transform ${
                          spinning ? 'animate-pulse scale-95' : 'scale-100'
                        }`}
                      >
                        {icon}
                      </div>
                    ))}
                  </div>

                  <div className="min-h-[120px] rounded-2xl bg-white border-2 border-dashed border-[#e8a956] p-4 flex items-center justify-center">
                    {currentCapsule ? (
                      <div key={capsuleSeq} className="animate-capsule-bounce space-y-2">
                        <span
                          className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: currentCapsule.color }}
                        >
                          {currentCapsule.badge}
                        </span>
                        <p className="text-sm sm:text-base font-semibold text-[#2d2013]">
                          {currentCapsule.text}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-[#785e43]">
                        Lever kheecho aur apna 2027 lucky message jeeto! 😄
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handlePull}
                    disabled={spinning}
                    className="w-full inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#d97b24] to-[#ea580c] text-white text-sm font-bold shadow-lg hover:scale-[1.02] active:scale-[0.97] transition cursor-pointer disabled:opacity-70"
                  >
                    <Sparkles className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                    <span>{spinning ? 'Spinning...' : currentCapsule ? 'Spin Again! 🎰' : 'Pull Lever! 🎰'}</span>
                  </button>
                </div>

                <div className="space-y-4 text-center lg:text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-2xl text-[#1a2b3d]">
                      Stress-Buster Bubble Pop 🫧
                    </h3>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#e3f2fd] text-[#1d6fa5]">
                      Total Pops: {popCount}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4e657a]">
                    Saare 9 mood bubbles phod daalo! Har pop pe crunch sound &amp; sparkle ({popped.length}/9).
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {BUBBLES.map((b, i) => {
                      const done = popped.includes(i);
                      return (
                        <button
                          key={b.label}
                          type="button"
                          onClick={() => {
                            sfx.pop(i + 1);
                            if (!done) setPopCount((c) => c + 1);
                            setPopped((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
                          }}
                          className={`aspect-square rounded-full flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition cursor-pointer border-2 active:scale-75 ${
                            done
                              ? 'scale-90 bg-[#f0f6fa] text-[#849bb0] border-dashed border-[#b6c9da]'
                              : 'text-white shadow-lg hover:scale-108 border-white'
                          }`}
                          style={!done ? { backgroundColor: b.color } : undefined}
                        >
                          <span className="text-lg">{done ? '💥' : b.emoji}</span>
                          <span>{done ? 'Pop!' : b.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {popped.length === 9 && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.sparkle();
                        spawnBurst(['🫧', '✨']);
                        setPopped([]);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2c7eb0] hover:underline cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Refill All 9 Bubbles
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* GIFT 3: INFINITY STAR GALAXY */}
            {openGiftId === 'infinity-star' && (
              <div className="rounded-3xl overflow-hidden shadow-2xl border-2 border-[#6256c4]/50 bg-[#0b0f26] text-white grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-7 relative min-h-[360px] sm:min-h-[410px] bg-[radial-gradient(circle_at_30%_30%,_#2e2270_0%,_#12163b_55%,_#070a1c_100%)] p-4 overflow-hidden">
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-xs font-mono z-10">
                    <span className="text-[#ffe08a]">
                      Connect Stars 1 → 5 ({litStars.length}/5 lit)
                    </span>
                    {litStars.length === 5 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ffd166]/20 text-[#ffd166] font-bold">
                        ★ Constellation Complete!
                      </span>
                    )}
                  </div>
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    {INFINITY_STARS.slice(0, -1).map((s, idx) => {
                      const next = INFINITY_STARS[idx + 1];
                      const lit = litStars.includes(idx) && litStars.includes(idx + 1);
                      return (
                        <line
                          key={s.id}
                          x1={s.x}
                          y1={s.y}
                          x2={next.x}
                          y2={next.y}
                          stroke={lit ? 'rgba(255,214,102,0.95)' : 'rgba(255,255,255,0.22)'}
                          strokeWidth={lit ? '2.8' : '1.4'}
                          vectorEffect="non-scaling-stroke"
                          strokeDasharray={lit ? undefined : '4 4'}
                        />
                      );
                    })}
                  </svg>
                  {INFINITY_STARS.map((star, idx) => {
                    const active = idx === activeStarIdx;
                    const lit = litStars.includes(idx);
                    return (
                      <button
                        key={star.id}
                        type="button"
                        onClick={() => handlePickStar(idx)}
                        className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center gap-1"
                        style={{ left: `${star.x}%`, top: `${star.y}%` }}
                      >
                        <span
                          className={`w-13 h-13 rounded-full flex items-center justify-center font-bold text-base transition ${
                            active
                              ? 'bg-[#ffd166] text-[#171226] scale-118 shadow-[0_0_28px_rgba(255,209,102,0.95)]'
                              : lit
                              ? 'bg-[#a99cf7]/40 text-[#ffe3a3] ring-2 ring-[#ffd166]/80'
                              : 'bg-white/15 text-white hover:bg-white/25'
                          }`}
                        >
                          {lit ? '★' : idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between bg-[#0f1330]">
                  <div className="space-y-4">
                    <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#a99cf7]">
                      Gift 03 · Star #{activeStarIdx + 1} of 5
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl text-[#ffe3a3] flex items-center gap-2">
                      <Star className="w-6 h-6 fill-[#ffd166] text-[#ffd166]" />
                      {activeStar.title}
                    </h3>
                    <p className="text-base text-[#f1f3ff] leading-relaxed animate-fade-up" key={activeStar.id}>
                      {activeStar.note}
                    </p>
                  </div>

                  <div className="mt-7 flex justify-between gap-2 pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => handlePickStar((activeStarIdx - 1 + 5) % 5)}
                      className="px-4 py-2 rounded-xl bg-white/12 text-xs font-semibold hover:bg-white/20 cursor-pointer"
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePickStar((activeStarIdx + 1) % 5)}
                      className="px-5 py-2 rounded-xl bg-[#ffd166] text-[#171226] text-xs font-bold hover:brightness-105 cursor-pointer"
                    >
                      Next Star →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNext();
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#1a2b3d] text-white text-sm font-semibold shadow-lg hover:bg-[#274059] transition cursor-pointer"
          >
            <span>Next: Final Chapter &amp; 2027 Fireworks 🎆</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
