import React, { useEffect, useState } from 'react';
import {
  Flame,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
} from 'lucide-react';

export function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function useMatchClock(active: boolean, resetKey: number | string = 0): number {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    setSec(0);
  }, [resetKey]);
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return sec;
}

interface ArcadeHudProps {
  score: number;
  accent: string;
  level?: number;
  combo?: number;
  goal?: number;
  goalLabel?: string;
  won?: boolean;
  active?: boolean;
  elapsedSec?: number;
  rightText?: React.ReactNode;
  scoreLabel?: string;
}

/** Shared high-contrast HUD header for all 15 arcade games: live timer, win goal bar, combo & unlimited points. */
export const ArcadeHud: React.FC<ArcadeHudProps> = ({
  score,
  accent,
  level,
  combo = 1,
  goal,
  goalLabel,
  won = false,
  active = true,
  elapsedSec,
  rightText,
  scoreLabel = 'Score',
}) => {
  const [internalSec, setInternalSec] = useState(0);

  useEffect(() => {
    if (typeof elapsedSec === 'number' || !active) return;
    const t = window.setInterval(() => setInternalSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [active, elapsedSec]);

  const displaySec = typeof elapsedSec === 'number' ? elapsedSec : internalSec;
  const pct = goal ? Math.min(100, Math.round((score / goal) * 100)) : 0;

  return (
    <div className="w-full space-y-1.5">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-white/85 tabular-nums bg-white/7 border border-white/12 rounded-xl px-3 py-2">
        <div className="flex items-center gap-2.5">
          <span>
            {scoreLabel}:{' '}
            <strong className="text-sm font-bold" style={{ color: accent }}>
              {score.toLocaleString()}
            </strong>
          </span>
          {typeof level === 'number' && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] text-[#f5d080]">
              <Sparkles className="w-2.5 h-2.5" /> Lv {level}
            </span>
          )}
          {combo > 1 && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#ff7aa8]/28 text-[#ffd166] text-[10px] font-bold animate-pulse">
              <Flame className="w-2.5 h-2.5" /> x{combo}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-white/75">
          <span className="inline-flex items-center gap-1 text-white/65">
            <Timer className="w-3 h-3" /> {formatClock(displaySec)}
          </span>
          {rightText}
          <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] text-[#7cd4ff]">
            <InfinityIcon className="w-3 h-3" /> Endless
          </span>
        </div>
      </div>

      {goal && (
        <div className="flex items-center gap-2 px-1 text-[10px] font-mono text-white/70">
          <span className="inline-flex items-center gap-1 shrink-0">
            <Trophy className={`w-3 h-3 ${won || pct >= 100 ? 'text-[#ffd166]' : 'text-white/45'}`} />
            {won || pct >= 100
              ? 'Mission Complete! Endless Mode ∞'
              : goalLabel ?? `Mission: ${goal.toLocaleString()} pts`}
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                background: won || pct >= 100
                  ? 'linear-gradient(90deg, #ffd166, #67e0a3)'
                  : accent,
              }}
            />
          </div>
          <span className="tabular-nums shrink-0">{pct}%</span>
        </div>
      )}
    </div>
  );
};

interface MissionResultOverlayProps {
  mode: 'victory' | 'gameover';
  title?: string;
  reason?: string;
  score: number;
  goal: number;
  elapsedSec?: number;
  maxCombo?: number;
  level?: number;
  accent: string;
  onContinue: () => void;
  continueLabel?: string;
  onRestart: () => void;
  restartLabel?: string;
}

/** Shared dramatic Mission Complete / Game Over modal overlay inside every arcade game canvas. */
export const MissionResultOverlay: React.FC<MissionResultOverlayProps> = ({
  mode,
  title,
  reason,
  score,
  goal,
  elapsedSec = 0,
  maxCombo,
  level,
  accent,
  onContinue,
  continueLabel,
  onRestart,
  restartLabel,
}) => {
  const isWin = mode === 'victory';
  const pct = Math.min(100, Math.round((score / Math.max(1, goal)) * 100));

  return (
    <div className="absolute inset-0 z-20 rounded-2xl bg-[#0c0e24]/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center animate-fade-up">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg mb-2"
        style={{
          background: isWin
            ? 'linear-gradient(135deg, #ffe39b, #d89b32)'
            : 'linear-gradient(135deg, #ff7aa8, #b52a59)',
        }}
      >
        {isWin ? '🏆' : '💥'}
      </div>

      <p
        className="text-[10px] font-mono font-bold uppercase tracking-[0.22em]"
        style={{ color: isWin ? '#ffd166' : '#ff9ec2' }}
      >
        {isWin ? 'MISSION COMPLETE' : 'GAME OVER'}
      </p>

      <h3 className="mt-1 font-display text-2xl text-white leading-tight">
        {title ?? (isWin ? 'Trophy Unlocked!' : `${score.toLocaleString()} pts`)}
      </h3>

      {reason && <p className="mt-1 text-xs text-white/75 max-w-xs">{reason}</p>}

      <div className="mt-3 grid grid-cols-3 gap-2 w-full max-w-[290px] rounded-xl bg-white/8 border border-white/12 p-2.5 text-[11px] font-mono">
        <div>
          <span className="block text-[9px] text-white/50 uppercase">Score</span>
          <strong style={{ color: accent }}>{score.toLocaleString()}</strong>
        </div>
        <div>
          <span className="block text-[9px] text-white/50 uppercase">Goal</span>
          <strong className="text-white">{pct}%</strong>
        </div>
        <div>
          <span className="block text-[9px] text-white/50 uppercase">
            {elapsedSec > 0 ? 'Time' : level ? 'Level' : 'Max Combo'}
          </span>
          <strong className="text-[#ffd166]">
            {elapsedSec > 0
              ? formatClock(elapsedSec)
              : level
              ? `Lv ${level}`
              : `x${maxCombo ?? 1}`}
          </strong>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-[#141326] shadow-md hover:brightness-105 cursor-pointer"
          style={{ backgroundColor: isWin ? '#ffd166' : accent }}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{continueLabel ?? (isWin ? 'Endless Mode (∞)' : 'Continue')}</span>
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/14 hover:bg-white/22 text-white text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{restartLabel ?? 'Play Again'}</span>
        </button>
      </div>
    </div>
  );
};

export interface PopNumber {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}
