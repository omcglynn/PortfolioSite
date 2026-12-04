import { create } from 'zustand';

/**
 * Hooks other features use to customise the desktop without editing shell
 * components: a wallpaper override and a right-click handler.
 */
interface DesktopStore {
  /** CSS background-image URL; null uses the default Bliss wallpaper. */
  wallpaper: string | null;
  setWallpaper: (url: string | null) => void;
  /** Called on right-click of the empty desktop (the browser menu is already suppressed). */
  onContextMenu: ((at: { clientX: number; clientY: number }) => void) | null;
  setContextMenuHandler: (fn: ((at: { clientX: number; clientY: number }) => void) | null) => void;
}

export const useDesktop = create<DesktopStore>()((set) => ({
  wallpaper: null,
  setWallpaper: (wallpaper) => set({ wallpaper }),
  onContextMenu: null,
  setContextMenuHandler: (onContextMenu) => set({ onContextMenu }),
}));
