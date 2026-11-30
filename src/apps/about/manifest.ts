import { defineApp } from '../types';

export default defineApp({
  id: 'about',
  title: 'Welcome - Owen McGlynn',
  icon: '/assets/images/icons/about-me.png',
  load: () => import('./About').then((m) => ({ default: m.About })),
  width: 640,
  height: 540,
  shortcuts: [
    { place: 'desktop', order: 80, label: 'About Owen' },
    { place: 'start-pinned', order: 10, label: 'About Me', subtitle: 'Owen McGlynn' },
  ],
});
