import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { desktopShortcuts } from '../content/shortcuts';
import { runShortcut, type Shortcut } from '../lib/launch';
import { useIsMobile } from '../lib/useIsMobile';
import { CELL_H, CELL_W, PAD_X, PAD_Y, gridSize, layoutIcons } from '../lib/desktopLayout';
import { useIcons } from '../store/icons';
import { useWindows } from '../store/windows';

interface Drag {
  label: string;
  /** Pointer offset inside the icon, so it doesn't jump to the cursor. */
  dx: number;
  dy: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moving: boolean;
}

/**
 * Desktop icons on XP's grid. Desktop: drag an icon to move it (it snaps to the
 * grid and swaps with whatever is there, and the spot is remembered). Phones get
 * a plain grid with single tap to open.
 */
export function DesktopIcons({ selected, onSelect }: { selected: string | null; onSelect: (label: string) => void }) {
  const isMobile = useIsMobile();
  const deactivateAll = useWindows((s) => s.deactivateAll);
  const moved = useIcons((s) => s.moved);
  const move = useIcons((s) => s.move);
  const ref = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [drag, setDrag] = useState<Drag | null>(null);
  /** Set after a drag so the click/double-click that ends it doesn't open the icon. */
  const justDragged = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ width: el.clientWidth, height: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { cols, rows } = gridSize(size.width, size.height);
  const cells = layoutIcons(desktopShortcuts, moved, cols, rows);
  const positioned = !isMobile && size.width > 0;

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, s: Shortcut) => {
    onSelect(s.label);
    deactivateAll();
    if (isMobile || e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const host = ref.current!.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      label: s.label,
      dx: e.clientX - r.left,
      dy: e.clientY - r.top,
      startX: e.clientX,
      startY: e.clientY,
      x: r.left - host.left,
      y: r.top - host.top,
      moving: false,
    });
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!drag) return;
    const moving = drag.moving || Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 4;
    if (!moving) return;
    const host = ref.current!.getBoundingClientRect();
    setDrag({ ...drag, moving, x: e.clientX - host.left - drag.dx, y: e.clientY - host.top - drag.dy });
  };

  const onPointerUp = () => {
    if (!drag) return;
    setDrag(null);
    if (!drag.moving) return;
    justDragged.current = true;
    setTimeout(() => (justDragged.current = false), 0);
    const target = {
      col: Math.min(Math.max(Math.round((drag.x - PAD_X) / CELL_W), 0), cols - 1),
      row: Math.min(Math.max(Math.round((drag.y - PAD_Y) / CELL_H), 0), rows - 1),
    };
    const from = cells.get(drag.label);
    // Dropping onto another icon swaps the two.
    const other = [...cells].find(([label, c]) => label !== drag.label && c.col === target.col && c.row === target.row);
    move(cells, { [drag.label]: target, ...(other && from ? { [other[0]]: from } : {}) });
  };

  return (
    <ul className={`desktop-icons${positioned ? ' is-positioned' : ''}`} aria-label="Desktop" ref={ref}>
      {desktopShortcuts.map((s) => {
        const c = cells.get(s.label);
        const dragging = drag?.moving && drag.label === s.label;
        const style = !positioned
          ? undefined
          : dragging
            ? { left: Math.round(drag.x), top: Math.round(drag.y), zIndex: 1 }
            : c && { left: PAD_X + c.col * CELL_W, top: PAD_Y + c.row * CELL_H };
        return (
          <li key={s.label} style={style}>
            <button
              className={`desktop-icon${selected === s.label ? ' is-selected' : ''}${dragging ? ' is-dragging' : ''}`}
              onPointerDown={(e) => onPointerDown(e, s)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => setDrag(null)}
              // XP opens on double-click. Phones get a single tap, and keyboard
              // activation (Enter/Space, which reports detail 0) opens too.
              onClick={(e) => !justDragged.current && (isMobile || e.detail === 0) && runShortcut(s)}
              onDoubleClick={() => !justDragged.current && !isMobile && runShortcut(s)}
            >
              <img src={s.icon} alt="" draggable={false} />
              <span>{s.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
