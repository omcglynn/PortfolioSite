/**
 * One-off migration of the hardcoded site content into Sanity.
 *
 *   npm run seed                                   # upload assets and write documents (needs `sanity login`)
 *   npx sanity exec scripts/seed/seed.ts -- --dry-run  # write out/documents.ndjson only, no network or auth
 *
 * Run from studio/. Every document has a fixed _id and is written with createOrReplace,
 * so re-running replaces what it wrote before.
 */
import {createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {getCliClient} from 'sanity/cli'
import {projects} from '../../../src/content/projects'
import {profile, type Job} from '../../../src/content/profile'
import {wallpapers} from '../../../src/content/wallpapers'
import {favorites} from '../../../src/apps/ie/sites'

type Doc = {_id: string; _type: string; [key: string]: unknown}
type Ref = {_type: 'reference'; _ref: string}

const DRY_RUN = process.argv.includes('--dry-run')
const STUDIO = process.cwd()
if (!existsSync(path.join(STUDIO, 'sanity.cli.ts'))) throw new Error('Run the seed from studio/.')
const REPO = path.resolve(STUDIO, '..')
const PUBLIC = path.join(REPO, 'public')
const PICTURES = path.join(PUBLIC, 'assets/My Pictures')
const DOCUMENTS = path.join(PUBLIC, 'assets/documents')

const client = DRY_RUN ? null : getCliClient({apiVersion: '2025-02-19'})

// --- helpers ---

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const ref = (_ref: string): Ref => ({_type: 'reference', _ref})
const keyed = <T extends object>(items: T[], key: (item: T, i: number) => string) =>
  items.map((item, i) => ({_key: key(item, i), ...item}))

/** Same ranks as the orderable-document-list plugin's "Reset order": LexoRank.min().genNext().genNext()... */
const RANK_BASE = parseInt('100000', 36)
const rank = (i: number) => `0|${(RANK_BASE + (i + 1) * 8).toString(36)}:`

/** /assets/... site URL to a path on disk. */
const fromPublic = (url: string) => path.join(PUBLIC, decodeURI(url))

const CONTENT_TYPES: Record<string, string> = {'.pdf': 'application/pdf', '.txt': 'text/plain', '.md': 'text/markdown'}
const uploads = new Map<string, Promise<string>>()
let queue: Promise<unknown> = Promise.resolve()

/** Uploads a file once per run, one at a time, and returns its asset id (a placeholder in a dry run). */
function upload(kind: 'image' | 'file', file: string): Promise<string> {
  if (!existsSync(file)) throw new Error(`Missing asset: ${file}`)
  let id = uploads.get(file)
  if (!id) {
    const filename = path.basename(file)
    const contentType = CONTENT_TYPES[path.extname(file).toLowerCase()]
    id = client
      ? queue.then(async () => {
          const asset = await client.assets.upload(kind, createReadStream(file), {filename, contentType})
          console.log(`  uploaded ${path.relative(PUBLIC, file)}`)
          return asset._id
        })
      : Promise.resolve(`${kind}-dryrun-${slugify(path.relative(PUBLIC, file))}`)
    queue = id
    uploads.set(file, id)
  }
  return id
}

const image = async (file: string) => ({_type: 'image', asset: ref(await upload('image', file))})
const fileField = async (file: string) => ({_type: 'file', asset: ref(await upload('file', file))})
const imageItem = async (file: string, alt: string) => ({
  _type: 'imageItem',
  _key: slugify(path.basename(file)),
  asset: ref(await upload('image', file)),
  alt,
})

/** Sorted like scripts/generate-file-system.mjs sorts Explorer: by name. */
const byName = (a: string, b: string) => a.localeCompare(b)

// --- documents ---

const DOC_META: Record<string, {title: string; folder: string}> = {
  'secCert.pdf': {title: 'CompTIA Security+', folder: 'Certifications'},
  'aCert.pdf': {title: 'CompTIA A+', folder: 'Certifications'},
  'betabreak.pdf': {title: 'BetaBreak Research Paper', folder: 'Papers'},
  'cyberResearchPaper.pdf': {title: 'Quantum Computing and its Effect on Cryptography', folder: 'Papers'},
}
const docId = (fileName: string) => `doc-${slugify(path.parse(fileName).name)}`

async function fileDocuments(): Promise<Doc[]> {
  // resume.pdf is its own singleton; contactinfo.txt is generated from the Contact singleton.
  const names = readdirSync(DOCUMENTS).filter((n) => !['resume.pdf', 'contactinfo.txt'].includes(n) && !n.startsWith('.'))
  // Certifications in profile order first, then the rest by name.
  const certs = profile.certifications.map((c) => path.basename(c.file))
  names.sort((a, b) => (certs.indexOf(a) + 1 || 99) - (certs.indexOf(b) + 1 || 99) || byName(a, b))
  return Promise.all(
    names.map(async (fileName, i) => {
      const meta = DOC_META[fileName] ?? {title: path.parse(fileName).name, folder: 'Documents'}
      return {
        _id: docId(fileName),
        _type: 'fileDocument',
        title: meta.title,
        file: await fileField(path.join(DOCUMENTS, fileName)),
        fileName,
        folder: meta.folder,
        hidden: false,
        orderRank: rank(i),
      }
    }),
  )
}

// --- photo albums ---

const IMAGE_EXT = /\.(png|jpe?g|gif|webp)$/i
const wallpaperNames = new Map(wallpapers.map((w) => [fromPublic(w.url), w.name]))

function altFor(file: string, album: string, i: number) {
  const name = path.parse(file).name
  if (wallpaperNames.has(file)) return wallpaperNames.get(file)!
  return /^img[_ ]?\d+$/i.test(name) ? `${album} photo ${i + 1}` : name.replace(/_/g, ' ')
}

async function albums(dir = PICTURES, parent?: string, out: Doc[] = []): Promise<Doc[]> {
  const entries = readdirSync(dir, {withFileTypes: true}).filter((e) => !e.name.startsWith('.'))
  const folders = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort(byName)
  for (const title of folders) {
    const abs = path.join(dir, title)
    const _id = `album-${slugify(path.relative(PICTURES, abs))}`
    const files = readdirSync(abs).filter((n) => IMAGE_EXT.test(n) && !n.startsWith('.')).sort(byName)
    out.push({
      _id,
      _type: 'photoAlbum',
      title,
      ...(parent && {parent: ref(parent)}),
      photos: await Promise.all(files.map((f, i) => imageItem(path.join(abs, f), altFor(path.join(abs, f), title, i)))),
      notes: readdirSync(abs)
        .filter((n) => /\.(md|txt)$/i.test(n))
        .sort(byName)
        .map((fileName) => ({_type: 'albumNote', _key: slugify(fileName), fileName, body: readFileSync(path.join(abs, fileName), 'utf8')})),
      inProgress: existsSync(path.join(abs, '.inProgress.png')),
      hidden: false,
      orderRank: rank(out.length),
    })
    await albums(abs, _id, out)
  }
  return out
}

// --- desktop ---

const wallpaperDocs = () =>
  Promise.all(
    wallpapers.map(async (w, i) => ({
      _id: `wallpaper-${w.id}`,
      _type: 'wallpaper',
      name: w.name,
      image: await image(fromPublic(w.url)),
      fit: 'fill',
      hidden: false,
      orderRank: rank(i),
    })),
  )

function playlists(): Doc[] {
  const urls: string[] = JSON.parse(readFileSync(path.join(REPO, 'src/content/spotify-playlists.json'), 'utf8'))
  const scraped: {playlists: {id: string; name: string}[]} = JSON.parse(
    readFileSync(path.join(REPO, 'src/content/spotify.json'), 'utf8'),
  )
  return urls.map((url, i) => {
    const id = url.split('/playlist/')[1].split('?')[0]
    const note = scraped.playlists.find((p) => p.id === id)?.name
    return {_id: `playlist-${id}`, _type: 'playlist', url, ...(note && {note}), hidden: false, orderRank: rank(i)}
  })
}

const favoriteDocs = (): Doc[] =>
  favorites.map((f, i) => ({
    _id: `favorite-${slugify(f.label)}`,
    _type: 'favorite',
    label: f.label,
    url: f.url,
    ...(f.archived && {archived: f.archived}),
    hidden: false,
    orderRank: rank(i),
  }))

/** The Start menu "places" links from src/content/shortcuts.ts. */
const linkDocs = (): Doc[] =>
  [
    {label: 'GitHub', url: profile.links.github},
    {label: 'LinkedIn', url: profile.links.linkedin},
  ].map((l, i) => ({
    _id: `link-${slugify(l.label)}`,
    _type: 'link',
    ...l,
    place: 'start-menu',
    hidden: false,
    orderRank: rank(i),
  }))

// --- projects and jobs ---


const projectDocs = () =>
  Promise.all(
    projects.map(async (p, i) => {
      const docLinks = [p.story?.link?.href].filter((h): h is string => !!h?.startsWith('/assets/documents/'))
      return {
        _id: `project-${p.id}`,
        _type: 'project',
        name: p.name,
        slug: {_type: 'slug', current: p.id},
        title: p.title,
        kind: p.kind ?? 'project',
        type: p.type,
        year: p.year,
        role: p.role,
        tagline: p.tagline,
        summary: p.summary,
        highlights: p.highlights,
        features: p.features,
        stack: p.stack,
        ...(p.story && {
          story: {
            text: p.story.text,
            ...(p.story.link && {link: {label: p.story.link.label, href: p.story.link.href}}),
          },
        }),
        icon: await image(fromPublic(p.icon)),
        gallery: await Promise.all(
          p.screenshots.map((s) => imageItem(fromPublic(s), `${p.name} screenshot: ${path.parse(s).name}`)),
        ),
        live: p.live,
        code: p.code,
        codeNote: p.codeNote,
        ...(docLinks.length && {documents: keyed(docLinks.map((h) => ref(docId(path.basename(h)))), (r) => r._ref)}),
        showOnDesktop: true,
        hidden: false,
        orderRank: rank(i),
      }
    }),
  )

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** "May 2026" -> "2026-05-01"; "Present" -> undefined. */
function toDate(s: string) {
  const m = s.trim().match(/^(\w{3})\w* (\d{4})$/)
  if (!m) return undefined
  const month = MONTHS.indexOf(m[1]) + 1
  if (!month) throw new Error(`Unknown month in "${s}"`)
  return `${m[2]}-${String(month).padStart(2, '0')}-01`
}

const jobDocs = (): Doc[] =>
  profile.experience.map((j: Job, i) => {
    const [start, end] = j.dates.split(' - ')
    return {
      _id: `job-${slugify(j.company.split(' ')[0])}`,
      _type: 'job',
      company: j.company,
      role: j.role,
      team: j.team,
      start: toDate(start),
      end: end && toDate(end),
      outcome: j.outcome,
      summary: j.summary,
      bullets: j.bullets,
      hidden: false,
      orderRank: rank(i),
    }
  })

// --- singletons ---

function readMeta() {
  const html = readFileSync(path.join(REPO, 'index.html'), 'utf8')
  return {
    title: html.match(/<title>([^<]*)<\/title>/)?.[1].trim(),
    description: html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1],
  }
}

/** "Email: x" lines from the contact card. */
function readContactCard() {
  const text = readFileSync(path.join(DOCUMENTS, 'contactinfo.txt'), 'utf8')
  const field = (label: string) => text.match(new RegExp(`^${label}:\\s*(.+)$`, 'm'))?.[1].trim()
  return {phone: field('Phone'), home: field('Home Locale'), school: field('School Locale')}
}

function lastCommitDate(file: string) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {cwd: REPO, encoding: 'utf8'}).trim() || undefined
  } catch {
    return undefined
  }
}

async function singletons(): Promise<Doc[]> {
  const card = readContactCard()
  const resumeFile = fromPublic(profile.resume)
  return [
    {
      _id: 'siteSettings',
      _type: 'siteSettings',
      ...readMeta(),
      defaultWallpaper: ref('wallpaper-bliss'),
      eggs: {loginScreen: true, bsod: true, bonziBuddy: true, konamiBonziWalk: true, minesweeperTada: true, trayBalloon: true},
    },
    {
      _id: 'profile',
      _type: 'profile',
      name: profile.name,
      shortName: profile.shortName,
      photo: await image(fromPublic(profile.photo)),
      headline: profile.headline,
      tagline: profile.tagline,
      intro: profile.intro,
      stats: keyed(
        profile.stats.map((s) => ({_type: 'stat', ...s})),
        (s) => slugify(s.value),
      ),
      hobbies: profile.hobbies,
      leadership: profile.leadership,
    },
    {
      _id: 'education',
      _type: 'education',
      school: profile.school.name,
      degree: profile.school.degree,
      graduation: profile.school.graduation,
      gpa: profile.school.gpa,
      summary: profile.education,
      coursework: profile.school.coursework,
      honors: profile.school.honors,
      certifications: keyed(
        profile.certifications.map((c) => ref(docId(path.basename(c.file)))),
        (r) => r._ref,
      ),
    },
    {
      _id: 'skills',
      _type: 'skills',
      groups: Object.entries(profile.skills).map(([title, items]) => ({
        _type: 'skillGroup',
        _key: slugify(title),
        title,
        items,
      })),
    },
    {
      _id: 'contact',
      _type: 'contact',
      email: {value: profile.email, public: true},
      phone: {value: card.phone, public: true},
      homeLocale: {value: card.home, public: true},
      schoolLocale: {value: card.school, public: true},
      links: [
        {label: 'GitHub', href: profile.links.github},
        {label: 'LinkedIn', href: profile.links.linkedin},
        {label: 'Spotify', href: profile.links.spotify},
      ].map((l) => ({_type: 'contactLink', _key: slugify(l.label), ...l})),
    },
    {
      _id: 'resume',
      _type: 'resume',
      file: await fileField(resumeFile),
      updatedAt: lastCommitDate(resumeFile),
    },
  ]
}

// --- run ---

/** Drops undefined fields so documents match what the Studio would store. */
const clean = (doc: Doc): Doc => JSON.parse(JSON.stringify(doc))

async function main() {
  // Batches in dependency order: referenced documents are written before the ones that reference them.
  const batches: [string, Doc[]][] = [
    ['documents', await fileDocuments()],
    ['photo albums', await albums()],
    ['wallpapers', await wallpaperDocs()],
    ['playlists', playlists()],
    ['favorites', favoriteDocs()],
    ['links', linkDocs()],
    ['projects', await projectDocs()],
    ['jobs', jobDocs()],
    ['singletons', await singletons()],
  ]
  const docs = batches.flatMap(([, d]) => d).map(clean)

  if (DRY_RUN) {
    const outDir = path.join(STUDIO, 'scripts/seed/out')
    mkdirSync(outDir, {recursive: true})
    writeFileSync(path.join(outDir, 'documents.ndjson'), docs.map((d) => JSON.stringify(d)).join('\n') + '\n')
    console.log(`Dry run: wrote ${docs.length} documents to ${path.relative(STUDIO, outDir)}/documents.ndjson`)
  } else {
    for (const [name, batch] of batches) {
      const tx = client!.transaction()
      batch.map(clean).forEach((doc) => tx.createOrReplace(doc))
      await tx.commit({visibility: 'async'})
      console.log(`Wrote ${batch.length} ${name}`)
    }
  }

  const counts: Record<string, number> = {}
  for (const d of docs) counts[d._type] = (counts[d._type] ?? 0) + 1
  console.table(counts)
  console.log(`${uploads.size} distinct asset files`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
