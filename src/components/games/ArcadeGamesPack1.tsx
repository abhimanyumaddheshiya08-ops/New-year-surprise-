import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';

export interface ArcadeGameProps {
  paused: boolean;
  onScoreCommit: (score: number, won: boolean) => void;
}

/* 1. CANDY BLAST — Endless 6x6 swap match-3 with unlimited cascades, level-ups & bonus moves */
const CANDIES = ['🍓', '🍋', '🍇', '🍬', '🫐', '🍑'];
const SIZE = 6;

function makeCandyBoard(numKinds: number): string[] {
  const pool = CANDIES.slice(0, numKinds);
  const b: string[] = [];
  for (let i = 0; i < SIZE * SIZE; i++) {
    let pick = pool[Math.floor(Math.random() * pool.length)];
    const r = Math.floor(i / SIZE);
    const c = i % SIZE;
    while (
      (c >= 2 && b[i - 1] === pick && b[i - 2] === pick) ||
      (r >= 2 && b[i - SIZE] === pick && b[i - SIZE * 2] === pick)
    ) {
      pick = pool[Math.floor(Math.random() * pool.length)];
    }
    b.push(pick);
  }
  return b;
}

function findMatches(board: string[]): Set<number> {
  const hits = new Set<number>();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE - 2; c++) {
      const i = r * SIZE + c;
      if (board[i] && board[i] === board[i + 1] && board[i] === board[i + 2]) {
        hits.add(i); hits.add(i + 1); hits.add(i + 2);
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    for (let r = 0; r < SIZE - 2; r++) {
      const i = r * SIZE + c;
      if (board[i] && board[i] === board[i + SIZE] && board[i] === board[i + SIZE * 2]) {
        hits.add(i); hits.add(i + SIZE); hits.add(i + SIZE * 2);
      }
    }
  }
  return hits;
}

function collapseBoard(board: string[], hits: Set<number>, numKinds: number): string[] {
  const pool = CANDIES.slice(0, numKinds);
  const next = [...board];
  hits.forEach((idx) => { next[idx] = ''; });
  for (let c = 0; c < SIZE; c++) {
    const col: string[] = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      const val = next[r * SIZE + c];
      if (val) col.push(val);
    }
    while (col.length < SIZE) {
      col.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    for (let r = SIZE - 1; r >= 0; r--) {
      next[r * SIZE + c] = col[SIZE - 1 - r];
    }
  }
  return next;
}

export const CandyBlastGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [board, setBoard] = useState<string[]>(() => makeCandyBoard(5));
  const [selected, setSelected] = useState<number | null>(null);
  const [hintSet, setHintSet] = useState<Set<number>>(new Set());
  const [flashSet, setFlashSet] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [nextGoal, setNextGoal] = useState(300);
  const [moves, setMoves] = useState(18);
  const [combo, setCombo] = useState(1);
  const [comboNote, setComboNote] = useState('Swap 2 neighbors for endless cascades!');
  const [outOfMoves, setOutOfMoves] = useState(false);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const clearedRef = useRef(false);
  const VICTORY_GOAL = 5500;
  const elapsedSec = useMatchClock(!paused && !outOfMoves && !showVictory, resetTick);

  const commit = (nextScore: number) => {
    const markWin = !clearedRef.current && nextScore >= VICTORY_GOAL;
    if (markWin) {
      clearedRef.current = true;
      setWon(true);
      setShowVictory(true);
      sfx.victory();
    }
    onScoreCommit(nextScore, markWin);
  };

  const tapTile = (idx: number) => {
    if (paused || outOfMoves || showVictory) return;
    if (selected === null) {
      setSelected(idx);
      sfx.click();
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const r1 = Math.floor(selected / SIZE), c1 = selected % SIZE;
    const r2 = Math.floor(idx / SIZE), c2 = idx % SIZE;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
      setSelected(idx);
      sfx.click();
      return;
    }

    const swapped = [...board];
    [swapped[selected], swapped[idx]] = [swapped[idx], swapped[selected]];
    let matches = findMatches(swapped);
    if (matches.size === 0) {
      sfx.bump();
      setCombo(1);
      setComboNote('No match there—try another swap!');
      setSelected(null);
      return;
    }

    const numKinds = level >= 4 ? 6 : 5;
    let totalGained = 0;
    let chain = 0;
    let cur = swapped;
    const firstHits = new Set(matches);

    while (matches.size > 0 && chain < 8) {
      chain += 1;
      totalGained += matches.size * 20 * chain * Math.min(4, Math.max(1, combo));
      cur = collapseBoard(cur, matches, numKinds);
      matches = findMatches(cur);
    }

    setFlashSet(firstHits);
    window.setTimeout(() => setFlashSet(new Set()), 220);

    const nextScore = score + totalGained;
    let nextLevel = level;
    let nextTarget = nextGoal;
    let nextMoves = moves - 1;
    let msg = chain > 1 ? `🔥 ${chain}x Cascade! +${totalGained.toLocaleString()} pts` : `+${totalGained.toLocaleString()} pts!`;

    if (nextScore >= nextTarget) {
      nextLevel += 1;
      nextTarget = nextTarget + 450 + nextLevel * 180;
      nextMoves += 8;
      sfx.victory();
      msg = `🎉 Level ${nextLevel}! +8 Bonus Moves (+${totalGained.toLocaleString()})`;
    } else {
      sfx.pop(chain);
    }

    setBoard(cur);
    setScore(nextScore);
    setLevel(nextLevel);
    setNextGoal(nextTarget);
    setMoves(nextMoves);
    setCombo((c) => Math.min(6, c + (chain > 1 ? chain - 1 : 1)));
    setSelected(null);
    setHintSet(new Set());
    setComboNote(msg);
    commit(nextScore);

    if (nextMoves <= 0) {
      setOutOfMoves(true);
    }
  };

  const findHintSwap = () => {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const i = r * SIZE + c;
        const neighbors = [c < SIZE - 1 ? i + 1 : -1, r < SIZE - 1 ? i + SIZE : -1];
        for (const n of neighbors) {
          if (n < 0) continue;
          const copy = [...board];
          [copy[i], copy[n]] = [copy[n], copy[i]];
          if (findMatches(copy).size > 0) {
            setHintSet(new Set([i, n]));
            setComboNote('Try swapping the glowing candies! ✨');
            sfx.sparkle();
            return;
          }
        }
      }
    }
    shuffleBoard();
  };

  const shuffleBoard = () => {
    setBoard(makeCandyBoard(level >= 4 ? 6 : 5));
    setSelected(null);
    setHintSet(new Set());
    sfx.chime();
    setComboNote('Board shuffled! Keep chaining!');
  };

  const refillMoves = () => {
    setMoves(12);
    setOutOfMoves(false);
    sfx.chime();
    setComboNote('+12 Moves added—keep stacking!');
  };

  const restartCandy = () => {
    setBoard(makeCandyBoard(5));
    setSelected(null);
    setScore(0);
    setLevel(1);
    setNextGoal(300);
    setMoves(18);
    setCombo(1);
    setOutOfMoves(false);
    setWon(false);
    setShowVictory(false);
    clearedRef.current = false;
    setResetTick((n) => n + 1);
    setComboNote('New mission started! Reach 5,500 pts!');
    sfx.chime();
  };

  return (
    <div className="space-y-3.5 max-w-md mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#ff9ec2"
        level={level}
        combo={combo}
        goal={VICTORY_GOAL}
        won={won}
        elapsedSec={elapsedSec}
        active={!paused && !outOfMoves && !showVictory}
        rightText={<span>Moves: <strong className="text-[#f5d080]">{moves}</strong></span>}
      />

      <div className="flex items-center justify-between text-[11px] font-mono text-white/70 px-1">
        <span>Next +8 Moves: <strong className="text-[#ffd166]">{nextGoal.toLocaleString()}</strong></span>
        <span className="flex items-center gap-3">
          <button type="button" onClick={findHintSwap} className="text-[#ffd166] hover:underline cursor-pointer">
            Hint
          </button>
          <button type="button" onClick={shuffleBoard} className="text-[#7cd4ff] hover:underline cursor-pointer">
            Shuffle Board
          </button>
        </span>
      </div>

      <div className="relative grid grid-cols-6 gap-1.5 p-2.5 rounded-2xl bg-[#181c3e] border border-white/12 shadow-xl">
        {board.map((emoji, i) => (
          <button
            key={i}
            type="button"
            onClick={() => tapTile(i)}
            className={`aspect-square rounded-xl flex items-center justify-center text-2xl transition cursor-pointer shadow-sm ${
              flashSet.has(i)
                ? 'bg-[#ffd166]/75 scale-115 shadow-lg'
                : selected === i
                ? 'bg-[#ff7aa8]/55 scale-[1.08] ring-2 ring-[#f5d080]'
                : hintSet.has(i)
                ? 'bg-[#7cd4ff]/35 ring-2 ring-[#7cd4ff] animate-pulse'
                : 'bg-gradient-to-b from-white/16 to-white/6 border-b-2 border-black/25 hover:brightness-115'
            }`}
          >
            {emoji}
          </button>
        ))}

        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Sweet Master Trophy!"
            reason="5,500 pts cleared! Continue playing Endless Mode for unlimited score."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff9ec2"
            onContinue={() => { setShowVictory(false); if (outOfMoves) refillMoves(); }}
            onRestart={restartCandy}
          />
        )}

        {outOfMoves && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Out of Moves · Lv ${level}`}
            reason="Your best score is saved. Grab +12 moves or retry the mission!"
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff9ec2"
            onContinue={refillMoves}
            continueLabel="+12 Moves"
            onRestart={restartCandy}
            restartLabel="Retry Mission"
          />
        )}
      </div>

      <p className="text-xs text-white/80 font-medium min-h-[18px]">{comboNote}</p>
    </div>
  );
};

/* 2. FRUIT SLICE RUSH — Endless canvas slicer with combo streaks, star fruits & splash particles */
export const FruitSliceGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(1);
  const [level, setLevel] = useState(1);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const lastPtrRef = useRef<{ x: number; y: number } | null>(null);
  const [resetTick, setResetTick] = useState(0);
  const SLICE_GOAL = 5000;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    fruits: [] as Array<{ x: number; y: number; vx: number; vy: number; r: number; emoji: string; bomb: boolean; star: boolean; sliced: boolean }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; life: number; color: string }>,
    trail: [] as Array<{ x: number; y: number; life: number }>,
    score: 0,
    lives: 3,
    level: 1,
    combo: 0,
    lastSliceAt: 0,
    nextHeartAt: 350,
    spawnTick: 0,
    dragging: false,
    cleared: false,
  });

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const fruitIcons = ['🍉', '🍊', '🍓', '🥝', '🍍', '🥭'];

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1d1c3d');
      bg.addColorStop(1, '#3b2439');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      st.spawnTick++;
      const spawnGap = Math.max(36, 68 - st.level * 3);
      if (st.spawnTick % spawnGap === 0) {
        const wave = st.level >= 3 && Math.random() < 0.35 ? 2 : 1;
        for (let i = 0; i < wave; i++) {
          const r = Math.random();
          const isBomb = r < 0.14;
          const isStar = !isBomb && r < 0.28;
          st.fruits.push({
            x: 60 + Math.random() * (w - 120),
            y: h + 26,
            vx: (Math.random() - 0.5) * 3.1,
            vy: -(8.6 + Math.random() * 2.4),
            r: isStar ? 30 : 28,
            emoji: isBomb ? '💣' : isStar ? '🌟' : fruitIcons[Math.floor(Math.random() * fruitIcons.length)],
            bomb: isBomb,
            star: isStar,
            sliced: false,
          });
        }
      }

      const next: typeof st.fruits = [];
      for (const f of st.fruits) {
        f.x += f.vx;
        f.y += f.vy;
        f.vy += 0.15;
        if (!f.sliced) {
          if (f.star) {
            ctx.save();
            ctx.shadowColor = '#ffd166';
            ctx.shadowBlur = 16;
            ctx.font = '42px serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(f.emoji, f.x, f.y);
            ctx.restore();
          } else {
            ctx.font = '38px serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(f.emoji, f.x, f.y);
          }
          if (f.y < h + 50) next.push(f);
        }
      }
      st.fruits = next;

      // Splash particles
      st.particles = st.particles.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 24);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      // Blade trail
      st.trail = st.trail.filter((p) => {
        p.life -= 1;
        return p.life > 0;
      });
      if (st.trail.length > 1) {
        ctx.strokeStyle = '#ffd97d';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        st.trail.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      }

      // Floating score popups
      st.popups = st.popups.filter((p) => {
        p.y -= 1.2;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 34);
        ctx.font = 'bold 16px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const handlePointer = (clientX: number, clientY: number) => {
    if (!started || over || paused || victoryRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const prev = lastPtrRef.current ?? { x, y };
    lastPtrRef.current = { x, y };
    const st = stRef.current;
    st.trail.push({ x, y, life: 10 });

    const distToSeg = (px: number, py: number) => {
      const dx = x - prev.x;
      const dy = y - prev.y;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 1) return Math.hypot(px - x, py - y);
      const t = Math.max(0, Math.min(1, ((px - prev.x) * dx + (py - prev.y) * dy) / lenSq));
      return Math.hypot(px - (prev.x + t * dx), py - (prev.y + t * dy));
    };

    const now = performance.now();
    for (const f of st.fruits) {
      if (f.sliced) continue;
      if (distToSeg(f.x, f.y) < f.r + 16) {
        f.sliced = true;
        if (f.bomb) {
          st.lives -= 1;
          st.combo = 0;
          setLives(st.lives);
          setCombo(1);
          sfx.miss();
          st.popups.push({ x: f.x, y: f.y, text: 'BOOM!', life: 34, color: '#ff6f9c' });
          for (let i = 0; i < 12; i++) {
            const a = (Math.PI * 2 * i) / 12;
            st.particles.push({ x: f.x, y: f.y, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, life: 24, color: '#ff7aa8' });
          }
          if (st.lives <= 0) {
            setOver(true);
            commitRef.current(st.score, false);
            break;
          }
        } else {
          if (now - st.lastSliceAt < 1100) st.combo = Math.min(6, st.combo + 1);
          else st.combo = 1;
          st.lastSliceAt = now;
          const base = f.star ? 50 : 15;
          const pts = base * st.combo;
          st.score += pts;
          const newLvl = 1 + Math.floor(st.score / 250);
          if (newLvl > st.level) st.level = newLvl;
          if (st.score >= st.nextHeartAt && st.lives < 5) {
            st.lives += 1;
            st.nextHeartAt += 450;
            setLives(st.lives);
            st.popups.push({ x: f.x, y: f.y - 22, text: '+1 ♥', life: 38, color: '#67e0a3' });
          }
          setScore(st.score);
          setCombo(st.combo);
          setLevel(st.level);
          sfx.slice();
          const markWin = !st.cleared && st.score >= SLICE_GOAL;
          if (markWin) {
            st.cleared = true;
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
          st.popups.push({
            x: f.x,
            y: f.y,
            text: f.star ? `★ +${pts}` : `+${pts}`,
            life: 32,
            color: f.star ? '#ffd166' : '#ffffff',
          });
          const clr = f.star ? '#ffd166' : '#ff9642';
          for (let i = 0; i < 8; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 2 + Math.random() * 3.2;
            st.particles.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, life: 22, color: clr });
          }
        }
      }
    }
  };

  const startFresh = () => {
    stRef.current = {
      fruits: [], particles: [], popups: [], trail: [],
      score: 0, lives: 3, level: 1, combo: 0, lastSliceAt: 0, nextHeartAt: 350, spawnTick: 0, dragging: false, cleared: false,
    };
    setScore(0);
    setLives(3);
    setCombo(1);
    setLevel(1);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.lives = 3;
    stRef.current.fruits = [];
    setLives(3);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3">
      <ArcadeHud
        score={score}
        accent="#ff9642"
        level={level}
        combo={combo}
        goal={SLICE_GOAL}
        won={stRef.current.cleared}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<strong className="text-[#ff7aa8]">{'♥'.repeat(lives)}</strong>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-white/15">
        <canvas
          ref={canvasRef}
          width={560}
          height={320}
          onMouseDown={(e) => { stRef.current.dragging = true; lastPtrRef.current = null; handlePointer(e.clientX, e.clientY); }}
          onMouseMove={(e) => { if (stRef.current.dragging) handlePointer(e.clientX, e.clientY); }}
          onMouseUp={() => { stRef.current.dragging = false; lastPtrRef.current = null; }}
          onMouseLeave={() => { stRef.current.dragging = false; lastPtrRef.current = null; }}
          onTouchMove={(e) => { if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY); }}
          onTouchStart={(e) => { lastPtrRef.current = null; if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY); }}
          onTouchEnd={() => { lastPtrRef.current = null; }}
          className="w-full h-[290px] sm:h-[320px] block touch-none bg-[#1d1c3d] cursor-crosshair"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#121029]/82 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-white">Fruit Slice Rush</h3>
            <p className="text-xs text-white/75">Mission: Slice to 5,000 pts! Dodge bombs &amp; catch 🌟 stars.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-[#ff9642] text-[#1f1629] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Blade Master Trophy!"
            reason="5,000 pts sliced! Keep going in Endless Mode for max score."
            score={score}
            goal={SLICE_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff9642"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Sliced Out · ${score.toLocaleString()} pts`}
            reason="Out of hearts! Refill +3 ♥ to keep your run or restart."
            score={score}
            goal={SLICE_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff9642"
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

/* 3. BUBBLE SHOOTER — Endless sky waves, combo pops, extra shots & unlimited scoring */
const B_COLORS = ['#ff6f9c', '#56c2f5', '#ffd166', '#67e0a3', '#c084fc'];

export const BubbleShooterGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [shotsLeft, setShotsLeft] = useState(22);
  const [leftCount, setLeftCount] = useState(0);
  const [status, setStatus] = useState<'play' | 'out'>('play');
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const aimAngleRef = useRef(-Math.PI / 2);
  const BUBBLE_GOAL = 4800;
  const elapsedSec = useMatchClock(status === 'play' && !showVictory && !paused, resetTick);

  const stRef = useRef({
    grid: [] as Array<{ x: number; y: number; color: string; r: number }>,
    shot: null as null | { x: number; y: number; vx: number; vy: number; color: string },
    nextColor: B_COLORS[0],
    score: 0,
    wave: 1,
    shotsLeft: 22,
    cleared: false,
  });

  const spawnWave = (waveNum: number, resetScore: boolean) => {
    const colors = B_COLORS.slice(0, waveNum >= 3 ? 5 : 4);
    const rows = Math.min(5, 3 + (waveNum % 2));
    const bubbles: typeof stRef.current.grid = [];
    for (let r = 0; r < rows; r++) {
      const cols = 8 - (r % 2);
      const offsetX = r % 2 === 1 ? 66 : 44;
      for (let c = 0; c < cols; c++) {
        bubbles.push({
          x: offsetX + c * 50,
          y: 34 + r * 42,
          r: 20,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    }
    stRef.current.grid = bubbles;
    stRef.current.shot = null;
    stRef.current.nextColor = colors[Math.floor(Math.random() * colors.length)];
    stRef.current.wave = waveNum;
    stRef.current.shotsLeft = resetScore ? 22 : stRef.current.shotsLeft + 14;
    if (resetScore) {
      stRef.current.score = 0;
      stRef.current.cleared = false;
      setScore(0);
      setShowVictory(false);
      setResetTick((n) => n + 1);
    }
    setWave(waveNum);
    setLeftCount(bubbles.length);
    setShotsLeft(stRef.current.shotsLeft);
    setStatus('play');
  };

  useEffect(() => {
    spawnWave(1, true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#141a38';
      ctx.fillRect(0, 0, w, h);

      for (const b of st.grid) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(b.x - 6, b.y - 6, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle danger line indicator
      ctx.strokeStyle = 'rgba(255,122,168,0.42)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(0, h - 70);
      ctx.lineTo(w, h - 70);
      ctx.stroke();
      ctx.setLineDash([]);

      const sx = w / 2, sy = h - 26;
      const dxA = Math.cos(aimAngleRef.current);
      const dyA = Math.sin(aimAngleRef.current);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      // Predicted wall-bounce aim preview
      const tLeft = dxA < -0.01 ? (20 - sx) / dxA : Infinity;
      const tRight = dxA > 0.01 ? (w - 20 - sx) / dxA : Infinity;
      const tWall = Math.min(tLeft, tRight);
      if (tWall > 0 && tWall < 220) {
        const wx = sx + dxA * tWall;
        const wy = sy + dyA * tWall;
        ctx.lineTo(wx, wy);
        ctx.lineTo(wx - dxA * 95, wy + dyA * 95);
      } else {
        ctx.lineTo(sx + dxA * 150, sy + dyA * 150);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      if (st.shot) {
        st.shot.x += st.shot.vx;
        st.shot.y += st.shot.vy;
        if (st.shot.x < 20) { st.shot.x = 20; st.shot.vx = Math.abs(st.shot.vx); }
        if (st.shot.x > w - 20) { st.shot.x = w - 20; st.shot.vx = -Math.abs(st.shot.vx); }

        ctx.fillStyle = st.shot.color;
        ctx.beginPath();
        ctx.arc(st.shot.x, st.shot.y, 18, 0, Math.PI * 2);
        ctx.fill();

        const hit = st.grid.find((b) => Math.hypot(b.x - st.shot!.x, b.y - st.shot!.y) < b.r + 16);
        if (hit || st.shot.y < 24) {
          let lx = Math.max(22, Math.min(w - 22, st.shot.x));
          let ly = Math.max(28, st.shot.y);
          if (hit) {
            const dx = lx - hit.x;
            const dy = ly - hit.y;
            const d = Math.hypot(dx, dy) || 1;
            lx = Math.max(22, Math.min(w - 22, hit.x + (dx / d) * (hit.r + 20)));
            ly = Math.max(28, hit.y + (dy / d) * (hit.r + 20));
          }
          const landed = { x: lx, y: ly, color: st.shot.color, r: 20 };
          st.grid.push(landed);
          const cluster = [landed];
          const visited = new Set<typeof landed>([landed]);
          for (let i = 0; i < cluster.length; i++) {
            const cur = cluster[i];
            for (const other of st.grid) {
              if (!visited.has(other) && other.color === landed.color && Math.hypot(other.x - cur.x, other.y - cur.y) < 58) {
                visited.add(other);
                cluster.push(other);
              }
            }
          }
          if (cluster.length >= 3) {
            st.grid = st.grid.filter((b) => !visited.has(b));
            st.score += cluster.length * 25 * st.wave;
            setScore(st.score);
            sfx.pop(cluster.length);
            const markWin = !st.cleared && st.score >= BUBBLE_GOAL;
            if (markWin) {
              st.cleared = true;
              setShowVictory(true);
              sfx.victory();
            }
            commitRef.current(st.score, markWin);
          } else {
            sfx.bounce();
          }
          st.shot = null;
          st.shotsLeft -= 1;
          setShotsLeft(st.shotsLeft);
          setLeftCount(st.grid.length);
          const palette = B_COLORS.slice(0, st.wave >= 3 ? 5 : 4);
          st.nextColor = palette[Math.floor(Math.random() * palette.length)];

          if (st.grid.length === 0) {
            const bonus = 250 * st.wave;
            st.score += bonus;
            setScore(st.score);
            sfx.victory();
            const wonNow = !st.cleared && st.score >= BUBBLE_GOAL;
            if (wonNow) {
              st.cleared = true;
              setShowVictory(true);
            }
            commitRef.current(st.score, wonNow);
            spawnWave(st.wave + 1, false);
          } else if (st.shotsLeft <= 0 || landed.y > h - 70) {
            setStatus('out');
            sfx.miss();
            commitRef.current(st.score, false);
          }
        }
      }

      ctx.fillStyle = st.nextColor;
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const updateAim = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ang = Math.atan2(y - (canvas.height - 26), x - canvas.width / 2);
    aimAngleRef.current = Math.max(-Math.PI + 0.2, Math.min(-0.2, ang));
  };

  const shoot = () => {
    if (paused || status !== 'play' || victoryRef.current || stRef.current.shot) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    stRef.current.shot = {
      x: canvas.width / 2,
      y: canvas.height - 26,
      vx: Math.cos(aimAngleRef.current) * 7.5,
      vy: Math.sin(aimAngleRef.current) * 7.5,
      color: stRef.current.nextColor,
    };
    sfx.click();
  };

  const addShots = () => {
    stRef.current.shotsLeft += 15;
    setShotsLeft(stRef.current.shotsLeft);
    setStatus('play');
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[460px]">
        <ArcadeHud
          score={score}
          accent="#56c2f5"
          level={wave}
          goal={BUBBLE_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={status === 'play' && !showVictory && !paused}
          rightText={<span>Left: {leftCount} · Shots: <strong className="text-[#ffd166]">{shotsLeft}</strong></span>}
        />
      </div>
      <div className="relative w-full max-w-[460px] rounded-2xl overflow-hidden border border-white/15">
        <canvas
          ref={canvasRef}
          width={440}
          height={360}
          onMouseMove={(e) => updateAim(e.clientX, e.clientY)}
          onClick={(e) => { updateAim(e.clientX, e.clientY); shoot(); }}
          onTouchMove={(e) => { if (e.touches[0]) updateAim(e.touches[0].clientX, e.touches[0].clientY); }}
          onTouchEnd={shoot}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Bubble Sky Champion!"
            reason="4,800 pts cleared! Keep popping waves in Endless Mode."
            score={score}
            goal={BUBBLE_GOAL}
            elapsedSec={elapsedSec}
            accent="#56c2f5"
            onContinue={() => setShowVictory(false)}
            onRestart={() => spawnWave(1, true)}
          />
        )}
        {status === 'out' && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Out of Shots · Wave ${wave}`}
            reason="Reload +15 shots to finish clearing this sky or start fresh!"
            score={score}
            goal={BUBBLE_GOAL}
            elapsedSec={elapsedSec}
            accent="#56c2f5"
            onContinue={addShots}
            continueLabel="+15 Shots"
            onRestart={() => spawnWave(1, true)}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* 4. WONDERLAND RUNNER — Parallax endless runner with gems, star combos & continue */
export const WonderlandRunnerGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [level, setLevel] = useState(1);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const RUNNER_GOAL = 4500;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    y: 220,
    vy: 0,
    jumps: 0,
    obs: [] as Array<{ x: number; w: number; h: number }>,
    items: [] as Array<{ x: number; y: number; gem: boolean }>,
    bgStars: Array.from({ length: 24 }, () => ({ x: Math.random() * 560, y: Math.random() * 190, r: 1 + Math.random() * 1.8 })),
    score: 0,
    combo: 1,
    tick: 0,
    cleared: false,
  });

  const jump = () => {
    if (!started || over || paused) return;
    const st = stRef.current;
    if (st.jumps < 2) {
      st.vy = -9.6;
      st.jumps += 1;
      sfx.bounce();
    }
  };

  useEffect(() => {
    if (!started || over) return;
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || victoryRef.current) return;
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, over, paused]);

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const groundY = 250;
    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;
      const lvl = 1 + Math.floor(st.score / 380);
      const speed = 3.5 + Math.min(3.8, (lvl - 1) * 0.42);

      ctx.clearRect(0, 0, w, h);
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#141234');
      sky.addColorStop(1, '#492e6e');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Parallax stars
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (const s of st.bgStars) {
        s.x -= speed * 0.2;
        if (s.x < 0) s.x = w + 5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#2d234d';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.fillStyle = '#c49bff';
      ctx.fillRect(0, groundY, w, 3);

      st.tick++;
      if (st.tick % 6 === 0) {
        st.score += 1 + Math.floor(st.combo / 2);
        setScore(st.score);
        setLevel(lvl);
        if (st.tick % 60 === 0) {
          const markWin = !st.cleared && st.score >= RUNNER_GOAL;
          if (markWin) {
            st.cleared = true;
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
        }
      }

      st.vy += 0.42;
      st.y += st.vy;
      if (st.y >= groundY - 30) {
        st.y = groundY - 30;
        st.vy = 0;
        st.jumps = 0;
      }

      if (st.tick % Math.max(76, Math.floor(118 - speed * 5)) === 0) {
        st.obs.push({ x: w + 20, w: 20 + Math.random() * 12, h: 26 + Math.random() * 20 });
      }
      if (st.tick % 48 === 0) {
        st.items.push({ x: w + 20, y: 112 + Math.random() * 92, gem: Math.random() < 0.25 });
      }

      // Ground shadow + glowing cute runner sprite with trailing scarf
      const shadowScale = Math.max(0.35, 1 - (groundY - 30 - st.y) / 170);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(85, groundY + 4, 15 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ff7aa8';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(72, st.y + 18);
      ctx.quadraticCurveTo(56, st.y + 14 + Math.sin(st.tick * 0.3) * 5, 44, st.y + 20);
      ctx.stroke();

      ctx.save();
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.roundRect(70, st.y, 30, 30, 10);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#241428';
      ctx.beginPath(); ctx.arc(82, st.y + 11, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(92, st.y + 11, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7aa8';
      ctx.beginPath(); ctx.arc(78, st.y + 16, 2.2, 0, Math.PI * 2); ctx.fill();

      // Collectibles (properly centered on hitbox!)
      st.items = st.items.filter((it) => {
        it.x -= speed;
        ctx.font = it.gem ? '24px serif' : '21px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.gem ? '💎' : '⭐', it.x, it.y);
        if (Math.hypot(it.x - 85, it.y - (st.y + 15)) < 28) {
          st.combo = Math.min(8, st.combo + 1);
          const pts = (it.gem ? 60 : 25) * st.combo;
          st.score += pts;
          setScore(st.score);
          setCombo(st.combo);
          sfx.coin();
          const markWin = !st.cleared && st.score >= RUNNER_GOAL;
          if (markWin) {
            st.cleared = true;
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
          return false;
        }
        return it.x > -24;
      });

      // Obstacles
      st.obs = st.obs.filter((o) => {
        o.x -= speed;
        ctx.fillStyle = '#ff6f9c';
        ctx.beginPath();
        ctx.roundRect(o.x, groundY - o.h, o.w, o.h, 5);
        ctx.fill();
        const hit = 70 + 25 > o.x && 70 + 3 < o.x + o.w && st.y + 27 > groundY - o.h;
        if (hit) {
          setOver(true);
          sfx.miss();
          commitRef.current(st.score, false);
        }
        return o.x > -40;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const startFresh = () => {
    stRef.current.y = 220;
    stRef.current.vy = 0;
    stRef.current.jumps = 0;
    stRef.current.obs = [];
    stRef.current.items = [];
    stRef.current.score = 0;
    stRef.current.combo = 1;
    stRef.current.tick = 0;
    stRef.current.cleared = false;
    setScore(0);
    setCombo(1);
    setLevel(1);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.obs = [];
    stRef.current.y = 220;
    stRef.current.vy = 0;
    stRef.current.jumps = 0;
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3">
      <ArcadeHud
        score={score}
        accent="#c49bff"
        level={level}
        combo={combo}
        goal={RUNNER_GOAL}
        won={stRef.current.cleared}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<span>Tap / Space (2x Jump)</span>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-white/15">
        <canvas
          ref={canvasRef}
          width={560}
          height={290}
          onClick={jump}
          onTouchStart={jump}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#12102c]/82 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-white">Wonderland Runner</h3>
            <p className="text-xs text-white/75">Mission: Reach 4,500 pts grabbing ⭐ &amp; 💎 streaks!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-[#a87dff] text-[#17122b] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Starlight Runner Trophy!"
            reason="4,500 pts reached! Keep racing endlessly for higher combos."
            score={score}
            goal={RUNNER_GOAL}
            elapsedSec={elapsedSec}
            accent="#a87dff"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Run Ended · Lv ${level}`}
            reason="Hit an obstacle! Continue right here or start a fresh run."
            score={score}
            goal={RUNNER_GOAL}
            elapsedSec={elapsedSec}
            accent="#a87dff"
            onContinue={continueRun}
            continueLabel="Continue Run"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};
