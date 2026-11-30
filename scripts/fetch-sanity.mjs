#!/usr/bin/env node
/**
 * Snapshot the Sanity dataset into src/content/cms.json, already shaped like the
 * app's content types (src/content/*.ts), and download PDFs into public/assets/documents.
 *
 * The dataset is publicly readable, so this needs no token. Sections Sanity returns
 * empty keep their committed values, and a failed fetch keeps the whole file, so
 * builds never break because of the CMS.
 *
 *   npm run cms
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const API = 'https://icxqx7f7.apicdn.sanity.io/v2025-02-19/data/query/production';
const OUT = fileURLToPath(new URL('../src/content/cms.json', import.meta.url));
const DOCS = fileURLToPath(new URL('../public/assets/documents/', import.meta.url));

const IMG = `"url": asset->url, "ext": asset->extension, "w": asset->metadata.dimensions.width,
  "h": asset->metadata.dimensions.height, crop, hotspot, alt, caption`;
const MEDIA = `_type, ${IMG}, "src": file.asset->url, "poster": poster{${IMG}}`;
const FILE = `"src": file.asset->url, "name": coalesce(fileName, file.asset->originalFilename)`;
const list = (type, projection) => `*[_type == "${type}" && hidden != true] | order(orderRank) ${projection}`;

const QUERY = `{
  "settings": *[_id == "siteSettings"][0]{title, description, "shareImage": shareImage{${IMG}},
    "defaultWallpaper": coalesce(defaultWallpaper->slug.current, defaultWallpaper._ref), balloon, eggs},
  "profile": *[_id == "profile"][0]{name, shortName, "photo": photo{${IMG}}, headline, tagline, intro,
    stats[]{value, label}, hobbies, leadership},
  "education": *[_id == "education"][0]{school, degree, graduation, gpa, summary, coursework, honors,
    "certifications": certifications[]->{title, ${FILE}}},
  "skills": *[_id == "skills"][0].groups[]{title, items},
  "contact": *[_id == "contact"][0]{email, phone, homeLocale, schoolLocale, links[]{label, href, kind}},
  "resume": *[_id == "resume"][0].file.asset->url,
  "jobs": ${list('job', '{company, role, team, start, end, outcome, summary, bullets}')},
  "projects": ${list('project', `{"id": slug.current, name, title, kind, type, year, role, tagline, summary,
    highlights, features, stack, story, "icon": icon{${IMG}}, "gallery": gallery[]{${MEDIA}},
    live, code, codeNote, showOnDesktop}`)},
  "wallpapers": ${list('wallpaper', `{"id": coalesce(slug.current, _id), name, "image": image{${IMG}}}`)},
  "playlists": ${list('playlist', '{url}')},
  "favorites": ${list('favorite', '{label, url, archived}')},
  "links": ${list('link', `{label, url, place, "icon": icon{${IMG}}}`)},
  "albums": ${list('photoAlbum', `{_id, title, "parent": parent._ref, "photos": photos[]{${MEDIA},
    "name": coalesce(asset->originalFilename, file.asset->originalFilename)},
    notes[]{fileName, body}, inProgress}`)},
  "documents": ${list('fileDocument', `{title, folder, ${FILE}}`)}
}`;

// ---- Images: Sanity CDN transforms, except GIFs and (in project galleries) webp, which may animate.
// Thumbnails are always transformed: a still first frame is fine there.

const mayAnimate = (i, webpAnimates) => i?.ext === 'gif' || (webpAnimates && i?.ext === 'webp');

/** Crop rectangle in source pixels, when the editor cropped the image. */
function rect(i) {
  const c = i.crop;
  if (!c || !i.w || !(c.top || c.bottom || c.left || c.right)) return null;
  const x = Math.round(c.left * i.w);
  const y = Math.round(c.top * i.h);
  return `${x},${y},${Math.round((1 - c.left - c.right) * i.w)},${Math.round((1 - c.top - c.bottom) * i.h)}`;
}

function imageUrl(i, width = 1600, webpAnimates = false) {
  if (!i?.url) return undefined;
  if (mayAnimate(i, webpAnimates)) return i.url;
  const r = rect(i);
  return `${i.url}?${r ? `rect=${r}&` : ''}w=${width}&fm=webp&q=80`;
}

function thumbUrl(i) {
  if (!i?.url) return undefined;
  const r = rect(i);
  const focus = !r && i.hotspot ? `&crop=focalpoint&fp-x=${i.hotspot.x.toFixed(3)}&fp-y=${i.hotspot.y.toFixed(3)}` : '';
  return `${i.url}?${r ? `rect=${r}&` : ''}w=200&h=200&fit=crop${focus}&fm=webp`;
}

const media = (m) =>
  m._type === 'videoItem'
    ? m.src && { type: 'video', src: m.src, ...(m.poster?.url ? { poster: imageUrl(m.poster) } : {}) }
    : imageUrl(m, 1600, true);

// ---- Shapes the app already uses.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const month = (d) => (d ? `${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : 'Present');
/** File names come from editors; keep them inside public/assets/documents. */
const safe = (name) => name.replace(/[/\\]/g, '-');
const docUrl = (name) => `/assets/documents/${safe(name)}`;
const RESUME = docUrl('resume.pdf');
const NETWORK_ICON = '/assets/images/icons/network-places.png';
/** Drop null/undefined so optional fields stay absent, like the hand-written content. */
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null));

function profileOf(d, old) {
  const { profile: p, education: e, skills, contact, jobs } = d;
  if (!p) return null;
  const links = Object.fromEntries((contact?.links ?? []).map((l) => [l.kind || l.label.toLowerCase().replace(/\W/g, ''), l.href]));
  return clean({
    ...p,
    photo: imageUrl(p.photo, 400) ?? old?.photo,
    email: contact?.email?.value ?? old?.email,
    links: { ...old?.links, ...links },
    resume: RESUME,
    stats: p.stats ?? [],
    hobbies: p.hobbies ?? [],
    education: e?.summary ?? old?.education,
    school: e
      ? clean({ name: e.school, degree: e.degree, graduation: e.graduation, gpa: e.gpa, coursework: e.coursework ?? [], honors: e.honors ?? [] })
      : old?.school,
    experience: jobs.length
      ? jobs.map((j) => clean({ ...j, start: undefined, end: undefined, dates: `${month(j.start)} - ${month(j.end)}`, bullets: j.bullets ?? [] }))
      : old?.experience,
    certifications: e
      ? (e.certifications ?? []).filter((c) => c?.src).map((c) => ({ name: c.title, file: docUrl(c.name) }))
      : old?.certifications,
    skills: skills ? Object.fromEntries(skills.map((g) => [g.title, g.items ?? []])) : old?.skills,
  });
}

const projectOf = (p) =>
  clean({
    ...p,
    icon: imageUrl(p.icon, 96) ?? '/assets/images/icons/projects.png',
    gallery: undefined,
    screenshots: (p.gallery ?? []).map(media).filter(Boolean),
    highlights: p.highlights ?? [],
    features: p.features ?? [],
    stack: p.stack ?? [],
    story: p.story?.text ? clean({ text: p.story.text, link: p.story.link?.href ? p.story.link : undefined }) : undefined,
    showOnDesktop: p.showOnDesktop,
  });

/** Albums become folders under My Pictures, their parents resolved into a path. */
function albumsOf(albums) {
  const byId = new Map(albums.map((a) => [a._id, a]));
  const path = (a, seen = new Set()) => {
    const parent = byId.get(a.parent);
    const name = safe(a.title ?? 'Untitled');
    return parent && !seen.has(a._id) ? `${path(parent, seen.add(a._id))}/${name}` : `My Pictures/${name}`;
  };
  return albums.map((a) => ({
    path: path(a),
    files: (a.photos ?? [])
      .map((m) => (m._type === 'videoItem' ? m.src && { name: m.name, url: m.src } : m.url && { name: m.name, url: imageUrl(m, 2048), thumb: thumbUrl(m) }))
      .filter(Boolean),
    notes: (a.notes ?? []).filter((n) => n.fileName).map((n) => ({ name: safe(n.fileName), body: n.body ?? '' })),
    inProgress: !!a.inProgress,
  }));
}

function shape(d, old) {
  const s = d.settings;
  return {
    settings: s && {
      title: s.title,
      description: s.description,
      ...(s.shareImage?.url ? { shareImage: imageUrl(s.shareImage, 1200) } : {}),
      defaultWallpaper: (s.defaultWallpaper ?? d.wallpapers[0]?.id)?.replace(/^wallpaper-/, ''),
      balloon: s.balloon?.title || s.balloon?.body ? { title: s.balloon.title ?? '', body: s.balloon.body ?? '' } : null,
      eggs: { ...old.settings?.eggs, ...s.eggs },
    },
    profile: profileOf(d, old.profile),
    projects: d.projects.filter((p) => p.id).map(projectOf),
    wallpapers: d.wallpapers
      .filter((w) => w.image?.url)
      .map((w) => ({ id: w.id.replace(/^wallpaper-/, ''), name: w.name, url: imageUrl(w.image, 2560), thumb: thumbUrl(w.image) })),
    favorites: d.favorites.map(clean),
    playlists: d.playlists.map((p) => p.url).filter(Boolean),
    links: d.links.map((l) => ({
      label: l.label,
      url: l.url,
      place: l.place === 'desktop' ? 'desktop' : 'start-places',
      icon: imageUrl(l.icon, 64) ?? NETWORK_ICON,
    })),
    contact: d.contact,
    albums: albumsOf(d.albums),
    documents: d.documents.filter((f) => f.src && f.name).map((f) => ({ title: f.title, folder: f.folder ?? 'Documents', name: safe(f.name) })),
  };
}

const empty = (v) => v == null || (Array.isArray(v) && v.length === 0);

async function download(src, name) {
  const r = await fetch(src);
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
  await writeFile(DOCS + safe(name), Buffer.from(await r.arrayBuffer()));
}

async function main() {
  const old = JSON.parse(await readFile(OUT, 'utf8'));
  const r = await fetch(`${API}?query=${encodeURIComponent(QUERY)}`);
  if (!r.ok) throw new Error(`HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  const { result } = await r.json();
  const fresh = shape(result, old);

  const kept = Object.keys(fresh).filter((k) => empty(fresh[k]));
  if (kept.length === Object.keys(fresh).length) {
    console.warn('[cms] The dataset is empty; keeping the committed cms.json.');
    return;
  }
  const next = Object.fromEntries(Object.keys(old).concat(Object.keys(fresh)).map((k) => [k, empty(fresh[k]) ? old[k] : fresh[k]]));

  // PDFs are served same-origin at stable paths; the resume is always resume.pdf.
  const files = [...result.documents, ...(result.education?.certifications ?? [])].filter((f) => f?.src && f.name);
  if (result.resume) files.push({ src: result.resume, name: 'resume.pdf' });
  for (const f of new Map(files.map((f) => [f.name, f])).values()) {
    await download(f.src, f.name);
  }

  await writeFile(OUT, JSON.stringify(next, null, 2) + '\n');
  console.log(`[cms] Saved src/content/cms.json${kept.length ? ` (kept committed: ${kept.join(', ')})` : ''}; fetched ${files.length} files.`);
}

// Locally a failed fetch just keeps the snapshot. In CI it fails the deploy instead, so the live
// site (which may already serve newer content and PDFs) is never replaced by an older build.
main().catch((e) => {
  console.warn(`[cms] Fetch failed, keeping the committed cms.json: ${e.message}`);
  if (process.env.CI) process.exitCode = 1;
});
