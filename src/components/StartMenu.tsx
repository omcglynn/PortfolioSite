import { useEffect, useRef } from 'react';
import { profile } from '../content/profile';
import { startMenuPinned, startMenuPlaces } from '../content/shortcuts';
import { runShortcut, type Shortcut } from '../lib/launch';

export function StartMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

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
    };
  }, [onClose]);

  const item = (s: Shortcut, big: boolean) => (
    <li key={s.label}>
      <button
        role="menuitem"
        className={`start-item${big ? ' is-big' : ''}`}
        onClick={() => {
          runShortcut(s);
          onClose();
        }}
      >
        <img src={s.icon} alt="" />
        <span>{s.label}</span>
      </button>
    </li>
  );

  return (
    <div className="start-menu" ref={ref} role="menu" aria-label="Start menu">
      <header className="start-menu-header">
        <img src={profile.photo} alt="" />
        <span>{profile.name}</span>
      </header>
      <div className="start-menu-body">
        <ul className="start-menu-left">{startMenuPinned.map((s) => item(s, true))}</ul>
        <ul className="start-menu-right">{startMenuPlaces.map((s) => item(s, false))}</ul>
      </div>
      <footer className="start-menu-footer">
        <a className="start-footer-button" href={`mailto:${profile.email}`}>
          Contact
        </a>
      </footer>
    </div>
  );
}
