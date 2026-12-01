/**
 * Tiny typed event bus shared by apps, CMD and the easter eggs.
 * Apps emit what happened; the eggs/quest code listens. Nobody imports anybody else's internals.
 *
 * Append-only: add new event names at the bottom of XpEvents, never rename or remove one.
 */
export interface XpEvents {
  /** Minesweeper (apps track) emits this once per won game. */
  'minesweeper:won': { difficulty?: string; seconds?: number };
  /** CMD (cmd track) emits this for every command line the visitor runs, after it is parsed. */
  'cmd:command': { command: string; args: string[] };
  /** CMD emits this when the visitor enters the `klaus` CLI (event names kept from its old name, clause) and for each prompt sent inside it. */
  'clause:open': Record<string, never>;
  'clause:prompt': { text: string };
}

export type XpEventName = keyof XpEvents;

const bus = new EventTarget();

export function emit<K extends XpEventName>(type: K, detail: XpEvents[K]) {
  bus.dispatchEvent(new CustomEvent(type, { detail }));
}

/** Subscribe; returns the unsubscribe function (handy as a useEffect cleanup). */
export function on<K extends XpEventName>(type: K, handler: (detail: XpEvents[K]) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<XpEvents[K]>).detail);
  bus.addEventListener(type, listener);
  return () => bus.removeEventListener(type, listener);
}
