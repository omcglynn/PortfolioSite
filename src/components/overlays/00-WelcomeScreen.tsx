import { useEffect, useState } from 'react';
import { useSystem } from '../../store/system';
import { profile } from '../../content/profile';
import { playChime } from '../../lib/sound';
import { isMobileNow } from '../../lib/useIsMobile';
import { eggOn } from '../../content/settings';
import '../../styles/eggs.css';

const LOGIN_KEY = 'xp-portfolio:logged-in';

/**
 * XP Welcome screen. Shown once per visit on arrival (never on phones), and again after
 * Start > Log Off. One click on the user tile (or anywhere) logs in with the startup sound.
 */
export default function WelcomeScreen() {
  const screen = useSystem((s) => s.screen);
  const setScreen = useSystem((s) => s.setScreen);
  const [welcoming, setWelcoming] = useState(false);

  useEffect(() => {
    try {
      if (!eggOn('loginScreen') || sessionStorage.getItem(LOGIN_KEY) || isMobileNow()) return;
      sessionStorage.setItem(LOGIN_KEY, '1');
    } catch {
      return; // storage blocked: skip the screen rather than show it on every load
    }
    useSystem.getState().setScreen('logged-off');
  }, []);

  if (screen !== 'logged-off') return null;

  const go = () => {
    if (welcoming) return;
    setWelcoming(true);
    // Audio is allowed now: this is the visitor's first gesture.
    playChime('startup');
    setTimeout(() => {
      setWelcoming(false);
      setScreen('desktop');
    }, 1400);
  };

  return (
    <div className="login-screen" role="dialog" aria-label="Welcome" onClick={go}>
      <div className="login-band is-top" />
      <div className="login-main">
        {welcoming ? (
          <p className="login-welcome">welcome</p>
        ) : (
          <>
            <div className="login-left">
              <p className="login-brand">
                Owen's PC
                <span>Portfolio Edition</span>
              </p>
              <p className="login-hint">To begin, click your user name</p>
            </div>
            <div className="login-divider" />
            <div className="login-right">
              <button className="login-user" autoFocus onClick={go}>
                <img src={profile.photo} alt="" draggable={false} />
                <span>{profile.name}</span>
              </button>
            </div>
          </>
        )}
      </div>
      <div className="login-band is-bottom">
        {!welcoming && (
          <>
            <span className="login-off">
              <span className="login-off-icon" aria-hidden />
              Turn off computer
            </span>
            <span className="login-footnote">
              After you log on, you can poke around, open my projects
              <br />
              and find the secrets hidden on this PC.
            </span>
          </>
        )}
      </div>
    </div>
  );
}
