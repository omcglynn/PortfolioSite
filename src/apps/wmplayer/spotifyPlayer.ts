import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '../../store/settings';

/**
 * A hidden Spotify embed, driven through Spotify's iFrame API so the visible
 * controls can be Windows Media Player's own. Visitors hear 30-second previews,
 * or whole songs when they're signed in to Spotify in the same browser.
 * https://developer.spotify.com/documentation/embeds/references/iframe-api
 */

interface PlaybackUpdate {
  isPaused: boolean;
  isBuffering: boolean;
  /** Milliseconds. */
  duration: number;
  position: number;
}
interface Controller {
  loadUri(uri: string): void;
  play(): void;
  pause(): void;
  resume(): void;
  togglePlay(): void;
  seek(seconds: number): void;
  destroy(): void;
  addListener(event: 'ready', cb: () => void): void;
  addListener(event: 'playback_update', cb: (e: { data: PlaybackUpdate }) => void): void;
}
interface IFrameAPI {
  createController(el: HTMLElement, opts: { uri: string; width?: number | string; height?: number | string }, cb: (c: Controller) => void): void;
}
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: IFrameAPI) => void;
  }
}

let apiPromise: Promise<IFrameAPI> | null = null;
function loadApi() {
  apiPromise ??= new Promise<IFrameAPI>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    s.onerror = () => {
      apiPromise = null;
      reject(new Error('Spotify could not be reached'));
    };
    document.head.appendChild(s);
  });
  return apiPromise;
}

export type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface Playback {
  state: PlayerState;
  /** Seconds. */
  position: number;
  duration: number;
}

export function useSpotifyPlayer(onEnded: () => void) {
  const hostRef = useRef<HTMLDivElement>(null);
  const controller = useRef<Controller | null>(null);
  const pending = useRef<string | null>(null);
  const [playback, setPlayback] = useState<Playback>({ state: 'idle', position: 0, duration: 0 });
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;
  const ended = useRef(false);

  const handleUpdate = useCallback((d: PlaybackUpdate) => {
    const duration = d.duration / 1000;
    const position = d.position / 1000;
    const atEnd = duration > 0 && position >= duration - 0.5;
    setPlayback((p) => ({
      state: d.isBuffering && p.state === 'loading' ? 'loading' : d.isPaused ? 'paused' : 'playing',
      position,
      duration,
    }));
    if (atEnd && d.isPaused && !ended.current) {
      ended.current = true;
      onEndedRef.current();
    }
  }, []);

  /** Load and start a track (spotify:track:ID). Must follow a click so browsers allow sound. */
  const play = useCallback(
    (uri: string) => {
      ended.current = false;
      setPlayback({ state: 'loading', position: 0, duration: 0 });
      if (controller.current) {
        controller.current.loadUri(uri);
        controller.current.play();
        return;
      }
      pending.current = uri;
      loadApi()
        .then((api) => {
          const host = hostRef.current;
          if (!host || controller.current) return;
          const el = document.createElement('div');
          host.appendChild(el);
          api.createController(el, { uri: pending.current ?? uri, width: 300, height: 80 }, (c) => {
            controller.current = c;
            c.addListener('playback_update', (e) => handleUpdate(e.data));
            c.addListener('ready', () => {
              if (pending.current) c.play();
              pending.current = null;
            });
          });
        })
        .catch(() => setPlayback({ state: 'error', position: 0, duration: 0 }));
    },
    [handleUpdate],
  );

  const toggle = useCallback(() => controller.current?.togglePlay(), []);
  const stop = useCallback(() => {
    controller.current?.pause();
    controller.current?.seek(0);
    setPlayback((p) => ({ ...p, state: 'idle', position: 0 }));
  }, []);
  const seek = useCallback((seconds: number) => controller.current?.seek(seconds), []);

  // Tray mute pauses playback.
  useEffect(
    () =>
      useSettings.subscribe((s, prev) => {
        if (s.muted && !prev.muted) controller.current?.pause();
      }),
    [],
  );

  useEffect(
    () => () => {
      controller.current?.destroy();
      controller.current = null;
    },
    [],
  );

  return { hostRef, playback, play, toggle, stop, seek };
}
