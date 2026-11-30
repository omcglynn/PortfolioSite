/**
 * Default playlist: the Creative Commons "netBloc Vol. 24" album that Webamp's own demo
 * ships, streamed from Webamp's music repo so none of it lives in this repo.
 * MP3s dropped into public/assets/My Music are added ahead of these automatically.
 */
const BASE = 'https://raw.githubusercontent.com/captbaritone/webamp-music/4b556fbf';
const ALBUM = 'netBloc Vol. 24: tiuqottigeloot';

export const netBlocTracks = [
  { url: `${BASE}/Diablo_Swing_Orchestra_-_01_-_Heroines.mp3`, duration: 322.612245, metaData: { title: "Heroines", artist: "Diablo Swing Orchestra", album: ALBUM } },
  { url: `${BASE}/Eclectek_-_02_-_We_Are_Going_To_Eclecfunk_Your_Ass.mp3`, duration: 190.093061, metaData: { title: "We Are Going To Eclecfunk Your Ass", artist: "Eclectek", album: ALBUM } },
  { url: `${BASE}/Auto-Pilot_-_03_-_Seventeen.mp3`, duration: 214.622041, metaData: { title: "Seventeen", artist: "Auto-Pilot", album: ALBUM } },
  { url: `${BASE}/Muha_-_04_-_Microphone.mp3`, duration: 181.838367, metaData: { title: "Microphone", artist: "Muha", album: ALBUM } },
  { url: `${BASE}/Just_Plain_Ant_-_05_-_Stumble.mp3`, duration: 86.047347, metaData: { title: "Stumble", artist: "Just Plain Ant", album: ALBUM } },
  { url: `${BASE}/Sleaze_-_06_-_God_Damn.mp3`, duration: 226.795102, metaData: { title: "God Damn", artist: "Sleaze", album: ALBUM } },
  { url: `${BASE}/Juanitos_-_07_-_Hola_Hola_Bossa_Nova.mp3`, duration: 207.072653, metaData: { title: "Hola Hola Bossa Nova", artist: "Juanitos", album: ALBUM } },
  { url: `${BASE}/Entertainment_for_the_Braindead_-_08_-_Resolutions_Chris_Summer_Remix.mp3`, duration: 314.331429, metaData: { title: "Resolutions (Chris Summer Remix)", artist: "Entertainment for the Braindead", album: ALBUM } },
  { url: `${BASE}/Nobara_Hayakawa_-_09_-_Trail.mp3`, duration: 204.042449, metaData: { title: "Trail", artist: "Nobara Hayakawa", album: ALBUM } },
  { url: `${BASE}/Paper_Navy_-_10_-_Tongue_Tied.mp3`, duration: 201.116735, metaData: { title: "Tongue Tied", artist: "Paper Navy", album: ALBUM } },
  { url: `${BASE}/60_Tigres_-_11_-_Garage.mp3`, duration: 245.394286, metaData: { title: "Garage", artist: "60 Tigres", album: ALBUM } },
  { url: `${BASE}/CM_aka_Creative_-_12_-_The_Cycle_Featuring_Mista_Mista.mp3`, duration: 221.44, metaData: { title: "The Cycle (Featuring Mista Mista)", artist: "CM aka Creative", album: ALBUM } },
];
