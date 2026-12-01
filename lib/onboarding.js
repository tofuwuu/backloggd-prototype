// Onboarding catalog: the prototype's games plus a few extra covers from the Home frame,
// so the "what have you played?" grid has 21 distinct games like the Figma frame.
import { games, getGame } from './data';

const EXTRA = [
  { id: 'balatro', title: 'balatro', studio: 'LocalThunk', year: 2024, genres: ['tabletop', 'arcade'], cover: '/home/balatro.jpg' },
  { id: 'cult-of-the-lamb', title: 'cult of the lamb', studio: 'Massive Monster', year: 2022, genres: ['simulation', 'combat'], cover: '/home/cult-of-the-lamb.jpg' },
  { id: 'animal-well', title: 'animal well', studio: 'Shared Memory', year: 2024, genres: ['adventure', 'arcade'], cover: '/home/animal-well.jpg' },
  { id: 'helldivers-2', title: 'helldivers 2', studio: 'Arrowhead', year: 2024, genres: ['combat', 'tactical'], cover: '/home/helldivers-2.jpg' },
  { id: 'ori-will-of-the-wisps', title: 'ori and the will of the wisps', studio: 'Moon Studios', year: 2020, genres: ['adventure', 'arcade'], cover: '/home/ori-will-of-the-wisps.jpg' },
  { id: 'dead-cells', title: 'dead cells', studio: 'Motion Twin', year: 2018, genres: ['combat', 'arcade'], cover: '/home/dead-cells.jpg' },
  { id: 'katana-zero', title: 'katana zero', studio: 'Askiisoft', year: 2019, genres: ['combat', 'arcade'], cover: '/home/katana-zero.jpg' },
  // search-only results (03b): no cover art for hollowbody yet, so it shows a plain tile
  { id: 'hollow-knight-voidheart', title: 'hollow knight (voidheart edition)', studio: 'Team Cherry', year: 2018, genres: ['adventure', 'combat'], cover: '/home/feat-hollow-knight.jpg', searchOnly: true },
  { id: 'hollowbody', title: 'hollowbody', studio: 'Headware Games', year: 2024, genres: ['adventure'], cover: null, searchOnly: true },
];

const all = [...games, ...EXTRA];
const byId = Object.fromEntries(all.map((g) => [g.id, g]));
export const catalogGame = (id) => byId[id] || getGame(id);

export const POPULAR = ['resident-evil-2', 'hollow-knight-silksong', 'resident-evil-4', 'gears-of-war-e-day', 'control-resonant', 'call-of-duty-modern-warfare-4', 'elden-ring',
  'minecraft', 'hollow-knight', 'hades', 'super-smash-bros-ultimate', 'mario-kart-8-deluxe', 'baldurs-gate-3', 'stardew-valley',
  'balatro', 'cult-of-the-lamb', 'animal-well', 'helldivers-2', 'ori-will-of-the-wisps', 'dead-cells', 'katana-zero'].map(catalogGame).filter(Boolean);
export const TRENDING = ['hollow-knight-silksong', 'control-resonant', 'helldivers-2', 'balatro', 'elden-ring', 'baldurs-gate-3', 'animal-well',
  'gears-of-war-e-day', 'stardew-valley', 'hades', 'katana-zero', 'resident-evil-4', 'dead-cells', 'minecraft',
  'cult-of-the-lamb', 'ori-will-of-the-wisps', 'resident-evil-2', 'hollow-knight', 'mario-kart-8-deluxe', 'super-smash-bros-ultimate', 'call-of-duty-modern-warfare-4'].map(catalogGame).filter(Boolean);

export const searchCatalog = (q) => {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return all.filter((g) => g.title.includes(s) && (g.cover || g.searchOnly)).slice(0, 6);
};

// what "import 214 games" from steam puts on your shelf (the five in the 03 frame)
export const STEAM_IMPORT = ['resident-evil-2', 'gears-of-war-e-day', 'hollow-knight', 'super-smash-bros-ultimate', 'elden-ring'];
// starting statuses in the 04 frame
export const DEFAULT_STATUS = { 'resident-evil-2': 'completed', 'gears-of-war-e-day': 'playing', 'hollow-knight': 'completed', 'super-smash-bros-ultimate': 'backlog', 'elden-ring': 'shelved', 'hollow-knight-silksong': 'completed' };

export const PEOPLE = [
  { user: 'elias.plays', common: 2, loves: 'combat, adventure' },
  { user: 'juno', common: 4, loves: 'combat, arcade' },
  { user: 'kat_m', common: 6, loves: 'arcade, adventure' },
  { user: '5tet', common: 4, loves: 'tactical, simulation' },
  { user: 'mrprog', common: 3, loves: 'adventure, tabletop' },
  { user: 'shynamu', common: 3, loves: 'adventure, simulation' },
  { user: 'nova.sav', common: 5, loves: 'combat, tactical' },
];
