import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ASSETS } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface IntroChapterProps {
  onEnter: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

interface AmbientOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  color: string;
  phase: number;
}

const SPARK_COLORS = ['#ffe599', '#9be7ff', '#ffaad0', '#d8c2ff', '#ffffff'];

export const IntroChapter: React.FC<IntroChapterProps> = ({ onEnter }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shootersRef = useRef<ShootingStar[]>([]);
  const [unlockedMsg, setUnlockedMsg] = useState(false);

  // Full-viewport live animated sky canvas: floating bokeh, shooting stars, cursor magic trail & tap bursts
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const orbs: AmbientOrb[] = Array.from({ length: 24 }).map((_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2 + Math.random() * 6,
      vy: -(0.18 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 0.25,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let frame = 0;

    const spawnShooter = () => {
      shootersRef.current.push({
        x: Math.random() * w * 0.75,
        y: Math.random() * h * 0.35,
        vx: 7 + Math.random() * 5,
        vy: 3.5 + Math.random() * 2.5,
        len: 75 + Math.random() * 55,
        alpha: 1,
      });
    };

    const shooterInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') spawnShooter();
    }, 2600);
    spawnShooter();

    const loop = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);

      // Ambient floating bokeh lights
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -20) {
          orb.y = h + 20;
          orb.x = Math.random() * w;
        }
        if (orb.x < -20) orb.x = w + 20;
        if (orb.x > w + 20) orb.x = -20;

        const twinkle = 0.45 + 0.5 * Math.sin(frame * 0.035 + orb.phase);
        ctx.save();
        ctx.globalAlpha = twinkle * 0.75;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = orb.color;
        ctx.shadowColor = orb.color;
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.restore();
      }

      // Shooting stars
      for (let i = shootersRef.current.length - 1; i >= 0; i--) {
        const s = shootersRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.018;
        if (s.alpha <= 0.02 || s.x > w + 120 || s.y > h + 120) {
          shootersRef.current.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.5);
        grad.addColorStop(0, `rgba(255,245,205,${s.alpha})`);
        grad.addColorStop(1, 'rgba(255,245,205,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.len, s.y - s.len * 0.5);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.fill();
      }

      // Interactive cursor trail & tap burst particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.04;
        p.alpha -= p.decay;
        if (p.alpha <= 0.02) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      window.clearInterval(shooterInterval);
    };
  }, []);

  const spawnBurst = (x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = count > 8 ? 1.5 + Math.random() * 4.5 : 0.4 + Math.random() * 1.4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: count > 8 ? 1.8 + Math.random() * 2.8 : 1.2 + Math.random() * 1.8,
        alpha: 1,
        decay: count > 8 ? 0.018 + Math.random() * 0.012 : 0.03 + Math.random() * 0.02,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      });
    }
    if (particlesRef.current.length > 220) {
      particlesRef.current.splice(0, particlesRef.current.length - 220);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (Math.random() < 0.55) {
      spawnBurst(e.clientX, e.clientY, 2);
    }
  };

  const handleTap = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    sfx.unlockAudio();
    sfx.sparkle();
    spawnBurst(e.clientX, e.clientY, 26);
    setUnlockedMsg(true);
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      onClick={handleTap}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden px-4 pt-20 pb-24 cursor-pointer select-none"
    >
      {/* Full-bleed Painted Crystal Palace */}
      <div className="fixed inset-0 -z-20 overflow-hidden">
        <img
          src={ASSETS.crystalKingdom}
          alt="Crystal Kingdom New Year 2027"
          className="w-full h-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(20, 26, 68, 0.18) 0%, rgba(7, 10, 28, 0.68) 100%)',
          }}
        />
        {/* Subtle rotating golden celestial halo */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full border border-[#f5d58a]/15 animate-ring-spin"
          aria-hidden="true"
        />
        {/* Moving glowing aurora waves */}
        <div
          className="absolute -top-20 left-[-15%] w-[65vw] h-[52vh] rounded-full blur-3xl animate-cloud-drift pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(124,212,255,0.34) 0%, transparent 68%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute bottom-[-15%] right-[-10%] w-[62vw] h-[48vh] rounded-full blur-3xl animate-cloud-drift pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255,158,194,0.28) 0%, transparent 68%)',
            animationDelay: '-8s',
          }}
          aria-hidden="true"
        />
      </div>

      {/* Live Animated Shooting Stars + Bokeh + Magic Trail Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 -z-10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Cinematic Uncluttered Hero */}
      <div className="relative z-10 max-w-3xl w-full text-center space-y-6 animate-fade-up">
        {/* Floating Year Crest */}
        <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-white/14 border border-white/30 backdrop-blur-md shadow-xl animate-float-slow">
          <Sparkles className="w-4 h-4 text-[#ffd87a]" />
          <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.26em] text-[#fff6dc]">
            NEW YEAR 2027
          </span>
          <Sparkles className="w-4 h-4 text-[#ffd87a]" />
        </div>

        {/* Dramatic Title — zero cluttered boxes! */}
        <div className="space-y-3">
          <p className="text-sm sm:text-lg font-medium text-[#b8ebff] tracking-wide drop-shadow">
            Oye Bestieee Jiii, surprise ready hai! 🎀
          </p>
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.5rem] leading-[1.03] text-crystal-gradient drop-shadow-[0_14px_45px_rgba(124,212,255,0.52)]">
            Happy New Year,
            <br />
            Parita!
          </h1>
        </div>

        <p className="max-w-lg mx-auto text-sm sm:text-base text-white/90 leading-relaxed drop-shadow">
          Sirf ek button dabao—phoolon ka bouquet, 15 crazy games, comedy, 5 special wishes, gifts aur real fireworks show tumhara wait kar raha hai! ✨
        </p>

        {/* Big Glowing Portal Button */}
        <div className="pt-3 flex flex-col items-center gap-4">
          <button
            type="button"
            onClick={() => {
              sfx.unlockAudio();
              sfx.giftOpen();
              onEnter();
            }}
            className="group relative inline-flex items-center gap-3 px-11 py-4.5 rounded-2xl text-base sm:text-lg font-extrabold text-[#121633] border border-white/75 shadow-[0_0_58px_rgba(155,225,255,0.62),0_12px_36px_rgba(255,217,130,0.3)] hover:scale-[1.05] active:scale-[0.97] transition cursor-pointer overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #9ce2ff 44%, #ffd982 100%)',
            }}
          >
            <span className="relative z-10">Open Your Surprise</span>
            <ArrowRight className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" />
            <span
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent animate-foil-shimmer pointer-events-none"
              aria-hidden="true"
            />
          </button>

          <p className="text-[11px] text-white/65 tracking-wide">
            {unlockedMsg
              ? 'Wooohooo! Magic unlocked — keep tapping the sky ✨'
              : 'Move your finger or tap anywhere on the sky for magic ✨'}
          </p>
        </div>
      </div>
    </section>
  );
};
