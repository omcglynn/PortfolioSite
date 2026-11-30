// Converts every JPG/PNG under public/assets/My Pictures into a web-sized WebP
// (max 1920px long edge) plus a 256px thumbnail in a sibling `.thumbs` folder,
// then removes the original. Drop new photos into the folder and run `npm run photos`.
import { readdir, unlink, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve('public/assets/My Pictures');
const RAW = /\.(jpe?g|png)$/i;

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '.thumbs') await walk(full);
    } else if (RAW.test(entry.name) && !entry.name.startsWith('.')) {
      await convert(dir, entry.name);
    }
  }
}

async function convert(dir, name) {
  const base = name.replace(RAW, '');
  const src = path.join(dir, name);
  const thumbs = path.join(dir, '.thumbs');
  await mkdir(thumbs, { recursive: true });
  const img = sharp(src).rotate(); // honour EXIF orientation
  await img.clone().resize({ width: 1920, height: 1920, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 }).toFile(path.join(dir, `${base}.webp`));
  await img.clone().resize({ width: 256, height: 256, fit: 'inside' })
    .webp({ quality: 70 }).toFile(path.join(thumbs, `${base}.webp`));
  await unlink(src);
  console.log('optimized', path.relative(ROOT, src));
}

await walk(ROOT);
