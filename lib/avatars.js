// Profile pictures, from the Figma pfp sheet (Frame 762) → public/avatars/pfp-01..36.
// Each person keeps the same picture everywhere (home activity, game reviews).
const pfp = (n) => `/avatars/pfp-${String(n).padStart(2, '0')}.jpg`;
const AVATARS = {
  katelyn: pfp(1),
  juno: pfp(5),
  kat_m: pfp(21),
  'elias.plays': pfp(2),
  'nova.sav': pfp(9),
  '5tet': pfp(12),
  shynamu: pfp(15),
  discidia: pfp(4),
  shaniuhhh: pfp(24),
  mrprog: pfp(26),
};
// anyone else gets a stable pick from the rest of the sheet
export function avatarFor(user = '') {
  if (AVATARS[user]) return AVATARS[user];
  let h = 0; for (const c of user) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pfp((h % 36) + 1);
}
