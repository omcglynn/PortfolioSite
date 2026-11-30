/** Pure Minesweeper rules, kept apart from the UI so they're easy to reason about. */

export type Mark = 'none' | 'flag' | 'question';
export interface Cell {
  mine: boolean;
  open: boolean;
  mark: Mark;
  /** Neighbouring mines. */
  n: number;
}
export type Status = 'new' | 'playing' | 'won' | 'lost';

export interface Level {
  id: 'beginner' | 'intermediate' | 'expert';
  label: string;
  rows: number;
  cols: number;
  mines: number;
}

export const LEVELS: Level[] = [
  { id: 'beginner', label: 'Beginner', rows: 9, cols: 9, mines: 10 },
  { id: 'intermediate', label: 'Intermediate', rows: 16, cols: 16, mines: 40 },
  { id: 'expert', label: 'Expert', rows: 16, cols: 30, mines: 99 },
];

export interface Game {
  level: Level;
  cells: Cell[];
  status: Status;
  /** Index of the mine that was clicked, when lost. */
  exploded: number | null;
}

export function newGame(level: Level): Game {
  const cells = Array.from({ length: level.rows * level.cols }, () => ({ mine: false, open: false, mark: 'none' as Mark, n: 0 }));
  return { level, cells, status: 'new', exploded: null };
}

export function neighbours(level: Level, i: number): number[] {
  const r = Math.floor(i / level.cols);
  const c = i % level.cols;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr;
      const cc = c + dc;
      if (rr >= 0 && rr < level.rows && cc >= 0 && cc < level.cols) out.push(rr * level.cols + cc);
    }
  return out;
}

/** Lay mines on the first click so it's never a mine (XP guarantees the same). */
function layMines(g: Game, safe: number, rand: () => number): Cell[] {
  const { level } = g;
  const cells = g.cells.map((c) => ({ ...c, mine: false, n: 0 }));
  const pool = cells.map((_, i) => i).filter((i) => i !== safe);
  for (let k = 0; k < level.mines; k++) {
    const j = k + Math.floor(rand() * (pool.length - k));
    [pool[k], pool[j]] = [pool[j], pool[k]];
    cells[pool[k]].mine = true;
  }
  cells.forEach((c, i) => (c.n = neighbours(level, i).filter((j) => cells[j].mine).length));
  return cells;
}

function checkWin(g: Game): Game {
  const won = g.cells.every((c) => c.mine || c.open);
  if (!won) return g;
  // XP flags every remaining mine for you when you win.
  return { ...g, status: 'won', cells: g.cells.map((c) => (c.mine ? { ...c, mark: 'flag' } : c)) };
}

function lose(g: Game, at: number): Game {
  return { ...g, status: 'lost', exploded: at };
}

/** Open a cell (flood-filling blanks). Returns the same game if nothing changes. */
export function reveal(g: Game, i: number, rand: () => number = Math.random): Game {
  if (g.status === 'won' || g.status === 'lost') return g;
  let cells = g.cells;
  if (g.status === 'new') cells = layMines(g, i, rand);
  const start = cells[i];
  if (start.open || start.mark === 'flag') return g;
  cells = cells.map((c) => ({ ...c }));
  const next: Game = { ...g, cells, status: 'playing' };
  if (cells[i].mine) {
    cells[i].open = true;
    return lose(next, i);
  }
  const stack = [i];
  while (stack.length) {
    const k = stack.pop()!;
    const c = cells[k];
    if (c.open || c.mark === 'flag') continue;
    c.open = true;
    c.mark = 'none';
    if (c.n === 0) stack.push(...neighbours(g.level, k).filter((j) => !cells[j].open));
  }
  return checkWin(next);
}

/** Middle-click / both-buttons on an open number: open its neighbours once enough flags are placed. */
export function chord(g: Game, i: number): Game {
  if (g.status !== 'playing') return g;
  const c = g.cells[i];
  if (!c.open || c.n === 0) return g;
  const around = neighbours(g.level, i);
  const flags = around.filter((j) => g.cells[j].mark === 'flag').length;
  if (flags !== c.n) return g;
  let next = g;
  for (const j of around) {
    const cell = next.cells[j];
    if (cell.open || cell.mark === 'flag') continue;
    if (cell.mine) return lose({ ...next, cells: next.cells.map((x, k) => (k === j ? { ...x, open: true } : x)) }, j);
    next = reveal(next, j);
  }
  return next;
}

/** Right click cycles flag -> question mark (if marks are on) -> none. */
export function cycleMark(g: Game, i: number, marks: boolean): Game {
  if (g.status === 'won' || g.status === 'lost') return g;
  const c = g.cells[i];
  if (c.open) return g;
  const mark: Mark = c.mark === 'none' ? 'flag' : c.mark === 'flag' && marks ? 'question' : 'none';
  return { ...g, cells: g.cells.map((x, k) => (k === i ? { ...x, mark } : x)) };
}

export const flagsPlaced = (g: Game) => g.cells.filter((c) => c.mark === 'flag').length;
