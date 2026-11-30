import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const TASKBAR_HEIGHT = 30;

export interface WindowState {
  /** Unique per open window. Re-opening the same id focuses the existing window. */
  id: string;
  appId: string;
  title: string;
  icon: string;
  args?: Record<string, string>;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

export interface OpenRequest {
  id: string;
  appId: string;
  title: string;
  icon: string;
  args?: Record<string, string>;
  width: number;
  height: number;
  maximized?: boolean;
  /** Where to put a new window, instead of the usual cascade. */
  position?: { x: number; y: number };
}

interface WindowStore {
  windows: WindowState[];
  nextZ: number;
  /** True after a click on the empty desktop: XP then shows every window as inactive. */
  desktopFocused: boolean;
  deactivateAll: () => void;
  open: (req: OpenRequest) => void;
  close: (id: string) => void;
  focus: (id: string) => void;
  minimize: (id: string) => void;
  toggleMaximize: (id: string) => void;
  /** Taskbar button behaviour: focus, or minimize if already focused, or restore if minimized. */
  toggleFromTaskbar: (id: string) => void;
  setBounds: (id: string, bounds: Partial<Pick<WindowState, 'x' | 'y' | 'width' | 'height'>>) => void;
  setTitle: (id: string, title: string) => void;
  /** Move a taskbar button: `id` takes the slot currently held by `beforeId`. */
  reorder: (id: string, beforeId: string) => void;
}

/** The focused window is the top-most one that isn't minimized, unless the desktop has focus. */
export function activeWindowId(windows: WindowState[], desktopFocused = false): string | undefined {
  if (desktopFocused) return undefined;
  let top: WindowState | undefined;
  for (const w of windows) if (!w.minimized && (!top || w.z > top.z)) top = w;
  return top?.id;
}

function placement(count: number, width: number, height: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight - TASKBAR_HEIGHT;
  const w = Math.min(width, vw - 16);
  const h = Math.min(height, vh - 16);
  // Cascade new windows like XP does, wrapping before they fall off screen.
  const step = 28;
  const slots = Math.max(1, Math.floor(Math.min(vw - w, vh - h) / step));
  const n = count % slots;
  return { x: Math.max(0, 80 + n * step), y: Math.max(0, 24 + n * step), width: w, height: h };
}

export const useWindows = create<WindowStore>()(
  persist(
    (set, get) => ({
      windows: [],
      nextZ: 1,
      desktopFocused: false,
      deactivateAll: () => set({ desktopFocused: true }),

      open: (req) => {
        const existing = get().windows.find((w) => w.id === req.id);
        if (existing) {
          set((s) => ({
            desktopFocused: false,
            nextZ: s.nextZ + 1,
            windows: s.windows.map((w) =>
              w.id === req.id ? { ...w, args: req.args ?? w.args, minimized: false, z: s.nextZ } : w,
            ),
          }));
          return;
        }
        set((s) => ({
          desktopFocused: false,
          nextZ: s.nextZ + 1,
          windows: [
            ...s.windows,
            {
              id: req.id,
              appId: req.appId,
              title: req.title,
              icon: req.icon,
              args: req.args,
              ...placement(s.windows.length, req.width, req.height),
              ...req.position,
              z: s.nextZ,
              minimized: false,
              maximized: req.maximized ?? false,
            },
          ],
        }));
      },

      close: (id) => set((s) => ({ windows: s.windows.filter((w) => w.id !== id) })),

      focus: (id) => {
        const { windows, desktopFocused } = get();
        if (activeWindowId(windows, desktopFocused) === id) return;
        set((s) => ({
          desktopFocused: false,
          nextZ: s.nextZ + 1,
          windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: false, z: s.nextZ } : w)),
        }));
      },

      minimize: (id) =>
        set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, minimized: true } : w)) })),

      toggleMaximize: (id) =>
        set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, maximized: !w.maximized } : w)) })),

      toggleFromTaskbar: (id) => {
        const { windows, desktopFocused, minimize, focus } = get();
        if (activeWindowId(windows, desktopFocused) === id) minimize(id);
        else focus(id);
      },

      setBounds: (id, bounds) =>
        set((s) => ({ windows: s.windows.map((w) => (w.id === id ? { ...w, ...bounds } : w)) })),

      setTitle: (id, title) =>
        set((s) => ({ windows: s.windows.map((w) => (w.id === id && w.title !== title ? { ...w, title } : w)) })),

      reorder: (id, beforeId) =>
        set((s) => {
          const from = s.windows.findIndex((w) => w.id === id);
          const to = s.windows.findIndex((w) => w.id === beforeId);
          if (from < 0 || to < 0 || from === to) return s;
          const windows = [...s.windows];
          const [moved] = windows.splice(from, 1);
          windows.splice(to, 0, moved);
          return { windows };
        }),
    }),
    {
      name: 'xp-portfolio:windows',
      version: 1,
      partialize: (s) => ({ windows: s.windows, nextZ: s.nextZ }),
    },
  ),
);
