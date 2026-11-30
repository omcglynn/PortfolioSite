import { create } from 'zustand';

/** Transient easter-egg state (not persisted). */
interface EggsStore {
  bonziWalking: boolean;
  setBonziWalking: (v: boolean) => void;
}

export const useEggs = create<EggsStore>()((set) => ({
  bonziWalking: false,
  setBonziWalking: (bonziWalking) => set({ bonziWalking }),
}));
