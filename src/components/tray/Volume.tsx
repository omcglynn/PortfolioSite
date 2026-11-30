import { Fragment, useEffect, useRef, useState } from 'react';
import { useSettings } from '../../store/settings';
import { useQuest } from '../../store/quest';
import { useSystem } from '../../store/system';
import { launch } from '../../lib/launch';
import { playChime } from '../../lib/sound';
import { InfoIcon, VolumeIcon } from '../eggs/icons';
import { eggOn, settings } from '../../content/settings';
import '../../styles/eggs.css';

const BALLOON_KEY = 'xp-portfolio:balloon-shown';

/** Notification area icons: the volume control and the once-per-visit quest balloon. */
export default function TrayIcons() {
  const muted = useSettings((s) => s.muted);
  const [volumeOpen, setVolumeOpen] = useState(false);
  return (
    <div className="tray-icons">
      <button
        className="tray-icon"
        aria-label={muted ? 'Volume (muted)' : 'Volume'}
        aria-haspopup="dialog"
        aria-expanded={volumeOpen}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={() => setVolumeOpen((o) => !o)}
      >
        <VolumeIcon muted={muted} />
      </button>
      {volumeOpen && <VolumePopup onClose={() => setVolumeOpen(false)} />}
      {settings.balloon && eggOn('trayBalloon') && <QuestBalloon {...settings.balloon} />}
    </div>
  );
}

function VolumePopup({ onClose }: { onClose: () => void }) {
  const { muted, volume, setMuted, setVolume } = useSettings();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && onClose();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('keydown', key);
    };
  }, [onClose]);

  return (
    <div className="volume-popup" role="dialog" aria-label="Volume" ref={ref}>
      <span>Volume</span>
      <input
        type="range"
        className="volume-slider"
        min={0}
        max={100}
        value={volume}
        aria-label="Volume"
        // XP's tray slider is vertical; dragging plays a ding so you can hear the level.
        onChange={(e) => setVolume(Number(e.target.value))}
        onMouseUp={() => playChime('notify')}
      />
      <input
        type="checkbox"
        id="tray-mute"
        checked={muted}
        onChange={(e) => {
          setMuted(e.target.checked);
          if (e.target.checked) useQuest.getState().mark('mute');
        }}
      />
      <label htmlFor="tray-mute">Mute</label>
    </div>
  );
}

/** The once-per-visit balloon from Site Settings; clicking it opens the quest checklist. */
function QuestBalloon({ title, body }: { title: string; body: string }) {
  const login = useSystem((s) => s.screen !== 'desktop');
  const [show, setShow] = useState(false);

  // One balloon per visit, a few seconds after the desktop appears.
  useEffect(() => {
    if (login) return;
    try {
      if (sessionStorage.getItem(BALLOON_KEY)) return;
    } catch {
      return;
    }
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(BALLOON_KEY, '1');
      } catch {
        /* ignore */
      }
      setShow(true);
      playChime('notify');
    }, 3000);
    return () => clearTimeout(t);
  }, [login]);

  if (!show) return null;
  return (
    <div
      className="balloon"
      role="status"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => {
        setShow(false);
        launch('quest');
      }}
    >
      <button
        className="balloon-x"
        aria-label="Close"
        onClick={(e) => {
          e.stopPropagation();
          setShow(false);
        }}
      />
      <div className="balloon-title">
        <InfoIcon />
        {title}
      </div>
      <p>
        {body.split('\n').map((line, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
