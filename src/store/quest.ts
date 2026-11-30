import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { projects } from '../content/projects';

/** Every window that counts toward "Open all windows at least once". */
export const QUEST_WINDOWS = [
  'about',
  ...projects.map((p) => `project:${p.id}`),
  'contact',
  'notepad',
  'explorer',
  'recyclebin',
  'docviewer',
  'quest',
];
const PROJECT_WINDOWS = projects.map((p) => `project:${p.id}`);

export type QuestFlag = 'docviewerFile' | 'downloadResume' | 'reorderTaskbar' | 'bsod' | 'buddy';

interface QuestStore {
  opened: string[];
  flags: Partial<Record<QuestFlag, boolean>>;
  celebrated: boolean;
  markOpened: (windowId: string) => void;
  mark: (flag: QuestFlag) => void;
  setCelebrated: (v: boolean) => void;
  reset: () => void;
}

export const useQuest = create<QuestStore>()(
  persist(
    (set, get) => ({
      opened: [],
      flags: {},
      celebrated: false,
      markOpened: (id) => {
        if (QUEST_WINDOWS.includes(id) && !get().opened.includes(id)) set((s) => ({ opened: [...s.opened, id] }));
      },
      mark: (flag) => {
        if (!get().flags[flag]) set((s) => ({ flags: { ...s.flags, [flag]: true } }));
      },
      setCelebrated: (celebrated) => set({ celebrated }),
      reset: () => set({ opened: [], flags: {}, celebrated: false }),
    }),
    { name: 'xp-portfolio:quest', version: 1 },
  ),
);

export interface QuestItem {
  label: string;
  done: boolean;
  progress?: [number, number];
}

export function questItems(s: Pick<QuestStore, 'opened' | 'flags'>): QuestItem[] {
  const count = (ids: string[]) => ids.filter((id) => s.opened.includes(id)).length;
  const projectsSeen = count(PROJECT_WINDOWS);
  const windowsSeen = count(QUEST_WINDOWS);
  return [
    { label: 'View all projects', done: projectsSeen === PROJECT_WINDOWS.length, progress: [projectsSeen, PROJECT_WINDOWS.length] },
    { label: 'Open all windows at least once', done: windowsSeen === QUEST_WINDOWS.length, progress: [windowsSeen, QUEST_WINDOWS.length] },
    { label: 'Open a file in DocViewer', done: !!s.flags.docviewerFile },
    { label: 'Download my resume', done: !!s.flags.downloadResume },
    { label: 'Reorder the taskbar', done: !!s.flags.reorderTaskbar },
    { label: 'Trigger the BSOD', done: !!s.flags.bsod },
    { label: 'Find a Buddy', done: !!s.flags.buddy },
  ];
}
