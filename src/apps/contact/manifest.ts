import { defineApp } from '../types';

export default defineApp({
  id: 'contact',
  title: 'New Message',
  icon: '/assets/images/icons/contact.png',
  load: () => import('./Contact').then((m) => ({ default: m.Contact })),
  width: 560,
  height: 460,
  shortcuts: [
    { place: 'desktop', order: 60, label: 'Contact Me' },
    { place: 'start-pinned', order: 20, label: 'E-mail', subtitle: 'Contact Owen' },
  ],
});
