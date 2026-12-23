// How many people have played. Totals only: nothing that identifies a player is sent or stored.
// Server code lives in counter/worker.js. The real totals are kept there; the title-screen chip is a joke number.
const API = 'https://pew-pew-counter.jays-basingan.workers.dev';
const COUNTED_KEY = 'pew_pew_counted_v1';
const LIVE = location.hostname === 'pewpew.feynmanstudio.com'; // test copies never touch the real count

export function countPlay() {
  if (!LIVE) return;
  let isNew = false;
  try { isNew = !localStorage.getItem(COUNTED_KEY); } catch { /* storage blocked: count the play, not a new player */ }
  fetch(API + '/play', { method: 'POST', body: isNew ? 'new' : 'again', keepalive: true })
    .then(r => { if (r.ok && isNew) localStorage.setItem(COUNTED_KEY, '1'); })
    .catch(() => {});
}
