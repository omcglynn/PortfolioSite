import { useEffect, useState } from 'react';
import { useWindows } from '../store/windows';
import { launch } from '../lib/launch';
import { apps } from '../apps/registry';
import { Window } from './Window';
import { DesktopIcons } from './DesktopIcons';
import { Taskbar } from './Taskbar';
import { MessageBox } from './MessageBox';
import { BlueScreen } from './BlueScreen';
import { QuestWatcher } from './QuestWatcher';
import { SessionScreens } from './SessionScreens';
import { OverlaySlot } from './Slots';
import { useDesktop } from '../store/desktop';

export function Desktop() {
  const windows = useWindows((s) => s.windows);
  const [selected, setSelected] = useState<string | null>(null);
  const wallpaper = useDesktop((s) => s.wallpaper);
  const onContextMenu = useDesktop((s) => s.onContextMenu);
  const deactivateAll = useWindows((s) => s.deactivateAll);

  // Like the original site, every visit opens with the quest, contact form and
  // About window on top (restored and brought forward if they were already open).
  // They cascade down from the right edge so the desktop icons stay visible.
  useEffect(() => {
    if (window.innerWidth <= 768) {
      launch('about');
      return;
    }
    ['quest', 'contact', 'about'].forEach((id, i) => {
      const width = Math.min(apps[id]?.width ?? 400, window.innerWidth - 16);
      const x = Math.max(0, window.innerWidth - width - 16 - i * 28);
      launch(id, undefined, { x, y: 16 + i * 28 });
    });
  }, []);

  return (
    <div className="desktop" style={wallpaper ? { backgroundImage: wallpaper } : undefined}>
      <div
        className="desktop-area"
        // Only clicks on the empty desktop itself (not windows or icons) land here.
        onMouseDown={(e) => {
          if (e.target !== e.currentTarget && !(e.target as Element).classList.contains('desktop-icons')) return;
          setSelected(null);
          deactivateAll();
        }}
        onContextMenu={(e) => {
          if ((e.target as Element).closest('.xp-window-frame, .xp-frameless')) return;
          e.preventDefault();
          onContextMenu?.(e);
        }}
      >
        <DesktopIcons selected={selected} onSelect={setSelected} />
        {windows.map((w) => (
          <Window key={w.id} win={w} />
        ))}
      </div>
      <Taskbar />
      <MessageBox />
      <BlueScreen />
      <QuestWatcher />
      <SessionScreens />
      <OverlaySlot />
    </div>
  );
}
