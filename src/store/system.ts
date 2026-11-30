import { create } from 'zustand';

interface SystemStore {
  bsod: boolean;
  setBsod: (on: boolean) => void;
}

/** Whole-screen system states that sit above the desktop. */
export const useSystem = create<SystemStore>()((set) => ({
  bsod: false,
  setBsod: (bsod) => set({ bsod }),
}));
