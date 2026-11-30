import { useState } from 'react';
import type { AppProps } from '../types';
import { MenuBar, type Menu } from '../shared/MenuBar';
import { useWindows } from '../../store/windows';
import { useSettings } from '../../store/settings';
import { showDialog } from '../../store/dialog';
import { embedUrl, fmtLength, library, spotifyUrl, totalLength, type Playlist, type Track } from './library';
import './wmplayer.css';

type Tab = 'playing' | 'library' | 'guide';
const TABS: { id: Tab; label: string }[] = [
  { id: 'playing', label: 'Now Playing' },
  { id: 'library', label: 'Library' },
  { id: 'guide', label: 'Guide' },
];
const ICON = '/assets/images/icons/media-player.png';
const MUSIC_ICON = '/assets/images/icons/myMusic.png';

/** What's loaded in the player: a single song, or a whole playlist. */
type Media = { kind: 'track'; track: Track; playlist: Playlist } | { kind: 'playlist'; playlist: Playlist };

function SpotifyEmbed({ media, compact }: { media: Media; compact?: boolean }) {
  const muted = useSettings((s) => s.muted);
  if (muted)
    return (
      <div className={`wmp-embed-muted${compact ? ' is-compact' : ''}`}>
        Sound is muted. Click the volume icon in the notification area to turn it back on.
      </div>
    );
  const id = media.kind === 'track' ? media.track.id : media.playlist.id;
  return (
    <iframe
      key={`${media.kind}:${id}`}
      className="wmp-embed"
      title={media.kind === 'track' ? media.track.name : media.playlist.name}
      src={embedUrl(media.kind, id)}
      height={compact ? 80 : 352}
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      loading="lazy"
    />
  );
}

function Cover({ src, size }: { src: string | null; size: number }) {
  return src ? (
    <img className="wmp-cover" src={src} alt="" width={size} height={size} />
  ) : (
    <div className="wmp-cover is-empty" style={{ width: size, height: size }}>
      <img src={MUSIC_ICON} alt="" />
    </div>
  );
}

/**
 * Windows Media Player 10, with owen's Spotify playlists as the library.
 * Playlists and songs come from a build-time snapshot (scripts/fetch-spotify.mjs);
 * playback goes through Spotify's embed player, which needs no keys in the browser.
 */
export default function MediaPlayer({ windowId }: AppProps) {
  const { playlists, user } = library;
  const [tab, setTab] = useState<Tab>(playlists.length ? 'library' : 'guide');
  const [selectedList, setSelectedList] = useState<Playlist | null>(playlists[0] ?? null);
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null);
  const [media, setMedia] = useState<Media | null>(null);

  const playTrack = (track: Track, playlist: Playlist) => setMedia({ kind: 'track', track, playlist });
  const playList = (playlist: Playlist) => {
    setMedia({ kind: 'playlist', playlist });
    setTab('playing');
  };

  const menus: Menu[] = [
    {
      label: 'File',
      items: [
        { label: 'Open...', keys: 'Ctrl+O', disabled: true },
        { label: 'Open URL...', keys: 'Ctrl+U', disabled: true },
        'separator',
        { label: 'Exit', onSelect: () => useWindows.getState().close(windowId) },
      ],
    },
    {
      label: 'View',
      items: TABS.map((t) => ({ label: t.label, checked: tab === t.id, onSelect: () => setTab(t.id) })),
    },
    {
      label: 'Play',
      items: [
        {
          label: 'Play Playlist',
          disabled: !selectedList,
          onSelect: () => selectedList && playList(selectedList),
        },
        { label: 'Stop', keys: 'Ctrl+S', disabled: !media, onSelect: () => setMedia(null) },
      ],
    },
    {
      label: 'Tools',
      items: [
        { label: 'Options...', disabled: true },
        { label: 'Download Visualizations...', disabled: true },
      ],
    },
    {
      label: 'Help',
      items: [
        {
          label: 'About Windows Media Player',
          onSelect: () =>
            showDialog({
              title: 'About Windows Media Player',
              kind: 'info',
              message:
                'Windows Media Player\nVersion 10.00.00.3802\n\nLibrary synced from Spotify. Songs play through Spotify: 30-second previews, or full songs if you are signed in to Spotify in this browser.',
            }),
        },
      ],
    },
  ];

  const list = selectedList;

  return (
    <div className="wmp">
      <MenuBar menus={menus} />
      <div className="wmp-taskbar" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`wmp-tab${tab === t.id ? ' is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className="wmp-brand">
          <img src={ICON} alt="" width={16} height={16} /> Windows Media Player
        </span>
      </div>

      <div className="wmp-main">
        {tab === 'library' && (
          <div className="wmp-library">
            <ul className="wmp-tree" role="tree">
              <li role="treeitem" aria-expanded className="wmp-tree-root">
                <img src={MUSIC_ICON} alt="" width={16} height={16} /> All Music
              </li>
              <li className="wmp-tree-group">My Playlists</li>
              {playlists.map((p) => (
                <li
                  key={p.id}
                  role="treeitem"
                  aria-selected={list?.id === p.id}
                  className={`wmp-tree-item${list?.id === p.id ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedList(p);
                    setSelectedTrack(null);
                  }}
                  onDoubleClick={() => playList(p)}
                >
                  {p.name}
                </li>
              ))}
              {playlists.length === 0 && <li className="wmp-tree-empty">(no playlists yet)</li>}
            </ul>
            <div className="wmp-details">
              {list ? (
                <>
                  <div className="wmp-list-head">
                    <Cover src={list.image} size={72} />
                    <div>
                      <h2>{list.name}</h2>
                      {list.description && <p>{list.description}</p>}
                      {list.total > 0 && (
                        <p className="wmp-dim">
                          {list.total} songs{list.tracks.length ? `, ${totalLength(list.tracks)}` : ''}
                        </p>
                      )}
                      <button onClick={() => playList(list)}>Play</button>{' '}
                      <a href={spotifyUrl('playlist', list.id)} target="_blank" rel="noopener">
                        Open in Spotify
                      </a>
                    </div>
                  </div>
                  {list.tracks.length > 0 ? (
                    <div className="wmp-table-wrap">
                      <table className="wmp-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Title</th>
                            <th>Length</th>
                            <th>Contributing Artist</th>
                            <th>Album</th>
                          </tr>
                        </thead>
                        <tbody>
                          {list.tracks.map((t, i) => (
                            <tr
                              key={`${t.id}:${i}`}
                              className={`${selectedTrack === `${t.id}:${i}` ? 'is-selected' : ''}${media?.kind === 'track' && media.track.id === t.id ? ' is-playing' : ''}`}
                              onClick={() => setSelectedTrack(`${t.id}:${i}`)}
                              onDoubleClick={() => playTrack(t, list)}
                            >
                              <td>{i + 1}</td>
                              <td>{t.name}</td>
                              <td>{fmtLength(t.ms)}</td>
                              <td>{t.artists}</td>
                              <td>{t.album}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="wmp-embed-box">
                      <SpotifyEmbed media={{ kind: 'playlist', playlist: list }} />
                    </div>
                  )}
                </>
              ) : (
                <EmptyLibrary />
              )}
            </div>
          </div>
        )}

        {tab === 'playing' && (
          <div className="wmp-playing">
            {media ? (
              <>
                <div className="wmp-playing-info">
                  <Cover src={media.kind === 'track' ? media.track.art ?? media.playlist.image : media.playlist.image} size={160} />
                  <h2>{media.kind === 'track' ? media.track.name : media.playlist.name}</h2>
                  <p>{media.kind === 'track' ? media.track.artists : media.playlist.total > 0 ? `${media.playlist.total} songs` : 'Playlist'}</p>
                  {media.kind === 'track' && <p className="wmp-dim">{media.track.album}</p>}
                </div>
                <div className="wmp-playing-embed">
                  <SpotifyEmbed media={media} />
                </div>
              </>
            ) : (
              <div className="wmp-idle">
                <p>Nothing is playing.</p>
                <p>Pick a playlist in the Library, then double-click a song.</p>
              </div>
            )}
          </div>
        )}

        {tab === 'guide' && (
          <div className="wmp-guide">
            <div className="wmp-guide-card">
              <Cover src={user.image} size={96} />
              <div>
                <h2>{user.name} on Spotify</h2>
                <p>
                  {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}{user.followers ? `, ${user.followers} followers` : ''}.
                </p>
                <p>
                  <a href={user.url} target="_blank" rel="noopener">
                    Open my Spotify profile
                  </a>
                </p>
              </div>
            </div>
            {playlists.length === 0 && <EmptyLibrary />}
            {playlists.length > 0 && (
              <ul className="wmp-guide-grid">
                {playlists.map((p) => (
                  <li key={p.id}>
                    <button
                      className="wmp-guide-tile"
                      onClick={() => {
                        setSelectedList(p);
                        setTab('library');
                      }}
                    >
                      <Cover src={p.image} size={96} />
                      <span>{p.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="wmp-controls">
        {media?.kind === 'track' ? (
          <SpotifyEmbed media={media} compact />
        ) : (
          <span className="wmp-dim">{media ? `Playlist: ${media.playlist.name}` : 'Ready'}</span>
        )}
      </div>
    </div>
  );
}

function EmptyLibrary() {
  return (
    <div className="wmp-empty">
      <p>Windows Media Player hasn't synced any playlists from Spotify yet.</p>
      <p>
        In the meantime, you can browse{' '}
        <a href={library.user.url} target="_blank" rel="noopener">
          my playlists on Spotify
        </a>
        .
      </p>
    </div>
  );
}
