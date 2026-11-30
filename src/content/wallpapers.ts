import cms from './cms.json';

/** Display Properties > Desktop backgrounds. Photos are owen's, reused from My Pictures (thumbs for previews). */
export interface Wallpaper {
  id: string;
  name: string;
  url: string;
  thumb: string;
}

export const wallpapers = cms.wallpapers as Wallpaper[];

export const wallpaperById = (id: string) => wallpapers.find((w) => w.id === id) ?? wallpapers[0];
