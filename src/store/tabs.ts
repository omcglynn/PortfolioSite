import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DocTab {
  url: string;
  name: string;
  ext: string;
}

interface TabStore {
  tabs: DocTab[];
  active: string | null;
  open: (url: string, name?: string) => boolean;
  activate: (url: string) => void;
  /** Show another file in the active tab's place (Picture Viewer's previous/next). */
  replace: (url: string, name: string) => void;
  close: (url: string) => void;
}

/** A persisted set of open tabs, shared shape for DocViewer and Notepad. */
function createTabStore(key: string) {
  return create<TabStore>()(
    persist(
      (set, get) => ({
        tabs: [],
        active: null,
        /** Returns true if this opened a new tab. */
        open: (url, name) => {
          const isNew = !get().tabs.some((t) => t.url === url);
          if (isNew) {
            const file = name ?? decodeURIComponent(url.split(/[?#]/)[0].split('/').pop() ?? url);
            const tab = { url, name: file, ext: (file.split('.').pop() ?? '').toLowerCase() };
            set((s) => ({ tabs: [...s.tabs, tab], active: url }));
          } else set({ active: url });
          return isNew;
        },
        activate: (url) => set({ active: url }),
        replace: (url, name) =>
          set((s) => {
            // Already open elsewhere: just switch to it.
            if (s.tabs.some((t) => t.url === url)) return { active: url };
            const tab = { url, name, ext: (name.split('.').pop() ?? '').toLowerCase() };
            return { tabs: s.tabs.map((t) => (t.url === s.active ? tab : t)), active: url };
          }),
        close: (url) =>
          set((s) => {
            const i = s.tabs.findIndex((t) => t.url === url);
            const tabs = s.tabs.filter((t) => t.url !== url);
            const active = s.active === url ? (tabs[Math.max(0, i - 1)]?.url ?? null) : s.active;
            return { tabs, active };
          }),
      }),
      { name: key, version: 1 },
    ),
  );
}

export const useDocTabs = createTabStore('xp-portfolio:docviewer');
export const useNotepadTabs = createTabStore('xp-portfolio:notepad');
