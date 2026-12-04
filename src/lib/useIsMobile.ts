import { useSyncExternalStore } from 'react';

/** Phones in either orientation (keep in sync with the CSS phone blocks). */
const QUERY = '(max-width: 768px), (pointer: coarse) and (max-height: 500px)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

export function isMobileNow() {
  return window.matchMedia(QUERY).matches;
}

/** True on phone-sized screens, where windows open full screen and can't be dragged. */
export function useIsMobile() {
  return useSyncExternalStore(subscribe, isMobileNow, () => false);
}
