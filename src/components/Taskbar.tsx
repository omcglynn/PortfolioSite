import { useState } from 'react';
import { useQuest } from '../store/quest';
import { activeWindowId, useWindows } from '../store/windows';
import { Clock } from './Clock';
import { StartMenu } from './StartMenu';
import { TraySlot } from './Slots';

export function Taskbar() {
  const windows = useWindows((s) => s.windows);
  const toggleFromTaskbar = useWindows((s) => s.toggleFromTaskbar);
  const desktopFocused = useWindows((s) => s.desktopFocused);
  const active = activeWindowId(windows, desktopFocused);
  const reorder = useWindows((s) => s.reorder);
  const [startOpen, setStartOpen] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);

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
              className={`taskbar-task${w.id === active ? ' is-active' : ''}${w.id === dragging ? ' is-dragging' : ''}`}
              onClick={() => toggleFromTaskbar(w.id)}
              title={w.title}
              // Taskbar buttons can be dragged into a new order (one of the quest items).
              draggable
              onDragStart={(e) => {
                setDragging(w.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                if (!dragging || dragging === w.id) return;
                e.preventDefault();
                reorder(dragging, w.id);
                useQuest.getState().mark('reorderTaskbar');
              }}
              onDragEnd={() => setDragging(null)}
            >
              <img src={w.icon} alt="" />
              <span>{w.title}</span>
            </button>
          ))}
        </nav>
        <div className="taskbar-tray">
          <TraySlot />
          <Clock />
        </div>
      </footer>
    </>
  );
}
