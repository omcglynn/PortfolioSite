/**
 * What Internet Explorer knows how to show.
 *
 * - Built-in pages are React pages drawn inside IE (owen's homepage, the GitHub profile).
 * - Everything else goes through the Wayback Machine at a 2000s date, because almost
 *   every modern site refuses to load inside an iframe while archive.org's `if_` pages
 *   are made to be framed. It also fits the theme: you're browsing in 2004.
 */
import cms from '../../content/cms.json';

export const HOME_URL = 'http://www.owenmc.me/';
export const GITHUB_URL = 'https://github.com/omcglynn';

export type BuiltinPage = 'home' | 'github';

export interface Favorite {
  label: string;
  url: string;
  /** Wayback timestamp (YYYYMMDD) to load the archived copy from. */
  archived?: string;
}

/** Favorites menu and pane, edited in Sanity. */
export const favorites = cms.favorites as Favorite[];

const DEFAULT_ARCHIVE_DATE = '2005';

export function normalizeUrl(input: string): string {
  const t = input.trim();
  if (!t) return HOME_URL;
  if (/^(https?:)?\/\//i.test(t)) return t.startsWith('//') ? `http:${t}` : t;
  if (/^about:/i.test(t)) return t.toLowerCase();
  return `http://${t}`;
}

const strip = (u: string) => u.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

export function builtinPage(url: string): BuiltinPage | null {
  const s = strip(url);
  if (s === 'owenmc.me' || s === 'about:home' || s === 'about:blank') return 'home';
  if (s === 'github.com/omcglynn') return 'github';
  return null;
}

/** The address to put in the iframe for a non-built-in URL. */
export function frameUrl(url: string): string {
  const fav = favorites.find((f) => strip(f.url) === strip(url));
  const when = fav?.archived ?? DEFAULT_ARCHIVE_DATE;
  return `https://web.archive.org/web/${when}if_/${url}`;
}

export function pageTitle(url: string): string {
  const page = builtinPage(url);
  if (page === 'home') return "Owen McGlynn's Homepage";
  if (page === 'github') return 'omcglynn (Owen McGlynn) - GitHub';
  const fav = favorites.find((f) => strip(f.url) === strip(url));
  return fav?.label ?? url.replace(/^https?:\/\//, '');
}
