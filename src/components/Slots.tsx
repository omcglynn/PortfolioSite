import type { ComponentType } from 'react';

/*
 * Extension slots. Any file dropped into these folders is mounted by the shell
 * automatically (sorted by filename), so features like easter eggs or tray
 * icons never need to edit Desktop.tsx or Taskbar.tsx.
 *
 *   src/components/overlays/*.tsx  -> rendered once over the desktop (default export)
 *   src/components/tray/*.tsx      -> rendered in the notification area, left of the clock
 */
type Mod = { default: ComponentType };

const sorted = (mods: Record<string, Mod>) =>
  Object.keys(mods)
    .sort()
    .map((k) => [k, mods[k].default] as const);

const overlays = sorted(import.meta.glob<Mod>('./overlays/*.tsx', { eager: true }));
const trayIcons = sorted(import.meta.glob<Mod>('./tray/*.tsx', { eager: true }));

export function OverlaySlot() {
  return (
    <>
      {overlays.map(([k, C]) => (
        <C key={k} />
      ))}
    </>
  );
}

export function TraySlot() {
  return (
    <>
      {trayIcons.map(([k, C]) => (
        <C key={k} />
      ))}
    </>
  );
}
