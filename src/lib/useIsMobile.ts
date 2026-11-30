import { useSyncExternalStore } from 'react';

const QUERY = '(max-width: 768px)';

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
