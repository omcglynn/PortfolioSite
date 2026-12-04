import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AppProps } from '../types';
import { MenuBar, type Menu } from '../shared/MenuBar';
import { useWindows } from '../../store/windows';
import { useIsMobile } from '../../lib/useIsMobile';
import { showDialog } from '../../store/dialog';
import { emit } from '../../lib/events';
import { LEVELS, chord, cycleMark, flagsPlaced, newGame, reveal, type Game, type Level } from './game';
import './minesweeper.css';

const IMG = '/assets/images/minesweeper';
const PREFS_KEY = 'xp-portfolio:minesweeper';

interface Prefs {
  level: Level['id'];
  marks: boolean;
  best: Partial<Record<Level['id'], number>>;
}

function loadPrefs(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}');
    return { level: p.level ?? 'beginner', marks: p.marks ?? true, best: p.best ?? {} };
  } catch {
    return { level: 'beginner', marks: true, best: {} };
  }
}

function savePrefs(p: Prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    /* storage blocked: preferences just don't persist */
  }
}

/** Three-digit red LED counter, clamped like XP's (-99..999). */
function Led({ value }: { value: number }) {
  const v = Math.max(-99, Math.min(999, value));
  const s = v < 0 ? `-${String(-v).padStart(2, '0')}` : String(v).padStart(3, '0');
  return (
    <div className="mine-led" aria-label={String(v)}>
      {[...s].map((ch, i) => (
        <img key={i} src={`${IMG}/digit${ch}.png`} alt="" draggable={false} />
      ))}
    </div>
  );
}

export default function Minesweeper({ windowId }: AppProps) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const level = LEVELS.find((l) => l.id === prefs.level) ?? LEVELS[0];
  const [game, setGame] = useState<Game>(() => newGame(level));
  const [seconds, setSeconds] = useState(0);
  const [pressing, setPressing] = useState(false);
  const [facePressed, setFacePressed] = useState(false);
  /** Which mouse buttons are held over the board (left=1, right=2, middle=4). */
  const buttons = useRef(0);
  const startedAt = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  // Phones have no right click: a toggle switches taps between opening and flagging.
  const [flagMode, setFlagMode] = useState(false);

  const updatePrefs = (p: Partial<Prefs>) =>
    setPrefs((prev) => {
      const next = { ...prev, ...p };
      savePrefs(next);
      return next;
    });

  const restart = useCallback((l: Level = level) => {
    setGame(newGame(l));
    setSeconds(0);
    startedAt.current = null;
  }, [level]);

  // Timer: starts on the first opened cell, stops on win or loss.
  useEffect(() => {
    if (game.status !== 'playing') return;
    if (startedAt.current === null) {
      startedAt.current = Date.now();
      setSeconds(1);
    }
    const t = setInterval(() => setSeconds(Math.min(999, 1 + Math.floor((Date.now() - startedAt.current!) / 1000))), 250);
    return () => clearInterval(t);
  }, [game.status]);

  // Win: record best time and tell the quest (the eggs code plays the tada).
  useEffect(() => {
    if (game.status !== 'won') return;
    emit('minesweeper:won', { difficulty: level.id, seconds });
    const best = prefs.best[level.id];
    if (best === undefined || seconds < best) {
      updatePrefs({ best: { ...prefs.best, [level.id]: seconds } });
      showDialog({
        title: 'Minesweeper',
        kind: 'success',
        message: `You have the fastest time for ${level.label.toLowerCase()} level: ${seconds} seconds.`,
      });
    }
    // Only when the status flips to won.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.status]);

  // F2 starts a new game while this window is focused (XP's accelerator).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'F2') return;
      const ws = useWindows.getState().windows.filter((w) => !w.minimized);
      const top = ws.reduce<(typeof ws)[number] | undefined>((a, w) => (!a || w.z > a.z ? w : a), undefined);
      if (top?.id === windowId) {
        e.preventDefault();
        restart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [restart, windowId]);

  // Size the window to the board, like the real (non-resizable) Minesweeper.
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || isMobile) return;
    const frame = root.closest('.xp-window-frame') as HTMLElement | null;
    const body = root.parentElement;
    if (!frame || !body) return;
    const extraW = frame.offsetWidth - body.clientWidth;
    const extraH = frame.offsetHeight - body.clientHeight;
    // Natural size of the content (the root itself stretches to fill the window).
    const content = [...root.children] as HTMLElement[];
    const width = root.querySelector<HTMLElement>('.mine-frame')!.offsetWidth;
    const height = content.reduce((h, el) => h + el.offsetHeight, 0);
    useWindows.getState().setBounds(windowId, { width: width + extraW, height: height + extraH });
    // Re-measure when the board size changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id, isMobile, windowId]);

  // Phones: blow the 16px board up to fill the screen, so cells are finger-sized.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const frame = root?.querySelector<HTMLElement>('.mine-frame');
    if (!root || !frame) return;
    frame.style.zoom = '';
    if (!isMobile) return;
    const fit = () => {
      frame.style.zoom = '';
      const room = Math.min((root.clientWidth - 12) / frame.offsetWidth, (root.clientHeight - 64) / frame.offsetHeight);
      frame.style.zoom = String(Math.max(1, Math.min(3, Math.floor(room * 4) / 4)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    return () => ro.disconnect();
  }, [level.id, isMobile]);

  const chooseLevel = (l: Level) => {
    updatePrefs({ level: l.id });
    restart(l);
  };

  const menus: Menu[] = [
    {
      label: 'Game',
      items: [
        { label: 'New', keys: 'F2', onSelect: () => restart() },
        'separator',
        ...LEVELS.map((l) => ({ label: l.label, checked: l.id === level.id, onSelect: () => chooseLevel(l) })),
        { label: 'Custom...', disabled: true },
        'separator',
        { label: 'Marks (?)', checked: prefs.marks, onSelect: () => updatePrefs({ marks: !prefs.marks }) },
        { label: 'Color', checked: true, disabled: true },
        { label: 'Sound', disabled: true },
        'separator',
        {
          label: 'Best Times...',
          onSelect: () =>
            showDialog({
              title: 'Fastest Mine Sweepers',
              kind: 'info',
              message: LEVELS.map((l) => `${l.label}: ${prefs.best[l.id] !== undefined ? `${prefs.best[l.id]} seconds` : '999 seconds'}  Anonymous`).join('\n'),
            }),
        },
        'separator',
        { label: 'Exit', onSelect: () => useWindows.getState().close(windowId) },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'Contents', keys: 'F1', disabled: true },
        { label: 'Search for Help on...', disabled: true },
        { label: 'Using Help', disabled: true },
        'separator',
        {
          label: 'About Minesweeper...',
          onSelect: () =>
            showDialog({
              title: 'About Minesweeper',
              kind: 'info',
              message: 'Minesweeper\nby Robert Donner and Curt Johnson\n\nRebuilt for this site by Owen McGlynn.',
            }),
        },
      ],
    },
  ];

  const over = game.status === 'won' || game.status === 'lost';
  const face = facePressed ? 'smile' : game.status === 'lost' ? 'dead' : game.status === 'won' ? 'win' : pressing ? 'ohh' : 'smile';

  const cellImage = (i: number) => {
    const c = game.cells[i];
    if (c.open) {
      if (c.mine) return i === game.exploded ? 'mine-death' : 'mine-ceil';
      return c.n ? `open${c.n}` : null;
    }
    if (game.status === 'lost') {
      if (c.mine && c.mark !== 'flag') return 'mine-ceil';
      if (!c.mine && c.mark === 'flag') return 'misflagged';
    }
    if (c.mark === 'flag') return 'flag';
    if (c.mark === 'question') return 'question';
    return null;
  };

  const isRevealedLook = (i: number) => {
    const c = game.cells[i];
    if (c.open) return true;
    // On loss, unflagged mines and wrong flags show on sunken cells.
    return game.status === 'lost' && ((c.mine && c.mark !== 'flag') || (!c.mine && c.mark === 'flag'));
  };

  const onCellDown = (e: React.MouseEvent) => {
    buttons.current = e.buttons;
    if (!over && (e.buttons & 1)) setPressing(true);
  };

  const onCellUp = (i: number, e: React.MouseEvent) => {
    const held = buttons.current;
    buttons.current = e.buttons;
    setPressing(false);
    if (over) return;
    const both = (held & 3) === 3 || e.button === 1;
    if (both) setGame((g) => chord(g, i));
    else if (e.button === 0) {
      if (isMobile && flagMode) setGame((g) => cycleMark(g, i, false));
      else if (isMobile && game.cells[i].open) setGame((g) => chord(g, i));
      else setGame((g) => reveal(g, i));
    }
  };

  return (
    <div className="minesweeper" ref={rootRef} onContextMenu={(e) => e.preventDefault()}>
      <MenuBar menus={menus} />
      <div className="mine-frame">
        <div className="mine-header">
          <Led value={level.mines - flagsPlaced(game)} />
          <button
            className={`mine-face${facePressed ? ' is-pressed' : ''}`}
            aria-label="New game"
            onMouseDown={() => setFacePressed(true)}
            onMouseLeave={() => setFacePressed(false)}
            onMouseUp={() => {
              if (facePressed) restart();
              setFacePressed(false);
            }}
          >
            <img src={`${IMG}/${face}.png`} alt="" draggable={false} />
          </button>
          <Led value={seconds} />
        </div>
        <div
          className="mine-board"
          style={{ gridTemplateColumns: `repeat(${level.cols}, 16px)` }}
          onMouseLeave={() => setPressing(false)}
        >
          {game.cells.map((_, i) => {
            const img = cellImage(i);
            return (
              <div
                key={i}
                className={`mine-cell${isRevealedLook(i) ? ' is-open' : ''}`}
                onMouseDown={onCellDown}
                onMouseUp={(e) => onCellUp(i, e)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  if ((buttons.current & 1) === 0) setGame((g) => cycleMark(g, i, prefs.marks));
                }}
              >
                {img && <img src={`${IMG}/${img}.png`} alt="" draggable={false} />}
              </div>
            );
          })}
        </div>
      </div>
      {isMobile && (
        <div className="mine-flagmode">
          <input id={`${windowId}-flagmode`} type="checkbox" checked={flagMode} onChange={(e) => setFlagMode(e.target.checked)} />
          <label htmlFor={`${windowId}-flagmode`}>Tap to place flags</label>
        </div>
      )}
    </div>
  );
}
