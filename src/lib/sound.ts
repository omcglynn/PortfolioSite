import { useSettings } from '../store/settings';

const SOUNDS = {
  error: '/assets/sounds/error.mp3',
  tada: '/assets/sounds/tada_1.mp3',
  bonziHello: '/assets/sounds/bonzi-buddy-hello.mp3',
  bonziNo: '/assets/sounds/bonzi-buddy-no.mp3',
} as const;

export type SoundName = keyof typeof SOUNDS;

const cache = new Map<SoundName, HTMLAudioElement>();

function get(name: SoundName) {
  let a = cache.get(name);
  if (!a) {
    a = new Audio(SOUNDS[name]);
    cache.set(name, a);
  }
  return a;
}

export function playSound(name: SoundName) {
  const { muted, volume } = useSettings.getState();
  if (muted) return;
  const a = get(name);
  a.volume = volume / 100;
  a.currentTime = 0;
  // Browsers block audio before the first user gesture; that's fine to ignore.
  a.play().catch(() => {});
}

export function stopSound(name: SoundName) {
  const a = cache.get(name);
  if (a) {
    a.pause();
    a.currentTime = 0;
  }
}

// Muting from the tray also silences anything already playing.
useSettings.subscribe((s, prev) => {
  if (s.muted && !prev.muted) cache.forEach((a) => a.pause());
});

/**
 * Short system sounds drawn with Web Audio, so they cost no download.
 * startup: a rising four-note pad for the login screen; notify: the balloon pop; click: a quest tick.
 */
export type ChimeName = 'startup' | 'notify' | 'click';

const CHIMES: Record<ChimeName, { notes: [number, number, number][]; type: OscillatorType; gain: number }> = {
  // [frequency Hz, start s, length s]
  startup: {
    type: 'triangle',
    gain: 0.18,
    notes: [
      [311.1, 0, 2.2],
      [466.2, 0.15, 2.1],
      [622.3, 0.3, 2],
      [932.3, 0.55, 1.8],
      [698.5, 1.1, 1.6],
    ],
  },
  notify: { type: 'sine', gain: 0.2, notes: [[880, 0, 0.18], [1318.5, 0.09, 0.3]] },
  click: { type: 'square', gain: 0.05, notes: [[1200, 0, 0.03]] },
};

let ctx: AudioContext | undefined;

export function playChime(name: ChimeName) {
  const { muted, volume } = useSettings.getState();
  if (muted || typeof AudioContext === 'undefined') return;
  ctx ??= new AudioContext();
  const chime = CHIMES[name];
  const t0 = ctx.currentTime;
  for (const [freq, start, len] of chime.notes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = chime.type;
    osc.frequency.value = freq;
    const peak = chime.gain * (volume / 100);
    g.gain.setValueAtTime(0, t0 + start);
    g.gain.linearRampToValueAtTime(peak, t0 + start + Math.min(0.04, len / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + start + len);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0 + start);
    osc.stop(t0 + start + len + 0.05);
  }
}
