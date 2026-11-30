import type { ComponentType } from 'react';

export interface AppProps {
  windowId: string;
  args?: Record<string, string>;
}

type Args = Record<string, string>;

/** Where a shortcut to an app appears. Lower `order` comes first. */
export interface AppShortcut {
  place: 'desktop' | 'start-pinned' | 'start-programs' | 'start-places';
  order: number;
  label: string;
  icon?: string;
  /** Grey second line under pinned Start menu items, e.g. "Internet Explorer". */
  subtitle?: string;
  args?: Args;
}

/**
 * One app = one folder in src/apps/<id>/ with a manifest.ts that default-exports
 * defineApp({...}). The registry discovers manifests automatically, so adding an
 * app never touches a shared file.
 */
export interface AppDef {
  id: string;
  title: string | ((args?: Args) => string);
  /** 16px-friendly icon for the title bar and taskbar. */
  icon: string | ((args?: Args) => string);
  /** Lazy import of the app's component; it's only downloaded when the app first opens. */
  load: () => Promise<{ default: ComponentType<AppProps> }>;
  width: number;
  height: number;
  /** Which arg makes a window distinct. Without it, the app is single-instance. */
  instanceKey?: string;
  /** Defaults to true. Fixed-size apps (Minesweeper, dialogs) set false; Maximize then shows disabled. */
  resizable?: boolean;
  /**
   * Skinned apps that draw their own chrome (Winamp). The shell renders no frame or
   * title bar; the app closes/minimizes itself through the windows store.
   */
  frameless?: boolean;
  shortcuts?: AppShortcut[];
}

export const defineApp = (def: AppDef) => def;
