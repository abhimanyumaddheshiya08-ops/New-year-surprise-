import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  Infinity as InfinityIcon,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  VolumeX,
  X,
} from 'lucide-react';
import { GameMeta } from '../../types';
import { sfx } from '../../utils/sound';
import { GAME_TUNES, gameTunePlayer } from '../../utils/gameTunes';

interface GameShellProps {
  game: GameMeta;
  bestScore?: number;
  paused: boolean;
  onTogglePause: () => void;
  onExit: () => void;
  onRestart: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  bestScore,
  paused,
  onTogglePause,
  onExit,
  onRestart,
  children,
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [tuneMuted, setTuneMuted] = useState(false);
  const tune = GAME_TUNES[game.id];

  // Auto-play this game's unique tune while active, pause/stop cleanly
  useEffect(() => {
    if (paused) {
      gameTunePlayer.stop();
      return;
    }
    gameTunePlayer.start(game.id, tuneMuted);
    return () => {
      gameTunePlayer.stop();
    };
  }, [game.id, paused, tuneMuted]);

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="rounded-2xl bg-[#161b38]/88 border border-white/14 backdrop-blur-md p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-white">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              gameTunePlayer.stop();
              sfx.click();
              onExit();
            }}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/18 text-white cursor-pointer shrink-0"
            aria-label="Back to arcade"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-mono text-white/65 flex items-center gap-2 whitespace-nowrap">
              <span>Arcade #{String(game.number).padStart(2, '0')} · {game.category}</span>
              <span className="inline-flex items-center gap-0.5 text-[#7cd4ff]">
                <InfinityIcon className="w-3 h-3" /> Endless
              </span>
            </p>
            <h2 className="font-display text-lg sm:text-xl text-white truncate">{game.title}</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {typeof bestScore === 'number' && bestScore > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-[#f5d080] tabular-nums">
              <Trophy className="w-3.5 h-3.5" /> Best {bestScore.toLocaleString()}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setTuneMuted((m) => !m);
              sfx.click();
            }}
            title={tune ? `${tune.title} (${tune.bpm} BPM)` : 'Toggle game tune'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition ${
              tuneMuted
                ? 'bg-white/8 text-white/55 hover:bg-white/14'
                : 'bg-[#ff7aa8]/22 text-[#ffd8e8] border border-[#ff7aa8]/35 hover:bg-[#ff7aa8]/32'
            }`}
          >
            {tuneMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Music2 className="w-3.5 h-3.5" />}
            <span className="hidden md:inline max-w-[130px] truncate">
              {tuneMuted ? 'Tune Off' : tune?.title ?? 'Tune On'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onTogglePause();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Help</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.pageTurn();
              onRestart();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Restart</span>
          </button>
        </div>
      </div>

      {showHelp && (
        <div className="rounded-2xl bg-[#1e2447]/92 border border-white/14 p-4 text-sm text-white/85 relative">
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="absolute top-3 right-3 p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close help"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="font-semibold text-white pr-8">{game.goal}</p>
          <p className="text-xs text-white/70 mt-1">{game.controls}</p>
          {tune && (
            <p className="text-[11px] font-mono text-[#ff9ec2] mt-2">
              ♪ Unique Game Tune: {tune.title} · {tune.bpm} BPM
            </p>
          )}
        </div>
      )}

      <div className="relative rounded-3xl bg-[#12162f]/90 border border-white/14 p-4 sm:p-6 shadow-2xl text-white overflow-hidden">
        {paused && (
          <div className="absolute inset-0 z-30 bg-[#0c0f24]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-4 text-center p-6">
            <h3 className="font-display text-3xl text-white">Paused</h3>
            <p className="text-sm text-white/70">Take a breather whenever you like.</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onTogglePause}
                className="px-6 py-2.5 rounded-xl bg-[#f2c46d] text-[#1c1f35] text-sm font-bold cursor-pointer"
              >
                Resume Game
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="px-5 py-2.5 rounded-xl bg-white/12 text-white text-sm font-semibold cursor-pointer hover:bg-white/20"
              >
                Restart
              </button>
            </div>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
