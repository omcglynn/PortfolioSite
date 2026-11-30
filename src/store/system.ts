import { create } from 'zustand';

/**
 * Whole-screen system states that sit above the desktop.
 *  - bsod: the blue screen easter egg
 *  - sessionDialog: the Log Off / Turn Off Computer dialog from the Start menu
 *  - screen: 'logged-off' shows the Welcome (login) screen; 'shutdown' the
 *    "safe to turn off" screen. The shell owns 'shutdown'; the login screen
 *    renders itself when screen === 'logged-off' and sets 'desktop' to log back in.
 */
interface SystemStore {
  bsod: boolean;
  setBsod: (on: boolean) => void;
  sessionDialog: 'logoff' | 'turnoff' | null;
  setSessionDialog: (d: 'logoff' | 'turnoff' | null) => void;
  screen: 'desktop' | 'logged-off' | 'shutdown';
  setScreen: (s: 'desktop' | 'logged-off' | 'shutdown') => void;
}

export const useSystem = create<SystemStore>()((set) => ({
  bsod: false,
  setBsod: (bsod) => set({ bsod }),
  sessionDialog: null,
  setSessionDialog: (sessionDialog) => set({ sessionDialog }),
  screen: 'desktop',
  setScreen: (screen) => set({ screen, sessionDialog: null }),
}));
