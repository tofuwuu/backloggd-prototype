// POST /api/ai  { messages: [{ role: 'user' | 'assistant', content }], context: { page, gameId } }
// → { text, games: [{ id, why }] }
// Free-typed messages to loggd ai go to Claude, grounded in the prototype's own data (the game you're looking at,
// your shelf and top rated, and the catalog), so recommendations are games the prototype has pages for.
// Needs ANTHROPIC_API_KEY in the environment (Vercel → Settings → Environment Variables). Without it this
// answers 501 and the panel falls back to the scripted demo.
import data from '@/data/mock-data.json';
import home from '@/data/home.json';

export const runtime = 'nodejs';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

const catalog = data.games.filter((g) => !g.editionOf).map((g) => ({
  id: g.id, title: g.title, studio: g.studio, year: g.year, genres: g.genres, rating: g.rating, hours: g.hours,
}));
const titleOf = Object.fromEntries(catalog.map((g) => [g.id, g.title]));
const shelf = home.shelf.items.map((s) => `${titleOf[s.id] || s.id} (${s.status})`).join(', ');

function system(context) {
  const g = context?.gameId && data.games.find((x) => x.id === context.gameId);
  return [
    'You are loggd ai, the assistant inside Backloggd, a site where people log, rate and journal the games they play.',
    'Voice: warm, brief, specific. 1–3 short sentences unless asked for more. Sentence case, proper game names. No markdown, no emoji.',
    'Never invent facts about real games beyond common knowledge; if unsure, say so briefly.',
    `The user is looking at: ${g ? `${g.title} (${g.studio}, ${g.year}). ${g.about || ''}` : context?.page || 'the home page'}`,
    `Their shelf: ${shelf}. They rated Elden Ring and Hollow Knight 5 stars. They have 124 games in their backlog.`,
    'When recommending games, only pick from this catalog (use the exact id):',
    JSON.stringify(catalog),
    'Reply with JSON only, no prose around it: {"text": string, "games": [{"id": catalog id, "why": one short sentence}]} — "games" has 0 to 5 items and is empty unless you are recommending or comparing games.',
  ].join('\n');
}

export async function POST(req) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return Response.json({ error: 'no key' }, { status: 501 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'bad request' }, { status: 400 }); }
  const messages = (body.messages || []).filter((m) => m && m.content && (m.role === 'user' || m.role === 'assistant')).slice(-12)
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, 2000) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') return Response.json({ error: 'no question' }, { status: 400 });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 700, system: system(body.context), messages }),
    });
    if (!r.ok) return Response.json({ error: `model ${r.status}` }, { status: 502 });
    const out = await r.json();
    const raw = (out.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('').trim();
    let parsed;
    try { parsed = JSON.parse(raw.replace(/^```(json)?|```$/g, '').trim()); } catch { parsed = { text: raw, games: [] }; }
    const games = (Array.isArray(parsed.games) ? parsed.games : []).filter((x) => x && titleOf[x.id]).slice(0, 5).map((x) => ({ id: x.id, why: String(x.why || '') }));
    return Response.json({ text: String(parsed.text || '').trim() || 'Sorry, I lost my train of thought. Try asking again?', games });
  } catch {
    return Response.json({ error: 'unreachable' }, { status: 502 });
  }
}
