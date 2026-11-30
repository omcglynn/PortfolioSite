import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { launch } from '../../lib/launch';
import { useDesktop } from '../../store/desktop';
import { useIcons } from '../../store/icons';

type Item =
  | { sep: true }
  | { label: string; disabled?: boolean; checked?: boolean; bold?: boolean; run?: () => void; sub?: Item[] };

const refresh = () => {
  // XP's Refresh redraws the icons with a brief blink.
  document.body.classList.add('is-refreshing');
  setTimeout(() => document.body.classList.remove('is-refreshing'), 120);
};

/** Arrange Icons By snaps dragged icons back to the default grouped layout. */
const arrange = () => {
  useIcons.getState().reset();
  refresh();
};

const ITEMS: Item[] = [
  {
    label: 'Arrange Icons By',
    sub: [
      { label: 'Name', run: arrange },
      { label: 'Size', run: arrange },
      { label: 'Type', run: arrange },
      { label: 'Modified', run: arrange },
      { sep: true },
      { label: 'Show in Groups', disabled: true },
      { label: 'Auto Arrange' },
      { label: 'Align to Grid', checked: true },
      { sep: true },
      { label: 'Show Desktop Icons', checked: true },
      { label: 'Lock Web Items on Desktop', disabled: true },
      { label: 'Run Desktop Cleanup Wizard', disabled: true },
    ],
  },
  { label: 'Refresh', run: refresh },
  { sep: true },
  { label: 'Paste', disabled: true },
  { label: 'Paste Shortcut', disabled: true },
  { sep: true },
  {
    label: 'New',
    sub: [
      { label: 'Folder', disabled: true },
      { label: 'Shortcut', disabled: true },
      { sep: true },
      { label: 'Text Document', run: () => launch('notepad') },
    ],
  },
  { sep: true },
  { label: 'Properties', run: () => launch('displayprops') },
];

/** Right-click on the desktop: XP's desktop menu. Properties opens Display Properties. */
export function DesktopContextMenu() {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);

  // The shell suppresses the browser menu on empty desktop space and calls this handler.
  useEffect(() => {
    useDesktop.getState().setContextMenuHandler((e) => setAt({ x: e.clientX, y: e.clientY }));
    return () => useDesktop.getState().setContextMenuHandler(null);
  }, []);

  useEffect(() => {
    if (!at) return;
    const close = () => setAt(null);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', key);
    window.addEventListener('blur', close);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', key);
      window.removeEventListener('blur', close);
      window.removeEventListener('resize', close);
    };
  }, [at]);

  if (!at) return null;
  return <Menu items={ITEMS} x={at.x} y={at.y} onDone={() => setAt(null)} />;
}

function Menu({ items, x, y, onDone, parentWidth }: { items: Item[]; x: number; y: number; onDone: () => void; parentWidth?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y });
  const [openSub, setOpenSub] = useState<number | null>(null);
  const [subAt, setSubAt] = useState<{ x: number; y: number; w: number } | null>(null);
  const timer = useRef<number>(undefined);

  // Clamp inside the viewport; submenus flip to the left of their parent if they'd overflow.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    let nx = x;
    if (nx + width > window.innerWidth) nx = parentWidth !== undefined ? x - parentWidth - width : window.innerWidth - width - 2;
    const ny = Math.min(y, window.innerHeight - height - 2);
    setPos({ x: Math.max(0, Math.round(nx)), y: Math.max(0, Math.round(ny)) });
  }, [x, y, parentWidth]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const hover = (i: number, row: HTMLElement, hasSub: boolean) => {
    clearTimeout(timer.current);
    // XP opens cascading menus on hover after a short delay.
    timer.current = window.setTimeout(() => {
      if (!hasSub) return setOpenSub(null);
      // Rows are display: contents, so measure a cell instead of the row itself.
      const r = (row.firstElementChild ?? row).getBoundingClientRect();
      const menu = ref.current!.getBoundingClientRect();
      setSubAt({ x: menu.right - 3, y: r.top - 3, w: menu.width - 6 });
      setOpenSub(i);
    }, 300);
  };

  return (
    <>
      <div
        ref={ref}
        className="xp-menu context-menu"
        role="menu"
        style={{ left: pos.x, top: pos.y }}
        onMouseDown={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
      >
        {items.map((item, i) =>
          'sep' in item ? (
            <div key={i} className="xp-menu-sep" role="separator" />
          ) : (
            <div
              key={item.label}
              role="menuitem"
              aria-disabled={item.disabled}
              aria-haspopup={item.sub ? 'menu' : undefined}
              className={`xp-menu-row${item.disabled ? ' is-disabled' : ''}${openSub === i ? ' is-open' : ''}${item.bold ? ' is-bold' : ''}`}
              onMouseEnter={(e) => hover(i, e.currentTarget, !!item.sub)}
              onClick={(e) => {
                if (item.disabled) return;
                if (item.sub) return hover(i, e.currentTarget, true);
                onDone();
                item.run?.();
              }}
            >
              <span className={item.checked ? 'xp-menu-check' : undefined} />
              <span>{item.label}</span>
              <span className={item.sub ? 'xp-menu-arrow' : undefined} />
            </div>
          ),
        )}
      </div>
      {openSub !== null && subAt && (
        <Menu
          items={(items[openSub] as { sub: Item[] }).sub}
          x={subAt.x}
          y={subAt.y}
          parentWidth={subAt.w}
          onDone={onDone}
        />
      )}
    </>
  );
}
