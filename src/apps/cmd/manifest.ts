import { defineApp } from '../types';

export default defineApp({
  id: 'cmd',
  title: 'C:\\WINDOWS\\system32\\cmd.exe',
  icon: '/assets/images/icons/cmd.png',
  load: () => import('./Cmd'),
  width: 668,
  height: 420,
  shortcuts: [
    { place: 'start-programs', order: 40, label: 'Command Prompt' },
    { place: 'desktop', order: 140, label: 'Command Prompt' },
  ],
});
