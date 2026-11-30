import { useEffect } from 'react';
import { useQuest, questItems } from '../store/quest';
import { launch } from '../lib/launch';
import { playSound } from '../lib/sound';

/** Celebrates (once) when every quest item is ticked off. */
export function QuestWatcher() {
  useEffect(() => {
    const check = (s: ReturnType<typeof useQuest.getState>) => {
      const complete = questItems(s).every((i) => i.done);
      if (complete && !s.celebrated) {
        s.setCelebrated(true);
        launch('quest');
        playSound('tada');
      } else if (!complete && s.celebrated) {
        s.setCelebrated(false);
      }
    };
    return useQuest.subscribe(check);
  }, []);
  return null;
}
