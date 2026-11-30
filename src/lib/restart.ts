/**
 * Restart / turn back on: reset the whole site to how a first-time visitor sees
 * it. Windows, tabs, icon positions, quest progress, sound, wallpaper and game
 * settings are all cleared, and the Welcome screen shows again.
 */

export function restartFresh() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('xp-portfolio:'))
      .forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch {
    /* storage blocked: a plain reload is the best we can do */
  }
  window.location.reload();
}
