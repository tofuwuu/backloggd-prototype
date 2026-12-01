// One avatar per person, from the Figma avatar exports, so the same user looks
// the same everywhere (reviews, activity) instead of everyone sharing one picture.
const AVATARS = {
  '5tet': '/home/av-5tet.jpg',
  juno: '/home/av-shynamu.jpg',
  kat_m: '/home/av-shaniuhhh.jpg',
  'elias.plays': '/home/av-discidia.jpg',
  'nova.sav': '/game/cr-avatar.jpg',
  shynamu: '/home/av-shynamu.jpg',
  discidia: '/home/av-discidia.jpg',
  shaniuhhh: '/home/av-shaniuhhh.jpg',
};
const POOL = ['/home/av-5tet.jpg', '/home/av-shynamu.jpg', '/home/av-shaniuhhh.jpg', '/home/av-discidia.jpg', '/game/cr-avatar.jpg'];
export function avatarFor(user = '') {
  if (AVATARS[user]) return AVATARS[user];
  let h = 0; for (const c of user) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return POOL[h % POOL.length];
}
