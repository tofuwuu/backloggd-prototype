// GET /api/shot?q=<game title>[&appid=<steam app id>]
// Finds the game on Steam and returns an in-game screenshot for the hover preview (so it shows the game itself,
// not the cover). Runs on the server (Steam's store API has no CORS), cached for a day so each game is looked up once.
export const revalidate = 86400;

const STEAM = 'https://store.steampowered.com';
const norm = (s) => s.toLowerCase().replace(/[™®©:'’.,!\-–—]/g, ' ').replace(/\s+/g, ' ').trim();

// titles Steam's search ranks ambiguously
const KNOWN = { control: 870780, 'baldur s gate 3': 1086940, 'ghost of tsushima': 2215430, 'rocket league': 252950, minecraft: null }; // null: not on Steam (search would find a spin-off)
const STOP = new Set(['the', 'of', 'and', 'a', 'edition']);
const words = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w));

async function findApp(q) {
  const want = norm(q);
  if (want in KNOWN) return KNOWN[want];
  const r = await fetch(`${STEAM}/api/storesearch/?term=${encodeURIComponent(want)}&cc=US&l=english`, { next: { revalidate } });
  if (!r.ok) return null;
  const items = (await r.json()).items || [];
  // only accept a result that contains every word of the title (so a game that isn't on Steam gets nothing,
  // not somebody else's screenshot); exact names first, then the shortest
  const need = words(q);
  const ok = items.filter((i) => { const have = new Set(words(i.name)); return need.every((w) => have.has(w)); });
  ok.sort((a, b) => (norm(b.name) === want) - (norm(a.name) === want) || words(a.name).length - words(b.name).length);
  return ok[0]?.id || null;
}

async function shotFor(q, appid) {
  if (!appid && q) appid = await findApp(q);
  if (!appid) return null;
  const r = await fetch(`${STEAM}/api/appdetails?appids=${appid}&filters=screenshots&cc=US`, { next: { revalidate } });
  const shots = (await r.json())?.[appid]?.data?.screenshots || [];
  return shots.length ? { appid: Number(appid), shot: shots[0].path_full } : null;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  // ?qs=a|b|c checks many titles at once (used to audit which games have no Steam screenshot)
  if (searchParams.get('qs')) {
    const qs = searchParams.get('qs').split('|').slice(0, 80);
    const out = {};
    await Promise.all(qs.map(async (t) => { try { const s = await shotFor(t); out[t] = s ? `${s.appid}` : null; } catch { out[t] = 'error'; } }));
    return Response.json(out);
  }
  const q = (searchParams.get('q') || '').slice(0, 120);
  let appid = searchParams.get('appid');
  const none = Response.json({ shot: null }, { headers: { 'Cache-Control': 'public, s-maxage=86400' } });
  try {
    if (!appid && q) appid = await findApp(q);
    if (!appid) return none;
    const r = await fetch(`${STEAM}/api/appdetails?appids=${appid}&filters=screenshots&cc=US`, { next: { revalidate } });
    const shots = (await r.json())?.[appid]?.data?.screenshots || [];
    if (!shots.length) return none;
    return Response.json(
      { appid: Number(appid), shot: shots[0].path_full, all: shots.slice(0, 6).map((s) => s.path_full) },
      { headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
    );
  } catch {
    return none;
  }
}
