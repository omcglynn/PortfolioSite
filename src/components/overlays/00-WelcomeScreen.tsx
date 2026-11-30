import { useSystem } from '../../store/system';
import { profile } from '../../content/profile';

/**
 * Placeholder Welcome screen shown after Log Off. The easter-eggs work owns this
 * file and may replace it entirely with the full login screen.
 */
export default function WelcomeScreen() {
  const screen = useSystem((s) => s.screen);
  const setScreen = useSystem((s) => s.setScreen);
  if (screen !== 'logged-off') return null;
  return (
    <div className="welcome-screen">
      <div className="welcome-left">
        <img src="/assets/images/windows/start-button.png" alt="" width={48} height={48} />
        <p>To begin, click your user name</p>
      </div>
      <div className="welcome-right">
        <div role="button" tabIndex={0} className="welcome-user" onClick={() => setScreen('desktop')} onKeyDown={(e) => e.key === 'Enter' && setScreen('desktop')}>
          <img src={profile.photo} alt="" />
          <span>{profile.shortName}</span>
        </div>
      </div>
    </div>
  );
}
