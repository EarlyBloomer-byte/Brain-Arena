// Headless UI smoke test (needs `npm i --no-save jsdom`). Plays every mode end-to-end with accelerated timers.
process.env.PORT = 3112; process.env.DATA_DIR = require('os').tmpdir() + '/ba-ui';
const { JSDOM } = require('jsdom'); require('../server/server.js');
const errors = [];
function boot() {
  return JSDOM.fromURL('http://localhost:3112/', { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, beforeParse(w) {
    const st = w.setTimeout.bind(w), si = w.setInterval.bind(w);
    w.setTimeout = (f, ms) => st(f, (ms || 0) * 0.02); w.setInterval = (f, ms) => si(f, (ms || 0) * 0.02);
    w.fetch = (u, o) => fetch(u, o); w.addEventListener('error', e => errors.push(e.message)); w.scrollTo = () => {};
  } }).then(d => new Promise(r => d.window.addEventListener('load', () => setTimeout(() => r(d.window), 100))));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(w, sel, ms = 15000) { const t = Date.now(); while (Date.now() - t < ms) { const e = w.document.querySelector(sel); if (e) return e; await sleep(15); } throw new Error('timeout waiting for ' + sel); }
async function play(w, endSel) {
  const t = Date.now(); let n = 0;
  while (Date.now() - t < 30000) {
    const end = w.document.querySelector(endSel); if (end) return n;
    const o = w.document.querySelector('.opt:not(:disabled)'); if (o) { o.click(); n++; }
    const rv = w.document.querySelector('#rv'); if (rv && endSel !== '#rv') rv.click();
    await sleep(20);
  }
  throw new Error('game did not finish');
}
(async () => {
  const w = await boot(), $ = s => w.document.querySelector(s);
  $('#nm').value = 'Tester'; $('#go').click();
  await until(w, '.grid'); console.log('home ok:', $('.hi').textContent);
  for (const m of ['daily', 'classic', 'survival', 'bot']) {
    $('[data-m="' + m + '"]').click();
    if (m === 'classic' || m === 'bot') { await until(w, '#start'); w.document.querySelectorAll('[data-c]')[8].click(); await until(w, '#start'); $('#start').click(); }
    const n = await play(w, '#again'); const txt = $('.big') ? $('.big').textContent : '?';
    console.log(m.padEnd(9), 'played', n, 'clicks → score', txt, '|', $('.note') && $('.note').textContent.trim().slice(0, 40));
    $('#hm').click(); await until(w, '.grid');
  }
  $('[data-m="lb"]').click(); await until(w, '.row'); console.log('leaderboard rows:', w.document.querySelectorAll('.row').length);
  $('#back').click(); await until(w, '.grid'); $('#prof').click(); await until(w, '#sv'); console.log('profile ok, games =', JSON.parse(w.localStorage.getItem('ba_profile')).games);
  $('#back').click(); await until(w, '.grid');
  // two clients, real 1v1
  const w2 = await boot(); w2.document.querySelector('#nm').value = 'Rival'; w2.document.querySelector('#go').click(); await until(w2, '.grid');
  $('[data-m="online"]').click(); await sleep(30); w2.document.querySelector('[data-m="online"]').click();
  const [n1, n2] = await Promise.all([play(w, '#again'), play(w2, '#again')]);
  console.log('online 1v1: A', w.document.querySelector('.tag').textContent, w.document.querySelector('.big').textContent, '| B', w2.document.querySelector('.tag').textContent, w2.document.querySelector('.big').textContent);
  console.log(errors.length ? 'JS ERRORS: ' + errors.join('; ') : 'no JS errors'); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message, errors); process.exit(1); });
