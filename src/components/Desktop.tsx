import { useEffect, useRef, useState } from 'react';
import { useWindows } from '../store/windows';
import { launch } from '../lib/launch';
import { isMobileNow } from '../lib/useIsMobile';
import { apps } from '../apps/registry';
import { desktopShortcuts } from '../content/shortcuts';
import { CELL_W, PAD_X, gridSize, layoutIcons } from '../lib/desktopLayout';
import { useIcons } from '../store/icons';
import { TASKBAR_HEIGHT } from '../store/windows';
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
  const longPress = useRef({ x: 0, y: 0, fired: false, timer: 0 });

  // Like the original site, every visit opens with the quest, contact form and
  // About window on top (restored and brought forward if they were already open).
  // They cascade down from the right edge so the desktop icons stay visible.
  useEffect(() => {
    if (isMobileNow()) {
      launch('about');
      return;
    }
    // Spread out like the original site: the quest just right of the icons, About in
    // the middle and the contact form against the right edge, on top.
    const vw = window.innerWidth;
    const { cols, rows } = gridSize(vw, window.innerHeight - TASKBAR_HEIGHT);
    const cells = [...layoutIcons(desktopShortcuts, useIcons.getState().moved, cols, rows).values()];
    const iconsRight = PAD_X + (Math.max(-1, ...cells.map((c) => c.col)) + 1) * CELL_W + 12;
    const w = (id: string) => Math.min(apps[id]?.width ?? 400, vw - 16);
    const clampX = (x: number, id: string) => Math.max(0, Math.min(x, vw - w(id) - 4));
    launch('quest', undefined, { x: clampX(iconsRight, 'quest'), y: 16 });
    launch('about', undefined, {
      x: clampX(iconsRight + 170, 'about'),
      y: 80,
    });
    launch('contact', undefined, { x: clampX(vw - w('contact') - 4, 'contact'), y: 50 });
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
        // Phones have no right click: a long press on empty desktop opens the same menu.
        onTouchStart={(e) => {
          clearTimeout(longPress.current.timer);
          const target = e.target as Element;
          if (e.touches.length !== 1 || (target !== e.currentTarget && !target.classList.contains('desktop-icons'))) return;
          const { clientX, clientY } = e.touches[0];
          longPress.current = {
            x: clientX,
            y: clientY,
            fired: false,
            timer: window.setTimeout(() => {
              longPress.current.fired = true;
              onContextMenu?.({ clientX, clientY });
            }, 500),
          };
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          const lp = longPress.current;
          if (Math.hypot(t.clientX - lp.x, t.clientY - lp.y) > 10) clearTimeout(lp.timer);
        }}
        onTouchEnd={(e) => {
          clearTimeout(longPress.current.timer);
          // Keep the lift from sending a click that would close the menu again.
          if (longPress.current.fired) e.preventDefault();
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
