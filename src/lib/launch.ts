import { apps } from '../apps/registry';
import { useWindows } from '../store/windows';
import { useQuest } from '../store/quest';
import { useDocTabs, useNotepadTabs } from '../store/tabs';
import { useSystem } from '../store/system';
import { TEXT_EXTS } from './fileSystem';
import { isMobileNow } from './useIsMobile';

/** Open (or focus) an app window. Use this rather than calling the store directly. */
export function launch(appId: string, args?: Record<string, string>, position?: { x: number; y: number }) {
  const app = apps[appId];
  if (!app) {
    console.warn(`Unknown app "${appId}"`);
    return;
  }
  const key = app.instanceKey ? args?.[app.instanceKey] : undefined;
  const id = key ? `${appId}:${key}` : appId;
  useWindows.getState().open({
    id,
    appId,
    args,
    title: typeof app.title === 'function' ? app.title(args) : app.title,
    icon: typeof app.icon === 'function' ? app.icon(args) : app.icon,
    width: app.width,
    height: app.height,
    maximized: isMobileNow(),
    position,
  });
  useQuest.getState().markOpened(id);
}

/** Open a file from /assets in the program XP would use for it. */
export function openFile(url: string, name?: string) {
  const ext = ((name ?? url.split(/[?#]/)[0]).split('.').pop() ?? '').toLowerCase();
  if (TEXT_EXTS.includes(ext)) {
    useNotepadTabs.getState().open(url, name);
    launch('notepad');
  } else {
    if (useDocTabs.getState().open(url, name)) useQuest.getState().mark('docviewerFile');
    launch('docviewer');
  }
}

/** Desktop shortcuts and Start menu entries launch an app, open a file or URL, or run a system action. */
export type Shortcut = { label: string; icon: string; subtitle?: string } & (
  | { app: string; args?: Record<string, string> }
  | { href: string }
  | { file: string }
  | { action: 'bsod' }
);

export function runShortcut(s: Shortcut) {
  if ('href' in s) window.open(s.href, '_blank', 'noopener');
  else if ('file' in s) openFile(s.file);
  else if ('action' in s) {
    useSystem.getState().setBsod(true);
    useQuest.getState().mark('bsod');
  } else launch(s.app, s.args);
}
