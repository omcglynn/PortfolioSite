import type { Shortcut } from './launch';
import type { Cell } from '../store/icons';

/** XP's default desktop grid spacing for 32px icons. */
export const CELL_W = 76;
export const CELL_H = 72;
export const PAD_X = 4;
export const PAD_Y = 8;

const SYSTEM_APPS = new Set(['quest', 'explorer', 'recyclebin', 'about', 'contact']);

/**
 * Which group an icon belongs to. Projects come first, in the top-left columns where
 * visitors look first, then a blank column, then system folders (with About and
 * Contact), then programs.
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
  const place = (items: Shortcut[], startCol: number, step: 1 | -1) => {
    let col = startCol;
    let row = 0;
    let placed = false;
    for (const s of items) {
      if (cells.has(s.label)) continue;
      placed = true;
      while (taken.has(key({ col, row })) && col >= 0 && col < cols) {
        row++;
        if (row >= rows) {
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
  // The blank column after projects sets them apart from everything else.
  const afterProjects = place(by('projects'), 0, 1);
  const next = place(by('system'), afterProjects === 0 ? 0 : afterProjects + 1, 1);
  place(by('programs'), next, 1);
  return cells;
}
