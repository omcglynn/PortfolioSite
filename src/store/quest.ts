import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { projects } from '../content/projects';
import { eggOn, type EggName } from '../content/settings';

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

// Append-only: new flags go at the end.
export type QuestFlag =
  | 'docviewerFile'
  | 'downloadResume'
  | 'reorderTaskbar'
  | 'bsod'
  | 'buddy'
  | 'wallpaper'
  | 'mute'
  | 'cmd'
  | 'clause'
  | 'minesweeper'
  | 'bonziWalk';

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

export type QuestGroup = 'Explore' | 'Apps' | 'Secrets';
export const QUEST_GROUPS: QuestGroup[] = ['Explore', 'Apps', 'Secrets'];

export interface QuestItem {
  label: string;
  group: QuestGroup;
  done: boolean;
  progress?: [number, number];
  /** Secrets show this instead of the label until they're found. */
  hint?: string;
}

export function questItems(s: Pick<QuestStore, 'opened' | 'flags'>): QuestItem[] {
  const count = (ids: string[]) => ids.filter((id) => s.opened.includes(id)).length;
  const projectsSeen = count(PROJECT_WINDOWS);
  const windowsSeen = count(QUEST_WINDOWS);
  const f = s.flags;
  const items: (QuestItem & { egg?: EggName })[] = [
    { group: 'Explore', label: 'View all projects', done: projectsSeen === PROJECT_WINDOWS.length, progress: [projectsSeen, PROJECT_WINDOWS.length] },
    { group: 'Explore', label: 'Open all windows at least once', done: windowsSeen === QUEST_WINDOWS.length, progress: [windowsSeen, QUEST_WINDOWS.length] },
    { group: 'Explore', label: 'Open a file in DocViewer', done: !!f.docviewerFile },
    { group: 'Explore', label: 'Download my resume', done: !!f.downloadResume },
    { group: 'Explore', label: 'Reorder the taskbar', done: !!f.reorderTaskbar },
    { group: 'Explore', label: 'Change the wallpaper', done: !!f.wallpaper },
    { group: 'Explore', label: 'Mute the PC', done: !!f.mute },
    { group: 'Apps', label: 'Open Command Prompt', done: !!f.cmd },
    { group: 'Apps', label: 'Talk to Clause in CMD', done: !!f.clause },
    { group: 'Apps', label: 'Win a game of Minesweeper', done: !!f.minesweeper },
    { group: 'Secrets', label: 'Trigger the BSOD', done: !!f.bsod, egg: 'bsod', hint: 'My Network Places is not as stable as it looks.' },
    { group: 'Secrets', label: 'Find a Buddy', done: !!f.buddy, egg: 'bonziBuddy', hint: 'Someone got thrown in the Recycle Bin.' },
    { group: 'Secrets', label: "Take BonziBuddy for a walk", done: !!f.bonziWalk, egg: 'konamiBonziWalk', hint: 'Up, up, down, down... a classic cheat code wakes him.' },
  ];
  // Switched-off easter eggs drop out of the checklist.
  return items.filter(({ egg }) => !egg || eggOn(egg));
}
