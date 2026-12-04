// Headless UI smoke test (needs `npm i --no-save jsdom`). Plays every mode end-to-end with accelerated timers.
process.env.PORT = 3112; process.env.DATA_DIR = require('os').tmpdir() + '/ba-ui';
const { JSDOM } = require('jsdom'); require('../server/server.js');
const errors = [];
function boot() {
  return JSDOM.fromURL('http://localhost:3112/', { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, beforeParse(w) {
    const st = w.setTimeout.bind(w), si = w.setInterval.bind(w);
    w.setTimeout = (f, ms) => st(f, (ms || 0) * 0.02); w.setInterval = (f, ms) => si(f, (ms || 0) * 0.02);
    w.fetch = (u, o = {}) => {
      const ctl = o.signal && new AbortController();
      if (ctl && o.signal.aborted) ctl.abort();
      else if (ctl) o.signal.addEventListener('abort', () => ctl.abort(), { once: true });
      return fetch(u, { ...o, signal: ctl ? ctl.signal : undefined });
    };
    w.addEventListener('error', e => errors.push(e.message + ' @' + (e.error && e.error.stack || '').split('\n')[1])); w.scrollTo = () => {};
  } }).then(d => new Promise(r => d.window.addEventListener('load', () => setTimeout(() => r(d.window), 150))));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(w, sel, ms = 15000) { const t = Date.now(); while (Date.now() - t < ms) { const e = w.document.querySelector(sel); if (e) return e; await sleep(15); } throw new Error('timeout waiting for ' + sel + ' (screen: ' + w.document.body.textContent.slice(0, 80).replace(/\s+/g, ' ') + ')'); }
async function play(w, endSel) {
  const t = Date.now(); let n = 0;
  while (Date.now() - t < 40000) {
    if (w.document.querySelector(endSel)) return n;
    const o = w.document.querySelector('.opt:not(:disabled)'); if (o) { o.click(); n++; }
    const rv = w.document.querySelector('#rv'); if (rv) rv.click();
    await sleep(20);
  }
  throw new Error('game did not finish');
}
const ok = (c, m) => { if (!c) throw new Error('ASSERT ' + m); console.log('  ✓', m); };
(async () => {
  const w = await boot(), $ = s => w.document.querySelector(s), $$ = s => [...w.document.querySelectorAll(s)];
  // onboarding
  ok(/500 questions/.test(w.document.body.textContent), 'onboarding shows the 500-question bank size');
  $('#nm').value = 'Tester'; $('[data-av="6"]').click(); $('#go').click(); await until(w, '.hero');
  ok($('.hdr .nm').textContent === 'Tester' && /100/.test($('#coinp').textContent), 'onboarding → home (name + 100 welcome coins)');
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(w.document.body.textContent), 'no emoji anywhere on home (custom SVG icons only)');
  // lifelines + quit dialog + android back
  $('[data-m="classic"]').click(); await until(w, '#start');
  ok(/500 questions in this pool/.test(w.document.body.textContent), 'mixed picker shows all 500 available questions');
  $('#start').click(); await until(w, '.opt');
  $('[data-l="f50"]').click(); await sleep(20); ok($$('.opt.gone').length === 2, '50/50 hides two wrong answers');
  $('[data-l="freeze"]').click(); await sleep(20); ok($('[data-l="freeze"]').classList.contains('free') === false, 'time freeze consumed (now costs coins)');
  $('#quit').click(); ok(!!$('#modal'), 'quit asks for confirmation'); w.__back(); ok(!$('#modal') && !!$('.opt'), 'back button dismisses dialog, game continues');
  $('#quit').click(); $$('#modal [data-i]')[1].click(); await until(w, '.hero'); ok(true, 'leaving returns home');
  // all modes
  for (const m of ['daily', 'classic', 'survival', 'blitz', 'bot']) {
    $('[data-m="' + m + '"]').click();
    if (m === 'classic' || m === 'bot') { await until(w, '#start'); $$('[data-c]')[7].click(); await until(w, '#start'); $('#start').click(); }
    const n = await play(w, '#again');
    console.log('  ✓', m.padEnd(9), n + ' answers → score', $('#bg').textContent, '|', $('.ttl').textContent, '|', $('.rew').textContent.replace(/\s+/g, ' ').trim());
    $('#hm').click(); await until(w, '.hero');
  }
  ok(/Done/.test($('.hero .go').textContent), 'daily locked after completion + week tracker marks today');
  // tabs: ranks, shop, me
  $('[data-tab="ranks"]').click(); await until(w, '.podium, .row'); ok($$('.pod, .row').length >= 1, 'leaderboard loads from server (podium or rows)');
  $('[data-tab="shop"]').click(); await until(w, '#adc'); const c0 = +$('.wallet b span').textContent;
  $('#adc').click(); await until(w, '.adm'); await until(w, '.wallet', 5000); await sleep(150); await until(w, '#adc');
  ok(+$('.wallet b span').textContent === c0 + 50, 'rewarded ad grants +50 coins');
  $$('[data-th]')[1].click(); await sleep(30); ok(/Owned|Equipped/.test($$('[data-th]')[1].textContent) || /Need/.test($('#toast').textContent), 'theme purchase / insufficient-coins path works');
  $('[data-tab="me"]').click(); await until(w, '.agrid'); ok($$('.ach').length === 12, '12 achievements rendered');
  $('[data-set="snd"]').click(); await until(w, '.agrid'); ok(JSON.parse(w.localStorage.getItem('ba_profile')).set.snd === 0, 'sound toggle persists');
  console.log('  profile: games =', JSON.parse(w.localStorage.getItem('ba_profile')).games, '| achievements =', Object.keys(JSON.parse(w.localStorage.getItem('ba_profile')).ach).length);
  w.__back(); await until(w, '.hero'); ok(true, 'back from a tab returns home');
  // real 1v1 between two clients
  const w2 = await boot(); w2.document.querySelector('#nm').value = 'Rival'; w2.document.querySelector('#go').click(); await until(w2, '.hero');
  $('[data-m="online"]').click(); await sleep(30); w2.document.querySelector('[data-m="online"]').click();
  await Promise.all([play(w, '#again'), play(w2, '#again')]);
  console.log('  ✓ online 1v1: A', $('.ttl').textContent, $('#bg').textContent, '| B', w2.document.querySelector('.ttl').textContent, w2.document.querySelector('#bg').textContent);
  console.log(errors.length ? 'JS ERRORS: ' + errors.join('; ') : 'no JS errors'); process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message, errors); process.exit(1); });
