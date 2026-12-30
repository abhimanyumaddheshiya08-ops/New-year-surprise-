import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Eye,
  Heart,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { ASSETS, FUNNY_ITEMS } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface FunnyCornerChapterProps {
  favoriteJokes: string[];
  onToggleFavorite: (id: string) => void;
  onNext: () => void;
}

type FunnyMode = 'cards' | 'quiz' | 'button';

const MODES: Array<{ id: FunnyMode; emoji: string; title: string; subtitle: string }> = [
  { id: 'cards', emoji: '🃏', title: 'Comedy Cards', subtitle: 'Flip for punchline' },
  { id: 'quiz', emoji: '🎯', title: 'Fun Quiz', subtitle: '4 quick questions' },
  { id: 'button', emoji: '🚨', title: "Don't Press", subtitle: 'Secret prank game' },
];

interface QuizQuestion {
  q: string;
  options: Array<{ text: string; reply: string; tag: string }>;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'Bestie rule #1: "Bas ek reel dekh kar so jaungi" ka asli matlab kya hai?',
    options: [
      { text: 'Sach mein phone rakh deti hoon', reply: 'Itna bada jhooth camera pe mat bolo 😂', tag: 'innocent' },
      { text: '1 ghante baad random recipe dekh rahi hoti hoon', reply: 'Universal truth officially confirmed! 🤣', tag: 'chaos' },
      { text: 'Charger lagake wahi scroll chalu', reply: 'Full professional night-owl energy!', tag: 'chill' },
    ],
  },
  {
    q: 'Agar tumhare dimaag mein background music bajta toh woh kya hota?',
    options: [
      { text: 'Full Bollywood comedy entry tune', reply: 'Perfect! Normal din bhi movie lagta hai.', tag: 'chaos' },
      { text: 'Chill lo-fi & dreamy playlist', reply: 'Effortless calm vibe—respect! ✨', tag: 'chill' },
      { text: 'Detective mystery suspense theme', reply: 'Curiosity level 100/100 detected! 🕵️', tag: 'innocent' },
    ],
  },
  {
    q: 'Plan banne ke baad sabse zyada bole jaane wala dialogue?',
    options: [
      { text: 'Bas 5 minute mein nikal rahi hoon', reply: 'Real arrival time: next week 📅', tag: 'chaos' },
      { text: 'Pehle snacks decide karte hain', reply: 'Priority bilkul sahi hai! 🍕', tag: 'chill' },
      { text: 'Wait, pehle poora logic samjha do', reply: 'Certified thoughtful mastermind!', tag: 'innocent' },
    ],
  },
  {
    q: '2027 ke liye tumhari official superpower kya honi chahiye?',
    options: [
      { text: 'Bina alarm fresh uth jaana', reply: 'Ye toh legendary miracle hoga! 😂', tag: 'chill' },
      { text: 'Unlimited free dessert & travel pass', reply: 'Best choice in the history of Wonderland!', tag: 'chaos' },
      { text: 'Har boring moment ko instant laugh banana', reply: 'Ye power toh already tumhare paas hai! 💗', tag: 'innocent' },
    ],
  },
];

const QUIZ_RESULTS: Record<string, { title: string; badge: string; desc: string; emoji: string }> = {
  chaos: {
    emoji: '🎉',
    badge: '2027 Official Title',
    title: 'CEO of Good Chaos',
    desc: 'Tumhare saath koi bhi normal din boring nahi ho sakta! Unexpected jokes, sudden plans aur genuine laughter—yahi tumhari signature vibe hai.',
  },
  chill: {
    emoji: '✨',
    badge: '2027 Official Title',
    title: 'Queen of Effortless Vibe',
    desc: 'Zero drama, smart humour aur full comfortable energy. Tum kisi bhi heavy din ko halka bana dene ka secret formula jaanti ho!',
  },
  innocent: {
    emoji: '👑',
    badge: '2027 Official Title',
    title: 'Chief Curiosity Officer',
    desc: 'Sharp dimaag, interesting questions aur sabko smile karwane wali innocent comedy—bilkul rare aur iconic combo!',
  },
};

interface PrankStage {
  label: string;
  headline: string;
  hint: string;
  gradient: string;
  shadowColor: string;
  emoji: string;
  sound: 'boing' | 'uhOh' | 'drumroll' | 'baDumTss' | 'applause' | 'sparkle';
  dodgeX?: number;
  meter: number;
  error404?: boolean;
  bribe?: boolean;
  finale?: boolean;
}

const PRANK_STAGES: PrankStage[] = [
  {
    label: 'LIFT DOME',
    headline: 'Royal Vault Security · Sealed',
    hint: 'Ye ultra-secret button crystal dome ke andar locked hai. Kripya bilkul touch mat karna!',
    gradient: 'linear-gradient(145deg, #ff6384 0%, #c01843 100%)',
    shadowColor: 'rgba(108, 12, 38, 0.6)',
    emoji: '🔒',
    sound: 'sparkle',
    meter: 100,
  },
  {
    label: 'NO TOUCH',
    headline: 'Crystal Shield Khol Diya?! 👀',
    hint: 'Bas yahin ruk jao madam ji! Chhota sa ruby button hai, par dabana strictly mana hai.',
    gradient: 'linear-gradient(145deg, #ff4f72 0%, #ab143b 100%)',
    shadowColor: 'rgba(98, 10, 34, 0.62)',
    emoji: '🚨',
    sound: 'boing',
    meter: 82,
  },
  {
    label: 'STOP!',
    headline: 'Oye Bestieee! Abhi Mana Kiya Tha 😂',
    hint: 'Pehli baar galti se lag gaya hoga—chalo maaf kiya, ab door raho!',
    gradient: 'linear-gradient(145deg, #ff8145 0%, #c7340c 100%)',
    shadowColor: 'rgba(105, 25, 6, 0.6)',
    emoji: '🤨',
    sound: 'uhOh',
    dodgeX: -32,
    meter: 64,
  },
  {
    label: 'MISS ME?',
    headline: 'Arrey Wah! Button Side Mein Bhaag Gaya 😏',
    hint: 'Ab pakad ke dikhao—ya seedhe apni defeat maan lo!',
    gradient: 'linear-gradient(145deg, #eb4799 0%, #991358 100%)',
    shadowColor: 'rgba(88, 10, 48, 0.62)',
    emoji: '🏃',
    sound: 'boing',
    dodgeX: 32,
    meter: 48,
  },
  {
    label: 'OVERRIDE',
    headline: 'System Crash! Error 404 Detected 🤖',
    hint: 'Tumhari curiosity ne vault firewall ko officially confuse kar diya hai!',
    gradient: 'linear-gradient(145deg, #38bdf8 0%, #1d4ed8 100%)',
    shadowColor: 'rgba(20, 42, 118, 0.6)',
    emoji: '⚠️',
    sound: 'uhOh',
    error404: true,
    meter: 32,
  },
  {
    label: 'BRIBE?',
    headline: 'Emergency Peace Treaty Signed! 🍕',
    hint: 'Vault ne haar maani—ye lo bribe voucher, ab please band kar do!',
    gradient: 'linear-gradient(145deg, #fbbf24 0%, #b45309 100%)',
    shadowColor: 'rgba(96, 46, 4, 0.6)',
    emoji: '📜',
    sound: 'baDumTss',
    bribe: true,
    meter: 18,
  },
  {
    label: 'FINAL TAP',
    headline: 'Spotlight ON · Drumroll Activated 🥁',
    hint: 'Okay final warning—agle tap pe tumhara holographic 2027 VIP Pass unlock hoga!',
    gradient: 'linear-gradient(145deg, #a855f7 0%, #5b21b6 100%)',
    shadowColor: 'rgba(52, 16, 94, 0.65)',
    emoji: '🥁',
    sound: 'drumroll',
    meter: 5,
  },
  {
    label: 'CROWNED',
    headline: 'Queen of Curiosity 2027! 👑',
    hint: 'Proven scientifically: "DO NOT PRESS" ka matlab "100% PRESS RIGHT NOW!" hota hai 😂',
    gradient: 'linear-gradient(145deg, #fff0b8 0%, #d89624 100%)',
    shadowColor: 'rgba(116, 72, 8, 0.6)',
    emoji: '👑',
    sound: 'applause',
    finale: true,
    meter: 0,
  },
];

const REACTION_EMOJIS = ['😂', '🤣', '😭', '👏'];

interface FloatingEmoji {
  id: number;
  x: number;
  emoji: string;
}

export const FunnyCornerChapter: React.FC<FunnyCornerChapterProps> = ({
  favoriteJokes,
  onToggleFavorite,
  onNext,
}) => {
  const [mode, setMode] = useState<FunnyMode>('cards');
  const [flying, setFlying] = useState<FloatingEmoji[]>([]);

  // Mode 1: Single crisp Comedy Card
  const [cardIdx, setCardIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  // Mode 2: 4-question clean Fun Quiz
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [tagScores, setTagScores] = useState<Record<string, number>>({});
  const [quizDone, setQuizDone] = useState(false);

  // Mode 3: Clean centered Don't Press Prank Button
  const [prankStep, setPrankStep] = useState(0);
  const [wobble, setWobble] = useState(false);

  const launchBurst = (emoji: string, count = 6) => {
    const base = Date.now() + Math.floor(Math.random() * 1000);
    const items: FloatingEmoji[] = Array.from({ length: count }, (_, i) => ({
      id: base + i,
      x: 18 + Math.random() * 64,
      emoji,
    }));
    setFlying((prev) => [...prev.slice(-12), ...items]);
    window.setTimeout(() => {
      setFlying((prev) => prev.filter((e) => !items.some((x) => x.id === e.id)));
    }, 950);
  };

  const activeCard = FUNNY_ITEMS[cardIdx % FUNNY_ITEMS.length];
  const isLiked = favoriteJokes.includes(activeCard.id);

  const moveCard = (delta: number) => {
    sfx.click();
    setRevealed(false);
    setCardIdx((i) => (i + delta + FUNNY_ITEMS.length) % FUNNY_ITEMS.length);
  };

  const randomCard = () => {
    sfx.boing();
    setRevealed(false);
    let next = Math.floor(Math.random() * FUNNY_ITEMS.length);
    if (next === cardIdx) next = (next + 1) % FUNNY_ITEMS.length;
    setCardIdx(next);
  };

  const handlePickAnswer = (optIdx: number, tag: string) => {
    if (pickedOpt !== null) return;
    sfx.pop(optIdx + 1);
    setPickedOpt(optIdx);
    setTagScores((prev) => ({ ...prev, [tag]: (prev[tag] ?? 0) + 1 }));
    launchBurst('😄', 4);
  };

  const handleNextQuestion = () => {
    if (qIdx < QUIZ_QUESTIONS.length - 1) {
      sfx.click();
      setQIdx((q) => q + 1);
      setPickedOpt(null);
    } else {
      sfx.applause();
      launchBurst('🎉', 10);
      setQuizDone(true);
    }
  };

  const resetQuiz = () => {
    sfx.click();
    setQIdx(0);
    setPickedOpt(null);
    setTagScores({});
    setQuizDone(false);
  };

  const winningTag =
    Object.entries(tagScores).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'chaos';
  const quizResult = QUIZ_RESULTS[winningTag] ?? QUIZ_RESULTS.chaos;

  const handlePrankPress = () => {
    sfx.unlockAudio();
    if (prankStep >= PRANK_STAGES.length - 1) {
      sfx.click();
      setPrankStep(0);
      return;
    }
    const next = prankStep + 1;
    setPrankStep(next);
    const st = PRANK_STAGES[next];
    sfx[st.sound]();
    launchBurst(st.emoji, next === PRANK_STAGES.length - 1 ? 12 : 6);
    setWobble(true);
    window.setTimeout(() => setWobble(false), 260);
  };

  const currentPrank = PRANK_STAGES[prankStep];
  const currentQuestion = QUIZ_QUESTIONS[qIdx];

  return (
    <section className="relative min-h-[100svh] w-full pt-20 pb-28 px-4 text-[#2e1c2b] overflow-x-clip">
      {/* Luxury Rose-Gold Salon Backdrop with slow breathing motion */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <img
          src={ASSETS.candyUniverse}
          alt=""
          className="w-full h-full object-cover opacity-58 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 18%, rgba(255,170,205,0.38), transparent 46%), radial-gradient(circle at 82% 24%, rgba(255,222,140,0.3), transparent 46%), linear-gradient(175deg, rgba(255,246,250,0.92) 0%, rgba(255,250,244,0.88) 55%, rgba(242,250,252,0.94) 100%)',
          }}
        />
      </div>

      {/* Gentle Floating Emoji Burst */}
      <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden" aria-hidden="true">
        {flying.map((item) => (
          <span
            key={item.id}
            style={{ left: `${item.x}%`, bottom: '28%' }}
            className="absolute text-4xl animate-emoji-float drop-shadow-md"
          >
            {item.emoji}
          </span>
        ))}
      </div>

      <div className="max-w-3xl mx-auto space-y-7">
        {/* Clean, Calm, Premium Header */}
        <header className="text-center space-y-2.5 animate-fade-up">
          <p className="text-xs font-mono tracking-[0.2em] text-[#b83f6c]">
            04 · Candy Universe · Smile Break
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#2b1a28] leading-tight">
            Laugh Lounge for 2027
          </h1>
          <p className="text-sm sm:text-base text-[#5e4159] max-w-xl mx-auto leading-relaxed">
            Bilkul simple aur clutter-free—upar se ek activity chuno aur aaram se enjoy karo!
          </p>
        </header>

        {/* Simple 3-Option Segmented Switcher */}
        <div className="grid grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-white/85 border border-[#ecd0dc] shadow-sm backdrop-blur-sm">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  sfx.unlockAudio();
                  sfx.click();
                  setMode(m.id);
                }}
                className={`rounded-xl py-3 px-2 sm:px-4 text-center transition cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                  active
                    ? 'bg-[#2b1a28] text-white shadow-md'
                    : 'text-[#54374f] hover:bg-[#fff0f6]'
                }`}
              >
                <span className="text-lg sm:text-xl leading-none">{m.emoji}</span>
                <span className="text-xs sm:text-sm font-semibold whitespace-nowrap">{m.title}</span>
              </button>
            );
          })}
        </div>

        {/* ONE FOCUSED, ULTRA-CLEAN INTERACTIVE STAGE */}
        <div className="rounded-[30px] bg-white/95 border border-[#ecc4d6] shadow-[0_24px_60px_rgba(102,42,74,0.12)] p-6 sm:p-10 min-h-[380px] flex flex-col justify-center">
          {/* TAB 1: COMEDY CARDS */}
          {mode === 'cards' && (
            <div key={activeCard.id} className="text-center space-y-6 animate-page-reveal">
              <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#7c5674]">
                <span>Card {cardIdx + 1} of {FUNNY_ITEMS.length}</span>
                <span aria-hidden="true">·</span>
                <span style={{ color: activeCard.accent }} className="font-semibold">
                  {activeCard.label}
                </span>
              </div>

              <div className="space-y-4 py-2 max-w-xl mx-auto">
                <h2 className="font-display text-2xl sm:text-3xl text-[#2b1a28] leading-snug">
                  {activeCard.setup}
                </h2>

                {revealed ? (
                  <div className="pt-4 border-t border-[#f0d8e2] space-y-3 animate-bloom-pop">
                    <p
                      className="text-lg sm:text-xl font-bold leading-relaxed"
                      style={{ color: activeCard.accent }}
                    >
                      {activeCard.punchline}
                    </p>
                    {activeCard.extra && (
                      <p className="text-xs sm:text-sm text-[#6b4d65]">{activeCard.extra}</p>
                    )}
                    <div className="pt-2 flex justify-center gap-2">
                      {REACTION_EMOJIS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => {
                            sfx.pop(3);
                            launchBurst(em, 7);
                          }}
                          className="w-10 h-10 rounded-full bg-[#fff5f9] border border-[#f0cddb] text-lg hover:scale-115 active:scale-90 transition cursor-pointer"
                          aria-label={`React with ${em}`}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.unlockAudio();
                        sfx.baDumTss();
                        launchBurst('😂', 6);
                        setRevealed(true);
                      }}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#d44679] to-[#e46d48] text-white text-sm font-bold shadow-lg hover:scale-[1.03] active:scale-[0.97] transition cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Reveal Punchline</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Clean Single Control Row */}
              <div className="pt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => moveCard(-1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#f7ebf1] hover:bg-[#efdae5] text-xs font-semibold text-[#2b1a28] transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <button
                  type="button"
                  onClick={randomCard}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2b1a28] text-white text-xs font-semibold hover:bg-[#41283c] transition cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" /> Random
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    onToggleFavorite(activeCard.id);
                    if (!isLiked) launchBurst('💗', 5);
                  }}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    isLiked
                      ? 'bg-[#ffe6f0] border-[#e690b3] text-[#c23b6f]'
                      : 'bg-white border-[#e6ceda] text-[#54374f] hover:bg-[#fff5f9]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                  <span>{isLiked ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => moveCard(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#f7ebf1] hover:bg-[#efdae5] text-xs font-semibold text-[#2b1a28] transition cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: CLEAN 4-QUESTION BESTIE QUIZ */}
          {mode === 'quiz' && !quizDone && (
            <div key={qIdx} className="space-y-6 animate-page-reveal max-w-xl mx-auto w-full">
              <div className="space-y-2 text-center">
                <p className="text-xs font-mono text-[#b83f6c]">
                  Question {qIdx + 1} of {QUIZ_QUESTIONS.length}
                </p>
                <div className="h-1.5 w-full rounded-full bg-[#f4e2ea] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#d44679] to-[#e4863c] transition-all duration-300"
                    style={{ width: `${((qIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                  />
                </div>
                <h2 className="pt-2 font-display text-2xl sm:text-3xl text-[#2b1a28] leading-snug">
                  {currentQuestion.q}
                </h2>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = pickedOpt === idx;
                  const dimmed = pickedOpt !== null && !chosen;
                  return (
                    <button
                      key={opt.text}
                      type="button"
                      onClick={() => handlePickAnswer(idx, opt.tag)}
                      className={`w-full text-left px-5 py-4 rounded-2xl border-2 text-sm sm:text-base font-medium transition cursor-pointer ${
                        chosen
                          ? 'bg-[#2b1a28] text-white border-[#2b1a28] shadow-md scale-[1.01]'
                          : dimmed
                          ? 'bg-[#faf4f7] text-[#8f7489] border-transparent'
                          : 'bg-[#fff8fb] text-[#352031] border-[#efd4e0] hover:border-[#d44679] hover:bg-white'
                      }`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>

              {pickedOpt !== null && (
                <div className="text-center space-y-4 pt-1 animate-fade-up">
                  <p className="text-sm sm:text-base font-semibold text-[#c23b6f]">
                    {currentQuestion.options[pickedOpt].reply}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#2b1a28] text-white text-sm font-semibold hover:bg-[#41283c] transition cursor-pointer shadow-md"
                  >
                    <span>{qIdx < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'See My 2027 Title'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === 'quiz' && quizDone && (
            <div className="text-center space-y-5 max-w-lg mx-auto animate-bloom-pop">
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-[#ffe5ef] to-[#fff4d6] border border-[#f2c46d] flex items-center justify-center text-4xl shadow-md">
                {quizResult.emoji}
              </div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#b87b1e]">
                {quizResult.badge}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#2b1a28]">
                {quizResult.title}
              </h2>
              <p className="text-sm sm:text-base text-[#54374f] leading-relaxed">
                {quizResult.desc}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#f7ebf1] text-[#2b1a28] text-xs font-semibold hover:bg-[#eed8e3] transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Play Again
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.click();
                    setMode('button');
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2b1a28] text-white text-xs font-semibold hover:bg-[#41283c] transition cursor-pointer"
                >
                  Try Don&apos;t Press Button →
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: ULTRA-LUXURY "DON'T PRESS" ROYAL VAULT EXPERIENCE */}
          {mode === 'button' && (
            <div className="text-center space-y-5 animate-fade-up max-w-xl mx-auto w-full">
              {/* Header status strip + Self-Control Meter */}
              <div className="space-y-2.5 px-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#7c5674]">
                  <span>STAGE {prankStep + 1} / {PRANK_STAGES.length}</span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        currentPrank.finale ? 'bg-[#e09e24]' : currentPrank.error404 ? 'bg-[#2563eb] animate-ping' : 'bg-[#e11d48] animate-pulse'
                      }`}
                    />
                    <span>
                      {currentPrank.finale
                        ? 'CROWN UNLOCKED'
                        : currentPrank.error404
                        ? 'SYSTEM OVERRIDE'
                        : prankStep === 0
                        ? 'DOME SEALED'
                        : 'DOME OPEN'}
                    </span>
                  </span>
                </div>

                {/* Live Self-Control Gauge */}
                <div className="rounded-xl bg-[#f7ebf1] border border-[#ecd0dc] px-3 py-2 flex items-center gap-3">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6e4664] shrink-0">
                    Self-Control
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-white/90 overflow-hidden shadow-inner">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${currentPrank.meter}%`,
                        background:
                          currentPrank.meter > 60
                            ? 'linear-gradient(90deg, #10b981, #34d399)'
                            : currentPrank.meter > 25
                            ? 'linear-gradient(90deg, #f59e0b, #fb923c)'
                            : 'linear-gradient(90deg, #e11d48, #be123c)',
                      }}
                    />
                  </div>
                  <span className="text-[11px] font-mono font-bold tabular-nums text-[#2b1a28] w-9 text-right">
                    {currentPrank.meter}%
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-2xl sm:text-3xl text-[#2b1a28] leading-snug">
                  {currentPrank.headline}
                </h2>
                <p className="text-sm text-[#61435c] leading-relaxed max-w-md mx-auto">
                  {currentPrank.hint}
                </p>
              </div>

              {/* Fake Cheeky ERROR 404 Card */}
              {currentPrank.error404 && (
                <div className="rounded-2xl border-2 border-[#60a5fa] bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#172554] px-5 py-3.5 text-left text-white flex items-center gap-3.5 shadow-lg animate-bloom-pop">
                  <span className="text-2xl shrink-0">🤖</span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#7dd3fc]">
                      ERROR 404 · FIREWALL BYPASSED
                    </p>
                    <p className="text-xs sm:text-sm text-white/90">
                      <code className="text-[#fde68a]">selfControl.exe</code> stopped responding after detecting maximum curiosity.
                    </p>
                  </div>
                </div>
              )}

              {/* Official Bribe Voucher Card */}
              {currentPrank.bribe && (
                <div className="rounded-2xl border-2 border-dashed border-[#e09e24] bg-gradient-to-r from-[#fff8e6] via-[#fffdf4] to-[#fff0f6] px-5 py-3.5 text-left flex items-center gap-3.5 shadow-sm animate-bloom-pop">
                  <span className="text-3xl shrink-0">🍕</span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#a96b12]">
                      Official Bribe Ticket · #2027-PZ
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#33202e]">
                      Redeemable for 1x Extra Cheese Pizza + Dessert (Condition: ab button mat dabana!)
                    </p>
                  </div>
                </div>
              )}

              {/* Luxury Brushed-Gold & Velvet Security Vault Console */}
              <div
                key={`vault-${currentPrank.error404 ? 'err' : currentPrank.dodgeX ?? 0}`}
                className={`relative mx-auto w-full max-w-[330px] rounded-[30px] p-5 sm:p-6 border-2 shadow-[0_24px_60px_rgba(32,14,28,0.34)] overflow-hidden transition-all duration-500 ${
                  wobble && (currentPrank.error404 || currentPrank.dodgeX) ? 'animate-vault-shake' : ''
                }`}
                style={{
                  background: currentPrank.finale
                    ? 'radial-gradient(circle at 50% 25%, #443012 0%, #1d140a 68%, #120d08 100%)'
                    : currentPrank.error404
                    ? 'radial-gradient(circle at 50% 25%, #172554 0%, #0f172a 70%, #090e1c 100%)'
                    : 'radial-gradient(circle at 50% 22%, #361a32 0%, #1a0f1f 68%, #100914 100%)',
                  borderColor: currentPrank.finale
                    ? 'rgba(245,204,112,0.85)'
                    : currentPrank.error404
                    ? 'rgba(96,165,250,0.65)'
                    : 'rgba(232,190,120,0.48)',
                }}
              >
                {/* Live Sweeping Laser Spotlight Bar */}
                {!currentPrank.finale && (
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-14 animate-vault-laser"
                    style={{
                      background: currentPrank.error404
                        ? 'linear-gradient(180deg, transparent, rgba(56,189,248,0.22), transparent)'
                        : 'linear-gradient(180deg, transparent, rgba(255,190,120,0.22), transparent)',
                    }}
                    aria-hidden="true"
                  />
                )}

                {/* Brushed corner vault rivets */}
                <span className="absolute top-3 left-3 w-2 h-2 rounded-full bg-gradient-to-br from-[#f6dc9b] to-[#9b6c1e]" aria-hidden="true" />
                <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-gradient-to-br from-[#f6dc9b] to-[#9b6c1e]" aria-hidden="true" />
                <span className="absolute bottom-3 left-3 w-2 h-2 rounded-full bg-gradient-to-br from-[#f6dc9b] to-[#9b6c1e]" aria-hidden="true" />
                <span className="absolute bottom-3 right-3 w-2 h-2 rounded-full bg-gradient-to-br from-[#f6dc9b] to-[#9b6c1e]" aria-hidden="true" />

                <p
                  className="text-[10px] font-mono tracking-[0.26em] uppercase mb-3"
                  style={{ color: currentPrank.finale ? '#ffe199' : currentPrank.error404 ? '#93c5fd' : '#f2b8c9' }}
                >
                  {currentPrank.finale ? '★ ROYAL PASS ISSUED ★' : 'RESTRICTED · VAULT 2027'}
                </p>

                {/* Sleek Compact Jewel-Sized Button Housing + Flip-Open Crystal Dome */}
                <div className="relative h-40 flex items-center justify-center">
                  {/* Slowly rotating delicate metallic precision ring */}
                  <div
                    className={`absolute w-36 h-36 sm:w-40 sm:h-40 rounded-full border border-dashed animate-ring-spin pointer-events-none ${
                      currentPrank.finale ? 'border-[#f7d586]/65' : currentPrank.error404 ? 'border-[#60a5fa]/55' : 'border-[#d6a958]/40'
                    }`}
                    style={{ transform: `translateX(${currentPrank.dodgeX ?? 0}px)` }}
                    aria-hidden="true"
                  />

                  {/* Outer Metallic Bezel Ring */}
                  <div
                    className={`absolute w-32 h-32 sm:w-36 sm:h-36 rounded-full border-[3px] transition-transform duration-300 ${
                      currentPrank.finale ? 'border-[#f5cf78]/85' : 'border-[#d6a958]/50'
                    }`}
                    style={{
                      transform: `translateX(${currentPrank.dodgeX ?? 0}px)`,
                      background: 'radial-gradient(circle, rgba(0,0,0,0.72) 56%, rgba(214,169,88,0.22) 100%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Compact Tactile Jewel-Sized 3D Button (w-24 h-24 sm:w-28 sm:h-28) */}
                  <button
                    type="button"
                    onClick={handlePrankPress}
                    style={{
                      background: currentPrank.gradient,
                      boxShadow: `0 8px 0 ${currentPrank.shadowColor}, 0 16px 32px rgba(0,0,0,0.52)`,
                      transform: `translateX(${currentPrank.dodgeX ?? 0}px) ${wobble ? 'translateY(5px) scale(0.94)' : ''}`,
                    }}
                    className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full font-display font-bold text-xs sm:text-sm leading-tight px-2 border-[3px] border-white/65 active:translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center gap-1 ${
                      currentPrank.finale
                        ? 'text-[#231708] animate-vault-gold'
                        : prankStep >= 1
                        ? 'text-white animate-vault-pulse hover:scale-[1.06]'
                        : 'text-white hover:scale-[1.05]'
                    }`}
                  >
                    <span className="text-2xl drop-shadow">{currentPrank.emoji}</span>
                    <span className="tracking-wider text-[11px] sm:text-xs font-extrabold">{currentPrank.label}</span>
                    <span
                      className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-2 rounded-full bg-white/42 blur-[1px] pointer-events-none"
                      aria-hidden="true"
                    />
                  </button>

                  {/* Flip-Open Clear Crystal Safety Dome */}
                  <button
                    type="button"
                    onClick={handlePrankPress}
                    aria-label={prankStep === 0 ? 'Lift crystal safety dome' : undefined}
                    className={`absolute z-20 w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 transition-all duration-500 cursor-pointer flex items-end justify-center pb-3 ${
                      prankStep === 0
                        ? 'opacity-100 scale-100 border-white/50 bg-gradient-to-br from-white/26 via-white/8 to-transparent backdrop-blur-[1.5px]'
                        : 'opacity-0 scale-90 -translate-y-16 rotate-12 pointer-events-none border-white/10'
                    }`}
                  >
                    <span className="px-2.5 py-0.5 rounded-full bg-black/60 text-[9px] font-mono font-bold text-[#ffe8ad] tracking-widest uppercase border border-white/25">
                      Lift Dome
                    </span>
                  </button>
                </div>

                {/* Progress dots inside console footer */}
                <div className="mt-2.5 flex justify-center gap-1">
                  {PRANK_STAGES.map((st, idx) => (
                    <span
                      key={st.label}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        idx <= prankStep
                          ? currentPrank.finale
                            ? 'w-5 bg-[#f2c46d]'
                            : idx === prankStep
                            ? 'w-5 bg-[#ff6b8b]'
                            : 'w-2.5 bg-[#ff6b8b]/45'
                          : 'w-1.5 bg-white/20'
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2.5 text-[10px] font-mono text-white/65">
                  {prankStep === 0
                    ? 'Crystal dome sealed · Curious minds strictly warned'
                    : currentPrank.finale
                    ? 'Tap the golden crown to lock vault & replay!'
                    : `Taps logged: ${prankStep} · Still dare to press?`}
                </p>
              </div>

              {/* Unlockable Holographic VIP Crown Pass Card */}
              {currentPrank.finale && (
                <div
                  className="relative overflow-hidden rounded-3xl border-2 border-[#f2c46d] p-5 sm:p-6 text-left text-[#fff5dc] shadow-[0_24px_65px_rgba(216,150,36,0.34)] animate-bloom-pop animate-holo-shift"
                  style={{
                    background:
                      'linear-gradient(125deg, #1f160b 0%, #3d2810 30%, #241932 58%, #3c2a12 85%, #1a1208 100%)',
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/18 to-transparent animate-cert-sheen"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#f2c46d]">
                        Holographic VIP Pass · Edition 01
                      </p>
                      <h3 className="mt-1 font-display text-2xl text-gold-gradient">
                        Queen of Curiosity 2027
                      </h3>
                      <p className="mt-1 text-xs text-[#f0e4c8]/88 leading-relaxed">
                        Awarded to <strong className="text-white">Parita</strong> for bravely lifting the crystal dome, surviving Error 404, ignoring a pizza bribe, and pressing anyway!
                      </p>
                    </div>
                    <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-[#fff0ba] to-[#c98b24] text-[#241606] flex items-center justify-center text-3xl shadow-lg animate-seal-glow">
                      👑
                    </div>
                  </div>
                  <div className="relative z-10 mt-4 pt-3 border-t border-[#f2c46d]/25 flex items-center justify-between text-[10px] font-mono text-[#f2c46d]/90">
                    <span>PASS NO. CUR-2027-01</span>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setPrankStep(0);
                      }}
                      className="inline-flex items-center gap-1 hover:text-white underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Lock Vault &amp; Replay
                    </button>
                  </div>
                </div>
              )}

              {!currentPrank.finale && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#8a6884]">
                  <Sparkles className="w-3.5 h-3.5 text-[#c88d2c]" />
                  <span>{prankStep === 0 ? 'Warning: lifting the dome unlocks full vault drama!' : 'Every tap unlocks a sharper surprise…'}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clean Single Forward Button */}
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={() => {
              sfx.pageTurn();
              onNext();
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#2b1a28] text-white text-sm font-semibold shadow-lg hover:bg-[#42293e] transition cursor-pointer"
          >
            <span>Next: 5 Special Wishes 💌</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
