import { useState } from 'react';
import { activeWindowId, useWindows } from '../store/windows';
import { Clock } from './Clock';
import { StartMenu } from './StartMenu';

export function Taskbar() {
  const windows = useWindows((s) => s.windows);
  const toggleFromTaskbar = useWindows((s) => s.toggleFromTaskbar);
  const active = activeWindowId(windows);
  const [startOpen, setStartOpen] = useState(false);

  return (
    <>
      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}
      <footer className="taskbar">
        <button
          className={`start-button${startOpen ? ' is-pressed' : ''}`}
          aria-haspopup="menu"
          aria-expanded={startOpen}
          // Stop the Start menu's outside-click handler from immediately re-closing it.
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setStartOpen((o) => !o)}
        >
          <img src="/assets/images/windows/start-button.png" alt="" />
          <span>start</span>
        </button>
        <nav className="taskbar-tasks" aria-label="Open windows">
          {windows.map((w) => (
            <button
              key={w.id}
              className={`taskbar-task${w.id === active ? ' is-active' : ''}`}
              onClick={() => toggleFromTaskbar(w.id)}
              title={w.title}
            >
              <img src={w.icon} alt="" />
              <span>{w.title}</span>
            </button>
          ))}
        </nav>
        <div className="taskbar-tray">
          <Clock />
        </div>
      </footer>
    </>
  );
}
