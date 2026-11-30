import { defineApp } from '../types';

export default defineApp({
  id: 'quest',
  title: 'My Computer',
  icon: '/assets/images/icons/my-computer.png',
  load: () => import('./Quest').then((m) => ({ default: m.Quest })),
  width: 400,
  height: 480,
  shortcuts: [
    { place: 'desktop', order: 10, label: 'My Computer' },
    { place: 'start-places', order: 40, label: 'My Computer' },
  ],
});
