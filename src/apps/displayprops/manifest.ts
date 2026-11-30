import { defineApp } from '../types';

/** Opened from the desktop's right-click menu (Properties). */
export default defineApp({
  id: 'displayprops',
  title: 'Display Properties',
  icon: '/assets/images/icons/my-computer.png',
  load: () => import('./DisplayProperties').then((m) => ({ default: m.DisplayProperties })),
  width: 404,
  height: 470,
  resizable: false,
});
