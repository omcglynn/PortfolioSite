/** Display Properties > Desktop backgrounds. Photos are owen's, reused from My Pictures (thumbs for previews). */
export interface Wallpaper {
  id: string;
  name: string;
  url: string;
  thumb: string;
}

const pic = (id: string, name: string, path: string): Wallpaper => {
  const slash = path.lastIndexOf('/');
  return {
    id,
    name,
    url: `/assets/My Pictures/${path}`,
    thumb: `/assets/My Pictures/${path.slice(0, slash)}/.thumbs/${path.slice(slash + 1)}`,
  };
};

export const wallpapers: Wallpaper[] = [
  {
    id: 'bliss',
    name: 'Bliss',
    url: '/assets/images/backgrounds/desktop-background.png',
    thumb: '/assets/images/backgrounds/desktop-background.png',
  },
  pic('prairie', 'Prairie', 'Adventures/s24Roadtrip/IMG_1495.webp'),
  pic('canyon', 'Grand Canyon', 'Adventures/s24Roadtrip/IMG_1553.webp'),
  pic('monument', 'Monument Valley', 'Adventures/s24Roadtrip/IMG_1571.webp'),
  pic('dusk', 'Desert Dusk', 'Adventures/s24Roadtrip/IMG_1576.webp'),
  pic('rockies', 'Rockies', 'Adventures/s24Roadtrip/IMG_1509.webp'),
  pic('moat', 'Imperial Palace', 'Adventures/japan24/IMG_0686.webp'),
  pic('fairlady', 'Tokyo Auto Salon', 'Adventures/japan24/IMG_0215.webp'),
];

export const wallpaperById = (id: string) => wallpapers.find((w) => w.id === id) ?? wallpapers[0];
