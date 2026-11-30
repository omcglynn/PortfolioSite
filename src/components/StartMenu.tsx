import { useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile';
import { startMenuPinned, startMenuPlaces, startMenuPrograms } from '../content/shortcuts';
import { runShortcut, type Shortcut } from '../lib/launch';
import { useSystem } from '../store/system';
import { LogOffIcon, TurnOffIcon } from './SessionIcons';

/** How many programs show directly in the white column; the rest live under All Programs. */
const RECENT_PROGRAMS = 5;

export function StartMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [allOpen, setAllOpen] = useState(false);
  const hoverTimer = useRef<number>(undefined);
  const setSessionDialog = useSystem((s) => s.setSessionDialog);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(hoverTimer.current);
    };
  }, [onClose]);

  const run = (s: Shortcut) => {
    runShortcut(s);
    onClose();
  };

  const item = (s: Shortcut, className: string) => (
    <div
      key={s.label}
      role="menuitem"
      tabIndex={0}
      className={`sm-item ${className}`}
      onClick={() => run(s)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && run(s)}
      onMouseEnter={() => setAllOpen(false)}
    >
      <img src={s.icon} alt="" draggable={false} />
      {s.subtitle ? (
        <div>
          <b>{s.label}</b>
          <small>{s.subtitle}</small>
        </div>
      ) : (
        <span>{s.label}</span>
      )}
    </div>
  );

  // XP opens All Programs on hover after a short delay, not on click.
  const hoverAll = (open: boolean) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setAllOpen(open), open ? 300 : 0);
  };

  return (
    <div className="start-menu" ref={ref} role="menu" aria-label="Start menu">
      <header className="sm-header">
        <img src={profile.photo} alt="" draggable={false} />
        <span>{profile.name}</span>
      </header>
      <div className="sm-body">
        <div className="sm-orange" />
        <div className="sm-left">
          {startMenuPinned.map((s) => item(s, 'sm-pinned'))}
          <div className="sm-sep" />
          {startMenuPrograms.slice(0, RECENT_PROGRAMS).map((s) => item(s, ''))}
          <div className="sm-spacer" />
          <div className="sm-sep" />
          <div
            role="menuitem"
            tabIndex={0}
            aria-haspopup="menu"
            aria-expanded={allOpen}
            className={`sm-item sm-all${allOpen ? ' is-open' : ''}`}
            onMouseEnter={() => hoverAll(true)}
            onClick={() => setAllOpen(true)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === 'ArrowRight') && setAllOpen(true)}
          >
            <span>All Programs</span>
            <i className="sm-all-arrow" aria-hidden />
          </div>
        </div>
        <div className="sm-right">{startMenuPlaces.map((s) => item(s, 'sm-strong'))}</div>
        {allOpen && (
          <div className="sm-submenu" role="menu" aria-label="All Programs" onMouseEnter={() => hoverAll(true)}>
            {[...startMenuPinned, ...startMenuPrograms].map((s) => (
              <div
                key={s.label}
                role="menuitem"
                tabIndex={0}
                className="sm-sub-item"
                onClick={() => run(s)}
                onKeyDown={(e) => e.key === 'Enter' && run(s)}
              >
                <img src={s.icon} alt="" draggable={false} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <footer className="sm-footer">
        <div
          role="menuitem"
          tabIndex={0}
          className="sm-foot-btn"
          onClick={() => {
            setSessionDialog('logoff');
            onClose();
          }}
        >
          <LogOffIcon />
          <span>Log Off</span>
        </div>
        <div
          role="menuitem"
          tabIndex={0}
          className="sm-foot-btn"
          onClick={() => {
            setSessionDialog('turnoff');
            onClose();
          }}
        >
          <TurnOffIcon />
          <span>Turn Off Computer</span>
        </div>
      </footer>
    </div>
  );
}
