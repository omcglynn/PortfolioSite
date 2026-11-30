import { driveRoot, recycleBinRoot, assetUrl, type FsNode } from '../../lib/fileSystem';
import { desktopShortcuts } from '../../content/shortcuts';
import type { Shortcut } from '../../lib/launch';

/**
 * The C: drive CMD sees. "My Documents" is the same virtual disk My Computer/Explorer shows
 * (src/generated/fileSystem.json); the rest is just enough XP furniture to wander around in.
 */
export interface VFile {
  type: 'file';
  name: string;
  ext: string;
  size: number;
  /** /assets URL for real files. */
  url?: string;
  /** Desktop .lnk files run their shortcut. */
  shortcut?: Shortcut;
  /** .exe files run a program by its CMD name (see programs.ts). */
  program?: string;
}
export interface VDir {
  type: 'dir';
  name: string;
  children: VNode[];
}
export type VNode = VFile | VDir;

/** Stable fake byte count so `dir` looks plausible without shipping real sizes. */
function fakeSize(name: string, scale = 90_000) {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return 1_024 + (Math.abs(h) % scale);
}

const extOf = (name: string) => (name.includes('.') ? name.split('.').pop()!.toLowerCase() : '');
const file = (name: string, extra: Partial<VFile> = {}): VFile => ({
  type: 'file',
  name,
  ext: extOf(name),
  size: fakeSize(name),
  ...extra,
});
const dir = (name: string, children: VNode[] = []): VDir => ({ type: 'dir', name, children });

/** Hidden files (.inProgress.png placeholders) stay hidden, like XP's default. */
const visible = (n: FsNode) => !n.name.startsWith('.');

function fromFs(node: FsNode): VNode {
  if (node.type === 'folder') return dir(node.name, node.children.filter(visible).map(fromFs));
  return file(node.name, { url: assetUrl(node.path), size: fakeSize(node.name, IMAGE_LIKE.has(node.ext) ? 2_400_000 : 240_000) });
}
const IMAGE_LIKE = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf']);

export const HOME = ['Documents and Settings', 'Owen'];

export const drive: VDir = dir('C:', [
  dir('Documents and Settings', [
    dir('All Users'),
    dir('Owen', [
      dir('Desktop', desktopShortcuts.map((s) => file(`${s.label}.lnk`, { shortcut: s, size: 1_024 + (s.label.length * 37) % 900 }))),
      dir('Favorites'),
      dir('My Documents', driveRoot.children.filter(visible).map(fromFs)),
      dir('Start Menu'),
    ]),
  ]),
  dir('Program Files', [
    dir('Internet Explorer', [file('iexplore.exe', { program: 'iexplore' })]),
    dir('Windows Media Player', [file('wmplayer.exe', { program: 'wmplayer' })]),
    dir('Clause', [file('clause.exe', { program: 'clause' }), file('README.txt', { size: 1_337 })]),
  ]),
  dir('RECYCLER', recycleBinRoot.children.filter(visible).map(fromFs)),
  dir('WINDOWS', [
    dir('system32', [
      file('cmd.exe', { program: 'cmd' }),
      file('notepad.exe', { program: 'notepad' }),
      file('winmine.exe', { program: 'winmine' }),
      file('hal.dll'),
      file('ntoskrnl.exe'),
    ]),
    file('explorer.exe', { program: 'explorer' }),
    file('win.ini'),
  ]),
  file('AUTOEXEC.BAT', { size: 0 }),
  file('boot.ini', { size: 211 }),
  file('CONFIG.SYS', { size: 0 }),
]);

/** Walk a path (array of names from C:\) to its node, case-insensitively like Windows does. */
export function nodeAt(path: string[]): VNode | undefined {
  let node: VNode = drive;
  for (const part of path) {
    if (node.type !== 'dir') return undefined;
    const next: VNode | undefined = node.children.find((c) => c.name.toLowerCase() === part.toLowerCase());
    if (!next) return undefined;
    node = next;
  }
  return node;
}

/** Real names for a path the visitor typed in any case. */
export function canonical(path: string[]): string[] {
  const out: string[] = [];
  let node: VNode = drive;
  for (const part of path) {
    const next: VNode | undefined = node.type === 'dir' ? node.children.find((c) => c.name.toLowerCase() === part.toLowerCase()) : undefined;
    if (!next) return path;
    out.push(next.name);
    node = next;
  }
  return out;
}

export const formatPath = (path: string[]) => 'C:\\' + path.join('\\');

/**
 * Resolve what the visitor typed (relative, absolute, `..`, `\`, quoted) against cwd.
 * Returns undefined for other drives.
 */
export function resolvePath(cwd: string[], input: string): string[] | undefined {
  let s = input.trim().replace(/^"|"$/g, '').replace(/\//g, '\\');
  let parts = [...cwd];
  if (/^[a-z]:/i.test(s)) {
    if (s[0].toLowerCase() !== 'c') return undefined;
    s = s.slice(2);
    parts = [];
  }
  if (s.startsWith('\\')) parts = [];
  for (const seg of s.split('\\')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') parts.pop();
    else if (/^\.{3,}$/.test(seg)) parts = parts.slice(0, Math.max(0, parts.length - (seg.length - 1)));
    else parts.push(seg);
  }
  return canonical(parts);
}
