import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeGameProps } from './ArcadeGamesPack1';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';

/* 13. RHYTHM TILES — 60fps Neon Piano Highway with lane flashes, particles & 3,500 pt Trophy */
const LANE_KEYS = ['d', 'f', 'j', 'k'];
const LANE_COLORS = ['#ff8cc6', '#7cd4ff', '#ffd166', '#67e0a3'];

export const RhythmTilesGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const VICTORY_GOAL = 6500;
  const elapsedSec = useMatchClock(running && !showVictory && !paused, resetTick);

  const stRef = useRef({
    tiles: [] as Array<{ lane: number; y: number; h: number }>,
    flashes: [0, 0, 0, 0],
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    tick: 0,
    score: 0,
    combo: 1,
    cleared: false,
  });

  const hitLane = (lane: number) => {
    if (!running || paused || victoryRef.current) return;
    const st = stRef.current;
    st.flashes[lane] = 10;
    const zoneY = 238;
    const idx = st.tiles.findIndex((t) => t.lane === lane && t.y + t.h >= zoneY - 34 && t.y <= zoneY + 42);
    const lx = lane * 90 + 45;
    if (idx >= 0) {
      const t = st.tiles[idx];
      const perfect = Math.abs(t.y + t.h / 2 - zoneY) < 18;
      st.tiles.splice(idx, 1);
      st.combo = Math.min(10, st.combo + 1);
      const pts = (perfect ? 45 : 25) * st.combo;
      st.score += pts;
      setScore(st.score);
      setCombo(st.combo);
      sfx.note(lane + (st.score % 4));
      st.popups.push({ x: lx, y: zoneY - 26, text: perfect ? `PERFECT +${pts}` : `GREAT +${pts}`, color: perfect ? '#ffd166' : '#7cd4ff', life: 28 });
      for (let i = 0; i < 8; i++) {
        st.sparks.push({ x: lx, y: zoneY, vx: (Math.random() - 0.5) * 5, vy: -1 - Math.random() * 4, life: 20, color: LANE_COLORS[lane] });
      }
      const markWin = !st.cleared && st.score >= VICTORY_GOAL;
      if (markWin) {
        st.cleared = true;
        setWon(true);
        setShowVictory(true);
        sfx.victory();
      }
      commitRef.current(st.score, markWin);
    } else {
      st.combo = 1;
      setCombo(1);
      sfx.bump();
      st.popups.push({ x: lx, y: zoneY - 20, text: 'MISS', color: '#ff6f9c', life: 22 });
    }
  };

  const hitLaneRef = useRef(hitLane);
  hitLaneRef.current = hitLane;

  useEffect(() => {
    if (!running) return;
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || victoryRef.current) return;
      const idx = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (idx >= 0) {
        e.preventDefault();
        hitLaneRef.current(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running]);

  useEffect(() => {
    if (!running) return;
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
      const fallSpeed = 2.1 + Math.min(1.9, st.score / 2800);
      const zoneY = 238;

      st.tick++;
      const spawnEvery = Math.max(42, Math.floor(66 - st.score / 700));
      if (st.tick % spawnEvery === 0) {
        st.tiles.push({ lane: Math.floor(Math.random() * 4), y: -44, h: 40 });
      }

      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0f1229');
      bg.addColorStop(1, '#1d163b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Lanes & flashes
      for (let l = 0; l < 4; l++) {
        if (st.flashes[l] > 0) {
          st.flashes[l] -= 1;
          ctx.fillStyle = `${LANE_COLORS[l]}33`;
          ctx.fillRect(l * 90, 0, 90, h);
        }
        if (l > 0) {
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.beginPath(); ctx.moveTo(l * 90, 0); ctx.lineTo(l * 90, h); ctx.stroke();
        }
      }

      // Hit zone bar
      ctx.fillStyle = 'rgba(255,209,102,0.16)';
      ctx.fillRect(0, zoneY - 22, w, 44);
      ctx.strokeStyle = 'rgba(255,209,102,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, zoneY - 22); ctx.lineTo(w, zoneY - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, zoneY + 22); ctx.lineTo(w, zoneY + 22); ctx.stroke();

      // Falling glossy tiles
      st.tiles = st.tiles.filter((t) => {
        t.y += fallSpeed;
        const c = LANE_COLORS[t.lane];
        ctx.save();
        ctx.shadowColor = c;
        ctx.shadowBlur = 12;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.roundRect(t.lane * 90 + 10, t.y, 70, t.h, 10);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(t.lane * 90 + 18, t.y + 6, 54, 5);
        if (t.y >= h + 10) {
          if (st.combo > 1) {
            st.combo = 1;
            setCombo(1);
          }
          return false;
        }
        return true;
      });

      st.sparks = st.sparks.filter((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 20);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      st.popups = st.popups.filter((p) => {
        p.y -= 1.2; p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 28);
        ctx.font = 'bold 12px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [running]);

  const toggle = () => {
    if (!running) {
      setRunning(true);
      sfx.chime();
    } else {
      setRunning(false);
      commitRef.current(stRef.current.score, false);
    }
  };

  const restartRhythm = () => {
    stRef.current = { tiles: [], flashes: [0, 0, 0, 0], sparks: [], popups: [], tick: 0, score: 0, combo: 1, cleared: false };
    setScore(0);
    setCombo(1);
    setWon(false);
    setShowVictory(false);
    setRunning(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-3 max-w-sm mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#ff8cc6"
        combo={combo}
        goal={VICTORY_GOAL}
        won={won}
        elapsedSec={elapsedSec}
        active={running && !showVictory && !paused}
        rightText={<span className="text-[10px]">D·F·J·K</span>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={360}
          height={300}
          onPointerDown={(e) => {
            if (!running || paused || victoryRef.current) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const lane = Math.max(0, Math.min(3, Math.floor(((e.clientX - rect.left) / rect.width) * 4)));
            hitLane(lane);
          }}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Star Maestro Trophy!"
            reason="6,500 pts jammed! Keep riding the beat in Endless Mode."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff8cc6"
            onContinue={() => setShowVictory(false)}
            onRestart={restartRhythm}
          />
        )}
        {!running && !showVictory && (
          <div className="absolute inset-0 bg-[#0d0f24]/84 flex flex-col items-center justify-center gap-3 p-4">
            <h3 className="font-display text-2xl text-white">
              {score > 0 ? `Score: ${score.toLocaleString()} pts` : 'Neon Rhythm Tiles'}
            </h3>
            <p className="text-xs text-white/75">Mission: Hit 6,500 pts on the gold bar for the Star Trophy!</p>
            <button type="button" onClick={toggle} className="px-6 py-2.5 rounded-xl bg-[#ff8cc6] text-[#1f162b] text-sm font-bold cursor-pointer">
              {score > 0 ? 'Keep Jamming' : 'Start Beat'}
            </button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {LANE_KEYS.map((k, idx) => (
          <button
            key={k}
            type="button"
            onPointerDown={() => hitLane(idx)}
            className="py-3.5 rounded-xl font-mono font-bold text-xs uppercase text-[#17162b] cursor-pointer active:scale-92 shadow-md"
            style={{ backgroundColor: LANE_COLORS[idx] }}
          >
            {k}
          </button>
        ))}
      </div>
      {running && (
        <button type="button" onClick={toggle} className="text-xs font-mono text-[#f5d080] hover:underline cursor-pointer">
          Save &amp; Pause
        </button>
      )}
    </div>
  );
};

/* 14. TOWER STACK — 3D bevel blocks, falling sliced debris, starry skyline & 2,800 pt Trophy */
export const TowerStackGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [height, setHeight] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(1);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const VICTORY_GOAL = 5200;
  const elapsedSec = useMatchClock(!over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    stack: [{ x: 110, w: 160, c: '#6be0c9' }],
    moving: { x: 10, w: 160, dir: 1, speed: 2.0, c: '#ffd166' },
    debris: [] as Array<{ x: number; y: number; w: number; vy: number; c: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; life: number }>,
    score: 0,
    streak: 0,
    over: false,
    cleared: false,
  });

  const palette = ['#6be0c9', '#7cd4ff', '#a87dff', '#ff8cc6', '#ffd166', '#ff9642'];

  const drop = () => {
    if (paused || stRef.current.over || victoryRef.current) return;
    const st = stRef.current;
    const top = st.stack[st.stack.length - 1];
    const left = Math.max(top.x, st.moving.x);
    const right = Math.min(top.x + top.w, st.moving.x + st.moving.w);
    const overlap = right - left;

    if (overlap <= 4) {
      st.over = true;
      setOver(true);
      sfx.miss();
      commitRef.current(st.score, false);
      return;
    }

    const perfect = Math.abs(overlap - top.w) < 8;
    const visible = st.stack.slice(-10);
    const mvY = 300 - 24 - visible.length * 22;

    if (perfect) {
      st.streak += 1;
      st.popups.push({ x: top.x + top.w / 2, y: mvY - 8, text: `PERFECT x${st.streak}!`, life: 30 });
    } else {
      st.streak = 0;
      if (st.moving.x < top.x) {
        st.debris.push({ x: st.moving.x, y: mvY, w: top.x - st.moving.x, vy: -1, c: st.moving.c });
      } else {
        st.debris.push({ x: top.x + top.w, y: mvY, w: (st.moving.x + st.moving.w) - (top.x + top.w), vy: -1, c: st.moving.c });
      }
    }

    const bonusWidth = perfect && st.streak >= 2 ? 10 : 0;
    const placedW = Math.min(182, (perfect ? top.w : overlap) + bonusWidth);
    const placedX = Math.max(6, Math.min(374 - placedW, perfect ? top.x - bonusWidth / 2 : left));
    st.stack.push({ x: placedX, w: placedW, c: st.moving.c });
    const pts = (perfect ? 55 : 25) * Math.max(1, st.streak + 1);
    st.score += pts;

    setHeight(st.stack.length - 1);
    setScore(st.score);
    setStreak(Math.max(1, st.streak));
    sfx.pop(perfect ? 4 : 1);

    const markWin = !st.cleared && st.score >= VICTORY_GOAL;
    if (markWin) {
      st.cleared = true;
      setWon(true);
      setShowVictory(true);
      sfx.victory();
    }
    commitRef.current(st.score, markWin);

    st.moving = {
      x: 12,
      w: placedW,
      dir: 1,
      speed: Math.min(4.1, 2.0 + st.stack.length * 0.08),
      c: palette[st.stack.length % palette.length],
    };
  };

  useEffect(() => {
    if (over || showVictory) return;
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || stRef.current.over || victoryRef.current) return;
      if (e.code === 'Space') { e.preventDefault(); drop(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [over, showVictory, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || stRef.current.over || victoryRef.current) return;
      const w = canvas.width, h = canvas.height;
      const st = stRef.current;

      st.moving.x += st.moving.dir * st.moving.speed;
      if (st.moving.x < 8) st.moving.dir = 1;
      if (st.moving.x + st.moving.w > w - 8) st.moving.dir = -1;

      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      const high = Math.min(1, st.stack.length / 26);
      grad.addColorStop(0, high > 0.5 ? '#070b1f' : '#111938');
      grad.addColorStop(1, high > 0.5 ? '#1f1645' : '#302759');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle starry sky backdrop
      ctx.fillStyle = 'rgba(255,248,220,0.45)';
      for (let i = 0; i < 16; i++) {
        const sx = (i * 53 + 22) % w;
        const sy = (i * 37 + 16) % (h - 90);
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 1.5 : 0.9), 0, Math.PI * 2);
        ctx.fill();
      }

      const blockH = 22;
      const visible = st.stack.slice(-10);
      visible.forEach((b, i) => {
        const y = h - 24 - i * blockH;
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.roundRect(b.x, y, b.w, blockH - 2, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(b.x + 2, y + 1, b.w - 4, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(b.x + 2, y + blockH - 6, b.w - 4, 4);
        // Tiny glowing skyline tower windows
        ctx.fillStyle = 'rgba(255,245,205,0.55)';
        for (let wx = b.x + 12; wx < b.x + b.w - 14; wx += 18) {
          ctx.fillRect(wx, y + 7, 5, 5);
        }
      });

      const mvY = h - 24 - visible.length * blockH;
      ctx.fillStyle = st.moving.c;
      ctx.beginPath(); ctx.roundRect(st.moving.x, mvY, st.moving.w, blockH - 2, 4); ctx.fill();

      // Sliced falling debris
      st.debris = st.debris.filter((d) => {
        d.vy += 0.35;
        d.y += d.vy;
        ctx.fillStyle = d.c;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(d.x, d.y, Math.max(4, d.w), 18);
        ctx.globalAlpha = 1;
        return d.y < h + 20;
      });

      st.popups = st.popups.filter((p) => {
        p.y -= 1; p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 30);
        ctx.font = 'bold 13px ui-monospace, monospace';
        ctx.fillStyle = '#ffd166';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const keepBuilding = () => {
    const st = stRef.current;
    const top = st.stack[st.stack.length - 1];
    st.moving = { x: 12, w: Math.max(96, top.w), dir: 1, speed: Math.max(2.0, st.moving.speed - 0.5), c: palette[st.stack.length % palette.length] };
    st.over = false;
    setOver(false);
    sfx.chime();
  };

  const reset = () => {
    stRef.current = {
      stack: [{ x: 110, w: 160, c: '#6be0c9' }],
      moving: { x: 10, w: 160, dir: 1, speed: 2.0, c: '#ffd166' },
      debris: [], popups: [], score: 0, streak: 0, over: false, cleared: false,
    };
    setHeight(0);
    setScore(0);
    setStreak(1);
    setWon(false);
    setShowVictory(false);
    setOver(false);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[380px]">
        <ArcadeHud
          score={score}
          accent="#6be0c9"
          combo={streak}
          goal={VICTORY_GOAL}
          won={won}
          elapsedSec={elapsedSec}
          active={!over && !showVictory && !paused}
          rightText={<span>Floors: <strong>{height}</strong></span>}
        />
      </div>
      <div className="relative w-full max-w-[380px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
        <canvas ref={canvasRef} width={380} height={300} onClick={drop} className="w-full h-auto block cursor-pointer" />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Skyline Architect!"
            reason="5,200 pts stacked! Build to the stars in Endless Mode."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#6be0c9"
            onContinue={() => setShowVictory(false)}
            onRestart={reset}
          />
        )}
        {over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Tower Fell · ${height} Floors`}
            reason="Block missed the ledge! Keep building from here or restart."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#6be0c9"
            onContinue={keepBuilding}
            continueLabel="Keep Building"
            onRestart={reset}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* 15. BALLOON POP FRENZY — Glossy Canvas 3D balloons with swaying strings, drifting clouds & confetti bursts */
export const BalloonPopGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const VICTORY_GOAL = 5500;
  const elapsedSec = useMatchClock(running && !showVictory && !paused, resetTick);

  const stRef = useRef({
    balloons: [] as Array<{ x: number; y: number; r: number; speed: number; color: string; kind: 'normal' | 'star' | 'gift' | 'bomb'; phase: number }>,
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; life: number; color: string }>,
    tick: 0,
    score: 0,
    combo: 1,
    cleared: false,
  });

  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    const colors = ['#ff7aa8', '#56c2f5', '#ffd166', '#67e0a3', '#c084fc'];

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width, h = canvas.height;
      const st = stRef.current;
      st.tick++;

      if (st.tick % 40 === 0 && st.balloons.length < 10) {
        const r = Math.random();
        const kind = r < 0.14 ? 'bomb' : r < 0.25 ? 'gift' : r < 0.44 ? 'star' : 'normal';
        st.balloons.push({
          x: 42 + Math.random() * (w - 84),
          y: h + 38,
          r: kind === 'gift' ? 25 : 23,
          speed: 0.9 + Math.random() * 0.8 + Math.min(0.9, st.score / 3800),
          color: kind === 'star' ? '#ffd166' : kind === 'gift' ? '#ff7aa8' : colors[Math.floor(Math.random() * colors.length)],
          kind,
          phase: Math.random() * Math.PI * 2,
        });
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#192652');
      bg.addColorStop(1, '#4c2c66');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft clouds
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.ellipse(90 + Math.sin(st.tick * 0.005) * 18, 70, 58, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(340 - Math.sin(st.tick * 0.004) * 18, 120, 68, 22, 0, 0, Math.PI * 2); ctx.fill();

      // Glossy 3D balloons
      st.balloons = st.balloons.filter((b) => {
        b.y -= b.speed;
        const sway = Math.sin(st.tick * 0.05 + b.phase) * 0.6;
        b.x += sway;

        // String
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + b.r);
        ctx.quadraticCurveTo(b.x + Math.sin(st.tick * 0.08 + b.phase) * 6, b.y + b.r + 16, b.x, b.y + b.r + 30);
        ctx.stroke();

        if (b.kind === 'bomb' || b.kind === 'gift') {
          ctx.font = '36px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(b.kind === 'bomb' ? '💣' : '🎁', b.x, b.y);
        } else {
          const g = ctx.createRadialGradient(b.x - 7, b.y - 8, 3, b.x, b.y, b.r);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.32, b.color);
          g.addColorStop(1, '#261430');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.r * 0.88, b.r * 1.05, 0, 0, Math.PI * 2);
          ctx.fill();
          if (b.kind === 'star') {
            ctx.font = '18px serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('★', b.x, b.y + 1);
          }
        }
        return b.y > -46;
      });

      st.sparks = st.sparks.filter((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.14; p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 22);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      st.popups = st.popups.filter((p) => {
        p.y -= 1.2; p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 28);
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [running]);

  const handleTap = (clientX: number, clientY: number) => {
    if (!running || paused || victoryRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const st = stRef.current;

    for (let i = st.balloons.length - 1; i >= 0; i--) {
      const b = st.balloons[i];
      if (Math.hypot(b.x - x, b.y - y) < b.r + 14) {
        st.balloons.splice(i, 1);
        if (b.kind === 'bomb') {
          st.combo = 1;
          setCombo(1);
          sfx.miss();
          st.popups.push({ x: b.x, y: b.y, text: 'BOOM!', life: 28, color: '#ff6f9c' });
        } else {
          st.combo = Math.min(10, st.combo + 1);
          const base = b.kind === 'gift' ? 60 : b.kind === 'star' ? 35 : 15;
          const pts = base * st.combo;
          st.score += pts;
          setScore(st.score);
          setCombo(st.combo);
          if (b.kind === 'normal') sfx.pop(Math.min(5, st.combo));
          else sfx.coin();
          st.popups.push({ x: b.x, y: b.y, text: `+${pts}`, life: 28, color: '#ffd166' });
          for (let k = 0; k < 10; k++) {
            const a = (Math.PI * 2 * k) / 10;
            st.sparks.push({ x: b.x, y: b.y, vx: Math.cos(a) * 3.5, vy: Math.sin(a) * 3.5, life: 22, color: b.color });
          }
          const markWin = !st.cleared && st.score >= VICTORY_GOAL;
          if (markWin) {
            st.cleared = true;
            setWon(true);
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
        }
        return;
      }
    }
  };

  const restartBalloons = () => {
    stRef.current = { balloons: [], sparks: [], popups: [], tick: 0, score: 0, combo: 1, cleared: false };
    setScore(0);
    setCombo(1);
    setWon(false);
    setShowVictory(false);
    setRunning(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-3 max-w-md mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#ff96b4"
        combo={combo}
        goal={VICTORY_GOAL}
        won={won}
        elapsedSec={elapsedSec}
        active={running && !showVictory && !paused}
        rightText={<span>Skip 💣</span>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={440}
          height={310}
          onPointerDown={(e) => handleTap(e.clientX, e.clientY)}
          className="w-full h-auto block touch-none cursor-crosshair"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Sky Party Trophy!"
            reason="5,500 pts popped! Keep popping gifts in Endless Mode."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff96b4"
            onContinue={() => setShowVictory(false)}
            onRestart={restartBalloons}
          />
        )}
        {!running && !showVictory && (
          <div className="absolute inset-0 bg-[#121633]/84 flex flex-col items-center justify-center gap-3 p-4">
            <h3 className="font-display text-2xl text-white">
              {score > 0 ? `Popped ${score.toLocaleString()} pts!` : 'Balloon Pop Frenzy'}
            </h3>
            <p className="text-xs text-white/75">Mission: Hit 5,500 pts for the Sky Party Trophy!</p>
            <button
              type="button"
              onClick={() => { setRunning(true); sfx.chime(); }}
              className="px-6 py-2.5 rounded-xl bg-[#ff96b4] text-[#261423] text-sm font-bold cursor-pointer"
            >
              {score > 0 ? 'Keep Popping' : 'Start Mission'}
            </button>
          </div>
        )}
      </div>
      {running && (
        <button
          type="button"
          onClick={() => { setRunning(false); commitRef.current(stRef.current.score, false); }}
          className="text-xs font-mono text-[#f5d080] hover:underline cursor-pointer"
        >
          Save &amp; Pause
        </button>
      )}
    </div>
  );
};
