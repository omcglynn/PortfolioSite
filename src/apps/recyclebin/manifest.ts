import { defineApp } from '../types';

export default defineApp({
  id: 'recyclebin',
  title: 'Recycle Bin',
  icon: '/assets/images/icons/recycle-bin.png',
  load: () => import('../explorer/Explorer').then((m) => ({ default: m.RecycleBin })),
  width: 600,
  height: 420,
  shortcuts: [{ place: 'desktop', order: 40, label: 'Recycle Bin' }],
});
