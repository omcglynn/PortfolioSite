import { defineApp } from '../types';

export default defineApp({
  id: 'wmplayer',
  title: 'Windows Media Player',
  icon: '/assets/images/icons/media-player.png',
  load: () => import('./MediaPlayer'),
  width: 760,
  height: 560,
  shortcuts: [
    { place: 'desktop', order: 130, label: 'My Music' },
    { place: 'start-programs', order: 30, label: 'Windows Media Player' },
  ],
});
