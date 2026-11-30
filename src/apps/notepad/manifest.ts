import { defineApp } from '../types';

export default defineApp({
  id: 'notepad',
  title: 'Notepad',
  icon: '/assets/images/icons/txt.png',
  load: () => import('./Notepad').then((m) => ({ default: m.Notepad })),
  width: 520,
  height: 380,
  shortcuts: [
    { place: 'desktop', order: 70, label: 'Notepad' },
    { place: 'start-programs', order: 60, label: 'Notepad' },
  ],
});
