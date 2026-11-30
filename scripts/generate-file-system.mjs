// Scans public/assets and writes src/generated/fileSystem.json, the virtual
// disk the Explorer, Recycle Bin and viewers read from.
import { readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ASSETS = path.resolve('public/assets');
const OUT_DIR = path.resolve('src/generated');
// Folders that are site plumbing rather than "files on the PC".
const SYSTEM_DIRS = new Set(['fonts', 'images', 'sounds', 'trash']);

function scan(rel) {
  const abs = path.join(ASSETS, rel);
  if (!existsSync(abs)) return [];
  return readdirSync(abs, { withFileTypes: true })
    .filter((e) => e.name !== '.thumbs' && e.name !== '.DS_Store')
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name))
    .map((e) => {
      const p = path.posix.join(rel, e.name);
      if (e.isDirectory()) return { type: 'folder', name: e.name, path: p, children: scan(p) };
      const ext = path.extname(e.name).slice(1).toLowerCase();
      const thumb = path.join(abs, '.thumbs', e.name);
      return {
        type: 'file',
        name: e.name,
        path: p,
        ext,
        ...(existsSync(thumb) ? { thumb: path.posix.join(rel, '.thumbs', e.name) } : {}),
      };
    });
}

const root = {
  type: 'folder',
  name: 'C:',
  path: '',
  children: scan('').filter((n) => !(n.type === 'folder' && SYSTEM_DIRS.has(n.name))),
};
const recycleBin = { type: 'folder', name: 'Recycle Bin', path: 'trash', children: scan('trash') };

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(path.join(OUT_DIR, 'fileSystem.json'), JSON.stringify({ root, recycleBin }, null, 2));
console.log('wrote src/generated/fileSystem.json');
