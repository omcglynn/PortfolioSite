import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { settings } from '../content/settings';

/** Per-visitor preferences set from the tray and Display Properties. Persisted in localStorage. */
interface SettingsStore {
  /** Tray volume icon. Every site sound (playSound, music players) must respect this. */
  muted: boolean;
  /** Tray volume slider, 0-100. */
  volume: number;
  /** Wallpaper id from src/content/wallpapers.ts. */
  wallpaper: string;
  setMuted: (muted: boolean) => void;
  setVolume: (volume: number) => void;
  setWallpaper: (id: string) => void;
}

export const useSettings = create<SettingsStore>()(
  persist(
    (set) => ({
      muted: false,
      volume: 80,
      wallpaper: settings.defaultWallpaper ?? 'bliss',
      setMuted: (muted) => set({ muted }),
      setVolume: (volume) => set({ volume }),
      setWallpaper: (wallpaper) => set({ wallpaper }),
    }),
    { name: 'xp-portfolio:settings', version: 1 },
  ),
);

/** For non-React code such as audio players: `if (isMuted()) return;` or subscribe via useSettings.subscribe. */
export const isMuted = () => useSettings.getState().muted;
