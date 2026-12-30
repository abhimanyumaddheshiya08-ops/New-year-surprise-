import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  Pin,
  Smile,
} from 'lucide-react';
import {
  ASSETS,
  COMICS,
  PALACE_NOTES,
  STORIES,
} from '../../data/wonderlandData';
import { WonderlandCharacter } from '../StoryArtSvg';
import { sfx } from '../../utils/sound';

interface ScrapbookChapterProps {
  completedStories: string[];
  completedComics: string[];
  onCompleteStory: (id: string) => void;
  onCompleteComic: (id: string) => void;
  onNext: () => void;
}

type LoungeTab = 'stories' | 'comics' | 'notes';

const NOTE_EMOJIS = ['✨', '😂', '🤝', '🌈'];
const NOTE_COLORS = ['#b88332', '#b44e78', '#2d7aa3', '#6b53a6'];
const NOTE_TILTS = ['-rotate-1', 'rotate-1', 'rotate-1', '-rotate-1'];

export const ScrapbookChapter: React.FC<ScrapbookChapterProps> = ({
  completedStories,
  completedComics,
  onCompleteStory,
  onCompleteComic,
  onNext,
}) => {
  const [tab, setTab] = useState<LoungeTab>('stories');
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyPageIdx, setStoryPageIdx] = useState(0);
  const [comicIdx, setComicIdx] = useState(0);
  const [comicPanelIdx, setComicPanelIdx] = useState(0);
  const [comicStripMode, setComicStripMode] = useState(false);
  const [focusedNote, setFocusedNote] = useState<string | null>(null);

  const activeStory = STORIES[storyIdx];
  const currentPage = activeStory.pages[storyPageIdx] ?? activeStory.pages[0];
  const activeComic = COMICS[comicIdx];
  const currentPanel = activeComic.panels[comicPanelIdx] ?? activeComic.panels[0];

  const handleStorySwitch = (idx: number) => {
    sfx.pageTurn();
    setStoryIdx(idx);
    setStoryPageIdx(0);
  };

  const handleComicSwitch = (idx: number) => {
    sfx.pageTurn();
    setComicIdx(idx);
    setComicPanelIdx(0);
  };

  const nextStoryPage = () => {
    if (storyPageIdx < activeStory.pages.length - 1) {
      sfx.pageTurn();
      const next = storyPageIdx + 1;
      setStoryPageIdx(next);
      if (next === activeStory.pages.length - 1 && !completedStories.includes(activeStory.id)) {
        sfx.victory();
        onCompleteStory(activeStory.id);
      }
    } else if (!completedStories.includes(activeStory.id)) {
      sfx.victory();
      onCompleteStory(activeStory.id);
    }
  };

  const nextComicPanel = () => {
    if (comicPanelIdx < activeComic.panels.length - 1) {
      sfx.pageTurn();
      const next = comicPanelIdx + 1;
      setComicPanelIdx(next);
      if (next === activeComic.panels.length - 1 && !completedComics.includes(activeComic.id)) {
        sfx.applause();
        onCompleteComic(activeComic.id);
      }
    } else if (!completedComics.includes(activeComic.id)) {
      sfx.applause();
      onCompleteComic(activeComic.id);
    }
  };

  const totalDone = completedStories.length + completedComics.length;
  const totalItems = STORIES.length + COMICS.length;

  return (
    <section className="relative min-h-[100svh] pt-20 pb-28 overflow-x-clip bg-[#faf5ec] text-[#2c251c]">
      {/* Royal Dream Palace Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <img src={ASSETS.royalPalace} alt="" className="w-full h-full object-cover opacity-52 animate-ken-burns" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 15%, rgba(242,196,109,0.22), transparent 45%), linear-gradient(180deg, rgba(252,248,240,0.88) 0%, rgba(250,242,228,0.82) 45%, rgba(246,236,219,0.95) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <header className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#9e6e24]">
            07 · Royal Story &amp; Comic Palace · {totalDone}/{totalItems} Read
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#2a2117]">
            The Royal Stories, Comics &amp; Vault 🏰
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#5a4b38]">
            Royal reading lounge—kahaniyaan flip karo, full comic strip padho, ya pinned Polaroid notes explore karo!
          </p>

          {/* 3 Crystal-Clear Royal Tabs */}
          <div className="mt-6 inline-flex flex-wrap justify-center gap-1.5 rounded-2xl bg-white/94 p-1.5 border border-[#b88332]/30 shadow-md">
            {[
              { id: 'stories' as LoungeTab, label: `Stories (${completedStories.length}/${STORIES.length})`, icon: BookOpen },
              { id: 'comics' as LoungeTab, label: `Comics (${completedComics.length}/${COMICS.length})`, icon: Smile },
              { id: 'notes' as LoungeTab, label: 'Polaroid Notes (4)', icon: Heart },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setTab(id);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  tab === id
                    ? 'bg-[#2e2418] text-[#fae6b8] shadow-sm'
                    : 'text-[#5b4c39] hover:bg-[#b88332]/12'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </header>

        {/* TAB 1: ILLUSTRATED STORYBOOK */}
        {tab === 'stories' && (
          <div className="space-y-5 animate-page-reveal">
            <div className="flex flex-wrap justify-center gap-2.5">
              {STORIES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStorySwitch(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    storyIdx === idx
                      ? 'bg-[#2a2138] text-white border-[#2a2138] shadow-md'
                      : 'bg-white text-[#3d3023] border-[#b88332]/28 hover:bg-[#fffaf0]'
                  }`}
                >
                  <span>📖 {s.title}</span>
                  {completedStories.includes(s.id) && (
                    <CheckCircle2 className="w-4 h-4 text-[#f2c46d]" />
                  )}
                </button>
              ))}
            </div>

            <div className="rounded-3xl overflow-hidden shadow-[0_24px_65px_rgba(62,42,20,0.18)] border-2 border-[#c89a4b]/35 grid grid-cols-1 md:grid-cols-12 bg-white">
              <div
                className="md:col-span-5 p-8 flex flex-col items-center justify-center text-white min-h-[280px] relative"
                style={{
                  background: `linear-gradient(150deg, ${currentPage.palette[0]} 0%, ${currentPage.palette[1]} 100%)`,
                }}
              >
                <span className="absolute top-4 left-4 text-[10px] font-mono uppercase tracking-[0.2em] text-white/75">
                  Chapter {activeStory.number} · {activeStory.protagonist}
                </span>
                <div className="animate-float-slow" key={`${activeStory.id}-${currentPage.id}`}>
                  <WonderlandCharacter
                    character={currentPage.character}
                    mood={currentPage.mood}
                    className="w-48 h-48 drop-shadow-xl"
                  />
                </div>
                <p className="mt-3 text-xs font-mono uppercase tracking-[0.18em] text-[#ffe8b5]">
                  {currentPage.setting}
                </p>
              </div>

              <div className="md:col-span-7 bg-[#fffdf9] p-6 sm:p-9 flex flex-col justify-between relative">
                {completedStories.includes(activeStory.id) && storyPageIdx === activeStory.pages.length - 1 && (
                  <span className="absolute top-5 right-5 px-3 py-1 rounded-full bg-[#e6f7ef] text-[#1c8a5e] text-[11px] font-bold border border-[#1c8a5e]/25">
                    ✓ Story Finished
                  </span>
                )}
                <div key={`p-${activeStory.id}-${storyPageIdx}`} className="animate-fade-up">
                  <div className="flex items-center justify-between text-xs font-mono text-[#7a5aa6]">
                    <span>Page {storyPageIdx + 1} of {activeStory.pages.length}</span>
                    <div className="flex gap-1.5">
                      {activeStory.pages.map((p, i) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => { sfx.pageTurn(); setStoryPageIdx(i); }}
                          aria-label={`Go to page ${i + 1}`}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            i === storyPageIdx ? 'w-7 bg-[#7a5aa6]' : 'w-2.5 bg-[#7a5aa6]/25 hover:bg-[#7a5aa6]/50'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <h2 className="mt-3 font-display text-2xl sm:text-3xl text-[#2a2117]">
                    {currentPage.title}
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-[#463a2b] leading-relaxed">
                    {currentPage.text}
                  </p>
                  {currentPage.dialogue && (
                    <blockquote className="mt-5 rounded-2xl bg-[#f8f3ff] border-l-4 border-[#7a5aa6] px-4 py-3.5 text-sm text-[#312342] shadow-xs">
                      <span className="font-bold text-[#7a5aa6] mr-1.5">
                        {currentPage.dialogue.speaker}:
                      </span>
                      &ldquo;{currentPage.dialogue.line}&rdquo;
                    </blockquote>
                  )}
                </div>

                <div className="mt-7 pt-4 border-t border-[#2a2117]/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={storyPageIdx === 0}
                    onClick={() => {
                      sfx.pageTurn();
                      setStoryPageIdx((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#2a2117]/15 text-xs font-semibold text-[#463a2b] hover:bg-black/5 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={nextStoryPage}
                    className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[#2a2138] text-[#fae6b8] text-xs font-semibold hover:bg-[#3e3152] cursor-pointer shadow-sm"
                  >
                    <span>
                      {storyPageIdx < activeStory.pages.length - 1
                        ? 'Turn Page'
                        : completedStories.includes(activeStory.id)
                        ? 'Finished ✓'
                        : 'Finish Story ✨'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMIC THEATER (SINGLE PANEL OR FULL STRIP) */}
        {tab === 'comics' && (
          <div className="space-y-5 animate-page-reveal">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {COMICS.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleComicSwitch(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    comicIdx === idx
                      ? 'bg-[#3d281a] text-white border-[#3d281a] shadow-md'
                      : 'bg-white text-[#3d3023] border-[#b88332]/25 hover:bg-[#fffaf0]'
                  }`}
                >
                  <span>😄 {c.title}</span>
                  {completedComics.includes(c.id) && (
                    <CheckCircle2 className="w-4 h-4 text-[#f2c46d]" />
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setComicStripMode((v) => !v);
                  if (!comicStripMode && !completedComics.includes(activeComic.id)) {
                    onCompleteComic(activeComic.id);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#b88332]/30 text-xs font-bold text-[#6e4c1d] hover:bg-[#fff8ea] cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{comicStripMode ? 'Panel View' : 'Full Strip View'}</span>
              </button>
            </div>

            {comicStripMode ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeComic.panels.map((p, idx) => (
                  <div
                    key={p.id}
                    className="rounded-3xl overflow-hidden shadow-lg border-2 border-[#3d281a]/20 bg-white flex flex-col"
                  >
                    <div
                      className="p-6 flex items-center justify-center min-h-[190px]"
                      style={{ background: `linear-gradient(150deg, ${p.palette[0]}, ${p.palette[1]})` }}
                    >
                      <WonderlandCharacter character={p.character} mood={p.mood} className="w-32 h-32" />
                    </div>
                    <div className="p-4 space-y-2 flex-1">
                      <p className="text-[10px] font-mono font-bold text-[#b8763e]">PANEL {idx + 1}</p>
                      {p.lines.map((line, i) => (
                        <div key={i} className="rounded-xl bg-[#fbf4e9] px-3 py-2 text-xs text-[#2f251b]">
                          {line.speaker && <strong className="text-[#9e6e24] mr-1">{line.speaker}:</strong>}
                          {line.text}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="md:col-span-3 text-center text-xs font-mono font-bold text-[#1c8a5e]">
                  {activeComic.ending}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl overflow-hidden shadow-2xl border-2 border-[#3d281a]/20 bg-white">
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div
                    className="md:col-span-5 p-8 flex flex-col items-center justify-center min-h-[260px]"
                    style={{
                      background: `linear-gradient(150deg, ${currentPanel.palette[0]} 0%, ${currentPanel.palette[1]} 100%)`,
                    }}
                  >
                    <div className="animate-float-slow" key={`${activeComic.id}-${comicPanelIdx}`}>
                      <WonderlandCharacter
                        character={currentPanel.character}
                        mood={currentPanel.mood}
                        className="w-44 h-44"
                      />
                    </div>
                  </div>
                  <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#b8763e]">
                        Panel {comicPanelIdx + 1} of {activeComic.panels.length}
                      </p>
                      <h2 className="mt-1 font-display text-2xl text-[#2a2117]">
                        {activeComic.title}
                      </h2>
                      <div className="mt-4 space-y-3">
                        {currentPanel.lines.map((line, i) => (
                          <div
                            key={i}
                            className="rounded-2xl bg-[#fbf4e9] px-4 py-3 border border-[#b88332]/25 shadow-xs"
                          >
                            {line.speaker && (
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9e6e24] mb-0.5">
                                {line.speaker}
                              </p>
                            )}
                            <p className="text-sm sm:text-base font-medium text-[#2f251b]">
                              {line.text}
                            </p>
                          </div>
                        ))}
                      </div>
                      {comicPanelIdx === activeComic.panels.length - 1 && (
                        <p className="mt-4 text-xs font-mono text-[#1c8a5e] font-bold">
                          ✓ {activeComic.ending}
                        </p>
                      )}
                    </div>

                    <div className="mt-7 pt-4 border-t border-[#2a2117]/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={comicPanelIdx === 0}
                        onClick={() => {
                          sfx.pageTurn();
                          setComicPanelIdx((i) => Math.max(0, i - 1));
                        }}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#2a2117]/15 text-xs font-semibold text-[#463a2b] hover:bg-black/5 disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" /> Prev
                      </button>
                      <button
                        type="button"
                        onClick={nextComicPanel}
                        className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[#3d281a] text-[#fae6b8] text-xs font-semibold hover:bg-[#523624] cursor-pointer"
                      >
                        <span>
                          {comicPanelIdx < activeComic.panels.length - 1
                            ? 'Next Panel'
                            : completedComics.includes(activeComic.id)
                            ? 'Done! ✓'
                            : 'Finish Comic 😂'}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PINNED POLAROID ROYAL NOTES */}
        {tab === 'notes' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-page-reveal py-2">
            {PALACE_NOTES.map((item, idx) => {
              const color = NOTE_COLORS[idx % NOTE_COLORS.length];
              const isFocused = focusedNote === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx.cardFlip();
                    setFocusedNote(isFocused ? null : item.id);
                  }}
                  className={`relative text-left rounded-3xl bg-[#fffef9] border-2 p-6 sm:p-7 shadow-lg transition cursor-pointer hover:rotate-0 hover:scale-[1.02] ${
                    isFocused ? 'rotate-0 scale-[1.03] shadow-2xl' : NOTE_TILTS[idx % NOTE_TILTS.length]
                  }`}
                  style={{ borderColor: isFocused ? color : `${color}40` }}
                >
                  <span
                    className="absolute -top-3 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md"
                    style={{ backgroundColor: color }}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider" style={{ color }}>
                      {item.tag}
                    </span>
                    <span className="text-2xl">{NOTE_EMOJIS[idx % NOTE_EMOJIS.length]}</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl text-[#2a2117]">{item.title}</h2>
                  <p className="mt-2 text-sm sm:text-base text-[#4f4030] leading-relaxed">
                    {item.note}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNext();
            }}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#2a2117] text-[#fae6b8] text-sm font-semibold shadow-lg hover:bg-[#3f3122] transition cursor-pointer"
          >
            <span>Next: 3 Magic Gift Boxes 🎁</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
