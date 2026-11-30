import { defineApp } from '../types';

export default defineApp({
  id: 'docviewer',
  title: 'DocViewer',
  icon: '/assets/images/icons/docViewer.png',
  load: () => import('./DocViewer').then((m) => ({ default: m.DocViewer })),
  width: 720,
  height: 560,
  shortcuts: [{ place: 'desktop', order: 50, label: 'DocViewer' }],
});
