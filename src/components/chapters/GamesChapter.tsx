import React, { useState } from 'react';
import {
  Candy,
  Swords,
  CircleDot,
  Footprints,
  LayoutGrid,
  Smile,
  Cherry,
  TestTubes,
  Layers,
  Cloud,
  Car,
  Disc,
  Music,
  Building2,
  Sparkles,
  Trophy,
  ArrowRight,
  Music2,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { ASSETS, GAMES } from '../../data/wonderlandData';
import { GameShell } from '../games/GameShell';
import { GAME_TUNES, gameTunePlayer } from '../../utils/gameTunes';
import {
  CandyBlastGame,
  FruitSliceGame,
  BubbleShooterGame,
  WonderlandRunnerGame,
} from '../games/ArcadeGamesPack1';
import {
  BrickBreakerGame,
  PopMonstersGame,
  FruitMergeGame,
  BallSortGame,
} from '../games/ArcadeGamesPack2';
import {
  TripleTileGame,
  SkyJumpGame,
  MiniRacerGame,
  PinballPartyGame,
} from '../games/ArcadeGamesPack3';
import {
  RhythmTilesGame,
  TowerStackGame,
  BalloonPopGame,
} from '../games/ArcadeGamesPack4';
import { sfx } from '../../utils/sound';

interface GamesChapterProps {
  completedGames: string[];
  gameScores: Record<string, number>;
  onScoreCommit: (gameId: string, score: number, won: boolean) => void;
  onNext: () => void;
}

const ICONS: Record<string, React.FC<{ className?: string }>> = {
  Candy, Swords, CircleDot, Footprints, LayoutGrid, Smile, Cherry, TestTubes,
  Layers, Cloud, Car, Disc, Music, Building2, Sparkles,
};

export const GamesChapter: React.FC<GamesChapterProps> = ({
  completedGames,
  gameScores,
  onScoreCommit,
  onNext,
}) => {
  const [filter, setFilter] = useState<'all' | 'match' | 'action' | 'puzzle' | 'reflex'>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [restartKey, setRestartKey] = useState(0);

  const activeGame = GAMES.find((g) => g.id === activeId) ?? null;
  const shown = filter === 'all' ? GAMES : GAMES.filter((g) => g.category === filter);
  const totalPoints = Object.values(gameScores).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0);

  const renderGame = (id: string) => {
    const props = {
      paused,
      onScoreCommit: (score: number, won: boolean) => onScoreCommit(id, score, won),
    };
    switch (id) {
      case 'candy-blast': return <CandyBlastGame key={restartKey} {...props} />;
      case 'fruit-slice': return <FruitSliceGame key={restartKey} {...props} />;
      case 'bubble-shooter': return <BubbleShooterGame key={restartKey} {...props} />;
      case 'wonderland-runner': return <WonderlandRunnerGame key={restartKey} {...props} />;
      case 'brick-breaker': return <BrickBreakerGame key={restartKey} {...props} />;
      case 'pop-monsters': return <PopMonstersGame key={restartKey} {...props} />;
      case 'fruit-merge': return <FruitMergeGame key={restartKey} {...props} />;
      case 'ball-sort': return <BallSortGame key={restartKey} {...props} />;
      case 'triple-tile': return <TripleTileGame key={restartKey} {...props} />;
      case 'sky-jump': return <SkyJumpGame key={restartKey} {...props} />;
      case 'mini-racer': return <MiniRacerGame key={restartKey} {...props} />;
      case 'pinball-party': return <PinballPartyGame key={restartKey} {...props} />;
      case 'rhythm-tiles': return <RhythmTilesGame key={restartKey} {...props} />;
      case 'tower-stack': return <TowerStackGame key={restartKey} {...props} />;
      case 'balloon-pop': return <BalloonPopGame key={restartKey} {...props} />;
      default: return null;
    }
  };

  return (
    <section className="relative min-h-[100svh] w-full text-white pt-20 pb-24 px-4">
      {/* Celestial Luxury Arcade Pavilion Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <img
          src={ASSETS.gamesBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-52 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 18%, rgba(86,194,245,0.2), transparent 44%), radial-gradient(circle at 82% 22%, rgba(255,158,194,0.18), transparent 46%), linear-gradient(170deg, rgba(12,15,38,0.84) 0%, rgba(20,16,48,0.88) 55%, rgba(10,12,30,0.95) 100%)',
          }}
        />
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono text-[#7cd4ff] tracking-[0.18em] inline-flex flex-wrap items-center justify-center gap-2">
            <span>Dream Carnival · {completedGames.length}/15 cleared</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-[#ff9ec2]">
              <Music2 className="w-3 h-3" /> 15 Unique Tunes
            </span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-gold-gradient">
            15 Unlimited Arcade Games
          </h1>
          <p className="mt-2 text-sm text-white/75">
            Saare games ab Endless Mode + combo multipliers + apni alag looping tune ke saath hain! Koi score limit nahi.
          </p>

          <div className="mt-4 inline-flex items-center gap-4 px-5 py-2.5 rounded-2xl bg-white/8 border border-white/14 backdrop-blur-sm">
            <div className="text-left">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/60">Total Arcade Points</div>
              <div className="font-mono text-xl font-bold text-[#f5d080] tabular-nums flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                {totalPoints.toLocaleString()}
              </div>
            </div>
            <span className="w-px h-7 bg-white/15" />
            <div className="text-xs font-mono text-[#7cd4ff] flex items-center gap-1">
              <InfinityIcon className="w-4 h-4" />
              No Score Cap
            </div>
          </div>
        </div>

        {activeGame ? (
          <GameShell
            game={activeGame}
            bestScore={gameScores[activeGame.id]}
            paused={paused}
            onTogglePause={() => setPaused((p) => !p)}
            onExit={() => {
              gameTunePlayer.stop();
              setActiveId(null);
              setPaused(false);
            }}
            onRestart={() => {
              setPaused(false);
              setRestartKey((k) => k + 1);
            }}
          >
            {renderGame(activeGame.id)}
          </GameShell>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-1.5">
              {(['all', 'match', 'action', 'puzzle', 'reflex'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setFilter(cat); sfx.click(); }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                    filter === cat
                      ? 'bg-[#f2c46d] text-[#1d1930]'
                      : 'bg-white/10 text-white/80 hover:bg-white/18'
                  }`}
                >
                  {cat === 'all' ? 'All 15 Games' : cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-up">
              {shown.map((game) => {
                const Icon = ICONS[game.iconName] ?? Sparkles;
                const best = gameScores[game.id];
                const done = completedGames.includes(game.id);
                const tune = GAME_TUNES[game.id];
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => {
                      sfx.unlockAudio();
                      setActiveId(game.id);
                      setPaused(false);
                      setRestartKey((k) => k + 1);
                      sfx.pop();
                    }}
                    className="group relative overflow-hidden text-left rounded-2xl p-5 bg-[#151a3a]/80 border border-white/14 hover:border-[#f2c46d]/65 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(0,0,0,0.45),0_0_24px_rgba(242,196,109,0.18)] transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4 backdrop-blur-md"
                  >
                    <span
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/12 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex items-start justify-between gap-3">
                      <span
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-[#161529] shadow-md group-hover:scale-105 transition-transform"
                        style={{ backgroundColor: game.accent }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="text-right text-[11px] font-mono text-white/60 tabular-nums">
                        <div>#{String(game.number).padStart(2, '0')} · {game.category}</div>
                        {(done || best) && (
                          <div className="mt-1 text-[#f5d080] inline-flex items-center gap-1">
                            <Trophy className="w-3 h-3" /> {typeof best === 'number' ? best.toLocaleString() : 'Cleared'}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h2 className="font-display text-lg text-white">{game.title}</h2>
                      <p className="mt-1 text-xs text-white/70 leading-relaxed">{game.tagline}</p>
                      {tune && (
                        <p className="mt-2.5 text-[10px] font-mono text-[#ff9ec2]/95 inline-flex items-center gap-1">
                          <Music2 className="w-3 h-3" /> {tune.title} · {tune.vibe}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  gameTunePlayer.stop();
                  sfx.pageTurn();
                  onNext();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#f2c46d] text-[#1c1830] text-sm font-bold cursor-pointer hover:brightness-105"
              >
                <span>Candy Universe (Funny Corner)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
