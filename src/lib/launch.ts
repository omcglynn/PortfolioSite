import { apps } from '../apps/registry';
import { useWindows } from '../store/windows';
import { isMobileNow } from './useIsMobile';

/** Open (or focus) an app window. Use this rather than calling the store directly. */
export function launch(appId: string, args?: Record<string, string>) {
  const app = apps[appId];
  if (!app) {
    console.warn(`Unknown app "${appId}"`);
    return;
  }
  const key = app.instanceKey ? args?.[app.instanceKey] : undefined;
  useWindows.getState().open({
    id: key ? `${appId}:${key}` : appId,
    appId,
    args,
    title: typeof app.title === 'function' ? app.title(args) : app.title,
    icon: typeof app.icon === 'function' ? app.icon(args) : app.icon,
    width: app.width,
    height: app.height,
    maximized: isMobileNow(),
  });
}

/** Desktop shortcuts and Start menu entries either launch an app or open a URL. */
export type Shortcut =
  | { label: string; icon: string; app: string; args?: Record<string, string> }
  | { label: string; icon: string; href: string };

export function runShortcut(s: Shortcut) {
  if ('href' in s) window.open(s.href, '_blank', 'noopener');
  else launch(s.app, s.args);
}
