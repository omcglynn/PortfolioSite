import { defineApp } from '../types';
import { GITHUB_URL, HOME_URL } from './sites';

export default defineApp({
  id: 'ie',
  title: 'Microsoft Internet Explorer',
  icon: '/assets/images/icons/internet-explorer.png',
  load: () => import('./InternetExplorer'),
  width: 860,
  height: 620,
  shortcuts: [
    { place: 'desktop', order: 110, label: 'Internet Explorer', args: { url: HOME_URL } },
    { place: 'desktop', order: 120, label: 'GitHub', icon: '/assets/images/icons/github.png', args: { url: GITHUB_URL } },
    { place: 'start-pinned', order: 5, label: 'Internet', subtitle: 'Internet Explorer', args: { url: HOME_URL } },
  ],
});
