import { apps } from '../registry';
import { launch, openFile } from '../../lib/launch';
import { projects } from '../../content/projects';
import { profile } from '../../content/profile';

/**
 * Names `start <name>` (or typing the bare name) understands, each mapped to the app ids
 * it might be registered under. The first id present in the registry wins, so apps other
 * tracks add later light up here without touching this file.
 */
const PROGRAMS: { names: string[]; ids: string[]; args?: Record<string, string>; about: string }[] = [
  { names: ['about', 'whois'], ids: ['about'], about: 'About Owen' },
  { names: ['contact', 'msimn', 'outlook'], ids: ['contact'], about: 'Contact form' },
  { names: ['notepad'], ids: ['notepad'], about: 'Notepad' },
  { names: ['explorer', 'mydocuments', 'documents'], ids: ['explorer'], args: { path: '' }, about: 'My Documents' },
  { names: ['mypictures', 'pictures'], ids: ['explorer'], args: { path: 'My Pictures' }, about: 'My Pictures' },
  { names: ['recyclebin', 'recycler'], ids: ['recyclebin'], about: 'Recycle Bin' },
  { names: ['docviewer'], ids: ['docviewer'], about: 'DocViewer' },
  { names: ['mycomputer', 'quest'], ids: ['quest'], about: 'My Computer (quest checklist)' },
  { names: ['cmd', 'command'], ids: ['cmd'], about: 'Command Prompt' },
  { names: ['ie', 'iexplore', 'internetexplorer'], ids: ['ie', 'iexplore', 'internetexplorer', 'browser'], about: 'Internet Explorer' },
  { names: ['minesweeper', 'winmine'], ids: ['minesweeper', 'winmine'], about: 'Minesweeper' },
  { names: ['wmplayer', 'winamp', 'music', 'mediaplayer'], ids: ['wmplayer', 'mediaplayer', 'winamp', 'music', 'media'], about: 'Media player' },
  { names: ['github'], ids: ['github'], about: 'GitHub' },
  { names: ['displayprops', 'desk.cpl', 'display'], ids: ['displayprops'], about: 'Display Properties' },
];

const norm = (s: string) => s.toLowerCase().replace(/\.exe$/, '').replace(/[\s_-]/g, '');

export interface Runnable {
  name: string;
  about: string;
  run: () => void;
}

/** Everything `start` can open right now, for `start` with no args and `help start`. */
export function runnables(): Runnable[] {
  const list: Runnable[] = [];
  for (const p of PROGRAMS) {
    const id = p.ids.find((i) => apps[i]);
    if (id) list.push({ name: p.names[0], about: p.about, run: () => launch(id, p.args) });
  }
  for (const p of projects) list.push({ name: p.id, about: p.title, run: () => launch('project', { project: p.id }) });
  list.push({ name: 'resume', about: 'My resume (PDF)', run: () => openFile(profile.resume, 'resume.pdf') });
  return list;
}

/** Find a program by any of its names, a project's id or name, or a raw registry id. */
export function findProgram(input: string): Runnable | undefined {
  const n = norm(input);
  if (!n) return undefined;
  const list = runnables();
  const direct = list.find((r) => r.name === n);
  if (direct) return direct;
  for (const p of PROGRAMS) {
    if (!p.names.includes(n)) continue;
    const id = p.ids.find((i) => apps[i]);
    if (id) return { name: p.names[0], about: p.about, run: () => launch(id, p.args) };
  }
  const project = projects.find((p) => norm(p.name) === n || norm(p.id) === n);
  if (project) return list.find((r) => r.name === project.id);
  if (apps[n] && n !== 'project') return { name: n, about: n, run: () => launch(n) };
  return undefined;
}
