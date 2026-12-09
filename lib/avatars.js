// One avatar per person, so the same user looks the same everywhere.
// The original Figma avatars stay; the old placeholder (the toad cup) is replaced
// with a picture from the Figma pfp sheet (Frame 762 → public/avatars/pfp-01..36).
const pfp = (n) => `/avatars/pfp-${String(n).padStart(2, '0')}.jpg`;
const AVATARS = {
  '5tet': '/home/av-5tet.jpg',
  shynamu: '/home/av-shynamu.jpg',
  discidia: '/home/av-discidia.jpg',
  shaniuhhh: '/home/av-shaniuhhh.jpg',
  juno: pfp(14),
  'nova.sav': pfp(9),
  mrprog: pfp(30),
};
// every named person in the prototype gets their own picture (no two people share one)
const PEOPLE = ['kat_m', 'elias.plays', 'cortz', 'radioactivecatt', 'detectivefail', 'pixelwren', 'lumen.exe', 'saltyrook', 'okiro',
  'mothlight', 'tamsin.gg', 'velvetcrit', 'quietkeep', 'neonfern', 'sablevox', 'marrowmint', 'ashgrey', 'rue.plays', 'bytebard',
  'hollowmoth', 'crit_happens', 'player01', 'katelyn'];
{
  const taken = new Set(Object.values(AVATARS));
  let n = 1;
  for (const u of PEOPLE) { while (taken.has(pfp(n))) n++; AVATARS[u] = pfp(n); taken.add(pfp(n)); }
}
// anyone else gets a stable pick from the pfp sheet
export function avatarFor(user = '') {
  if (AVATARS[user]) return AVATARS[user];
  let h = 0; for (const c of user) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pfp((h % 36) + 1);
}
