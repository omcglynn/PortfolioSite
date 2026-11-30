import { useEffect, useState } from 'react';
import { useWindows } from '../store/windows';
import { desktopShortcuts } from '../content/shortcuts';
import { launch, runShortcut } from '../lib/launch';
import { useIsMobile } from '../lib/useIsMobile';
import { Window } from './Window';
import { Taskbar } from './Taskbar';
import { MessageBox } from './MessageBox';
import { BlueScreen } from './BlueScreen';
import { QuestWatcher } from './QuestWatcher';
import { SessionScreens } from './SessionScreens';
import { OverlaySlot } from './Slots';
import { useDesktop } from '../store/desktop';

const FIRST_VISIT_KEY = 'xp-portfolio:visited';

export function Desktop() {
  const windows = useWindows((s) => s.windows);
  const [selected, setSelected] = useState<string | null>(null);
  const isMobile = useIsMobile();
  const wallpaper = useDesktop((s) => s.wallpaper);
  const onContextMenu = useDesktop((s) => s.onContextMenu);
  const deactivateAll = useWindows((s) => s.deactivateAll);

  // Greet first-time visitors with the quest, contact form and About window (on top).
  useEffect(() => {
    try {
      if (!localStorage.getItem(FIRST_VISIT_KEY)) {
        localStorage.setItem(FIRST_VISIT_KEY, '1');
        if (useWindows.getState().windows.length === 0) {
          if (window.innerWidth > 768) ['quest', 'contact'].forEach((id) => launch(id));
          launch('about');
        }
      }
    } catch {
      /* storage blocked: skip the greeting */
    }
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
        <ul className="desktop-icons" aria-label="Desktop">
          {desktopShortcuts.map((s) => (
            <li key={s.label}>
              <button
                className={`desktop-icon${selected === s.label ? ' is-selected' : ''}`}
                onMouseDown={() => {
                  setSelected(s.label);
                  deactivateAll();
                }}
                // XP opens on double-click. Phones get a single tap, and keyboard
                // activation (Enter/Space, which reports detail 0) opens too.
                onClick={(e) => (isMobile || e.detail === 0) && runShortcut(s)}
                onDoubleClick={() => !isMobile && runShortcut(s)}
              >
                <img src={s.icon} alt="" draggable={false} />
                <span>{s.label}</span>
              </button>
            </li>
          ))}
        </ul>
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
