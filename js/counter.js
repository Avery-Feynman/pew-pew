// How many people have played. Totals only: nothing that identifies a player is sent or stored.
// Server code lives in counter/worker.js. If it is ever unreachable, the chip just stays hidden.
const API = 'https://pew-pew-counter.jays-basingan.workers.dev';
const COUNTED_KEY = 'pew_pew_counted_v1';
const LIVE = location.hostname === 'pewpew.feynmanstudio.com'; // test copies never touch the real count

function show(totals) {
  if (!totals || !(totals.players > 0)) return;
  document.getElementById('players-count').textContent = totals.players.toLocaleString();
  document.getElementById('plays-count').textContent = totals.plays.toLocaleString();
  document.getElementById('players-chip').classList.remove('hidden');
}

export function loadPlayCount() {
  if (!LIVE) return;
  fetch(API + '/').then(r => (r.ok ? r.json() : null)).then(show).catch(() => {});
}

export function countPlay() {
  if (!LIVE) return;
  let isNew = false;
  try { isNew = !localStorage.getItem(COUNTED_KEY); } catch { /* storage blocked: count the play, not a new player */ }
  fetch(API + '/play', { method: 'POST', body: isNew ? 'new' : 'again', keepalive: true })
    .then(r => (r.ok ? r.json() : null))
    .then(totals => {
      if (!totals) return;
      if (isNew) { try { localStorage.setItem(COUNTED_KEY, '1'); } catch { /* ignore */ } }
      show(totals);
    })
    .catch(() => {});
}
