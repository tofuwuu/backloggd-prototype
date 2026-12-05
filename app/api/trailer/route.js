// GET /api/trailer?q=<game title>[&appid=<steam app id>]
// Finds the game on Steam and returns one of its store videos (HLS), preferring a gameplay video over a cinematic
// trailer. Runs on the server (Steam's store API has no CORS), cached for a day so each game is looked up once.
export const revalidate = 86400;

const STEAM = 'https://store.steampowered.com';
const norm = (s) => s.toLowerCase().replace(/[™®©:'’.,!\-–—]/g, ' ').replace(/\s+/g, ' ').trim();

// titles Steam's search ranks ambiguously
const KNOWN = { control: 870780, minecraft: null }; // null: not on Steam (search would find a spin-off)
const STOP = new Set(['the', 'of', 'and', 'a', 'edition']);
const words = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w));

async function findApp(q) {
  const want = norm(q);
  if (want in KNOWN) return KNOWN[want];
  const r = await fetch(`${STEAM}/api/storesearch/?term=${encodeURIComponent(want)}&cc=US&l=english`, { next: { revalidate } });
  if (!r.ok) return null;
  const items = (await r.json()).items || [];
  // only accept a result that contains every word of the title (so a game that isn't on Steam gets no video,
  // not somebody else's); exact names first, then the shortest
  const need = words(q);
  const ok = items.filter((i) => { const have = new Set(words(i.name)); return need.every((w) => have.has(w)); });
  ok.sort((a, b) => (norm(b.name) === want) - (norm(a.name) === want) || words(a.name).length - words(b.name).length);
  return ok[0]?.id || null;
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
