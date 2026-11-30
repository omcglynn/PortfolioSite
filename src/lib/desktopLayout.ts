import type { Shortcut } from './launch';
import type { Cell } from '../store/icons';

/** XP's default desktop grid spacing for 32px icons. */
export const CELL_W = 76;
export const CELL_H = 72;
export const PAD_X = 4;
export const PAD_Y = 8;

const SYSTEM_APPS = new Set(['quest', 'explorer', 'recyclebin', 'about', 'contact']);

/**
 * Which group an icon belongs to. System folders (with About and Contact) fill
 * the first column, programs the next, and projects the columns right beside them.
 */
export function iconGroup(s: Shortcut): 'system' | 'programs' | 'projects' {
  if ('app' in s && s.app === 'project') return 'projects';
  if (('app' in s && SYSTEM_APPS.has(s.app)) || ('action' in s && s.action === 'bsod')) return 'system';
  return 'programs';
}

export function gridSize(width: number, height: number) {
  return {
    cols: Math.max(1, Math.floor((width - PAD_X) / CELL_W)),
    rows: Math.max(1, Math.floor((height - PAD_Y) / CELL_H)),
  };
}

const PROJECT_ROWS = 6;
/** Desktop order of projects (owen's pick). Projects not listed follow, newest first. */
const PROJECT_ORDER = ['betabreak', 'storme', 'neuralnet', 'cyberpaper', 'ontrack', 'chatgraph', 'storytolds'];
const projectRank = (s: Shortcut) => {
  const id = 'args' in s ? s.args?.project : undefined;
  const i = id ? PROJECT_ORDER.indexOf(id) : -1;
  return i < 0 ? PROJECT_ORDER.length : i;
};

const key = (c: Cell) => `${c.col},${c.row}`;

/**
 * Cell for every icon: the visitor's moved icons stay where they were dropped
 * (clamped to the screen), and the rest fill their group's columns around them.
 */
export function layoutIcons(
  shortcuts: Shortcut[],
  moved: Record<string, Cell>,
  cols: number,
  rows: number,
): Map<string, Cell> {
  const cells = new Map<string, Cell>();
  const taken = new Set<string>();
  const clamp = (c: Cell) => ({ col: Math.min(Math.max(c.col, 0), cols - 1), row: Math.min(Math.max(c.row, 0), rows - 1) });

  for (const s of shortcuts) {
    const m = moved[s.label];
    if (!m) continue;
    const c = clamp(m);
    if (taken.has(key(c))) continue; // two saved icons on one cell after a resize: re-flow the second
    cells.set(s.label, c);
    taken.add(key(c));
  }

  // Fill a group down each column, starting a new column per group.
  const place = (items: Shortcut[], startCol: number, maxRows = rows) => {
    const step = 1;
    let col = startCol;
    let row = 0;
    let placed = false;
    for (const s of items) {
      if (cells.has(s.label)) continue;
      placed = true;
      while (taken.has(key({ col, row })) && col >= 0 && col < cols) {
        row++;
        if (row >= Math.min(maxRows, rows)) {
          row = 0;
          col += step;
        }
      }
      const c = clamp({ col, row });
      cells.set(s.label, c);
      taken.add(key(c));
    }
    return placed ? col + step : startCol;
  };

  const by = (g: ReturnType<typeof iconGroup>) => shortcuts.filter((s) => iconGroup(s) === g);
  // owen's chosen layout: oldest projects first, six to a column.
  const projects = by('projects').sort((a, b) => projectRank(a) - projectRank(b));
  const afterSystem = place(by('system'), 0);
  const afterPrograms = place(by('programs'), afterSystem);
  place(projects, afterPrograms, PROJECT_ROWS);
  return cells;
}
