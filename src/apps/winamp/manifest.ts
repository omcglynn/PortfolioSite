import { defineApp } from '../types';

export default defineApp({
  id: 'winamp',
  title: 'Winamp',
  icon: '/assets/images/icons/winamp.png',
  load: () => import('./Winamp'),
  width: 275,
  height: 348,
  frameless: true,
  shortcuts: [
    { place: 'desktop', order: 130, label: 'Winamp' },
    { place: 'start-programs', order: 30, label: 'Winamp' },
  ],
});
