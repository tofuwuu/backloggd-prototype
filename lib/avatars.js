// One avatar per person, so the same user looks the same everywhere.
// The original Figma avatars stay; the old placeholder (the toad cup) is replaced
// with a picture from the Figma pfp sheet (Frame 762 → public/avatars/pfp-01..36).
const pfp = (n) => `/avatars/pfp-${String(n).padStart(2, '0')}.jpg`;
const AVATARS = {
  '5tet': '/home/av-5tet.jpg',
  juno: '/home/av-shynamu.jpg',
  kat_m: '/home/av-shaniuhhh.jpg',
  'elias.plays': '/home/av-discidia.jpg',
  'nova.sav': pfp(9),
  mrprog: pfp(26),
  shynamu: '/home/av-shynamu.jpg',
  discidia: '/home/av-discidia.jpg',
  shaniuhhh: '/home/av-shaniuhhh.jpg',
};
// anyone else gets a stable pick from the pfp sheet
export function avatarFor(user = '') {
  if (AVATARS[user]) return AVATARS[user];
  let h = 0; for (const c of user) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pfp((h % 36) + 1);
}
