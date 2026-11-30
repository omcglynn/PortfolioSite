import { useEffect, useRef, useState } from 'react';
import './menubar.css';

export interface MenuItem {
  label: string;
  /** Shortcut text shown on the right, e.g. "F2". */
  keys?: string;
  checked?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}
export type MenuEntry = MenuItem | 'separator';
export interface Menu {
  label: string;
  items: MenuEntry[];
}

/**
 * XP menu bar with working dropdowns (the shell's ui/MenuBar is decorative).
 * Reuses the shell's .xp-menubar look. Mousedown opens a menu; while one is open, hovering another
 * title switches to it; clicking an item, clicking outside or Esc closes.
 */
export function MenuBar({ menus }: { menus: Menu[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open === null) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="xp-menubar app-menubar" role="menubar" ref={ref}>
      {menus.map((m, i) => (
        <div
          key={m.label}
          role="menuitem"
          aria-haspopup="menu"
          aria-expanded={open === i}
          className={`xp-menubar-item${open === i ? ' is-open' : ''}`}
          onMouseDown={(e) => {
            if (e.button !== 0) return;
            setOpen(open === i ? null : i);
          }}
          onMouseEnter={() => open !== null && setOpen(i)}
        >
          {m.label}
          {open === i && (
            <div className="app-menu" role="menu" onMouseDown={(e) => e.stopPropagation()}>
              {m.items.map((it, j) =>
                it === 'separator' ? (
                  <div key={j} className="app-menu-sep" />
                ) : (
                  <div
                    key={it.label}
                    role="menuitem"
                    aria-disabled={it.disabled || undefined}
                    className={`app-menu-row${it.disabled ? ' is-disabled' : ''}`}
                    onClick={() => {
                      if (it.disabled) return;
                      setOpen(null);
                      it.onSelect?.();
                    }}
                  >
                    <span className={it.checked ? 'app-menu-check' : ''} />
                    <span>{it.label}</span>
                    <span className="app-menu-key">{it.keys}</span>
                    <span />
                  </div>
                ),
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
