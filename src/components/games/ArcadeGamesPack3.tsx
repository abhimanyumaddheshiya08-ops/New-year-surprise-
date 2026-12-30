import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeGameProps } from './ArcadeGamesPack1';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';

/* 9. TRIPLE TILE MATCH — 3D layered bevel charms, 5-wave Trophy (~2-4 min) + endless */
const TILE_ICONS = ['🌸', '⭐', '🎀', '🍀', '💎', '🦋', '🍓'];

function makeTripleDeck(wave: number): Array<{ id: number; icon: string; removed: boolean }> {
  const kinds = Math.min(7, 4 + Math.ceil(wave / 2));
  const sets = wave >= 3 ? 2 : 1;
  const icons: string[] = [];
  for (let s = 0; s < sets; s++) {
    TILE_ICONS.slice(0, kinds).forEach((t) => {
      for (let i = 0; i < 3; i++) icons.push(t);
    });
  }
  return icons
    .sort(() => Math.random() - 0.5)
    .map((icon, id) => ({ id, icon, removed: false }));
}

export const TripleTileGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [wave, setWave] = useState(1);
  const [board, setBoard] = useState(() => makeTripleDeck(1));
  const [tray, setTray] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [status, setStatus] = useState<'play' | 'wave' | 'full'>('play');
  const [showVictory, setShowVictory] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const clearedRef = useRef(false);
  const VICTORY_GOAL = 5000;
  const elapsedSec = useMatchClock(!paused && status === 'play' && !showVictory, resetTick);

  const pickTile = (id: number) => {
    if (paused || status !== 'play' || showVictory) return;
    const item = board.find((b) => b.id === id);
    if (!item || item.removed || tray.length >= 7) return;

    const nextBoard = board.map((b) => (b.id === id ? { ...b, removed: true } : b));
    // Group identical charms side-by-side inside the tray like real Triple Tile Match
    const lastSameIdx = tray.lastIndexOf(item.icon);
    let nextTray =
      lastSameIdx >= 0
        ? [...tray.slice(0, lastSameIdx + 1), item.icon, ...tray.slice(lastSameIdx + 1)]
        : [...tray, item.icon];
    const counts = nextTray.reduce<Record<string, number>>((acc, x) => {
      acc[x] = (acc[x] ?? 0) + 1;
      return acc;
    }, {});

    let nextScore = score;
    if (counts[item.icon] === 3) {
      nextTray = nextTray.filter((x) => x !== item.icon);
      const nextCombo = Math.min(8, combo + 1);
      nextScore += 80 * Math.min(4, wave) * Math.min(4, combo);
      setCombo(nextCombo);
      setScore(nextScore);
      sfx.pop(3);
    } else {
      sfx.click();
    }

    setBoard(nextBoard);
    setTray(nextTray);

    const markWin = !clearedRef.current && nextScore >= VICTORY_GOAL;
    if (markWin) {
      clearedRef.current = true;
      setShowVictory(true);
      sfx.victory();
      onScoreCommit(nextScore, true);
    } else if (nextScore > score) {
      onScoreCommit(nextScore, false);
    }

    if (nextBoard.every((b) => b.removed)) {
      const waveTotal = nextScore + 280 * wave;
      setScore(waveTotal);
      setStatus('wave');
      sfx.victory();
      const wonNow = !clearedRef.current && (waveTotal >= VICTORY_GOAL || wave >= 6);
      if (wonNow) {
        clearedRef.current = true;
        setShowVictory(true);
      }
      onScoreCommit(waveTotal, wonNow);
    } else if (nextTray.length >= 7) {
      setStatus('full');
      sfx.miss();
      onScoreCommit(nextScore, false);
    }
  };

  const nextWave = () => {
    const nw = wave + 1;
    setWave(nw);
    setBoard(makeTripleDeck(nw));
    setTray([]);
    setStatus('play');
    sfx.chime();
  };

  const rescueTray = () => {
    if (tray.length === 0) return;
    let toRestore = tray.slice(0, -2);
    const kept = tray.slice(-2);
    const nextBoard = board.map((b) => {
      if (b.removed && toRestore.includes(b.icon)) {
        const idx = toRestore.indexOf(b.icon);
        toRestore = toRestore.filter((_, i) => i !== idx);
        return { ...b, removed: false };
      }
      return b;
    });
    setBoard(nextBoard);
    setTray(kept);
    setStatus('play');
    sfx.chime();
  };

  const restartTriple = () => {
    clearedRef.current = false;
    setWave(1);
    setBoard(makeTripleDeck(1));
    setTray([]);
    setScore(0);
    setCombo(1);
    setStatus('play');
    setShowVictory(false);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-4 max-w-md mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#d89bff"
        level={wave}
        combo={combo}
        goal={VICTORY_GOAL}
        goalLabel="Mission: 5,000 pts / 6 Waves"
        won={clearedRef.current}
        elapsedSec={elapsedSec}
        active={!paused && status === 'play' && !showVictory}
        rightText={<span>Tray: {tray.length}/7</span>}
      />
      <div className="relative">
      <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
        {board.map((t) =>
          t.removed ? (
            <div key={t.id} className="aspect-square rounded-xl bg-white/4 border border-white/5" />
          ) : (
            <button
              key={t.id}
              type="button"
              onClick={() => pickTile(t.id)}
              className="aspect-square rounded-xl bg-gradient-to-b from-[#3d3170] to-[#231b46] border-t border-l border-white/30 border-b-4 border-b-[#130d2b] text-2xl hover:brightness-115 hover:-translate-y-0.5 active:translate-y-0.5 transition cursor-pointer shadow-md"
            >
              {t.icon}
            </button>
          )
        )}
      </div>
      <div className="min-h-[62px] p-2.5 rounded-2xl bg-[#0e1026] border-2 border-[#d89bff]/45 shadow-inner flex items-center justify-center gap-1.5">
        {tray.length === 0 ? (
          <span className="text-xs text-white/45">Tap 3 matching 3D charms to clear them</span>
        ) : (
          tray.map((ic, i) => (
            <span key={i} className="w-10 h-10 rounded-lg bg-gradient-to-b from-white/20 to-white/8 border-b-2 border-white/20 flex items-center justify-center text-xl shadow">
              {ic}
            </span>
          ))
        )}
      </div>
      {status === 'wave' && !showVictory && (
        <div className="pt-4">
          <button
            type="button"
            onClick={nextWave}
            className="px-6 py-2.5 rounded-xl bg-[#d89bff] text-[#1c132e] text-sm font-bold cursor-pointer shadow-lg"
          >
            Wave {wave} Cleared! Start Wave {wave + 1} →
          </button>
        </div>
      )}
      {showVictory && (
        <MissionResultOverlay
          mode="victory"
          title="Charm Master Trophy!"
          reason="Mission complete! Keep clearing endless 3D tile waves."
          score={score}
          goal={VICTORY_GOAL}
          elapsedSec={elapsedSec}
          accent="#d89bff"
          onContinue={() => { setShowVictory(false); if (status === 'wave') nextWave(); else if (status === 'full') rescueTray(); }}
          onRestart={restartTriple}
        />
      )}
      {status === 'full' && !showVictory && (
        <MissionResultOverlay
          mode="gameover"
          title={`Tray Full · Wave ${wave}`}
          reason="Rescue 2 slots to continue your combo or retry from Wave 1."
          score={score}
          goal={VICTORY_GOAL}
          elapsedSec={elapsedSec}
          accent="#d89bff"
          onContinue={rescueTray}
          continueLabel="Rescue Tray"
          onRestart={restartTriple}
          restartLabel="Retry Mission"
        />
      )}
      </div>
    </div>
  );
};

/* 10. SKY JUMP — Realistic fluffy cloud bounce, cute sprite, altitude sky shift & 2,600 pt Trophy */
export const SkyJumpGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const VICTORY_GOAL = 4800;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    px: 200,
    py: 240,
    vy: -9.5,
    targetX: 200,
    plats: [] as Array<{ x: number; y: number; w: number; spring?: boolean; vx?: number }>,
    coins: [] as Array<{ x: number; y: number }>,
    popups: [] as Array<{ x: number; y: number; text: string; life: number }>,
    stars: Array.from({ length: 28 }, () => ({ x: Math.random() * 400, y: Math.random() * 340, r: 0.9 + Math.random() * 1.6 })),
    height: 0,
    bonusPts: 0,
    combo: 1,
    cleared: false,
  });

  const startFresh = () => {
    const plats = Array.from({ length: 7 }, (_, i) => ({
      x: i === 0 ? 155 : 24 + Math.random() * 276,
      y: 300 - i * 48,
      w: 86,
      spring: i === 3,
      vx: i > 4 ? (Math.random() < 0.5 ? -1 : 1) * 1.1 : 0,
    }));
    stRef.current.px = 192;
    stRef.current.py = 250;
    stRef.current.vy = -10;
    stRef.current.targetX = 192;
    stRef.current.plats = plats;
    stRef.current.coins = [{ x: 200, y: 160 }];
    stRef.current.popups = [];
    stRef.current.height = 0;
    stRef.current.bonusPts = 0;
    stRef.current.combo = 1;
    stRef.current.cleared = false;
    setScore(0);
    setCombo(1);
    setWon(false);
    setShowVictory(false);
    setOver(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueClimb = () => {
    const st = stRef.current;
    st.py = 210;
    st.vy = -13.5;
    st.plats.push({ x: Math.max(8, Math.min(300, st.px - 46)), y: 262, w: 94, spring: true });
    setOver(false);
    sfx.chime();
  };

  useEffect(() => {
    if (!started || over || showVictory) return;
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); stRef.current.targetX = Math.max(16, stRef.current.targetX - 46); }
      if (e.key === 'ArrowRight') { e.preventDefault(); stRef.current.targetX = Math.min(384, stRef.current.targetX + 46); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, over, showVictory]);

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

      st.targetX = Math.max(16, Math.min(w - 16, st.targetX));
      st.px += (st.targetX - st.px) * 0.22;

      // Move moving clouds
      for (const p of st.plats) {
        if (p.vx) {
          p.x += p.vx;
          if (p.x < 8 || p.x + p.w > w - 8) p.vx *= -1;
        }
      }

      st.vy += 0.28;
      st.py += st.vy;

      if (st.vy > 0) {
        for (const p of st.plats) {
          if (st.px + 14 > p.x && st.px - 14 < p.x + p.w && st.py + 14 >= p.y && st.py + 14 - st.vy <= p.y + 12) {
            st.vy = p.spring ? -12.8 : -9.0;
            sfx.bounce();
            if (p.spring) st.popups.push({ x: st.px, y: st.py, text: 'BOOST!', life: 28 });
          }
        }
      }

      if (st.py < 132) {
        const diff = 132 - st.py;
        st.py = 132;
        st.height += diff;
        const total = Math.floor(st.height / 5) + st.bonusPts;
        setScore(total);
        st.plats.forEach((p) => { p.y += diff; });
        st.coins.forEach((c) => { c.y += diff; });
        st.plats = st.plats.filter((p) => p.y < h + 20);
        st.coins = st.coins.filter((c) => c.y < h + 20);
        while (st.plats.length < 7) {
          const topY = Math.min(...st.plats.map((p) => p.y));
          const px = 20 + Math.random() * (w - 110);
          const py = topY - (44 + Math.random() * 14);
          const moving = total > 600 && Math.random() < 0.3;
          st.plats.push({
            x: px,
            y: py,
            w: 80,
            spring: Math.random() < 0.24,
            vx: moving ? (Math.random() < 0.5 ? -1 : 1) * 0.85 : 0,
          });
          if (Math.random() < 0.48) st.coins.push({ x: px + 40, y: py - 24 });
        }
        const markWin = !st.cleared && total >= VICTORY_GOAL;
        if (markWin) {
          st.cleared = true;
          setWon(true);
          setShowVictory(true);
          sfx.victory();
        }
        commitRef.current(total, markWin);
      }

      if (st.py > h + 24) {
        const total = Math.floor(st.height / 5) + st.bonusPts;
        setOver(true);
        sfx.miss();
        commitRef.current(total, false);
        return;
      }

      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      const spaceMix = Math.min(1, st.height / 4500);
      grad.addColorStop(0, spaceMix > 0.5 ? '#080b1f' : '#11224a');
      grad.addColorStop(1, spaceMix > 0.5 ? '#261a4f' : '#3d2f6e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (const s of st.stars) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Fluffy clouds with subtle shadow
      for (const p of st.plats) {
        ctx.fillStyle = p.spring ? '#ffd166' : '#dff9f7';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 13, 7);
        ctx.fill();
        ctx.fillStyle = p.spring ? '#e59d24' : '#7ce8e0';
        ctx.beginPath();
        ctx.roundRect(p.x + 2, p.y + 8, p.w - 4, 5, 4);
        ctx.fill();
        if (p.spring) {
          ctx.fillStyle = '#ff6f9c';
          ctx.fillRect(p.x + p.w / 2 - 9, p.y - 6, 18, 6);
        }
      }

      // Coins
      st.coins = st.coins.filter((c) => {
        ctx.font = '19px serif';
        ctx.textAlign = 'center';
        ctx.fillText('🪙', c.x, c.y);
        if (Math.hypot(c.x - st.px, c.y - st.py) < 26) {
          st.combo = Math.min(8, st.combo + 1);
          const pts = 30 * st.combo;
          st.bonusPts += pts;
          st.popups.push({ x: c.x, y: c.y, text: `+${pts}`, life: 28 });
          setCombo(st.combo);
          setScore(Math.floor(st.height / 5) + st.bonusPts);
          sfx.coin();
          return false;
        }
        return true;
      });

      // Cute bouncing character
      const stretch = st.vy < 0 ? 1.1 : 0.92;
      ctx.save();
      ctx.translate(st.px, st.py);
      ctx.scale(1 / stretch, stretch);
      ctx.fillStyle = '#ff9ec2';
      ctx.shadowColor = '#ff9ec2';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#241428';
      ctx.beginPath(); ctx.arc(-4.5, -2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4.5, -2, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      st.popups = st.popups.filter((p) => {
        p.y -= 1.1;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 28);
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
  }, [started, over]);

  const steer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    stRef.current.targetX = ((clientX - rect.left) / rect.width) * canvas.width;
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[400px]">
        <ArcadeHud
          score={score}
          accent="#7ce8e0"
          combo={combo}
          goal={VICTORY_GOAL}
          won={won}
          elapsedSec={elapsedSec}
          active={started && !over && !showVictory && !paused}
          rightText={<span>Slide L/R</span>}
        />
      </div>
      <div className="relative w-full max-w-[400px] rounded-2xl overflow-hidden border border-white/15 shadow-xl">
        <canvas
          ref={canvasRef}
          width={400}
          height={330}
          onMouseMove={(e) => steer(e.clientX)}
          onTouchMove={(e) => { if (e.touches[0]) steer(e.touches[0].clientX); }}
          className="w-full h-auto block touch-none"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#101430]/82 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-white">Sky Jump</h3>
            <p className="text-xs text-white/75">Mission: Hit 4,800 pts to claim the Sky Crown Trophy!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-[#7ce8e0] text-[#11222b] text-sm font-bold cursor-pointer">
              Start Climb
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Sky Crown Unlocked!"
            reason="4,800 pts climbed! Keep bouncing higher in Endless Mode."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#7ce8e0"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Fell at ${score.toLocaleString()} pts`}
            reason="Hit a boost spring to continue climbing or start fresh!"
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#7ce8e0"
            onContinue={continueClimb}
            continueLabel="Boost & Continue"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* 11. MINI RACER — Smooth 60fps Canvas Night Highway with headlights, scrolling road, speed lines & 3,000 pt Trophy */
export const MiniRacerGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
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
  const [speedKmh, setSpeedKmh] = useState(90);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const VICTORY_GOAL = 5500;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    lane: 1,
    carX: 190,
    roadOffset: 0,
    score: 0,
    lives: 3,
    combo: 1,
    invuln: 0,
    tick: 0,
    cleared: false,
    items: [] as Array<{ x: number; lane: number; y: number; kind: 'coin' | 'gem' | 'car'; color: string }>,
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
  });

  const steerDir = (dir: -1 | 1) => {
    stRef.current.lane = Math.max(0, Math.min(2, stRef.current.lane + dir));
  };

  useEffect(() => {
    if (!started || over) return;
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || victoryRef.current) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); steerDir(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); steerDir(1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, over]);

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;

    const laneCenters = [100, 190, 280];
    const carColors = ['#4ea8de', '#9b5de5', '#00bbf9', '#f15bb5'];

    const loop = () => {
      raf = window.requestAnimationFrame(loop);
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width, h = canvas.height;
      const st = stRef.current;
      const speed = 3.0 + Math.min(3.3, st.score / 1100);
      st.roadOffset = (st.roadOffset + speed * 2) % 60;
      if (st.invuln > 0) st.invuln -= 1;

      const targetX = laneCenters[st.lane];
      st.carX += (targetX - st.carX) * 0.22;

      st.tick++;
      if (st.tick % Math.max(46, Math.floor(74 - speed * 3.5)) === 0) {
        const blockedLanes = new Set(st.items.filter((i) => i.kind === 'car' && i.y < 168).map((i) => i.lane));
        const openLanes = [0, 1, 2].filter((l) => !blockedLanes.has(l));
        const lane = openLanes.length > 0 ? openLanes[Math.floor(Math.random() * openLanes.length)] : Math.floor(Math.random() * 3);
        const r = Math.random();
        const kind = r < 0.16 ? 'gem' : r < 0.52 ? 'coin' : blockedLanes.size >= 2 ? 'coin' : 'car';
        st.items.push({
          x: laneCenters[lane],
          lane,
          y: -48,
          kind,
          color: carColors[Math.floor(Math.random() * carColors.length)],
        });
      }

      if (st.tick % 6 === 0) {
        st.score += Math.round(speed * 1.15);
        setScore(st.score);
        setSpeedKmh(Math.round(70 + speed * 14));
        const markWin = !st.cleared && st.score >= VICTORY_GOAL;
        if (markWin) {
          st.cleared = true;
          setWon(true);
          setShowVictory(true);
          sfx.victory();
        }
        if (st.tick % 30 === 0 || markWin) commitRef.current(st.score, markWin);
      }

      // Draw night highway
      ctx.fillStyle = '#12222c';
      ctx.fillRect(0, 0, w, h);
      // Asphalt
      ctx.fillStyle = '#1e2235';
      ctx.fillRect(46, 0, w - 92, h);
      // Neon curbs
      for (let y = -60 + st.roadOffset; y < h + 60; y += 60) {
        ctx.fillStyle = (Math.floor(y / 60) % 2 === 0) ? '#ff7066' : '#f8f9fa';
        ctx.fillRect(40, y, 7, 30);
        ctx.fillRect(w - 47, y, 7, 30);
        // Lane dashes
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(143, y, 4, 28);
        ctx.fillRect(233, y, 4, 28);
      }

      // Traffic & collectibles
      st.items = st.items.filter((it) => {
        it.y += it.kind === 'car' ? speed * 1.15 : speed * 0.95;
        if (it.kind === 'car') {
          ctx.fillStyle = it.color;
          ctx.beginPath(); ctx.roundRect(it.x - 19, it.y - 26, 38, 52, 9); ctx.fill();
          ctx.fillStyle = '#181e30';
          ctx.beginPath(); ctx.roundRect(it.x - 14, it.y - 12, 28, 22, 4); ctx.fill();
          ctx.fillStyle = '#ff6b6b';
          ctx.fillRect(it.x - 15, it.y + 21, 8, 4);
          ctx.fillRect(it.x + 7, it.y + 21, 8, 4);
        } else {
          ctx.font = it.kind === 'gem' ? '26px serif' : '24px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(it.kind === 'gem' ? '💎' : '🪙', it.x, it.y);
        }

        const hit = Math.abs(it.x - st.carX) < 30 && Math.abs(it.y - (h - 62)) < 36;
        if (hit) {
          if (it.kind === 'coin' || it.kind === 'gem') {
            st.combo = Math.min(8, st.combo + 1);
            st.score += (it.kind === 'gem' ? 80 : 35) * st.combo;
            setCombo(st.combo);
            setScore(st.score);
            sfx.coin();
            for (let i = 0; i < 6; i++) {
              st.sparks.push({ x: it.x, y: it.y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4, life: 18, color: '#ffd166' });
            }
          } else if (st.invuln === 0) {
            st.lives -= 1;
            st.combo = 1;
            st.invuln = 60;
            setLives(st.lives);
            setCombo(1);
            sfx.miss();
            for (let i = 0; i < 12; i++) {
              st.sparks.push({ x: st.carX, y: h - 62, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, life: 24, color: '#ff7066' });
            }
            if (st.lives <= 0) {
              setOver(true);
              commitRef.current(st.score, false);
            }
          }
          return false;
        }
        return it.y < h + 60;
      });

      // Headlight beams + Player Car
      if (st.invuln === 0 || st.invuln % 6 < 3) {
        const beam = ctx.createLinearGradient(0, h - 85, 0, h - 180);
        beam.addColorStop(0, 'rgba(255,245,190,0.34)');
        beam.addColorStop(1, 'rgba(255,245,190,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(st.carX - 18, h - 82);
        ctx.lineTo(st.carX - 42, h - 180);
        ctx.lineTo(st.carX + 42, h - 180);
        ctx.lineTo(st.carX + 18, h - 82);
        ctx.fill();

        ctx.fillStyle = '#ff5757';
        ctx.beginPath(); ctx.roundRect(st.carX - 20, h - 88, 40, 56, 10); ctx.fill();
        ctx.fillStyle = '#1b1e30';
        ctx.beginPath(); ctx.roundRect(st.carX - 14, h - 72, 28, 22, 4); ctx.fill();
        ctx.fillStyle = '#ffe66d';
        ctx.fillRect(st.carX - 15, h - 89, 8, 4);
        ctx.fillRect(st.carX + 7, h - 89, 8, 4);
      }

      st.sparks = st.sparks.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 24);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const startFresh = () => {
    stRef.current = {
      lane: 1, carX: 190, roadOffset: 0, score: 0, lives: 3, combo: 1, invuln: 0, tick: 0, cleared: false, items: [], sparks: [],
    };
    setScore(0);
    setLives(3);
    setCombo(1);
    setWon(false);
    setShowVictory(false);
    setOver(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRace = () => {
    stRef.current.items = [];
    stRef.current.lives = 3;
    stRef.current.invuln = 60;
    setLives(3);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[380px]">
        <ArcadeHud
          score={score}
          accent="#ff7066"
          combo={combo}
          goal={VICTORY_GOAL}
          won={won}
          elapsedSec={elapsedSec}
          active={started && !over && !showVictory && !paused}
          rightText={
            <span className="flex items-center gap-2">
              <span className="text-[#7cd4ff]">{speedKmh} km/h</span>
              <strong className="text-[#ff7aa8]">{'♥'.repeat(Math.max(0, lives))}</strong>
            </span>
          }
        />
      </div>
      <div className="relative w-full max-w-[380px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={380}
          height={330}
          onClick={(e) => {
            if (!started || over) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width;
            steerDir(relX < 0.5 ? -1 : 1);
          }}
          className="w-full h-auto block cursor-pointer"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#101124]/84 flex flex-col items-center justify-center gap-3 p-4 text-center">
            <h3 className="font-display text-2xl text-white">Midnight Turbo Racer</h3>
            <p className="text-xs text-white/75">Mission: Hit 5,500 pts to claim the Turbo Trophy!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-[#ff7066] text-white text-sm font-bold cursor-pointer">
              Start Race
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Turbo Champion Trophy!"
            reason="5,500 pts conquered! Keep speeding in Endless Mode."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff7066"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Crashed · ${score.toLocaleString()} pts`}
            reason="Out of lives! Reload +3 ♥ or start a fresh highway race."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff7066"
            onContinue={continueRace}
            continueLabel="+3 ♥ Continue"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
      <div className="w-full max-w-[380px] grid grid-cols-2 gap-2">
        <button type="button" onClick={() => steerDir(-1)} className="py-3 rounded-xl bg-white/12 hover:bg-white/20 text-sm font-bold cursor-pointer">← Left</button>
        <button type="button" onClick={() => steerDir(1)} className="py-3 rounded-xl bg-white/12 hover:bg-white/20 text-sm font-bold cursor-pointer">Right →</button>
      </div>
    </div>
  );
};

/* 12. PINBALL PARTY — Chrome metallic ball trail, glowing rings, side rails & 3,200 pt Trophy */
export const PinballPartyGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [balls, setBalls] = useState(3);
  const [combo, setCombo] = useState(1);
  const [started, setStarted] = useState(false);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const VICTORY_GOAL = 6000;
  const elapsedSec = useMatchClock(started && !showVictory && !paused, resetTick);

  const stRef = useRef({
    bx: 180,
    by: 110,
    vx: 3.8,
    vy: 2,
    trail: [] as Array<{ x: number; y: number }>,
    popups: [] as Array<{ x: number; y: number; text: string; life: number }>,
    leftUp: false,
    rightUp: false,
    score: 0,
    balls: 3,
    combo: 0,
    lastHit: 0,
    cleared: false,
    bumpers: [
      { x: 108, y: 108, r: 24, c: '#ff7aa8', flash: 0 },
      { x: 252, y: 108, r: 24, c: '#56c2f5', flash: 0 },
      { x: 180, y: 170, r: 22, c: '#f5cb5c', flash: 0 },
      { x: 180, y: 66, r: 17, c: '#67e0a3', flash: 0 },
    ],
  });

  const startFresh = () => {
    stRef.current.bx = 180;
    stRef.current.by = 110;
    stRef.current.vx = (Math.random() < 0.5 ? -1 : 1) * 4;
    stRef.current.vy = 2;
    stRef.current.trail = [];
    stRef.current.score = 0;
    stRef.current.balls = 3;
    stRef.current.combo = 0;
    stRef.current.cleared = false;
    setScore(0);
    setBalls(3);
    setCombo(1);
    setWon(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const addBalls = () => {
    stRef.current.balls = 3;
    stRef.current.bx = 180;
    stRef.current.by = 110;
    stRef.current.vx = (Math.random() < 0.5 ? -1 : 1) * 4;
    stRef.current.vy = 2;
    setBalls(3);
    setStarted(true);
    sfx.chime();
  };

  useEffect(() => {
    if (!started) return;
    const down = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === 'z' || e.key === 'Z' || e.key === 'ArrowLeft') { e.preventDefault(); stRef.current.leftUp = true; }
      if (e.key === 'm' || e.key === 'M' || e.key === 'ArrowRight') { e.preventDefault(); stRef.current.rightUp = true; }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'z' || e.key === 'Z' || e.key === 'ArrowLeft') stRef.current.leftUp = false;
      if (e.key === 'm' || e.key === 'M' || e.key === 'ArrowRight') stRef.current.rightUp = false;
    };
    const blur = () => { stRef.current.leftUp = false; stRef.current.rightUp = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [started]);

  useEffect(() => {
    if (!started) return;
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
      const now = performance.now();

      st.vy += 0.13;
      st.bx += st.vx;
      st.by += st.vy;
      // Anti-stall gentle nudge so ball never rests flat on a bumper
      if (Math.hypot(st.vx, st.vy) < 0.7 && st.by < h - 60) {
        st.vx += (st.bx < w / 2 ? 1.4 : -1.4);
        st.vy -= 1.0;
      }
      st.trail.push({ x: st.bx, y: st.by });
      if (st.trail.length > 8) st.trail.shift();

      if (st.bx < 14) { st.bx = 14; st.vx = Math.abs(st.vx) * 0.92; }
      if (st.bx > w - 14) { st.bx = w - 14; st.vx = -Math.abs(st.vx) * 0.92; }
      if (st.by < 14) { st.by = 14; st.vy = Math.abs(st.vy) * 0.92; }

      for (const b of st.bumpers) {
        if (b.flash > 0) b.flash -= 1;
        const dx = st.bx - b.x, dy = st.by - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < b.r + 9 && dist > 0.01) {
          const nx = dx / dist, ny = dy / dist;
          st.bx = b.x + nx * (b.r + 10);
          st.by = b.y + ny * (b.r + 10);
          st.vx = nx * 5.0;
          st.vy = ny * 5.0;
          st.combo = now - st.lastHit < 1700 ? Math.min(8, st.combo + 1) : 1;
          st.lastHit = now;
          const pts = 35 * st.combo;
          st.score += pts;
          b.flash = 12;
          st.popups.push({ x: b.x, y: b.y - b.r, text: `+${pts}`, life: 28 });
          setScore(st.score);
          setCombo(st.combo);
          sfx.pop(Math.min(5, st.combo));
          const markWin = !st.cleared && st.score >= VICTORY_GOAL;
          if (markWin) {
            st.cleared = true;
            setWon(true);
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
        }
      }

      const hitLeft = st.vy > 0 && st.by > h - 42 && st.by < h - 18 && st.bx > 42 && st.bx < 168;
      const hitRight = st.vy > 0 && st.by > h - 42 && st.by < h - 18 && st.bx > 192 && st.bx < 318;
      if (hitLeft) { st.vy = st.leftUp ? -8.6 : -4.4; st.vx = st.leftUp ? 3.1 : 1.3; sfx.bounce(); }
      if (hitRight) { st.vy = st.rightUp ? -8.6 : -4.4; st.vx = st.rightUp ? -3.1 : -1.3; sfx.bounce(); }

      if (st.by > h + 16) {
        st.balls -= 1;
        setBalls(st.balls);
        sfx.miss();
        if (st.balls <= 0) {
          setStarted(false);
          commitRef.current(st.score, false);
          return;
        }
        st.bx = 180; st.by = 110; st.vx = (Math.random() < 0.5 ? -1 : 1) * 3.8; st.vy = 1.8;
        st.trail = [];
      }

      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createRadialGradient(w / 2, h / 3, 20, w / 2, h / 2, 240);
      bg.addColorStop(0, '#2a1d54');
      bg.addColorStop(1, '#100c24');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle center medallion + angled gutter rails
      ctx.strokeStyle = 'rgba(245,203,92,0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(w / 2, h / 2 - 8, 54, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(245,203,92,0.35)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(8, h - 90); ctx.lineTo(62, h - 28); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w - 8, h - 90); ctx.lineTo(w - 62, h - 28); ctx.stroke();

      // Chrome motion trail
      st.trail.forEach((p, idx) => {
        ctx.fillStyle = `rgba(210,230,255,${(idx / st.trail.length) * 0.35})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4 + idx * 0.5, 0, Math.PI * 2); ctx.fill();
      });

      for (const b of st.bumpers) {
        ctx.save();
        ctx.shadowColor = b.c;
        ctx.shadowBlur = b.flash > 0 ? 28 : 10;
        ctx.fillStyle = b.flash > 0 ? '#ffffff' : b.c;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + (b.flash > 0 ? 4 : 0), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = b.flash > 0 ? b.c : '#1c1538';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); ctx.fill();
      }

      // Glossy flippers
      ctx.fillStyle = '#f5cb5c';
      ctx.save(); ctx.translate(65, h - 28); ctx.rotate(st.leftUp ? -0.45 : 0.25); ctx.beginPath(); ctx.roundRect(0, -6, 98, 12, 6); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(295, h - 28); ctx.rotate(st.rightUp ? 0.45 : -0.25); ctx.beginPath(); ctx.roundRect(-98, -6, 98, 12, 6); ctx.fill(); ctx.restore();

      // Chrome ball
      const ballGrad = ctx.createRadialGradient(st.bx - 3, st.by - 3, 2, st.bx, st.by, 9);
      ballGrad.addColorStop(0, '#ffffff');
      ballGrad.addColorStop(1, '#8fa6d4');
      ctx.fillStyle = ballGrad;
      ctx.beginPath(); ctx.arc(st.bx, st.by, 9, 0, Math.PI * 2); ctx.fill();

      st.popups = st.popups.filter((p) => {
        p.y -= 1.1;
        p.life -= 1;
        ctx.globalAlpha = Math.max(0, p.life / 28);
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
  }, [started]);

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[360px]">
        <ArcadeHud
          score={score}
          accent="#f5cb5c"
          combo={combo}
          goal={VICTORY_GOAL}
          won={won}
          elapsedSec={elapsedSec}
          active={started && !showVictory && !paused}
          rightText={<span>Balls: {balls}</span>}
        />
      </div>
      <div className="relative w-full max-w-[360px] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
        <canvas ref={canvasRef} width={360} height={330} className="w-full h-auto block" />
        {!started && balls > 0 && (
          <div className="absolute inset-0 bg-[#120e29]/82 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-white">Pinball Party</h3>
            <p className="text-xs text-white/75">Mission: Hit 6,000 pts for the Arcade Trophy!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-[#f5cb5c] text-[#22192e] text-sm font-bold cursor-pointer">
              Launch Mission
            </button>
          </div>
        )}
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Pinball Wizard Trophy!"
            reason="6,000 pts smashed! Keep stacking bumpers in Endless Mode."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5cb5c"
            onContinue={() => { setShowVictory(false); if (!started) addBalls(); }}
            onRestart={startFresh}
          />
        )}
        {!started && balls === 0 && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Out of Balls · ${score.toLocaleString()} pts`}
            reason="Reload +3 balls to keep your streak or restart fresh."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5cb5c"
            onContinue={addBalls}
            continueLabel="+3 Balls"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
      <div className="w-full max-w-[360px] grid grid-cols-2 gap-2">
        <button
          type="button"
          onMouseDown={() => { stRef.current.leftUp = true; }}
          onMouseUp={() => { stRef.current.leftUp = false; }}
          onMouseLeave={() => { stRef.current.leftUp = false; }}
          onTouchStart={() => { stRef.current.leftUp = true; }}
          onTouchEnd={() => { stRef.current.leftUp = false; }}
          className="py-3 rounded-xl bg-white/12 font-semibold text-xs cursor-pointer select-none"
        >
          Left Flipper (Z)
        </button>
        <button
          type="button"
          onMouseDown={() => { stRef.current.rightUp = true; }}
          onMouseUp={() => { stRef.current.rightUp = false; }}
          onMouseLeave={() => { stRef.current.rightUp = false; }}
          onTouchStart={() => { stRef.current.rightUp = true; }}
          onTouchEnd={() => { stRef.current.rightUp = false; }}
          className="py-3 rounded-xl bg-white/12 font-semibold text-xs cursor-pointer select-none"
        >
          Right Flipper (M)
        </button>
      </div>
    </div>
  );
};
