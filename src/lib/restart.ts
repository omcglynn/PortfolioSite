/**
 * Restart / turn back on: reload the site as a fresh session. Open windows and
 * document tabs are forgotten and the Welcome screen shows again. Things the
 * visitor chose or earned stay: quest progress, volume, wallpaper, icon spots.
 */
const SESSION_STATE = ['xp-portfolio:windows', 'xp-portfolio:docviewer', 'xp-portfolio:notepad'];

export function restartFresh() {
  try {
    SESSION_STATE.forEach((k) => localStorage.removeItem(k));
    sessionStorage.clear();
  } catch {
    /* storage blocked: a plain reload is the best we can do */
  }
  window.location.reload();
}
