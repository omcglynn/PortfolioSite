/**
 * After a deploy, a tab that was already open still asks for the old build's
 * file names, which no longer exist, so opening a not-yet-loaded program fails.
 * The window then asks the visitor to refresh (open windows are persisted, so
 * the program they wanted opens right away on the new build).
 */
export const isChunkLoadError = (e: unknown) =>
  e instanceof Error &&
  /dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
    e.message,
  );
