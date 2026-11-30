import cms from './cms.json';

export type EggName = 'loginScreen' | 'bsod' | 'bonziBuddy' | 'konamiBonziWalk' | 'minesweeperTada' | 'trayBalloon';

/** Sanity's Site Settings. Title, description and share image go into index.html (vite.config.ts). */
export interface Settings {
  title: string;
  description?: string;
  shareImage?: string;
  /** Wallpaper id a first-time visitor sees. */
  defaultWallpaper?: string;
  /** The one tray balloon shown per visit; null for none. */
  balloon: { title: string; body: string } | null;
  eggs: Partial<Record<EggName, boolean>>;
}

export const settings = cms.settings as Settings;

/** Easter eggs are on unless Site Settings switches them off. */
export const eggOn = (name: EggName) => settings.eggs[name] !== false;
