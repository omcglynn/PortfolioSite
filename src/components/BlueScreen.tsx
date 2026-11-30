import { useEffect } from 'react';
import { useSystem } from '../store/system';
import { playSound, stopSound } from '../lib/sound';

/** My Network Places "crashes" the machine. Any key or the button brings it back. */
export function BlueScreen() {
  const bsod = useSystem((s) => s.bsod);
  const setBsod = useSystem((s) => s.setBsod);

  useEffect(() => {
    if (!bsod) return;
    playSound('error');
    const onKey = () => setBsod(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopSound('error');
    };
  }, [bsod, setBsod]);

  if (!bsod) return null;
  return (
    <div className="bsod" role="alert">
      <div className="bsod-text">
        <p>A problem has been detected and Windows has been shut down to prevent damage to your computer.</p>
        <p>NETWORK_PLACES_NOT_FOUND</p>
        <p>
          If this is the first time you've seen this Stop error screen, restart your computer. If this screen appears
          again, follow these steps:
        </p>
        <p>
          Check to make sure any new hardware or software is properly installed. If this is a new installation, ask your
          hardware or software manufacturer for any Windows XP updates you might need.
        </p>
        <p>
          If problems continue, disable or remove any newly installed hardware or software. Disable BIOS memory options
          such as caching or shadowing. If you need to use Safe Mode to remove or disable components, restart your
          computer, press F8 to select Advanced Startup Options, and then select Safe Mode.
        </p>
        <p>Technical information:</p>
        <p>*** STOP: 0x0000007E (0xC0000005, 0xF7A8A0B0, 0xF7A8A2B4, 0xF7A8A1B0)</p>
        <button className="bsod-button" onClick={() => setBsod(false)} autoFocus>
          jk lol
        </button>
      </div>
    </div>
  );
}
