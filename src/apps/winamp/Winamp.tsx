import { useEffect, useRef } from 'react';
import type { AppProps } from '../types';
import { useWindows } from '../../store/windows';
import { useSettings } from '../../store/settings';
import { driveRoot, findFolder, assetUrl, type FileNode } from '../../lib/fileSystem';
import { netBlocTracks } from './tracks';
import './winamp.css';

const AUDIO_EXTS = ['mp3', 'ogg', 'wav', 'm4a'];

/** MP3s in My Music, so Owen can add his own by dropping files into public/assets/My Music. */
function myMusic() {
  const folder = findFolder(driveRoot, 'My Music');
  const files = (folder?.children ?? []).filter((n): n is FileNode => n.type === 'file' && AUDIO_EXTS.includes(n.ext));
  return files.map((f) => {
    const name = f.name.replace(/\.[^.]+$/, '');
    const [artist, title] = name.includes(' - ') ? name.split(' - ', 2) : ['Owen McGlynn', name];
    return { url: assetUrl(f.path), metaData: { artist, title } };
  });
}

/**
 * Winamp 2, via Webamp. Webamp draws its own skinned windows, so this app is
 * frameless: the shell gives it no title bar and it closes/minimizes itself.
 * The ~900 KB Webamp bundle is fetched only when Winamp is first opened.
 */
export default function Winamp({ windowId }: AppProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let webamp: import('webamp').default | null = null;
    let unsubscribe = () => {};

    import('webamp').then(({ default: Webamp }) => {
      const target = host.current;
      if (disposed || !target) return;
      if (!Webamp.browserIsSupported()) {
        useWindows.getState().close(windowId);
        return;
      }
      const instance = new Webamp({ initialTracks: [...myMusic(), ...netBlocTracks] });
      webamp = instance;
      const { close, minimize } = useWindows.getState();
      instance.onClose(() => close(windowId));
      instance.onMinimize(() => minimize(windowId));

      // Follow the tray: volume slider sets Winamp's volume, mute pauses and silences it.
      const applyTray = (muted: boolean, volume: number, justMuted = false) => {
        if (justMuted) instance.pause();
        instance.setVolume(muted ? 0 : volume);
      };
      unsubscribe = useSettings.subscribe((s, prev) => {
        if (s.muted !== prev.muted || s.volume !== prev.volume) applyTray(s.muted, s.volume, s.muted && !prev.muted);
      });

      // Contained mode: Webamp renders inside our host, which stacks with the other windows.
      instance.renderInto(target).then(() => {
        if (disposed) return;
        const { muted, volume } = useSettings.getState();
        applyTray(muted, volume);
      });
    });

    return () => {
      disposed = true;
      unsubscribe();
      webamp?.dispose();
    };
  }, [windowId]);

  return <div className="winamp-host" ref={host} />;
}
