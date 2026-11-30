import { useEffect, useState } from 'react';
import { useEggs } from '../../store/eggs';
import { useQuest } from '../../store/quest';
import { playSound } from '../../lib/sound';

const SIZE = 110;
const SPEED = 140; // px per second

/** BonziBuddy climbs out of the Recycle Bin and strolls off the right edge of the desktop. */
export function BonziWalk() {
  const walking = useEggs((s) => s.bonziWalking);
  const setWalking = useEggs((s) => s.setBonziWalking);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!walking) return;
    // Start at the Recycle Bin icon, wherever the desktop put it.
    const bin = [...document.querySelectorAll<HTMLElement>('.desktop-icon')].find((el) =>
      el.textContent?.includes('Recycle Bin'),
    );
    const r = bin?.getBoundingClientRect();
    setStart({ x: Math.round(r ? r.left : 8), y: Math.round(r ? r.top + r.height / 2 - SIZE / 2 : 200) });
    playSound('bonziHello');
    useQuest.getState().mark('bonziWalk');
  }, [walking]);

  if (!walking || !start) return null;
  const distance = window.innerWidth - start.x + SIZE;
  const seconds = distance / SPEED;

  return (
    <div
      className="bonzi-walk"
      style={
        {
          left: start.x,
          top: start.y,
          '--walk-distance': `${distance}px`,
          '--walk-time': `${seconds}s`,
        } as React.CSSProperties
      }
      onAnimationEnd={(e) => {
        if (e.animationName === 'bonzi-walk') {
          setWalking(false);
          setStart(null);
        }
      }}
    >
      <div className="bonzi-say">Hiya! I'm going for a walk!</div>
      <img src="/assets/trash/bonziBud.png" alt="BonziBuddy" width={SIZE} height={SIZE} draggable={false} />
    </div>
  );
}
