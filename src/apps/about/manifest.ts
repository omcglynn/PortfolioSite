import { defineApp } from '../types';

export default defineApp({
  id: 'about',
  title: 'About Owen McGlynn',
  icon: '/assets/images/icons/about-me.png',
  load: () => import('./About').then((m) => ({ default: m.About })),
  width: 720,
  height: 560,
  shortcuts: [
    { place: 'desktop', order: 80, label: 'About Owen' },
    { place: 'start-pinned', order: 10, label: 'About Me', subtitle: 'Owen McGlynn' },
  ],
});
