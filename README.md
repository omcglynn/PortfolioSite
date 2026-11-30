# Windows XP Portfolio

Owen McGlynn's portfolio, built as a Windows XP desktop in the browser. Live at [owenmc.me](https://owenmc.me).

## Stack

- React + TypeScript + Vite
- [XP.css](https://github.com/botoxparty/xp.css) for window chrome and form controls
- [Zustand](https://github.com/pmndrs/zustand) for window state (saved to localStorage)
- [react-rnd](https://github.com/bokuweb/react-rnd) for dragging and resizing

## Layout

```
src/
  apps/          one component per program, plus registry.ts that lists them
  components/    the shell: Desktop, Window, Taskbar, Start menu, Clock
  content/       everything you'd edit to change what the site says
  lib/launch.ts  open an app or shortcut from anywhere
  store/         window manager state
scripts/
  generate-file-system.mjs   builds the virtual C: drive from public/assets
  optimize-photos.mjs        converts photos to WebP + thumbnails
public/assets/   documents, photos, icons, sounds, fonts
```

## Common edits

- **Change bio, links or skills:** `src/content/profile.ts`
- **Add a project:** add an entry to `src/content/projects.ts`. It shows up on the desktop and in the Start menu automatically.
- **Add photos:** drop JPG/PNG files into `public/assets/My Pictures/<album>/` and run `npm run photos`.
- **Add a program:** create `src/apps/<id>/` with the component and a `manifest.ts` that default-exports `defineApp({...})` (see `src/apps/types.ts`). The registry finds it automatically, the component is lazy-loaded on first open, and the manifest's `shortcuts` put it on the desktop and in the Start menu. No shared file needs editing.
- **Add something that floats over the desktop** (easter eggs, screens): drop a component with a default export into `src/components/overlays/`. **Tray icons** go in `src/components/tray/`. Both are mounted automatically.
- **Desktop hooks:** `src/store/desktop.ts` (wallpaper override, right-click handler) and `src/store/system.ts` (blue screen, Log Off / Turn Off, login screen state).

## Scripts

```
npm run dev       # local dev server
npm run build     # type-check and build to dist/
npm run preview   # serve the built site
```

Pushing to `main` builds and publishes to the `gh-pages` branch through GitHub Actions.
