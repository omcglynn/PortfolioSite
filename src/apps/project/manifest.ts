import { defineApp, type AppShortcut } from '../types';
import { projects } from '../../content/projects';

const byId = (id?: string) => projects.find((p) => p.id === id);

export default defineApp({
  id: 'project',
  title: (args) => `${byId(args?.project)?.name ?? 'Project'} Properties`,
  icon: (args) => byId(args?.project)?.icon ?? '/assets/images/icons/projects.png',
  load: () => import('./ProjectViewer').then((m) => ({ default: m.ProjectViewer })),
  width: 440,
  height: 500,
  instanceKey: 'project',
  shortcuts: projects.flatMap((p, i): AppShortcut[] => [
    { place: 'desktop', order: 90 + i, label: p.name, icon: p.icon, args: { project: p.id } },
    { place: 'start-programs', order: 10 + i, label: p.name, icon: p.icon, args: { project: p.id } },
  ]),
});
