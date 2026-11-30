import type { AppDef } from './types';
import { About } from './About';
import { ProjectViewer } from './ProjectViewer';
import { projects } from '../content/projects';

const byId = (id?: string) => projects.find((p) => p.id === id);

export const apps: Record<string, AppDef> = {
  about: {
    id: 'about',
    title: 'About Owen McGlynn',
    icon: '/assets/images/windows/window-about.png',
    component: About,
    width: 720,
    height: 560,
  },
  project: {
    id: 'project',
    title: (args) => byId(args?.project)?.title ?? 'Project',
    icon: (args) => byId(args?.project)?.icon ?? '/assets/images/windows/window-project.png',
    component: ProjectViewer,
    width: 680,
    height: 540,
    instanceKey: 'project',
  },
};
