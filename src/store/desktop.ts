import { create } from 'zustand';
import type { MouseEvent } from 'react';

/**
 * Hooks other features use to customise the desktop without editing shell
 * components: a wallpaper override and a right-click handler.
 */
interface DesktopStore {
  /** CSS background-image URL; null uses the default Bliss wallpaper. */
  wallpaper: string | null;
  setWallpaper: (url: string | null) => void;
  /** Called on right-click of the empty desktop (the browser menu is already suppressed). */
  onContextMenu: ((e: MouseEvent) => void) | null;
  setContextMenuHandler: (fn: ((e: MouseEvent) => void) | null) => void;
}

export const useDesktop = create<DesktopStore>()((set) => ({
  wallpaper: null,
  setWallpaper: (wallpaper) => set({ wallpaper }),
  onContextMenu: null,
  setContextMenuHandler: (onContextMenu) => set({ onContextMenu }),
}));
