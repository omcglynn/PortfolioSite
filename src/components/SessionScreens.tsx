import { useEffect, type ReactNode } from 'react';
import { useSystem } from '../store/system';
import { restartFresh } from '../lib/restart';
import { LogOffIcon, RestartIcon, TurnOffIcon } from './SessionIcons';

function SessionButton({ icon, label, onClick, disabled }: { icon: ReactNode; label: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      className={`session-btn${disabled ? ' is-disabled' : ''}`}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e) => !disabled && e.key === 'Enter' && onClick?.()}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}

/** The Log Off / Turn Off Computer dialogs and the shutdown screen. */
export function SessionScreens() {
  const { sessionDialog, setSessionDialog, screen, setScreen } = useSystem();

  useEffect(() => {
    if (!sessionDialog) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSessionDialog(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [sessionDialog, setSessionDialog]);

  if (screen === 'shutdown') {
    return (
      <div className="shutdown-screen" onClick={restartFresh}>
        <p>It is now safe to turn off your computer.</p>
        <small>Click anywhere to turn it back on.</small>
      </div>
    );
  }

  if (!sessionDialog) return null;
  const isLogOff = sessionDialog === 'logoff';

  return (
    <div className="session-backdrop">
      <div className="session-dialog" role="dialog" aria-label={isLogOff ? 'Log Off Windows' : 'Turn off computer'}>
        <header>
          <span>{isLogOff ? 'Log Off Windows' : 'Turn off computer'}</span>
          <img src="/assets/images/windows/start-button.png" alt="" />
        </header>
        <div className="session-body">
          {isLogOff ? (
            <>
              <SessionButton icon={<RestartIcon size={32} />} label="Switch User" onClick={() => setScreen('logged-off')} />
              <SessionButton icon={<LogOffIcon size={32} />} label="Log Off" onClick={() => setScreen('logged-off')} />
            </>
          ) : (
            <>
              <SessionButton icon={<LogOffIcon size={32} />} label="Stand By" disabled />
              <SessionButton icon={<TurnOffIcon size={32} />} label="Turn Off" onClick={() => setScreen('shutdown')} />
              <SessionButton icon={<RestartIcon size={32} />} label="Restart" onClick={restartFresh} />
            </>
          )}
        </div>
        <footer>
          <button onClick={() => setSessionDialog(null)}>Cancel</button>
        </footer>
      </div>
    </div>
  );
}
