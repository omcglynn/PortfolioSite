#!/usr/bin/env node
/**
 * Snapshot owen's public Spotify playlists into src/content/spotify.json.
 *
 * The site is static, so the Spotify client secret can't ship to browsers. Instead this
 * runs at build time (GitHub Actions, or locally) with a Spotify app's client credentials,
 * and the JSON it writes is bundled. Without credentials it leaves the committed snapshot
 * alone, so builds never fail because of Spotify.
 *
 *   SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... npm run spotify
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const USER = 'owenemcg';
const OUT = fileURLToPath(new URL('../src/content/spotify.json', import.meta.url));
const CMS = fileURLToPath(new URL('../src/content/cms.json', import.meta.url));
const MAX_PLAYLISTS = 30;
const MAX_TRACKS = 100;

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) {
  console.log('[spotify] No SPOTIFY_CLIENT_ID/SECRET set; keeping the committed snapshot.');
  process.exit(0);
}

/** Find the first array named `key` anywhere inside `obj`. */
function findArray(obj, key) {
  if (!obj || typeof obj !== 'object') return null;
  if (Array.isArray(obj[key])) return obj[key];
  for (const v of Object.values(obj)) {
    const found = findArray(v, key);
    if (found) return found;
  }
  return null;
}

async function embedTracks(id) {
  const r = await fetch(`https://open.spotify.com/embed/playlist/${id}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (portfolio build)', 'Accept-Language': 'en' },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const html = await r.text();
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no __NEXT_DATA__');
  const list = findArray(JSON.parse(m[1]), 'trackList');
  if (!list) throw new Error('no trackList');
  return list
    .map((t) => ({
      id: String(t.uri ?? '').split(':').pop(),
      name: t.title ?? '',
      artists: t.subtitle ?? '',
      album: '',
      art: null,
      ms: t.duration ?? 0,
    }))
    .filter((t) => t.id && t.name);
}

async function main() {
  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!tokenRes.ok) throw new Error(`token: HTTP ${tokenRes.status}`);
  const { access_token } = await tokenRes.json();

  const api = async (url) => {
    const r = await fetch(url.startsWith('http') ? url : `https://api.spotify.com/v1/${url}`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    if (!r.ok) throw new Error(`${url.split('?')[0]}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    return r.json();
  };

  // Spotify has been narrowing what app credentials can read, so each call degrades on its own.
  const profile = await api(`users/${USER}`).catch((e) => {
    console.warn(`[spotify] profile skipped: ${e.message}`);
    return {};
  });
  let listed = await api(`users/${USER}/playlists?limit=50`)
    .then((l) => l.items.filter(Boolean))
    .catch((e) => {
      console.warn(`[spotify] playlist listing failed: ${e.message}`);
      return [];
    });
  // Playlists added in Sanity (snapshotted into cms.json by `npm run cms`) are always included.
  const extra = JSON.parse(await readFile(CMS, 'utf8').catch(() => '{}')).playlists ?? [];
  for (const ref of extra) {
    const id = String(ref).split('/playlist/').pop().split('?')[0];
    if (listed.some((p) => p.id === id)) continue;
    try {
      listed.push(await api(`playlists/${id}?fields=id,name,description,owner(display_name),images,tracks(total)`));
    } catch (e) {
      console.warn(`[spotify] playlist ${id} skipped: ${e.message}`);
    }
  }
  listed = listed.slice(0, MAX_PLAYLISTS);
  if (listed.length === 0) throw new Error('no playlists could be read');
  const playlists = [];
  for (const p of listed) {
    let tracks = [];
    try {
      const fields = 'items(track(id,name,duration_ms,artists(name),album(name,images)),item(id,name,duration_ms,artists(name),album(name,images)))';
      // Spotify moved playlist contents from /tracks to /items; try the newer path first.
      const page = await api(`playlists/${p.id}/items?limit=${MAX_TRACKS}`).catch(() =>
        api(`playlists/${p.id}/tracks?limit=${MAX_TRACKS}&fields=${fields}`),
      );
      tracks = page.items
        .map((i) => i.track ?? i.item)
        .filter((t) => t && t.id)
        .map((t) => ({
          id: t.id,
          name: t.name,
          artists: t.artists.map((a) => a.name).join(', '),
          album: t.album?.name ?? '',
          art: t.album?.images?.at(-1)?.url ?? null,
          ms: t.duration_ms,
        }));
    } catch (e) {
      // Some playlists (e.g. Spotify-made ones) can't be read with app credentials; list them without tracks.
      // The Web API refuses playlist contents to app credentials, but the public embed page
      // (the same one the site's player loads) carries the track list. Fall back to it.
      tracks = await embedTracks(p.id).catch((e2) => {
        console.warn(`[spotify] tracks for "${p.name}" skipped: ${e.message}; embed: ${e2.message}`);
        return [];
      });
      if (tracks.length) console.log(`[spotify] "${p.name.trim()}": ${tracks.length} tracks from the embed page`);
    }
    playlists.push({
      id: p.id,
      name: p.name.trim(),
      description: (p.description ?? '').replace(/<[^>]+>/g, ''),
      owner: p.owner?.display_name ?? '',
      image: p.images?.[0]?.url ?? null,
      total: p.tracks?.total || p.items?.total || tracks.length,
      tracks,
    });
  }

  const data = {
    fetchedAt: new Date().toISOString(),
    user: {
      id: USER,
      name: profile.display_name ?? USER,
      image: profile.images?.[0]?.url ?? null,
      followers: profile.followers?.total ?? 0,
      url: profile.external_urls?.spotify ?? `https://open.spotify.com/user/${USER}`,
    },
    playlists,
  };
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`[spotify] Saved ${playlists.length} playlists to src/content/spotify.json`);
  // Public data only; lets a dev copy CI's snapshot into the repo.
  if (process.env.CI) console.log(`[spotify] snapshot ${JSON.stringify(data)}`);
}

main().catch((e) => {
  // Never break the build over Spotify: the committed snapshot stays.
  console.warn(`[spotify] Fetch failed, keeping the committed snapshot: ${e.message}`);
});
