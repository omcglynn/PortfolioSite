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

const FIRST_VISIT_KEY = 'xp-portfolio:visited';

export function Desktop() {
  const windows = useWindows((s) => s.windows);
  const [selected, setSelected] = useState<string | null>(null);
  const isMobile = useIsMobile();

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
    <div className="desktop" onMouseDown={() => setSelected(null)}>
      <div className="desktop-area">
        <ul className="desktop-icons" aria-label="Desktop">
          {desktopShortcuts.map((s) => (
            <li key={s.label}>
              <button
                className={`desktop-icon${selected === s.label ? ' is-selected' : ''}`}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setSelected(s.label);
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
    </div>
  );
}
