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
  move: (label: string, cell: Cell) => void;
  /** Back to the default layout, e.g. from Arrange Icons By. */
  reset: () => void;
}

export const useIcons = create<IconStore>()(
  persist(
    (set) => ({
      moved: {},
      move: (label, cell) => set((s) => ({ moved: { ...s.moved, [label]: cell } })),
      reset: () => set({ moved: {} }),
    }),
    { name: 'xp-portfolio:icons', version: 1 },
  ),
);
