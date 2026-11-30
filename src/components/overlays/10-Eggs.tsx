import { useEffect } from 'react';
import { on } from '../../lib/events';
import { playChime, playSound } from '../../lib/sound';
import { useQuest, questItems } from '../../store/quest';
import { useWindows } from '../../store/windows';
import { useEggs } from '../../store/eggs';
import { useSettings } from '../../store/settings';
import { useDesktop } from '../../store/desktop';
import { wallpaperById } from '../../content/wallpapers';
import { eggOn } from '../../content/settings';
import { BonziWalk } from '../eggs/BonziWalk';
import { DesktopContextMenu } from '../eggs/DesktopContextMenu';
import '../../styles/eggs.css';

const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

/** Mounts every desktop easter egg and wires app events to the quest. */
export default function Eggs() {
  // The visitor's wallpaper (persisted in settings) drives the shell's wallpaper slot.
  useEffect(() => {
    const apply = (id: string) =>
      useDesktop.getState().setWallpaper(id === 'bliss' ? null : `url("${wallpaperById(id).url}")`);
    apply(useSettings.getState().wallpaper);
    return useSettings.subscribe((s, prev) => s.wallpaper !== prev.wallpaper && apply(s.wallpaper));
  }, []);

  // Events from the other apps.
  useEffect(() => {
    const mark = useQuest.getState().mark;
    const offs = [
      on('minesweeper:won', () => {
        if (eggOn('minesweeperTada')) playSound('tada');
        mark('minesweeper');
      }),
      on('clause:open', () => mark('clause')),
    ];
    // Opening Command Prompt by any route (desktop, Start menu, Run) ticks its quest item.
    const checkCmd = (s: ReturnType<typeof useWindows.getState>) => {
      if (s.windows.some((w) => w.appId === 'cmd')) mark('cmd');
    };
    checkCmd(useWindows.getState());
    offs.push(useWindows.subscribe(checkCmd));
    return () => offs.forEach((off) => off());
  }, []);

  // A small click whenever a quest item ticks (the full-completion tada is QuestWatcher's).
  useEffect(
    () =>
      useQuest.subscribe((s, prev) => {
        const now = questItems(s);
        const before = questItems(prev);
        const done = now.filter((i) => i.done).length;
        if (done > before.filter((i) => i.done).length && done < now.length) playChime('click');
      }),
    [],
  );

  // Konami code: BonziBuddy goes for a walk.
  useEffect(() => {
    if (!eggOn('konamiBonziWalk')) return;
    let pos = 0;
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.('input, textarea, [contenteditable]')) return;
      const k = e.key.toLowerCase();
      if (k === KONAMI[pos]) pos++;
      // A third "up" keeps the first two counted, like the real code entry.
      else pos = k === 'arrowup' ? (pos === 2 ? 2 : 1) : 0;
      if (pos === KONAMI.length) {
        pos = 0;
        if (!useEggs.getState().bonziWalking) useEggs.getState().setBonziWalking(true);
      }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);

  return (
    <>
      <DesktopContextMenu />
      <BonziWalk />
    </>
  );
}
