import { useState } from 'react';
import type { AppProps } from '../types';
import { MenuBar, type Menu } from '../shared/MenuBar';
import { useWindows } from '../../store/windows';
import { useSettings } from '../../store/settings';
import { showDialog } from '../../store/dialog';
import { fmtLength, library, spotifyUrl, totalLength, type Playlist, type Track } from './library';
import { useSpotifyPlayer } from './spotifyPlayer';
import './wmplayer.css';

type Tab = 'playing' | 'library' | 'guide';
const TABS: { id: Tab; label: string }[] = [
  { id: 'playing', label: 'Now Playing' },
  { id: 'library', label: 'Library' },
  { id: 'guide', label: 'Guide' },
];
const ICON = '/assets/images/icons/media-player.png';
const MUSIC_ICON = '/assets/images/icons/myMusic.png';

interface Queue {
  playlist: Playlist;
  index: number;
}

const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function Cover({ src, size }: { src: string | null; size: number }) {
  return src ? (
    <img className="wmp-cover" src={src} alt="" width={size} height={size} />
  ) : (
    <div className="wmp-cover is-empty" style={{ width: size, height: size }}>
      <img src={MUSIC_ICON} alt="" />
    </div>
  );
}

/** WMP-style round transport button with a drawn glyph (no icon fonts). */
function Transport({ glyph, label, onClick, disabled, big }: { glyph: string; label: string; onClick: () => void; disabled?: boolean; big?: boolean }) {
  return (
    <button className={`wmp-btn${big ? ' is-big' : ''}`} aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      <span className={`wmp-glyph is-${glyph}`} />
    </button>
  );
}

/**
 * Windows Media Player 10, with owen's Spotify playlists as the library.
 * Everything visible is WMP; sound comes from a hidden Spotify embed driven
 * through Spotify's iFrame API (see spotifyPlayer.ts).
 */
export default function MediaPlayer({ windowId }: AppProps) {
  const { playlists, user } = library;
  const [tab, setTab] = useState<Tab>(playlists.length ? 'library' : 'guide');
  const [selectedList, setSelectedList] = useState<Playlist | null>(playlists[0] ?? null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [queue, setQueue] = useState<Queue | null>(null);
  const muted = useSettings((s) => s.muted);
  const setMuted = useSettings((s) => s.setMuted);

  const current: Track | null = queue ? queue.playlist.tracks[queue.index] ?? null : null;
  const playAt = (playlist: Playlist, index: number) => {
    const track = playlist.tracks[index];
    if (!track) return;
    if (muted) setMuted(false);
    setQueue({ playlist, index });
    player.play(`spotify:track:${track.id}`);
  };
  const step = (delta: number) => queue && playAt(queue.playlist, (queue.index + delta + queue.playlist.tracks.length) % queue.playlist.tracks.length);
  const player = useSpotifyPlayer(() => step(1));
  const { playback } = player;
  const isPlaying = playback.state === 'playing' || playback.state === 'loading';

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
        { label: isPlaying ? 'Pause' : 'Play', keys: 'Ctrl+P', disabled: !queue && !selectedList, onSelect: () => (queue ? player.toggle() : selectedList && playAt(selectedList, 0)) },
        { label: 'Stop', keys: 'Ctrl+S', disabled: !queue, onSelect: player.stop },
        'separator',
        { label: 'Previous', keys: 'Ctrl+B', disabled: !queue, onSelect: () => step(-1) },
        { label: 'Next', keys: 'Ctrl+F', disabled: !queue, onSelect: () => step(1) },
        'separator',
        { label: 'Mute', keys: 'F8', checked: muted, onSelect: () => setMuted(!muted) },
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
                'Windows Media Player\nVersion 10.00.00.3802\n\nLibrary synced from Owen\'s Spotify. Songs stream from Spotify: 30-second previews, or whole songs if you are signed in to Spotify in this browser.',
            }),
        },
      ],
    },
  ];

  const list = selectedList;
  const status =
    playback.state === 'error'
      ? 'Spotify could not be reached'
      : current
        ? `${playback.state === 'loading' ? 'Connecting' : playback.state === 'paused' ? 'Paused' : playback.state === 'idle' ? 'Stopped' : 'Playing'}: ${current.name} - ${current.artists}`
        : 'Ready';

  return (
    <div className="wmp">
      <MenuBar menus={menus} />
      <div className="wmp-taskbar" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={`wmp-tab${tab === t.id ? ' is-active' : ''}`} onClick={() => setTab(t.id)}>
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
                    setSelectedRow(null);
                  }}
                  onDoubleClick={() => playAt(p, 0)}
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
                      {list.tracks.length > 0 && (
                        <p className="wmp-dim">
                          {list.tracks.length} items, {totalLength(list.tracks)}
                        </p>
                      )}
                      <button onClick={() => playAt(list, 0)} disabled={!list.tracks.length}>
                        Play
                      </button>{' '}
                      <a href={spotifyUrl('playlist', list.id)} target="_blank" rel="noopener">
                        Open in Spotify
                      </a>
                    </div>
                  </div>
                  <div className="wmp-table-wrap">
                    <table className="wmp-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Title</th>
                          <th>Contributing Artist</th>
                          <th>Length</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.tracks.map((t, i) => (
                          <tr
                            key={`${t.id}:${i}`}
                            className={`${selectedRow === i ? 'is-selected' : ''}${queue?.playlist.id === list.id && queue.index === i ? ' is-playing' : ''}`}
                            onClick={() => setSelectedRow(i)}
                            onDoubleClick={() => playAt(list, i)}
                          >
                            <td>{i + 1}</td>
                            <td>{t.name}</td>
                            <td>{t.artists}</td>
                            <td>{fmtLength(t.ms)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {list.tracks.length === 0 && <p className="wmp-empty">This playlist has no items.</p>}
                  </div>
                </>
              ) : (
                <EmptyLibrary />
              )}
            </div>
          </div>
        )}

        {tab === 'playing' && (
          <div className="wmp-playing">
            <div className="wmp-stage">
              {current && queue ? (
                <>
                  <Cover src={queue.playlist.image} size={180} />
                  <div className={`wmp-viz${playback.state === 'playing' ? ' is-on' : ''}`} aria-hidden>
                    {Array.from({ length: 16 }, (_, i) => (
                      <span key={i} style={{ animationDelay: `${(i * 137) % 900}ms` }} />
                    ))}
                  </div>
                  <h2>{current.name}</h2>
                  <p>{current.artists}</p>
                </>
              ) : (
                <div className="wmp-idle">
                  <p>Nothing is playing.</p>
                  <p>Pick a playlist in the Library and double-click a song.</p>
                </div>
              )}
            </div>
            {queue && (
              <ol className="wmp-queue">
                <li className="wmp-queue-head">{queue.playlist.name}</li>
                {queue.playlist.tracks.map((t, i) => (
                  <li key={`${t.id}:${i}`} className={i === queue.index ? 'is-current' : ''} onDoubleClick={() => playAt(queue.playlist, i)}>
                    <span>{t.name}</span>
                    <span>{fmtLength(t.ms)}</span>
                  </li>
                ))}
              </ol>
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
                  {playlists.length} {playlists.length === 1 ? 'playlist' : 'playlists'}
                  {user.followers ? `, ${user.followers} followers` : ''}.
                </p>
                <p>
                  <a href={user.url} target="_blank" rel="noopener">
                    Open my Spotify profile
                  </a>
                </p>
              </div>
            </div>
            {playlists.length === 0 ? (
              <EmptyLibrary />
            ) : (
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

      <div className="wmp-transport">
        <input
          className="wmp-seek"
          type="range"
          min={0}
          max={Math.max(1, playback.duration)}
          step={0.1}
          value={Math.min(playback.position, playback.duration || 0)}
          disabled={!queue || !playback.duration}
          onChange={(e) => player.seek(Number(e.target.value))}
          aria-label="Seek"
        />
        <div className="wmp-transport-row">
          <span className="wmp-status" title={status}>
            {status}
          </span>
          <div className="wmp-buttons">
            <Transport
              glyph={isPlaying ? 'pause' : 'play'}
              label={isPlaying ? 'Pause' : 'Play'}
              big
              disabled={!queue && !selectedList?.tracks.length}
              onClick={() => (queue ? player.toggle() : selectedList && playAt(selectedList, 0))}
            />
            <Transport glyph="stop" label="Stop" onClick={player.stop} disabled={!queue} />
            <Transport glyph="prev" label="Previous" onClick={() => step(-1)} disabled={!queue} />
            <Transport glyph="next" label="Next" onClick={() => step(1)} disabled={!queue} />
            <Transport glyph={muted ? 'muted' : 'sound'} label={muted ? 'Sound' : 'Mute'} onClick={() => setMuted(!muted)} />
          </div>
          <span className="wmp-time">
            {fmtTime(playback.position)} / {fmtTime(playback.duration)}
          </span>
        </div>
      </div>
      {/* Spotify's player lives here, out of sight. */}
      <div className="wmp-hidden-player" ref={player.hostRef} aria-hidden />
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
