import type { Shortcut } from '../lib/launch';
import { projects } from './projects';
import { profile } from './profile';

const projectShortcuts: Shortcut[] = projects.map((p) => ({
  label: p.name,
  icon: p.icon,
  app: 'project',
  args: { project: p.id },
}));

/** Icons on the desktop, top to bottom then left to right. */
export const desktopShortcuts: Shortcut[] = [
  { label: 'About Owen', icon: '/assets/images/icons/about-me.png', app: 'about' },
  ...projectShortcuts,
];

/** Left (white) column of the Start menu. */
export const startMenuPinned: Shortcut[] = [
  { label: 'About Owen', icon: '/assets/images/icons/about-me.png', app: 'about' },
  ...projectShortcuts,
];

/** Right (blue) column of the Start menu. */
export const startMenuPlaces: Shortcut[] = [
  { label: 'GitHub', icon: '/assets/images/icons/network-places.png', href: profile.links.github },
  { label: 'LinkedIn', icon: '/assets/images/icons/network-places.png', href: profile.links.linkedin },
  { label: 'My Resume', icon: '/assets/images/icons/my-documents.png', href: profile.resume },
];
