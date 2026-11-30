import { defineApp, type AppShortcut } from '../types';
import { projects } from '../../content/projects';

const byId = (id?: string) => projects.find((p) => p.id === id);

export default defineApp({
  id: 'project',
  title: (args) => byId(args?.project)?.name ?? 'My Projects',
  icon: (args) => byId(args?.project)?.icon ?? '/assets/images/icons/projects.png',
  load: () => import('./ProjectViewer').then((m) => ({ default: m.ProjectViewer })),
  width: 680,
  height: 560,
  instanceKey: 'project',
  shortcuts: projects.flatMap((p, i): AppShortcut[] => [
    ...(p.showOnDesktop !== false
      ? [{ place: 'desktop', order: 90 + i, label: p.name, icon: p.icon, args: { project: p.id } } as const]
      : []),
    { place: 'start-programs', order: 10 + i, label: p.name, icon: p.icon, args: { project: p.id } },
  ]),
});
