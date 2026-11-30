import { defineApp } from '../types';

export default defineApp({
  id: 'explorer',
  title: 'My Documents',
  icon: '/assets/images/icons/my-documents.png',
  load: () => import('./Explorer').then((m) => ({ default: m.Explorer })),
  width: 720,
  height: 500,
  shortcuts: [
    { place: 'desktop', order: 20, label: 'My Documents', args: { path: '' } },
    { place: 'start-places', order: 10, label: 'My Documents', args: { path: '' } },
    { place: 'start-places', order: 20, label: 'My Pictures', icon: '/assets/images/icons/myPics.png', args: { path: 'My Pictures' } },
    { place: 'start-places', order: 30, label: 'My Music', icon: '/assets/images/icons/myMusic.png', args: { path: 'My Music' } },
  ],
});
