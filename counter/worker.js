// PEW PEW play counter (Cloudflare Worker "pew-pew-counter" + D1 "pew-pew-stats").
// Stores daily totals only: no names, IP addresses or player ids.
//   GET  /      -> { players, plays }
//   POST /play  -> adds one play (body "new" also adds one player), returns the totals
const GAME = 'https://pewpew.feynmanstudio.com';
const TOTALS = 'SELECT COALESCE(SUM(players),0) AS players, COALESCE(SUM(plays),0) AS plays FROM daily';
const recent = new Map(); // simple flood guard, kept in memory only

function tooMany(ip) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const hits = (recent.get(ip) || []).filter(t => now - t < 60000);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > 30;
}

export default {
  async fetch(req, env) {
    const headers = {
      'Access-Control-Allow-Origin': GAME,
      'Vary': 'Origin',
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json'
    };
    const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });
    const { pathname } = new URL(req.url);
    try {
      if (req.method === 'GET' && pathname === '/') {
        return send(await env.DB.prepare(TOTALS).first());
      }
      if (req.method === 'POST' && pathname === '/play') {
        if (req.headers.get('Origin') !== GAME) return send({ error: 'forbidden' }, 403);
        if (tooMany(req.headers.get('CF-Connecting-IP') || '?')) return send({ error: 'slow down' }, 429);
        const fresh = (await req.text()).slice(0, 8) === 'new' ? 1 : 0;
        const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // Manila date
        const [, totals] = await env.DB.batch([
          env.DB.prepare('INSERT INTO daily (day, players, plays) VALUES (?1, ?2, 1) ON CONFLICT(day) DO UPDATE SET players = players + ?2, plays = plays + 1').bind(day, fresh),
          env.DB.prepare(TOTALS)
        ]);
        return send(totals.results[0]);
      }
      return send({ error: 'not found' }, 404);
    } catch {
      return send({ error: 'unavailable' }, 503);
    }
  }
};
