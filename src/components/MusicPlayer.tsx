import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, ExternalLink, X, Music2 } from 'lucide-react';
import { YOUTUBE_URL, YOUTUBE_VIDEO_ID } from '../data/wonderlandData';

interface MusicPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
  getPlayerState?: () => number;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

/**
 * Persistent official YouTube embed player (no autoplay, no rehosting, no guessed song title).
 * Stays mounted at the app root so music continues smoothly across chapter transitions.
 */
export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  isOpen,
  onClose,
  muted,
  onToggleMute,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const mutedRef = useRef(muted);
  const [apiReady, setApiReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [embedError, setEmbedError] = useState(false);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.YT && window.YT.Player) {
      setApiReady(true);
      return;
    }

    const existingScript = document.getElementById('youtube-iframe-api');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      setApiReady(true);
    };

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'youtube-iframe-api';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => setEmbedError(true);
      document.head.appendChild(script);
    }

    const timeout = window.setTimeout(() => {
      if (!window.YT || !window.YT.Player) {
        setEmbedError(true);
      }
    }, 8000);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!apiReady || !hostRef.current || playerRef.current || !window.YT?.Player) return;
    try {
      playerRef.current = new window.YT.Player(hostRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (ev) => {
            if (mutedRef.current) ev.target.mute();
          },
          onStateChange: (ev) => {
            // 1 = playing, 2 = paused, 0 = ended
            setPlaying(ev.data === 1);
          },
          onError: () => {
            setEmbedError(true);
          },
        },
      });
    } catch {
      setEmbedError(true);
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        playerRef.current = null;
      }
    };
  }, [apiReady]);

  useEffect(() => {
    if (!playerRef.current) return;
    try {
      if (muted) playerRef.current.mute();
      else playerRef.current.unMute();
    } catch {
      // Ignore if player not yet ready
    }
  }, [muted]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleTogglePlay = () => {
    if (!playerRef.current) {
      return;
    }
    try {
      if (playing) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    } catch {
      setEmbedError(true);
    }
  };

  return (
    <div
      className={`fixed right-3 top-16 z-50 w-[min(320px,calc(100vw-24px))] rounded-2xl border border-[#f2c46d]/25 bg-[#0f1430]/95 p-4 shadow-2xl backdrop-blur-md transition-all duration-200 ${
        isOpen
          ? 'visible translate-y-0 opacity-100 pointer-events-auto'
          : 'invisible -translate-y-2 opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Music2 className="h-4 w-4 text-[#f2c46d]" />
          <span className="text-sm font-semibold text-[#fff4d4]">Background Music</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close music panel"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#c7c2db] hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-[#cfc9e3]">
        Music never autoplays. Press Play whenever you want background music as you explore Wonderland.
      </p>

      <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#080b1c]">
        {!embedError ? (
          <div className="aspect-video w-full">
            <div ref={hostRef} className="h-full w-full" />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-6 text-center">
            <Music2 className="h-6 w-6 text-[#f2c46d]/70" />
            <p className="text-xs text-[#d6d0e8]">
              The YouTube player could not load in this view. You can open the music directly on YouTube instead.
            </p>
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#f2c46d] px-3 py-1.5 text-xs font-semibold text-[#171226] hover:bg-[#f6d58e]"
            >
              Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleTogglePlay}
          disabled={!apiReady && !embedError}
          className="flex flex-1 min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-[#f2c46d] px-3 py-2 text-xs font-semibold text-[#141024] transition-colors hover:bg-[#f7d58f] disabled:opacity-60 whitespace-nowrap"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {playing ? 'Pause' : apiReady || embedError ? 'Play' : 'Loading…'}
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#f4f1ea] transition-colors hover:bg-white/10 whitespace-nowrap"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          {muted ? 'Unmute' : 'Mute'}
        </button>
        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open music link on YouTube"
          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#d7d1ea] transition-colors hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
};
