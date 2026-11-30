import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** A desktop grid cell. Columns count from the left edge, rows from the top. */
export interface Cell {
  col: number;
  row: number;
}

/**
 * Where the visitor has dragged desktop icons, keyed by shortcut label.
 * Icons without an entry use the default grouped layout (see lib/desktopLayout.ts).
 */
interface IconStore {
  moved: Record<string, Cell>;
  /**
   * Pin the whole current layout with `changes` applied, so moving one icon
   * never makes the others re-flow into the space it left.
   */
  move: (layout: Map<string, Cell>, changes: Record<string, Cell>) => void;
  /** Back to the default layout, e.g. from Arrange Icons By. */
  reset: () => void;
}

export const useIcons = create<IconStore>()(
  persist(
    (set) => ({
      moved: {},
      move: (layout, changes) => set({ moved: { ...Object.fromEntries(layout), ...changes } }),
      reset: () => set({ moved: {} }),
    }),
    { name: 'xp-portfolio:icons', version: 1 },
  ),
);
