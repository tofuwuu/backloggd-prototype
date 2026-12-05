// GET /api/trailer?q=<game title>[&appid=<steam app id>]
// Finds the game on Steam and returns one of its store videos (HLS), preferring a gameplay video over a cinematic
// trailer. Runs on the server (Steam's store API has no CORS), cached for a day so each game is looked up once.
export const revalidate = 86400;

const STEAM = 'https://store.steampowered.com';
const norm = (s) => s.toLowerCase().replace(/[™®:'’.\-–—]/g, ' ').replace(/\s+/g, ' ').trim();

async function findApp(q) {
  const r = await fetch(`${STEAM}/api/storesearch/?term=${encodeURIComponent(q)}&cc=US&l=english`, { next: { revalidate } });
  if (!r.ok) return null;
  const items = (await r.json()).items || [];
  if (!items.length) return null;
  const want = norm(q);
  // exact title first, then one that starts with it, then whatever Steam ranked first
  return (items.find((i) => norm(i.name) === want) || items.find((i) => norm(i.name).startsWith(want)) || items[0]).id;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').slice(0, 120);
  let appid = searchParams.get('appid');
  const none = Response.json({ video: null }, { headers: { 'Cache-Control': 'public, s-maxage=86400' } });
  try {
    if (!appid && q) appid = await findApp(q);
    if (!appid) return none;
    const r = await fetch(`${STEAM}/api/appdetails?appids=${appid}&filters=movies&cc=US`, { next: { revalidate } });
    const movies = (await r.json())?.[appid]?.data?.movies || [];
    if (!movies.length) return none;
    const pick = movies.find((m) => /gameplay/i.test(m.name)) || movies.find((m) => m.highlight) || movies[0];
    return Response.json(
      { appid: Number(appid), name: pick.name, gameplay: /gameplay/i.test(pick.name), hls: pick.hls_h264, poster: pick.thumbnail },
      { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
    );
  } catch {
    return none;
  }
}
