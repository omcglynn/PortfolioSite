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
  const a = get(name);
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
