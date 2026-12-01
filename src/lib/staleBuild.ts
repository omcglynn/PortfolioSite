/**
 * After a deploy, a tab that was already open still asks for the old build's
 * file names, which no longer exist, so opening a not-yet-loaded program fails.
 * A reload picks up the new build (open windows are persisted, so the program
 * the visitor asked for opens right away). Guarded so a real outage can't loop.
 */
const KEY = 'xp-portfolio:stale-reload';

export const isChunkLoadError = (e: unknown) =>
  e instanceof Error &&
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
    e.message,
  );

/** Reloads once per minute at most. Returns false when it just reloaded and gave up. */
export function reloadForNewBuild(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* storage blocked: still worth one reload */
  }
  window.location.reload();
  return true;
}
