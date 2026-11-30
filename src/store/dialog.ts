import { create } from 'zustand';

export type DialogKind = 'info' | 'error' | 'warning' | 'success';

export interface DialogState {
  title: string;
  message: string;
  kind: DialogKind;
}

interface DialogStore {
  dialog: DialogState | null;
  show: (d: DialogState) => void;
  dismiss: () => void;
}

/** One XP-style message box at a time, like MessageBox(). */
export const useDialog = create<DialogStore>()((set) => ({
  dialog: null,
  show: (dialog) => set({ dialog }),
  dismiss: () => set({ dialog: null }),
}));

export const showDialog = (d: DialogState) => useDialog.getState().show(d);
