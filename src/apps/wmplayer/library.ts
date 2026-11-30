import data from '../../content/spotify.json';

/** Snapshot written by scripts/fetch-spotify.mjs at build time. */
export interface Track {
  id: string;
  name: string;
  artists: string;
  album: string;
  art: string | null;
  ms: number;
}
export interface Playlist {
  id: string;
  name: string;
  description: string;
  owner: string;
  image: string | null;
  total: number;
  tracks: Track[];
}
export interface Library {
  fetchedAt: string | null;
  user: { id: string; name: string; image: string | null; followers: number; url: string };
  playlists: Playlist[];
}

export const library = data as Library;

export const embedUrl = (kind: 'track' | 'playlist', id: string) =>
  `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;

export const spotifyUrl = (kind: 'track' | 'playlist', id: string) => `https://open.spotify.com/${kind}/${id}`;

export const fmtLength = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const totalLength = (tracks: Track[]) => {
  const min = Math.round(tracks.reduce((t, x) => t + x.ms, 0) / 60000);
  return min >= 60 ? `${Math.floor(min / 60)} hr ${min % 60} min` : `${min} min`;
};
