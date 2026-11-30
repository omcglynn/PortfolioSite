// Scans public/assets and writes src/generated/fileSystem.json, the virtual
// disk the Explorer, Recycle Bin and viewers read from. Photo albums and documents
// from the CMS (src/content/cms.json) are merged in, and the contact card is
// regenerated from its contact data.
import { readdirSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ASSETS = path.resolve('public/assets');
const NOTES = path.resolve('public/generated/notes');
const OUT_DIR = path.resolve('src/generated');
// Folders that are site plumbing rather than "files on the PC".
const SYSTEM_DIRS = new Set(['fonts', 'images', 'sounds', 'trash']);
const IN_PROGRESS = '/assets/images/inProgress.png';

const cms = JSON.parse(readFileSync(path.resolve('src/content/cms.json'), 'utf8'));

// The contact card in My Documents and Notepad, without the fields marked private.
if (cms.contact) {
  const c = cms.contact;
  const fields = [
    ['Email', c.email],
    ['Phone', c.phone],
    ['Home Locale', c.homeLocale],
    ['School Locale', c.schoolLocale],
  ].filter(([, f]) => f?.value && f.public !== false);
  const lines = fields.map(([label, f]) => `${label}: ${f.value}`);
  const links = c.links ?? [];
  const bare = (href) => href.replace(/^https?:\/\/(www\.)?/, '');
  writeFileSync(
    path.join(ASSETS, 'contactinfo.md'),
    [...lines, '', ...links.map((l) => `**${l.label}:** [${bare(l.href)}](${l.href})`)].join('\n') + '\n',
  );
  writeFileSync(
    path.join(ASSETS, 'documents/contactinfo.txt'),
    [...lines, '', ...links.map((l) => `${l.label}: ${bare(l.href)}`)].join('\n'),
  );
}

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
// Site Settings > Easter eggs can take BonziBuddy out of the Recycle Bin.
if (cms.settings?.eggs?.bonziBuddy === false) {
  recycleBin.children = recycleBin.children.filter((n) => !n.name.toLowerCase().includes('bonzi'));
}

/** The folder at `rel` under the drive, created along the way. */
function folderAt(rel) {
  let node = root;
  for (const name of rel.split('/')) {
    let next = node.children.find((c) => c.type === 'folder' && c.name === name);
    if (!next) {
      next = { type: 'folder', name, path: path.posix.join(node.path, name), children: [] };
      node.children.push(next);
    }
    node = next;
  }
  return node;
}

/** Add a file served from `url`, replacing a scanned file of the same name. */
function put(folder, name, url, thumb) {
  folder.children = folder.children.filter((c) => c.name !== name);
  const ext = path.extname(name.split('?')[0]).slice(1).toLowerCase();
  folder.children.push({ type: 'file', name, path: path.posix.join(folder.path, name), ext, url, ...(thumb ? { thumb } : {}) });
}

for (const album of cms.albums ?? []) {
  const folder = folderAt(album.path);
  for (const f of album.files) put(folder, f.name, f.url, f.thumb);
  for (const note of album.notes ?? []) {
    const file = path.join(NOTES, album.path, note.name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, note.body);
    put(folder, note.name, `/generated/notes/${album.path}/${note.name}`);
  }
  if (album.inProgress) put(folder, '.inProgress.png', IN_PROGRESS);
}

// Documents are downloaded flat into public/assets/documents; show each in its folder.
for (const doc of cms.documents ?? []) {
  const docs = folderAt('documents');
  docs.children = docs.children.filter((c) => !(c.type === 'file' && c.name === doc.name));
  put(doc.folder === 'Documents' ? docs : folderAt(`documents/${doc.folder}`), doc.name, `/assets/documents/${doc.name}`);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(path.join(OUT_DIR, 'fileSystem.json'), JSON.stringify({ root, recycleBin }, null, 2));
console.log('wrote src/generated/fileSystem.json');
