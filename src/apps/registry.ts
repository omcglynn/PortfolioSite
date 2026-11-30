import type { AppDef } from './types';
import { About } from './About';
import { ProjectViewer } from './ProjectViewer';
import { Explorer, RecycleBin } from './Explorer';
import { DocViewer } from './DocViewer';
import { Notepad } from './Notepad';
import { Contact } from './Contact';
import { Quest } from './Quest';
import { projects } from '../content/projects';

const byId = (id?: string) => projects.find((p) => p.id === id);
const icon = (name: string) => `/assets/images/icons/${name}.png`;

export const apps: Record<string, AppDef> = {
  about: { id: 'about', title: 'About Owen McGlynn', icon: icon('about-me'), component: About, width: 720, height: 560 },
  project: {
    id: 'project',
    title: (args) => byId(args?.project)?.title ?? 'Project',
    icon: (args) => byId(args?.project)?.icon ?? icon('projects'),
    component: ProjectViewer,
    width: 680,
    height: 540,
    instanceKey: 'project',
  },
  explorer: { id: 'explorer', title: 'My Documents', icon: icon('my-documents'), component: Explorer, width: 720, height: 500 },
  recyclebin: { id: 'recyclebin', title: 'Recycle Bin', icon: icon('recycle-bin'), component: RecycleBin, width: 600, height: 420 },
  docviewer: { id: 'docviewer', title: 'DocViewer', icon: icon('docViewer'), component: DocViewer, width: 720, height: 560 },
  notepad: { id: 'notepad', title: 'Notepad', icon: icon('txt'), component: Notepad, width: 520, height: 380 },
  contact: { id: 'contact', title: 'Contact Owen McGlynn', icon: icon('contact'), component: Contact, width: 520, height: 600 },
  quest: { id: 'quest', title: 'My Computer', icon: icon('my-computer'), component: Quest, width: 400, height: 480 },
};
