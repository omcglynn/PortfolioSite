import type { Shortcut } from '../lib/launch';
import type { AppShortcut } from '../apps/types';
import { apps } from '../apps/registry';
import { profile } from './profile';
import { eggOn } from './settings';
import cms from './cms.json';

/*
 * Desktop icons and Start menu entries. App shortcuts come from each app's
 * manifest (src/apps/<id>/manifest.ts); the ones below aren't apps.
 */

const icon = (name: string) => `/assets/images/icons/${name}.png`;

type Placed = Shortcut & { place: AppShortcut['place']; order: number };

/** Links edited in Sanity (Start menu or desktop), after the built-in places. */
const links = cms.links as { label: string; url: string; place: 'desktop' | 'start-places'; icon: string }[];

const extras: Placed[] = [
  ...(eggOn('bsod')
    ? [
        { place: 'desktop', order: 30, label: 'My Network Places', icon: icon('network-places'), action: 'bsod' } as const,
        { place: 'start-places', order: 50, label: 'My Network Places', icon: icon('network-places'), action: 'bsod' } as const,
      ]
    : []),
  { place: 'start-places', order: 60, label: 'My Resume', icon: icon('docViewer'), file: profile.resume },
  ...links.map((l, i): Placed => ({ place: l.place, order: (l.place === 'desktop' ? 150 : 70) + i * 10, label: l.label, icon: l.icon, href: l.url })),
];

const fromApps: Placed[] = Object.values(apps).flatMap((app) =>
  (app.shortcuts ?? []).map((s) => ({
    place: s.place,
    order: s.order,
    label: s.label,
    subtitle: s.subtitle,
    icon: s.icon ?? (typeof app.icon === 'function' ? app.icon(s.args) : app.icon),
    app: app.id,
    args: s.args,
  })),
);

const all = [...fromApps, ...extras].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
const at = (place: AppShortcut['place']): Shortcut[] => all.filter((s) => s.place === place);

/** Icons on the desktop, top to bottom then left to right. */
export const desktopShortcuts = at('desktop');
/** Bold items at the top of the Start menu's white column. */
export const startMenuPinned = at('start-pinned');
/** Programs listed in the Start menu's white column and under All Programs. */
export const startMenuPrograms = at('start-programs');
/** Right (blue) column of the Start menu. */
export const startMenuPlaces = at('start-places');
