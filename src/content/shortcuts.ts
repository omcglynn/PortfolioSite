import type { Shortcut } from '../lib/launch';
import { projects } from './projects';
import { profile } from './profile';

const icon = (name: string) => `/assets/images/icons/${name}.png`;

const projectShortcuts: Shortcut[] = projects.map((p) => ({
  label: p.name,
  icon: p.icon,
  app: 'project',
  args: { project: p.id },
}));

const myComputer: Shortcut = { label: 'My Computer', icon: icon('my-computer'), app: 'quest' };
const myDocuments: Shortcut = { label: 'My Documents', icon: icon('my-documents'), app: 'explorer', args: { path: '' } };
const networkPlaces: Shortcut = { label: 'My Network Places', icon: icon('network-places'), action: 'bsod' };
const about: Shortcut = { label: 'About Owen', icon: icon('about-me'), app: 'about' };
const contact: Shortcut = { label: 'Contact Me', icon: icon('contact'), app: 'contact' };

/** Icons on the desktop, top to bottom then left to right. */
export const desktopShortcuts: Shortcut[] = [
  myComputer,
  myDocuments,
  networkPlaces,
  { label: 'Recycle Bin', icon: icon('recycle-bin'), app: 'recyclebin' },
  { label: 'DocViewer', icon: icon('docViewer'), app: 'docviewer' },
  contact,
  { label: 'Notepad', icon: icon('txt'), app: 'notepad' },
  about,
  ...projectShortcuts,
];

/** Left (white) column of the Start menu. */
export const startMenuPinned: Shortcut[] = [about, ...projectShortcuts, contact];

/** Right (blue) column of the Start menu. */
export const startMenuPlaces: Shortcut[] = [
  myDocuments,
  { label: 'My Pictures', icon: icon('myPics'), app: 'explorer', args: { path: 'My Pictures' } },
  { label: 'My Music', icon: icon('myMusic'), app: 'explorer', args: { path: 'My Music' } },
  myComputer,
  networkPlaces,
  { label: 'My Resume', icon: icon('docViewer'), file: profile.resume },
  { label: 'GitHub', icon: icon('network-places'), href: profile.links.github },
  { label: 'LinkedIn', icon: icon('network-places'), href: profile.links.linkedin },
];
