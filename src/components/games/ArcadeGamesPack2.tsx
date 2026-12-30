import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeGameProps } from './ArcadeGamesPack1';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';

/* 5. BRICK BREAKER — Infinite rainbow waves, 3 lives, combo streaks & continue */
export const BrickBreakerGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(1);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const keysRef = useRef({ left: false, right: false });
  const [resetTick, setResetTick] = useState(0);
  const BRICK_GOAL = 5500;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    px: 214,
    bx: 260,
    by: 240,
    vx: 4,
    vy: -4.5,
    score: 0,
    level: 1,
    lives: 3,
    combo: 0,
    cleared: false,
    bricks: [] as Array<{ x: number; y: number; w: number; h: number; alive: boolean; color: string }>,
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
  });

  const makeBricks = (lvl: number) => {
    const colors = ['#ff7aa8', '#f7c459', '#56c2f5', '#67e0a3', '#c084fc'];
    const rows = Math.min(5, 3 + (lvl % 3));
    const bricks: typeof stRef.current.bricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < 8; c++) {
        bricks.push({ x: 16 + c * 61, y: 22 + r * 23, w: 55, h: 17, alive: true, color: colors[(r + lvl - 1) % colors.length] });
      }
    }
    return bricks;
  };

  const startFresh = () => {
    stRef.current = {
      px: 214, bx: 260, by: 240, vx: 2.9, vy: -3.3,
      score: 0, level: 1, lives: 3, combo: 0, cleared: false, bricks: makeBricks(1), sparks: [],
    };
    setScore(0);
    setLevel(1);
    setLives(3);
    setCombo(1);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.lives = 3;
    stRef.current.bx = 260;
    stRef.current.by = 230;
    stRef.current.vx = 2.9;
    stRef.current.vy = -3.3;
    setLives(3);
    setOver(false);
    sfx.chime();
  };

  useEffect(() => {
    if (!started || over) return;
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); keysRef.current.left = true; }
      if (e.key === 'ArrowRight') { e.preventDefault(); keysRef.current.right = true; }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keysRef.current.left = false;
      if (e.key === 'ArrowRight') keysRef.current.right = false;
    };
    const blur = () => { keysRef.current.left = false; keysRef.current.right = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [started, over]);

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width, h = canvas.height;
      const st = stRef.current;
      if (keysRef.current.left) st.px = Math.max(0, st.px - 7.5);
      if (keysRef.current.right) st.px = Math.min(w - 96, st.px + 7.5);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#141736';
      ctx.fillRect(0, 0, w, h);

      st.bx += st.vx;
      st.by += st.vy;
      if (st.bx < 9) { st.bx = 9; st.vx = Math.abs(st.vx); sfx.bounce(); }
      if (st.bx > w - 9) { st.bx = w - 9; st.vx = -Math.abs(st.vx); sfx.bounce(); }
      if (st.by < 9) { st.by = 9; st.vy = Math.abs(st.vy); sfx.bounce(); }

      // Paddle bounce (clamped cleanly above paddle surface)
      if (st.vy > 0 && st.by > h - 34 && st.by < h - 14 && st.bx >= st.px - 4 && st.bx <= st.px + 100) {
        st.by = h - 34;
        st.vy = -Math.abs(st.vy);
        st.vx = ((st.bx - (st.px + 48)) / 48) * (4.2 + Math.min(1.4, st.level * 0.16));
        st.combo = 0;
        setCombo(1);
        sfx.bounce();
      }

      if (st.by > h + 10) {
        st.lives -= 1;
        setLives(st.lives);
        sfx.miss();
        if (st.lives <= 0) {
          setOver(true);
          commitRef.current(st.score, false);
          return;
        }
        st.bx = w / 2;
        st.by = 230;
        st.vx = (Math.random() < 0.5 ? -1 : 1) * 2.9;
        st.vy = -3.3;
      }

      let aliveCount = 0;
      let hitOneBrick = false;
      for (const b of st.bricks) {
        if (!b.alive) continue;
        aliveCount++;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 5);
        ctx.fill();
        if (!hitOneBrick && st.bx > b.x - 4 && st.bx < b.x + b.w + 4 && st.by > b.y - 7 && st.by < b.y + b.h + 7) {
          hitOneBrick = true;
          b.alive = false;
          aliveCount--;
          const overlapL = st.bx + 8 - b.x;
          const overlapR = b.x + b.w - (st.bx - 8);
          const overlapT = st.by + 8 - b.y;
          const overlapB = b.y + b.h - (st.by - 8);
          if (Math.min(overlapL, overlapR) < Math.min(overlapT, overlapB)) {
            st.vx *= -1;
          } else {
            st.vy *= -1;
          }
          st.combo = Math.min(10, st.combo + 1);
          const pts = 20 * st.combo * st.level;
          st.score += pts;
          for (let k = 0; k < 6; k++) {
            st.sparks.push({
              x: b.x + b.w / 2,
              y: b.y + b.h / 2,
              vx: (Math.random() - 0.5) * 4.5,
              vy: (Math.random() - 0.5) * 4.5,
              life: 18,
              color: b.color,
            });
          }
          setScore(st.score);
          setCombo(st.combo);
          sfx.pop(st.combo);
          const markWin = !st.cleared && st.score >= BRICK_GOAL;
          if (markWin) {
            st.cleared = true;
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
        }
      }

      st.sparks = st.sparks.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 18);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      if (aliveCount === 0) {
        st.level += 1;
        st.score += 250 * st.level;
        if (st.lives < 5) st.lives += 1;
        st.bricks = makeBricks(st.level);
        st.bx = w / 2;
        st.by = 230;
        const sp = Math.min(5.0, 3.3 + st.level * 0.22);
        st.vy = -sp;
        setScore(st.score);
        setLevel(st.level);
        setLives(st.lives);
        sfx.victory();
        const wonNow = !st.cleared && st.score >= BRICK_GOAL;
        if (wonNow) {
          st.cleared = true;
          setShowVictory(true);
        }
        commitRef.current(st.score, wonNow);
      }

      ctx.fillStyle = '#f5d080';
      ctx.beginPath();
      ctx.roundRect(st.px, h - 26, 96, 12, 6);
      ctx.fill();
      ctx.save();
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(st.bx, st.by, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const movePad = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    stRef.current.px = Math.max(0, Math.min(canvas.width - 96, x - 48));
  };

  return (
    <div className="space-y-3">
      <ArcadeHud
        score={score}
        accent="#f7c459"
        level={level}
        combo={combo}
        goal={BRICK_GOAL}
        won={stRef.current.cleared}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<strong className="text-[#ff7aa8]">{'♥'.repeat(lives)}</strong>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-white/15">
        <canvas
          ref={canvasRef}
          width={520}
          height={310}
          onMouseMove={(e) => movePad(e.clientX)}
          onTouchMove={(e) => { if (e.touches[0]) movePad(e.touches[0].clientX); }}
          className="w-full h-auto block touch-none bg-[#141736]"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#0e1129]/82 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-white">Brick Breaker</h3>
            <p className="text-xs text-white/75">Mission: Smash rainbow waves to reach 5,500 pts!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-[#f7c459] text-[#1f172b] text-sm font-bold cursor-pointer">
              Launch Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Brick Breaker Champion!"
            reason="5,500 pts smashed! Keep climbing waves in Endless Mode."
            score={score}
            goal={BRICK_GOAL}
            elapsedSec={elapsedSec}
            accent="#f7c459"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Out of Balls · Lv ${level}`}
            reason="Reload +3 ♥ to continue smashing or retry from Wave 1."
            score={score}
            goal={BRICK_GOAL}
            elapsedSec={elapsedSec}
            accent="#f7c459"
            onContinue={continueRun}
            continueLabel="+3 ♥ Continue"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* 6. POP THE MONSTERS — Endless combo bop frenzy (no forced 25s cutoff!) */
export const PopMonstersGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [bops, setBops] = useState(0);
  const [active, setActive] = useState<{ idx: number; kind: 'cute' | 'gold' | 'diamond' | 'bomb' } | null>(null);
  const [note, setNote] = useState('Mission: Reach 4,500 pts! Skip bombs to keep x10 combo.');
  const [showVictory, setShowVictory] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const clearedRef = useRef(false);
  const scoreRef = useRef(0);
  const BOP_GOAL = 4500;
  const elapsedSec = useMatchClock(running && !showVictory && !paused, resetTick);

  const level = 1 + Math.floor(bops / 12);

  useEffect(() => {
    if (!running || paused || showVictory) return;
    const speed = Math.max(720, 1180 - level * 32);
    const sp = window.setInterval(() => {
      const r = Math.random();
      const kind = r < 0.14 ? 'bomb' : r < 0.24 ? 'diamond' : r < 0.42 ? 'gold' : 'cute';
      setActive({ idx: Math.floor(Math.random() * 9), kind });
    }, speed);
    return () => window.clearInterval(sp);
  }, [running, paused, showVictory, level]);

  const bop = (i: number) => {
    if (!running || paused || !active || active.idx !== i) return;
    if (active.kind === 'bomb') {
      setCombo(1);
      setNote('Oops bomb! Combo reset—points safe!');
      sfx.miss();
    } else {
      const nextCombo = Math.min(10, combo + 1);
      const base = active.kind === 'diamond' ? 50 : active.kind === 'gold' ? 30 : 15;
      const gained = base * nextCombo;
      const nextScore = scoreRef.current + gained;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCombo(nextCombo);
      setBops((b) => b + 1);
      setNote(
        active.kind === 'diamond'
          ? `💎 MEGA BOP! +${gained}`
          : active.kind === 'gold'
          ? `👑 Royal Hit! +${gained}`
          : `+${gained} pts!`
      );
      if (active.kind !== 'cute') sfx.coin();
      else sfx.pop(Math.min(5, nextCombo));
      const markWin = !clearedRef.current && nextScore >= BOP_GOAL;
      if (markWin) {
        clearedRef.current = true;
        setShowVictory(true);
        sfx.victory();
      }
      onScoreCommit(nextScore, markWin);
    }
    setActive(null);
  };

  const toggleStart = () => {
    if (!running) {
      setRunning(true);
      sfx.chime();
      setNote('Endless Mode ON! Bop 👾 👑 💎, skip 💣!');
    } else {
      setRunning(false);
      setActive(null);
      onScoreCommit(scoreRef.current, false);
      setNote(`Paused & saved ${scoreRef.current.toLocaleString()} pts!`);
    }
  };

  const restartBop = () => {
    scoreRef.current = 0;
    clearedRef.current = false;
    setScore(0);
    setCombo(1);
    setBops(0);
    setActive(null);
    setShowVictory(false);
    setRunning(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-4 max-w-sm mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#55d6a6"
        level={level}
        combo={combo}
        goal={BOP_GOAL}
        won={clearedRef.current}
        elapsedSec={elapsedSec}
        active={running && !showVictory && !paused}
        rightText={<span>Bops: <strong>{bops}</strong></span>}
      />
      <div className="relative grid grid-cols-3 gap-3">
        {Array.from({ length: 9 }, (_, i) => {
          const hit = active?.idx === i ? active : null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => bop(i)}
              className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-4xl transition-all cursor-pointer active:scale-88 shadow-inner ${
                hit
                  ? hit.kind === 'diamond'
                    ? 'bg-gradient-to-b from-[#7cd4ff]/45 to-[#1f3b5c] border-[#7cd4ff] scale-106 shadow-lg'
                    : hit.kind === 'gold'
                    ? 'bg-gradient-to-b from-[#ffd166]/45 to-[#4f3811] border-[#ffd166] scale-106 shadow-lg'
                    : hit.kind === 'bomb'
                    ? 'bg-gradient-to-b from-[#ff6f9c]/35 to-[#3d1626] border-[#ff6f9c] scale-105'
                    : 'bg-gradient-to-b from-[#55d6a6]/35 to-[#183b36] border-[#55d6a6] scale-106 shadow-lg'
                  : 'bg-[#121633] border-white/10'
              }`}
            >
              {hit ? (
                <span className="animate-bloom-pop drop-shadow-md">
                  {hit.kind === 'bomb' ? '💣' : hit.kind === 'diamond' ? '💎' : hit.kind === 'gold' ? '👑' : '👾'}
                </span>
              ) : (
                <span className="w-8 h-2 rounded-full bg-black/45" />
              )}
            </button>
          );
        })}
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Monster Bop Champion!"
            reason="4,500 pts bopped! Keep going in Endless Mode for max combo."
            score={score}
            goal={BOP_GOAL}
            elapsedSec={elapsedSec}
            accent="#55d6a6"
            onContinue={() => setShowVictory(false)}
            onRestart={restartBop}
          />
        )}
      </div>
      <p className="text-xs text-white/75 min-h-[16px]">{note}</p>
      <div className="flex justify-center gap-2.5">
        <button
          type="button"
          onClick={toggleStart}
          className="px-6 py-2.5 rounded-xl bg-[#55d6a6] text-[#11241e] text-sm font-bold cursor-pointer"
        >
          {running ? 'Save & Stop' : bops > 0 ? 'Keep Bopping' : 'Start Endless Bop'}
        </button>
      </div>
    </div>
  );
};

/* 7. FRUIT MERGE — Aim guide + ghost preview + double watermelon +500 supernova */
const MERGE_TIERS = [
  { emoji: '🍒', r: 16, pts: 15 },
  { emoji: '🍓', r: 21, pts: 35 },
  { emoji: '🍊', r: 26, pts: 65 },
  { emoji: '🍎', r: 32, pts: 110 },
  { emoji: '🍉', r: 38, pts: 220 },
];

export const FruitMergeGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [nextEmoji, setNextEmoji] = useState(MERGE_TIERS[0].emoji);
  const [combo, setCombo] = useState(1);
  const [over, setOver] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const MERGE_GOAL = 4200;
  const elapsedSec = useMatchClock(!over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    balls: [] as Array<{ x: number; y: number; vx: number; vy: number; tier: number; age?: number }>,
    nextTier: 0,
    aimX: 200,
    score: 0,
    combo: 0,
    lastMerge: 0,
    cooldown: 0,
    cleared: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || over || victoryRef.current) return;
      const w = canvas.width, h = canvas.height;
      const st = stRef.current;
      if (st.cooldown > 0) st.cooldown--;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#1b1636';
      ctx.fillRect(0, 0, w, h);

      // Aim guide line + ghost fruit
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath(); ctx.moveTo(st.aimX, 26); ctx.lineTo(st.aimX, h); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.6;
      ctx.font = `${MERGE_TIERS[st.nextTier].r * 1.5}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(MERGE_TIERS[st.nextTier].emoji, st.aimX, 26);
      ctx.globalAlpha = 1;

      // Danger line
      ctx.strokeStyle = 'rgba(255,122,168,0.45)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(w, 56); ctx.stroke();
      ctx.setLineDash([]);

      for (const b of st.balls) {
        const r = MERGE_TIERS[b.tier].r;
        b.age = (b.age ?? 0) + 1;
        b.vy += 0.34;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.985;
        if (b.x < r) { b.x = r; b.vx *= -0.5; }
        if (b.x > w - r) { b.x = w - r; b.vx *= -0.5; }
        if (b.y > h - r) { b.y = h - r; b.vy *= -0.3; }
      }

      const now = performance.now();
      const remove = new Set<number>();
      const spawn: typeof st.balls = [];
      for (let i = 0; i < st.balls.length; i++) {
        if (remove.has(i)) continue;
        for (let j = i + 1; j < st.balls.length; j++) {
          if (remove.has(j)) continue;
          const a = st.balls[i], b = st.balls[j];
          const ra = MERGE_TIERS[a.tier].r, rb = MERGE_TIERS[b.tier].r;
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < ra + rb) {
            if (a.tier === b.tier) {
              remove.add(i); remove.add(j);
              st.combo = now - st.lastMerge < 1500 ? Math.min(6, st.combo + 1) : 1;
              st.lastMerge = now;
              if (a.tier === MERGE_TIERS.length - 1) {
                // Double watermelon supernova -> clears space for unlimited scoring!
                st.score += 500 * st.combo;
                sfx.victory();
              } else {
                const nt = a.tier + 1;
                spawn.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: 0, vy: -2.2, tier: nt });
                st.score += MERGE_TIERS[nt].pts * st.combo;
                sfx.pop(nt + 1);
              }
              setScore(st.score);
              setCombo(st.combo);
              const markWin = !st.cleared && st.score >= MERGE_GOAL;
              if (markWin) {
                st.cleared = true;
                setShowVictory(true);
                sfx.victory();
              }
              commitRef.current(st.score, markWin);
            } else if (dist > 0.01) {
              const overlap = (ra + rb - dist) / 2;
              const nx = dx / dist, ny = dy / dist;
              a.x -= nx * overlap; a.y -= ny * overlap;
              b.x += nx * overlap; b.y += ny * overlap;
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const vn = rvx * nx + rvy * ny;
              if (vn < 0) {
                const imp = vn * 0.52;
                a.vx += imp * nx; a.vy += imp * ny;
                b.vx -= imp * nx; b.vy -= imp * ny;
              }
            }
          }
        }
      }
      st.balls = [...st.balls.filter((_, idx) => !remove.has(idx)), ...spawn];

      for (const b of st.balls) {
        const t = MERGE_TIERS[b.tier];
        ctx.font = `${t.r * 1.65}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.emoji, b.x, b.y);
      }

      if (st.balls.some((b) => (b.age ?? 0) > 50 && b.y < 54 && Math.abs(b.vy) < 1.1)) {
        setOver(true);
        commitRef.current(st.score, false);
      }
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [over]);

  const drop = (clientX: number) => {
    if (paused || over || stRef.current.cooldown > 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(24, Math.min(canvas.width - 24, ((clientX - rect.left) / rect.width) * canvas.width));
    stRef.current.aimX = x;
    stRef.current.balls.push({ x, y: 26, vx: 0, vy: 1, tier: stRef.current.nextTier, age: 0 });
    const nt = Math.random() < 0.65 ? 0 : 1;
    stRef.current.nextTier = nt;
    setNextEmoji(MERGE_TIERS[nt].emoji);
    stRef.current.cooldown = 16;
    sfx.click();
  };

  const clearHalf = () => {
    stRef.current.balls = stRef.current.balls.filter((b) => b.y > 160).slice(0, 5);
    setOver(false);
    sfx.chime();
  };

  const reset = () => {
    stRef.current = { balls: [], nextTier: 0, aimX: 200, score: 0, combo: 0, lastMerge: 0, cooldown: 0, cleared: false };
    setScore(0);
    setCombo(1);
    setNextEmoji(MERGE_TIERS[0].emoji);
    setOver(false);
    setShowVictory(false);
    setResetTick((n) => n + 1);
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[400px]">
        <ArcadeHud
          score={score}
          accent="#f26c8b"
          combo={combo}
          goal={MERGE_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={!over && !showVictory && !paused}
          rightText={<span>Next: {nextEmoji}</span>}
        />
      </div>
      <div className="relative w-full max-w-[400px] rounded-2xl overflow-hidden border border-white/15">
        <canvas
          ref={canvasRef}
          width={400}
          height={310}
          onClick={(e) => drop(e.clientX)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            stRef.current.aimX = Math.max(24, Math.min(376, ((e.clientX - rect.left) / rect.width) * 400));
          }}
          onTouchStart={(e) => {
            if (!e.touches[0]) return;
            const rect = e.currentTarget.getBoundingClientRect();
            stRef.current.aimX = Math.max(24, Math.min(376, ((e.touches[0].clientX - rect.left) / rect.width) * 400));
          }}
          onTouchMove={(e) => {
            if (!e.touches[0]) return;
            const rect = e.currentTarget.getBoundingClientRect();
            stRef.current.aimX = Math.max(24, Math.min(376, ((e.touches[0].clientX - rect.left) / rect.width) * 400));
          }}
          onTouchEnd={(e) => {
            if (e.changedTouches[0]) drop(e.changedTouches[0].clientX);
          }}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Fruit Merge Master!"
            reason="4,200 pts merged! Chase double watermelons in Endless Mode."
            score={score}
            goal={MERGE_GOAL}
            elapsedSec={elapsedSec}
            accent="#f26c8b"
            onContinue={() => setShowVictory(false)}
            onRestart={reset}
          />
        )}
        {over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Bowl Overflowed!"
            reason="Clear half the bowl to save your streak or start a fresh bowl."
            score={score}
            goal={MERGE_GOAL}
            elapsedSec={elapsedSec}
            accent="#f26c8b"
            onContinue={clearHalf}
            continueLabel="Clear Space"
            onRestart={reset}
            restartLabel="New Bowl"
          />
        )}
      </div>
    </div>
  );
};

/* 8. BALL SORT MANIA — Endless color-tube levels with cumulative unlimited points */
const SORT_PALETTE = ['#ff6f9c', '#56c2f5', '#ffd166', '#67e0a3', '#c084fc'];

function initialTubesForLevel(level: number): string[][] {
  const numColors = Math.min(5, 3 + Math.floor((level - 1) / 2));
  const chosen = SORT_PALETTE.slice(0, numColors);
  const pool = chosen.flatMap((c) => [c, c, c, c]).sort(() => Math.random() - 0.5);
  const tubes: string[][] = [];
  for (let i = 0; i < numColors; i++) {
    tubes.push(pool.slice(i * 4, i * 4 + 4));
  }
  tubes.push([], []);
  return tubes;
}

export const BallSortGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [tubes, setTubes] = useState<string[][]>(() => initialTubesForLevel(1));
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<string[][][]>([]);
  const [won, setWon] = useState(false);
  const [trophyWon, setTrophyWon] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const SORT_GOAL = 4000;
  const elapsedSec = useMatchClock(!paused && !won, resetTick);

  const checkWin = (ts: string[][]) =>
    ts.every((t) => t.length === 0 || (t.length === 4 && t.every((c) => c === t[0])));

  const tapTube = (idx: number) => {
    if (paused || won) return;
    if (selected === null) {
      if (tubes[idx].length > 0) {
        setSelected(idx);
        sfx.click();
      }
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const from = tubes[selected];
    const to = tubes[idx];
    const ball = from[from.length - 1];
    if (to.length < 4 && (to.length === 0 || to[to.length - 1] === ball)) {
      setHistory((h) => [...h.slice(-15), tubes.map((t) => [...t])]);
      const next = tubes.map((t) => [...t]);
      let moved = 0;
      while (
        next[selected].length > 0 &&
        next[selected][next[selected].length - 1] === ball &&
        next[idx].length < 4
      ) {
        next[idx].push(next[selected].pop()!);
        moved += 1;
      }
      setTubes(next);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const nextScore = score + 10 * moved;
      setScore(nextScore);
      sfx.pop(Math.min(4, moved));
      if (checkWin(next)) {
        const bonus = Math.max(120, 300 * level - nextMoves * 4);
        const total = nextScore + bonus;
        setScore(total);
        setWon(true);
        const fullWin = total >= SORT_GOAL || level >= 6;
        if (fullWin) setTrophyWon(true);
        sfx.victory();
        onScoreCommit(total, fullWin);
      } else {
        onScoreCommit(nextScore, false);
      }
    } else {
      sfx.bump();
    }
    setSelected(null);
  };

  const undoMove = () => {
    if (history.length === 0 || won) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setTubes(prev);
    setMoves((m) => Math.max(0, m - 1));
    setSelected(null);
    sfx.click();
  };

  const nextLevel = () => {
    const nl = level + 1;
    setLevel(nl);
    setTubes(initialTubesForLevel(nl));
    setHistory([]);
    setSelected(null);
    setMoves(0);
    setWon(false);
    sfx.chime();
  };

  const restartSort = () => {
    setLevel(1);
    setScore(0);
    setTubes(initialTubesForLevel(1));
    setHistory([]);
    setSelected(null);
    setMoves(0);
    setWon(false);
    setTrophyWon(false);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-4 text-center relative min-h-[270px]">
      <ArcadeHud
        score={score}
        accent="#68b5ff"
        level={level}
        goal={SORT_GOAL}
        goalLabel="Mission: 4,000 pts / Lv 6"
        won={trophyWon}
        elapsedSec={elapsedSec}
        active={!paused && !won}
        rightText={
          <span className="flex items-center gap-3">
            <span>Moves: {moves}</span>
            <button
              type="button"
              disabled={history.length === 0}
              onClick={undoMove}
              className="text-[#7cd4ff] hover:underline disabled:opacity-35 cursor-pointer"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => { setTubes(initialTubesForLevel(level)); setHistory([]); setSelected(null); setMoves(0); setWon(false); sfx.click(); }}
              className="text-[#f5d080] hover:underline cursor-pointer"
            >
              Shuffle
            </button>
          </span>
        }
      />
      <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-4 py-3">
        {tubes.map((tube, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => tapTube(idx)}
            className={`w-14 h-44 rounded-b-3xl rounded-t-lg border-2 p-1.5 flex flex-col-reverse items-center gap-1.5 transition cursor-pointer shadow-inner relative overflow-hidden ${
              selected === idx ? 'border-[#f5d080] -translate-y-2.5 bg-white/15 shadow-lg' : 'border-white/30 bg-gradient-to-b from-white/10 to-white/4 hover:bg-white/12'
            }`}
          >
            {tube.map((color, bIdx) => (
              <span
                key={bIdx}
                className="w-9 h-9 rounded-full shadow-md border border-white/40 shrink-0"
                style={{
                  background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${color} 38%, rgba(10,10,25,0.65) 100%)`,
                }}
              />
            ))}
          </button>
        ))}
      </div>
      {won && trophyWon ? (
        <MissionResultOverlay
          mode="victory"
          title="Ball Sort Grandmaster!"
          reason="Mission complete! Continue sorting endless higher-level tubes."
          score={score}
          goal={SORT_GOAL}
          elapsedSec={elapsedSec}
          accent="#68b5ff"
          onContinue={nextLevel}
          continueLabel={`Next Level (${level + 1})`}
          onRestart={restartSort}
        />
      ) : won ? (
        <div className="space-y-2">
          <p className="font-display text-2xl text-[#f5d080]">Level {level} Cleared! Total: {score.toLocaleString()} pts</p>
          <button
            type="button"
            onClick={nextLevel}
            className="px-6 py-2.5 rounded-xl bg-[#68b5ff] text-[#111b2e] text-sm font-bold cursor-pointer"
          >
            Next Level ({level + 1}) →
          </button>
        </div>
      ) : null}
    </div>
  );
};
