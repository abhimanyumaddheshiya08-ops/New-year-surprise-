/**
 * Studio-feel Web Audio soundtrack engine — 15 genuinely distinct, catchy 32-step
 * looping tunes with real synthesized drums (kick, snare, hi-hat), warm low-pass
 * filtered leads, harmonic chord pads, basslines, and subtle studio echo delay.
 */

export interface GameTuneSpec {
  title: string;
  vibe: string;
  bpm: number;
  wave: OscillatorType;
  bassWave: OscillatorType;
  cutoff: number;
  gain: number;
  /** 32-step melody MIDI notes (0 = rest) */
  melody: number[];
  /** 32-step bassline MIDI notes (0 = rest) */
  bass: number[];
  /** Optional 32-step chord root hits every 4/8 steps (array of MIDI triads) */
  chords?: Array<{ step: number; notes: number[] }>;
  /** 32-step drum pattern: k=kick, s=snare, h=hihat, o=open hat, .=rest */
  drums: string;
  /** Optional sparkle counter-arp */
  arp?: number[];
}

export const GAME_TUNES: Record<string, GameTuneSpec> = {
  'candy-blast': {
    title: 'Sugar Pop Groove',
    vibe: 'Sweet Disco Pop',
    bpm: 122,
    wave: 'triangle',
    bassWave: 'sine',
    cutoff: 2400,
    gain: 0.1,
    drums: 'k.h.s.h.k.h.s.ho k.h.s.h.k.khs.ho'.replace(/ /g, ''),
    melody: [
      72, 0, 76, 79, 81, 0, 79, 76, 74, 0, 77, 81, 79, 0, 76, 0,
      72, 76, 79, 84, 83, 0, 79, 76, 74, 77, 79, 83, 84, 0, 79, 0,
    ],
    bass: [
      48, 0, 48, 55, 53, 0, 53, 55, 50, 0, 50, 55, 48, 0, 55, 52,
      48, 0, 48, 55, 57, 0, 57, 52, 50, 0, 55, 59, 48, 0, 55, 0,
    ],
    chords: [
      { step: 0, notes: [60, 64, 67] },
      { step: 8, notes: [62, 65, 69] },
      { step: 16, notes: [60, 64, 67] },
      { step: 24, notes: [59, 62, 67] },
    ],
    arp: [84, 0, 88, 0, 91, 0, 88, 0, 86, 0, 89, 0, 91, 0, 88, 0, 84, 0, 88, 0, 93, 0, 91, 0, 89, 0, 86, 0, 84, 0, 0, 0],
  },
  'fruit-slice': {
    title: 'Katana Blade Beat',
    vibe: 'Fast Dojo Electro',
    bpm: 138,
    wave: 'sawtooth',
    bassWave: 'triangle',
    cutoff: 1750,
    gain: 0.068,
    drums: 'k.hks.h.k.h.s.ho k.h.s.k.k.h.shso'.replace(/ /g, ''),
    melody: [
      69, 0, 72, 74, 76, 0, 74, 72, 69, 72, 76, 79, 81, 0, 76, 0,
      79, 0, 76, 74, 72, 0, 74, 76, 81, 79, 76, 74, 72, 0, 69, 0,
    ],
    bass: [
      45, 45, 0, 45, 48, 48, 0, 50, 45, 45, 0, 45, 52, 0, 50, 48,
      43, 43, 0, 43, 48, 48, 0, 50, 52, 0, 50, 48, 45, 0, 45, 0,
    ],
    chords: [
      { step: 0, notes: [57, 60, 64] },
      { step: 16, notes: [55, 59, 62] },
    ],
  },
  'bubble-shooter': {
    title: 'Floating Sky Lounge',
    vibe: 'Dreamy Chillwave',
    bpm: 108,
    wave: 'sine',
    bassWave: 'triangle',
    cutoff: 2100,
    gain: 0.11,
    drums: 'k..hs..hk..hs..o k..hs..hk..hs.h.'.replace(/ /g, ''),
    melody: [
      77, 0, 74, 0, 72, 74, 77, 0, 81, 0, 79, 77, 76, 0, 72, 0,
      74, 0, 77, 0, 81, 84, 81, 0, 79, 0, 76, 74, 72, 0, 77, 0,
    ],
    bass: [
      53, 0, 0, 60, 50, 0, 0, 57, 46, 0, 0, 53, 48, 0, 0, 55,
      50, 0, 0, 57, 53, 0, 0, 60, 48, 0, 0, 55, 53, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [65, 69, 72] },
      { step: 8, notes: [62, 65, 69] },
      { step: 16, notes: [58, 62, 65] },
      { step: 24, notes: [60, 64, 67] },
    ],
  },
  'wonderland-runner': {
    title: 'Starlight Sprint',
    vibe: 'Heroic Synth Run',
    bpm: 146,
    wave: 'square',
    bassWave: 'sawtooth',
    cutoff: 1650,
    gain: 0.056,
    drums: 'k.h.s.hkk.h.s.ho k.h.s.h.k.hks.ho'.replace(/ /g, ''),
    melody: [
      67, 71, 74, 79, 78, 0, 74, 71, 69, 72, 76, 81, 79, 0, 76, 74,
      79, 83, 86, 83, 81, 0, 79, 74, 76, 79, 81, 79, 78, 0, 79, 0,
    ],
    bass: [
      43, 43, 50, 43, 47, 47, 54, 47, 45, 45, 52, 45, 50, 50, 48, 47,
      43, 43, 50, 43, 52, 52, 55, 52, 48, 48, 55, 48, 50, 0, 54, 50,
    ],
    chords: [
      { step: 0, notes: [55, 59, 62] },
      { step: 8, notes: [57, 60, 64] },
      { step: 16, notes: [59, 62, 67] },
      { step: 24, notes: [60, 64, 69] },
    ],
  },
  'brick-breaker': {
    title: 'Neon Arcade Pulse',
    vibe: 'Outrun Retro 80s',
    bpm: 132,
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    cutoff: 1600,
    gain: 0.056,
    drums: 'k.h.s.h.k.h.s.h. k.hks.h.k.h.shso'.replace(/ /g, ''),
    melody: [
      62, 0, 65, 69, 74, 0, 72, 69, 67, 0, 70, 74, 72, 69, 65, 0,
      74, 0, 77, 74, 72, 0, 69, 65, 67, 70, 72, 74, 76, 0, 74, 0,
    ],
    bass: [
      38, 38, 50, 38, 41, 41, 53, 41, 43, 43, 55, 43, 45, 0, 48, 45,
      38, 38, 50, 38, 46, 46, 58, 46, 43, 43, 55, 43, 45, 48, 50, 45,
    ],
    chords: [
      { step: 0, notes: [50, 53, 57] },
      { step: 8, notes: [55, 58, 62] },
      { step: 16, notes: [50, 53, 57] },
      { step: 24, notes: [53, 57, 60] },
    ],
  },
  'pop-monsters': {
    title: 'Galaxy Bounce Funk',
    vibe: 'Playful Funk Beat',
    bpm: 128,
    wave: 'triangle',
    bassWave: 'square',
    cutoff: 2200,
    gain: 0.095,
    drums: 'k.hhs.h.k.h.s.ho k.h.s.khk.h.s.ho'.replace(/ /g, ''),
    melody: [
      70, 0, 74, 70, 77, 0, 75, 74, 72, 0, 75, 79, 82, 0, 77, 0,
      75, 74, 72, 70, 77, 0, 79, 77, 74, 0, 72, 70, 70, 0, 0, 0,
    ],
    bass: [
      46, 0, 53, 46, 46, 0, 50, 46, 48, 0, 55, 48, 53, 0, 58, 53,
      51, 0, 58, 51, 46, 0, 53, 46, 48, 0, 53, 0, 46, 0, 53, 0,
    ],
    chords: [
      { step: 0, notes: [58, 62, 65] },
      { step: 8, notes: [60, 63, 67] },
      { step: 16, notes: [63, 67, 70] },
      { step: 24, notes: [58, 62, 65] },
    ],
  },
  'fruit-merge': {
    title: 'Orchard Lo-Fi Sunset',
    vibe: 'Warm Rhodes Groove',
    bpm: 98,
    wave: 'sine',
    bassWave: 'sine',
    cutoff: 1900,
    gain: 0.115,
    drums: 'k..h.s..k.h.s... k..h.s..kk..s..o'.replace(/ /g, ''),
    melody: [
      64, 0, 68, 71, 0, 73, 71, 68, 66, 0, 69, 73, 0, 71, 68, 0,
      68, 0, 71, 76, 0, 75, 73, 71, 69, 0, 66, 68, 0, 64, 0, 0,
    ],
    bass: [
      40, 0, 0, 47, 44, 0, 0, 49, 42, 0, 0, 49, 47, 0, 44, 0,
      40, 0, 0, 47, 49, 0, 0, 52, 42, 0, 45, 0, 47, 0, 40, 0,
    ],
    chords: [
      { step: 0, notes: [56, 59, 63, 66] },
      { step: 8, notes: [54, 57, 61, 64] },
      { step: 16, notes: [56, 59, 64, 68] },
      { step: 24, notes: [57, 61, 64, 66] },
    ],
  },
  'ball-sort': {
    title: 'Crystal Glass Waltz',
    vibe: 'Calm Studio Bells',
    bpm: 96,
    wave: 'sine',
    bassWave: 'triangle',
    cutoff: 2600,
    gain: 0.1,
    drums: 'k...h..hs...h... k...h..hs..h..ho'.replace(/ /g, ''),
    melody: [
      74, 0, 78, 0, 81, 0, 78, 0, 76, 0, 79, 0, 83, 0, 81, 0,
      78, 0, 81, 0, 86, 0, 83, 0, 81, 0, 79, 76, 74, 0, 0, 0,
    ],
    bass: [
      50, 0, 0, 0, 57, 0, 0, 0, 52, 0, 0, 0, 55, 0, 0, 0,
      54, 0, 0, 0, 59, 0, 0, 0, 55, 0, 57, 0, 50, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [62, 66, 69] },
      { step: 8, notes: [64, 67, 71] },
      { step: 16, notes: [62, 66, 71] },
      { step: 24, notes: [64, 67, 69] },
    ],
  },
  'triple-tile': {
    title: 'Zen Celesta Garden',
    vibe: 'Soft Music Box',
    bpm: 100,
    wave: 'triangle',
    bassWave: 'sine',
    cutoff: 2200,
    gain: 0.088,
    drums: 'k..h..h.s..h..h. k..h..h.s...h.ho'.replace(/ /g, ''),
    melody: [
      69, 73, 76, 0, 80, 0, 76, 73, 71, 74, 78, 0, 81, 0, 76, 0,
      73, 76, 81, 0, 78, 0, 76, 73, 71, 73, 76, 0, 69, 0, 0, 0,
    ],
    bass: [
      45, 0, 0, 52, 49, 0, 0, 52, 47, 0, 0, 54, 52, 0, 0, 45,
      45, 0, 0, 52, 50, 0, 0, 54, 47, 0, 52, 0, 45, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [57, 61, 64] },
      { step: 8, notes: [59, 62, 66] },
      { step: 16, notes: [57, 61, 64] },
      { step: 24, notes: [59, 62, 64] },
    ],
  },
  'sky-jump': {
    title: 'Cloud Nine Lift',
    vibe: 'Bright Sky Synth',
    bpm: 120,
    wave: 'triangle',
    bassWave: 'sine',
    cutoff: 2500,
    gain: 0.095,
    drums: 'k.h.s.h.k.h.s.ho k.k.s.h.k.h.s.ho'.replace(/ /g, ''),
    melody: [
      79, 83, 85, 86, 83, 79, 74, 0, 76, 79, 83, 86, 85, 81, 78, 0,
      79, 83, 86, 91, 88, 86, 83, 0, 81, 79, 78, 74, 79, 0, 0, 0,
    ],
    bass: [
      55, 0, 59, 0, 62, 0, 59, 0, 52, 0, 55, 0, 57, 0, 50, 0,
      55, 0, 59, 0, 60, 0, 55, 0, 57, 0, 50, 0, 55, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [67, 71, 74] },
      { step: 8, notes: [64, 67, 71] },
      { step: 16, notes: [67, 71, 74] },
      { step: 24, notes: [62, 66, 69] },
    ],
  },
  'mini-racer': {
    title: 'Midnight Turbo Drive',
    vibe: 'Night Synthwave Bass',
    bpm: 150,
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    cutoff: 1900,
    gain: 0.056,
    drums: 'k.h.s.h.k.h.s.h. k.h.s.hkk.h.shso'.replace(/ /g, ''),
    melody: [
      64, 0, 67, 71, 76, 0, 74, 71, 69, 0, 72, 76, 74, 71, 67, 64,
      71, 0, 74, 79, 78, 0, 76, 74, 72, 0, 74, 76, 79, 76, 71, 0,
    ],
    bass: [
      40, 40, 40, 40, 43, 43, 43, 43, 45, 45, 45, 45, 47, 47, 45, 43,
      40, 40, 40, 40, 47, 47, 47, 47, 48, 48, 48, 48, 47, 47, 43, 47,
    ],
    chords: [
      { step: 0, notes: [52, 55, 59] },
      { step: 8, notes: [57, 60, 64] },
      { step: 16, notes: [55, 59, 62] },
      { step: 24, notes: [55, 60, 64] },
    ],
  },
  'pinball-party': {
    title: 'Electric Carnival Swing',
    vibe: 'Upbeat Brass Swing',
    bpm: 138,
    wave: 'triangle',
    bassWave: 'square',
    cutoff: 2200,
    gain: 0.088,
    drums: 'k.hks.h.k.h.s.ho k.h.s.h.k.khs.ho'.replace(/ /g, ''),
    melody: [
      72, 75, 76, 79, 82, 0, 79, 76, 77, 80, 81, 84, 82, 79, 74, 0,
      79, 82, 84, 82, 79, 76, 72, 0, 74, 77, 79, 77, 74, 72, 72, 0,
    ],
    bass: [
      48, 0, 52, 55, 58, 0, 55, 52, 53, 0, 57, 60, 55, 0, 50, 55,
      48, 0, 55, 58, 53, 0, 57, 53, 55, 0, 50, 55, 48, 0, 55, 0,
    ],
  },
  'rhythm-tiles': {
    title: 'Starlight Piano Pop',
    vibe: 'Anime Piano EDM',
    bpm: 128,
    wave: 'triangle',
    bassWave: 'sine',
    cutoff: 2700,
    gain: 0.1,
    drums: 'k.h.s.h.k.h.s.ho k.h.s.h.k.h.shso'.replace(/ /g, ''),
    melody: [
      68, 72, 75, 80, 79, 75, 72, 75, 70, 73, 77, 82, 80, 77, 75, 72,
      75, 80, 84, 82, 80, 77, 75, 72, 73, 77, 80, 82, 80, 75, 72, 0,
    ],
    bass: [
      44, 44, 51, 0, 46, 46, 53, 0, 48, 48, 55, 0, 51, 0, 49, 46,
      44, 44, 51, 0, 48, 48, 55, 0, 49, 49, 56, 0, 51, 0, 46, 44,
    ],
    chords: [
      { step: 0, notes: [56, 60, 63] },
      { step: 8, notes: [58, 61, 65] },
      { step: 16, notes: [60, 63, 68] },
      { step: 24, notes: [61, 65, 68] },
    ],
    arp: [80, 0, 84, 0, 87, 0, 84, 0, 82, 0, 85, 0, 87, 0, 84, 0, 80, 0, 84, 0, 89, 0, 87, 0, 85, 0, 82, 0, 80, 0, 0, 0],
  },
  'tower-stack': {
    title: 'Skyline Glass Beat',
    vibe: 'Deep Minimal House',
    bpm: 116,
    wave: 'sine',
    bassWave: 'triangle',
    cutoff: 2000,
    gain: 0.1,
    drums: 'k..hs..hk..hs..o k..hs..hk.khs..o'.replace(/ /g, ''),
    melody: [
      66, 0, 73, 0, 78, 76, 73, 0, 69, 0, 76, 0, 81, 78, 73, 0,
      71, 0, 76, 0, 83, 81, 78, 0, 73, 0, 76, 73, 69, 0, 0, 0,
    ],
    bass: [
      42, 0, 42, 49, 49, 0, 49, 45, 45, 0, 45, 52, 52, 0, 49, 45,
      47, 0, 47, 54, 49, 0, 49, 52, 45, 0, 49, 0, 42, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [54, 57, 61] },
      { step: 8, notes: [57, 61, 64] },
      { step: 16, notes: [59, 62, 66] },
      { step: 24, notes: [57, 61, 64] },
    ],
  },
  'balloon-pop': {
    title: 'Festival Parade Joy',
    vibe: 'Happy Party Pop',
    bpm: 132,
    wave: 'triangle',
    bassWave: 'triangle',
    cutoff: 2600,
    gain: 0.1,
    drums: 'k.h.s.h.k.h.s.ho k.k.s.h.k.hks.ho'.replace(/ /g, ''),
    melody: [
      77, 77, 81, 84, 82, 81, 79, 0, 76, 76, 79, 82, 84, 81, 77, 0,
      81, 81, 84, 89, 86, 84, 81, 0, 79, 76, 79, 82, 77, 0, 0, 0,
    ],
    bass: [
      53, 0, 60, 0, 58, 0, 55, 0, 52, 0, 55, 0, 57, 0, 53, 0,
      53, 0, 60, 0, 58, 0, 53, 0, 55, 0, 60, 0, 53, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [65, 69, 72] },
      { step: 8, notes: [60, 64, 67] },
      { step: 16, notes: [65, 69, 72] },
      { step: 24, notes: [60, 64, 70] },
    ],
    arp: [89, 0, 0, 89, 0, 0, 86, 0, 84, 0, 0, 88, 0, 0, 89, 0, 89, 0, 0, 93, 0, 0, 89, 0, 88, 0, 86, 0, 89, 0, 0, 0],
  },
};

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class GameTunePlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timer: number | null = null;
  private step = 0;
  private currentId: string | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Warm master bus with gentle studio echo send
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.9;
        this.masterGain.connect(this.ctx.destination);

        this.delayNode = this.ctx.createDelay(0.5);
        this.delayNode.delayTime.value = 0.22;
        this.delayFeedback = this.ctx.createGain();
        this.delayFeedback.gain.value = 0.2;
        const delayWet = this.ctx.createGain();
        delayWet.gain.value = 0.16;

        this.delayNode.connect(this.delayFeedback);
        this.delayFeedback.connect(this.delayNode);
        this.delayNode.connect(delayWet);
        delayWet.connect(this.masterGain);

        // Reusable short white noise buffer for drums
        const len = Math.floor(this.ctx.sampleRate * 0.22);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playKick(time: number, vol = 0.22) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.15);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  private playSnare(time: number, vol = 0.08) {
    if (!this.ctx || !this.masterGain || !this.noiseBuf || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1850;
    filt.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);
    src.start(time);
    src.stop(time + 0.12);
  }

  private playHat(time: number, open: boolean, vol = 0.032) {
    if (!this.ctx || !this.masterGain || !this.noiseBuf || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = 6500;
    const g = this.ctx.createGain();
    const dur = open ? 0.13 : 0.045;
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  private playSynth(midi: number, wave: OscillatorType, vol: number, durSec: number, cutoff: number, sendEcho: boolean) {
    if (midi <= 0 || this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(midiToHz(midi), now);

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(Math.min(4800, cutoff * 1.35), now);
    filt.frequency.exponentialRampToValueAtTime(Math.max(300, cutoff * 0.6), now + durSec);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

    osc.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);
    if (sendEcho && this.delayNode) g.connect(this.delayNode);

    osc.start(now);
    osc.stop(now + durSec + 0.03);
  }

  private playPad(notes: number[], durSec: number, vol = 0.025) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    for (const midi of notes) {
      this.playSynth(midi, 'triangle', vol, durSec, 1100, true);
    }
  }

  setMuted(mute: boolean) {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0.0001 : 0.9, this.ctx.currentTime, 0.04);
    }
  }

  start(gameId: string, mute = false) {
    this.stop();
    const spec = GAME_TUNES[gameId];
    if (!spec) return;
    this.muted = mute;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(mute ? 0.0001 : 0.9, ctx.currentTime);
    }
    this.currentId = gameId;
    this.step = 0;

    const stepMs = Math.round((60000 / spec.bpm) * 0.5);
    const stepDurSec = Math.max(0.16, (stepMs / 1000) * 0.94);

    const tick = () => {
      if (!this.ctx || this.currentId !== gameId) return;
      const now = this.ctx.currentTime;
      const i = this.step % 32;

      const d = spec.drums[i % spec.drums.length];
      if (d === 'k') this.playKick(now, 0.2);
      else if (d === 's') this.playSnare(now, 0.075);
      else if (d === 'h') this.playHat(now, false, 0.028);
      else if (d === 'o') this.playHat(now, true, 0.036);

      const m = spec.melody[i] ?? 0;
      const b = spec.bass[i] ?? 0;
      const a = spec.arp?.[i] ?? 0;

      if (m > 0) this.playSynth(m, spec.wave, spec.gain, stepDurSec * 1.15, spec.cutoff, true);
      if (b > 0) this.playSynth(b, spec.bassWave, spec.gain * 0.78, stepDurSec * 1.35, 650, false);
      if (a > 0) this.playSynth(a, 'sine', spec.gain * 0.34, stepDurSec * 0.75, 3200, true);

      if (spec.chords) {
        const hit = spec.chords.find((c) => c.step === i);
        if (hit) this.playPad(hit.notes, stepDurSec * 5.2, 0.022);
      }
      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, stepMs);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.currentId = null;
  }
}

export const gameTunePlayer = new GameTunePlayer();
