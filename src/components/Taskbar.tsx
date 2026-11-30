import { useRef, useState } from 'react';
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
  const press = useRef<{ id: string; x: number } | null>(null);
  /** Set after a drag so its trailing click doesn't minimize the window. */
  const dragged = useRef(false);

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
              data-window-id={w.id}
              onClick={() => {
                if (!dragged.current) toggleFromTaskbar(w.id);
              }}
              title={w.title}
              // Taskbar buttons can be dragged into a new order (one of the quest items).
              // Pointer events rather than HTML5 drag, which Firefox and touch screens ignore.
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                press.current = { id: w.id, x: e.clientX };
                dragged.current = false;
              }}
              onPointerMove={(e) => {
                const p = press.current;
                if (!p) return;
                if (e.buttons === 0) {
                  // Released outside the taskbar, where we got no pointerup.
                  press.current = null;
                  setDragging(null);
                  return;
                }
                if (!dragging) {
                  if (Math.abs(e.clientX - p.x) < 5) return;
                  setDragging(p.id);
                }
                const over = document
                  .elementFromPoint(e.clientX, e.clientY)
                  ?.closest<HTMLElement>('.taskbar-task')?.dataset.windowId;
                if (over && over !== p.id) {
                  reorder(p.id, over);
                  useQuest.getState().mark('reorderTaskbar');
                }
              }}
              onPointerUp={() => {
                press.current = null;
                if (dragging) {
                  dragged.current = true;
                  setTimeout(() => (dragged.current = false), 0);
                }
                setDragging(null);
              }}
              onPointerCancel={() => {
                press.current = null;
                setDragging(null);
              }}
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
