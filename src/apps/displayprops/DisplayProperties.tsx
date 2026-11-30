import '../../styles/eggs.css';
import { useState } from 'react';
import type { AppProps } from '../types';
import { Tabs } from '../../components/ui/Tabs';
import { DialogButtons } from '../../components/ui/DialogButtons';
import { wallpapers, wallpaperById } from '../../content/wallpapers';
import { useSettings } from '../../store/settings';
import { useQuest } from '../../store/quest';
import { useWindows } from '../../store/windows';

/** Desktop > right-click > Properties. The Desktop tab really changes the wallpaper. */
export function DisplayProperties({ windowId }: AppProps) {
  const current = useSettings((s) => s.wallpaper);
  const setWallpaper = useSettings((s) => s.setWallpaper);
  const [pick, setPick] = useState(current);
  const [position, setPosition] = useState('Stretch');

  const apply = () => {
    if (pick !== useSettings.getState().wallpaper) {
      setWallpaper(pick);
      useQuest.getState().mark('wallpaper');
    }
  };
  const close = () => useWindows.getState().close(windowId);
  const preview = wallpaperById(pick);

  const desktop = (
    <div className="display-props-page">
      <Monitor>
        <img src={preview.thumb} alt="" className={`monitor-wall is-${position.toLowerCase()}`} />
      </Monitor>
      <div className="display-props-row">
        <div className="display-props-list">
          <label id="bg-label">Background:</label>
          <ul
            className="dp-bglist"
            role="listbox"
            aria-labelledby="bg-label"
            tabIndex={0}
            onKeyDown={(e) => {
              const i = wallpapers.findIndex((w) => w.id === pick);
              if (e.key === 'ArrowDown') setPick(wallpapers[Math.min(i + 1, wallpapers.length - 1)].id);
              else if (e.key === 'ArrowUp') setPick(wallpapers[Math.max(i - 1, 0)].id);
              else return;
              e.preventDefault();
            }}
          >
            {wallpapers.map((w) => (
              <li
                key={w.id}
                role="option"
                aria-selected={pick === w.id}
                className={pick === w.id ? 'is-selected' : undefined}
                onMouseDown={() => setPick(w.id)}
                onDoubleClick={apply}
              >
                <img src="/assets/images/icons/myPics.png" alt="" width={16} height={16} />
                {w.name}
              </li>
            ))}
          </ul>
        </div>
        <div className="display-props-side">
          <button disabled>Browse...</button>
          <label htmlFor="dp-position">Position:</label>
          <select id="dp-position" value={position} onChange={(e) => setPosition(e.target.value)}>
            <option>Center</option>
            <option>Tile</option>
            <option>Stretch</option>
          </select>
          <label>Color:</label>
          <button className="color-swatch" disabled aria-label="Background color">
            <span />
          </button>
        </div>
      </div>
      <div className="display-props-customize">
        <button disabled>Customize Desktop...</button>
      </div>
    </div>
  );

  const themes = (
    <div className="display-props-page">
      <Monitor>
        <img src={preview.thumb} alt="" className="monitor-wall is-stretch" />
      </Monitor>
      <fieldset>
        <legend>Theme</legend>
        <p>A theme is a background plus a set of sounds, icons, and other elements.</p>
        <select defaultValue="xp">
          <option value="xp">Windows XP (Modified)</option>
        </select>
      </fieldset>
    </div>
  );

  const screenSaver = (
    <div className="display-props-page">
      <Monitor>
        <div className="monitor-blank" />
      </Monitor>
      <fieldset>
        <legend>Screen saver</legend>
        <select defaultValue="none" disabled>
          <option value="none">(None)</option>
        </select>
        <p>Owen's PC never sleeps. Screen savers have been disabled by your administrator.</p>
      </fieldset>
    </div>
  );

  const appearance = (
    <div className="display-props-page display-props-appearance">
      <Monitor>
        <div className="monitor-sample">
          <div className="monitor-sample-title">Active Window</div>
          <div className="monitor-sample-body">Window Text</div>
        </div>
      </Monitor>
      <label>Windows and buttons:</label>
      <select defaultValue="xp">
        <option value="xp">Windows XP style</option>
      </select>
      <label>Color scheme:</label>
      <select defaultValue="blue">
        <option value="blue">Default (blue)</option>
      </select>
      <label>Font size:</label>
      <select defaultValue="normal">
        <option value="normal">Normal</option>
      </select>
    </div>
  );

  const settings = (
    <div className="display-props-page">
      <p>
        Display:
        <br />
        <b>Plug and Play Monitor on Owen's Portfolio Adapter</b>
      </p>
      <fieldset>
        <legend>Screen resolution</legend>
        <p>
          {window.screen.width} by {window.screen.height} pixels
        </p>
      </fieldset>
      <fieldset>
        <legend>Color quality</legend>
        <select defaultValue="32" disabled>
          <option value="32">Highest (32 bit)</option>
        </select>
      </fieldset>
    </div>
  );

  return (
    <div className="xp-dialog display-props">
      <Tabs
        initial="desktop"
        tabs={[
          { id: 'themes', label: 'Themes', content: themes },
          { id: 'desktop', label: 'Desktop', content: desktop },
          { id: 'screensaver', label: 'Screen Saver', content: screenSaver },
          { id: 'appearance', label: 'Appearance', content: appearance },
          { id: 'settings', label: 'Settings', content: settings },
        ]}
      />
      <DialogButtons>
        <button
          onClick={() => {
            apply();
            close();
          }}
        >
          OK
        </button>
        <button onClick={close}>Cancel</button>
        <button disabled={pick === current} onClick={apply}>
          Apply
        </button>
      </DialogButtons>
    </div>
  );
}

function Monitor({ children }: { children: React.ReactNode }) {
  return (
    <div className="monitor" aria-hidden>
      <div className="monitor-screen">{children}</div>
      <div className="monitor-stand" />
    </div>
  );
}
