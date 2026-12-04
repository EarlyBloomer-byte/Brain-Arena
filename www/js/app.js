(function () {
'use strict';
const { I, avatar, botAvatar, badge, logo, THEMES, snd, buzz, confetti, countUp, modal, toast } = UI;
const app = document.getElementById('app');
const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const SERVER = String(window.BA_SERVER || (!NATIVE && /^https?:/.test(location.protocol) ? location.origin : '')).replace(/\/$/, '');
const CAT = id => BA.CATS.find(c => c.id === id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => app.querySelector(s);
const clean = s => String(s || '').replace(/[<>&"'`]/g, '').trim().slice(0, 16);

// ---------- profile (device-local; synced to the global leaderboard when a server is configured) ----------
const rid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const DEF = () => ({ id: rid(), name: '', xp: 0, coins: 100, games: 0, wins: 0, streak: 0, lastDaily: '', dailyScore: 0, best: { classic: 0, survival: 0, daily: 0, blitz: 0, combo: 0 }, stats: {}, hist: [], av: 0, theme: 0, owned: [0], ach: {}, days: {}, set: { snd: 1, vib: 1 }, ads: { d: '', n: 0 }, c: { fast: 0, perfect: 0 } });
function load() { try { const o = JSON.parse(localStorage.getItem('ba_profile')); if (!o) return null; const d = DEF(), p = Object.assign(d, o); ['best', 'set', 'c', 'ads'].forEach(k => p[k] = Object.assign(d[k], o[k])); return p; } catch (e) { return null; } }
let P = load(); if (P) UI.set = P.set;
const save = () => { try { localStorage.setItem('ba_profile', JSON.stringify(P)); } catch (e) {} };
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dkey(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dkey(d); };
const streakNow = () => (P.lastDaily === today() || P.lastDaily === yesterday()) ? P.streak : 0;

const ACH = [
  { id: 'first', name: 'First Steps', ic: 'play', ok: p => p.games >= 1 },
  { id: 'g10', name: 'Regular', ic: 'gamepad', ok: p => p.games >= 10 },
  { id: 'win', name: 'Duelist', ic: 'swords', ok: p => p.wins >= 1 },
  { id: 'w10', name: 'Champion', ic: 'trophy', ok: p => p.wins >= 10 },
  { id: 'perf', name: 'Flawless', ic: 'star', ok: p => p.c.perfect >= 1 },
  { id: 's3', name: 'On Fire', ic: 'flame', ok: p => p.streak >= 3 },
  { id: 's7', name: 'Unstoppable', ic: 'flame', ok: p => p.streak >= 7 },
  { id: 'surv', name: 'Survivor', ic: 'heart', ok: p => p.best.survival >= 15 },
  { id: 'blitz', name: 'Lightning', ic: 'bolt', ok: p => p.best.blitz >= 20 },
  { id: 'afr', name: 'Africa Scholar', ic: 'afr', ok: p => ((p.stats.afr || {}).c || 0) >= 50 },
  { id: 'rank', name: 'Rising Star', ic: 'crown', ok: p => BA.rankFor(p.xp).idx >= 2 },
  { id: 'fast', name: 'Speed Demon', ic: 'clock', ok: p => p.c.fast >= 10 }
];
const ACH_DESC = { first: 'Finish a game', g10: 'Play 10 games', win: 'Win a duel', w10: 'Win 10 duels', perf: 'Perfect round', s3: '3-day streak', s7: '7-day streak', surv: '15 in Survival', blitz: '20 in Blitz', afr: '50 African answers', rank: 'Reach Contender', fast: '10 answers < 3s' };

// ---------- navigation ----------
let view = '';
function show(html, v) { view = v; app.innerHTML = html; window.scrollTo(0, 0); }
function tabbar(a) {
  const t = [['home', 'home', 'Home'], ['ranks', 'trophy', 'Ranks'], ['shop', 'bag', 'Shop'], ['me', 'user', 'Me']];
  return `<nav class="tabs">${t.map(x => `<button data-tab="${x[0]}" class="${a === x[0] ? 'on' : ''}">${I(x[1], 24, x[0] === a ? 'f' : '')}<span>${x[2]}</span></button>`).join('')}</nav>`;
}
function page(v, html) {
  show(`<div class="page">${html}</div>${tabbar(v)}`, v);
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { snd('click'); ({ home, ranks, shop, me })[b.dataset.tab](); });
}
function back() {
  if (UI.hasModal()) { UI.cancelModal(); return true; }
  if (view === 'game') { window.__quit && window.__quit(); return true; }
  if (view === 'home' || view === 'welcome') return false;
  home(); return true;
}
window.__back = back;
const CapApp = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.App;
if (CapApp && CapApp.addListener) CapApp.addListener('backButton', () => { if (!back()) CapApp.exitApp(); });

function watchAd(done, skip) {
  if (document.querySelector('.adm')) return;
  let n = 3, iv;
  const el = modal({ title: 'Sponsored', body: 'Demo ad slot — a rewarded video plays here in production.<div class="big2" id="adn">3</div>', btns: [{ t: 'Skip (no reward)', cls: 'alt', cb: () => { clearInterval(iv); skip && skip(); } }], onCancel: () => { clearInterval(iv); skip && skip(); } });
  el.classList.add('adm');
  iv = setInterval(() => { n--; const e = el.querySelector('#adn'); if (e) e.textContent = n; if (n <= 0) { clearInterval(iv); UI.closeModal(); done && done(); } }, 1000);
}

// ---------- onboarding ----------
function welcome() {
  let av = 0;
  const draw = () => {
    show(`<div class="full"><div class="logo"><div class="mark">${logo(92)}</div><h1>Brain <b>Arena</b></h1><p>Challenge Your Mind. Compete With the World.</p></div>
    <div class="how"><div>${I('bolt', 24)}Answer fast</div><div>${I('flame', 24)}Build combos</div><div>${I('trophy', 24)}Climb the ranks</div></div>
    <div class="lbl">Player name</div><input id="nm" maxlength="16" placeholder="e.g. QuizKing" autocomplete="off">
    <div class="lbl">Pick your avatar</div><div class="avpick">${UI.AV_CATS.map((c, i) => `<button data-av="${i}" class="${i === av ? 'on' : ''}" style="border-radius:50%">${avatar(i, 0, 46)}</button>`).join('')}</div>
    <div style="flex:1"></div><button class="btn" id="go">Enter the Arena ${I('play', 18, 'f')}</button>
    <p class="note">500 questions · 8 categories · Solo, daily &amp; 1v1 battles · No sign-up needed</p></div>`, 'welcome');
    const nm = window.__nm || ''; $('#nm').value = nm;
    app.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { window.__nm = $('#nm').value; av = +b.dataset.av; snd('click'); draw(); });
    $('#go').onclick = () => {
      P = DEF(); P.name = clean($('#nm').value) || 'Player' + Math.floor(1000 + Math.random() * 9000); P.av = av; UI.set = P.set; save(); window.__nm = ''; snd('coin'); home();
    };
  };
  draw();
}

// ---------- home ----------
function hdr() {
  const r = BA.rankFor(P.xp);
  return `<div class="hdr"><button data-tab="me">${avatar(P.av, P.theme, 50)}</button>
    <div class="who"><div class="nm">${esc(P.name)}</div><div class="rk">${badge(r.idx, 18)} ${r.name}</div></div>
    <button class="pill fire" data-tab="home" style="pointer-events:none">${I('flame', 17, 'f')} ${streakNow()}</button>
    <button class="pill gold" id="coinp">${I('coin', 17)} ${P.coins}</button></div>`;
}
function wireHdr() { const c = $('#coinp'); if (c) c.onclick = () => { snd('click'); shop(); }; const a = app.querySelector('.hdr [data-tab="me"]'); if (a) a.onclick = () => me(); }

function home() {
  const r = BA.rankFor(P.xp), done = P.lastDaily === today();
  const wk = [...Array(7)].map((_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); return { on: !!P.days[dkey(d)], now: k === 6, l: 'SMTWTFS'[d.getDay()] }; });
  const modes = [
    ['classic', 'target', 'Solo Classic', '10 questions', '#3b82f6'], ['survival', 'heart', 'Survival', '3 lives · gets harder', '#ff5468'],
    ['blitz', 'bolt', 'Blitz', '60 seconds', '#f59e0b'], ['bot', 'bot', 'vs Computer', 'AI rival', '#a855f7']];
  page('home', `${hdr()}
  <div class="lvl"><div class="bar"><i style="width:${r.pct}%"></i></div><small>${r.next ? `${P.xp} / ${r.next} XP to ${r.nextName}` : 'Max rank reached'}</small></div>
  <button class="hero" data-m="daily"><div class="row1"><div><h2>Daily Challenge</h2><p>10 questions · same for everyone</p></div>
    <span class="go ${done ? 'done' : ''}">${done ? I('check', 16) + ' Done' : 'Play ' + I('play', 14, 'f')}</span></div>
    <div class="week">${wk.map(w => `<div class="wd ${w.on ? 'on' : ''} ${w.now ? 'now' : ''}"><i>${w.on ? I('check', 15) : ''}</i>${w.l}</div>`).join('')}</div></button>
  <button class="cta" data-m="online"><span class="bub">${I('swords', 28)}</span><span class="t"><b>Quick Match</b><span>Live 1v1 duel · AI rival if nobody's online</span></span>${I('back', 20).replace('<svg', '<svg style="transform:rotate(180deg)"')}</button>
  <h3 class="sec">Game modes</h3>
  <div class="modes">${modes.map(m => `<button class="mode" data-m="${m[0]}"><span class="bub" style="background:${m[4]}">${I(m[1], 24, m[0] === 'survival' ? 'f' : '')}</span><span><b>${m[2]}</b><small>${m[3]}</small></span></button>`).join('')}</div>
  <h3 class="sec">Jump into a category</h3>
  <div class="hscroll">${BA.CATS.map(c => `<button class="chip" data-cat="${c.id}"><span class="dot" style="background:${c.color}">${I(UI.CI[c.id], 15, c.id === 'afr' ? 'f' : '')}</span>${c.name.replace(' History & Culture', '')}</button>`).join('')}</div>`);
  wireHdr();
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = b.dataset.m; snd('click');
    if (m === 'daily') { if (done) return toast('Already done today — new questions tomorrow!'); return game({ mode: 'daily', cat: 'mix', diff: 'mix', n: 10, seed: BA.hash('daily-' + today()) }); }
    if (m === 'survival') return game({ mode: 'survival', cat: 'mix' });
    if (m === 'blitz') return game({ mode: 'blitz', cat: 'mix' });
    if (m === 'online') return online();
    picker(m);
  });
  app.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { snd('click'); picker('classic', b.dataset.cat); });
}

function picker(mode, pre) {
  const sel = { cat: pre || 'mix', diff: mode === 'bot' ? 'm' : 'mix' };
  const cats = [{ id: 'mix', name: 'Mixed', color: '#14e07a' }, ...BA.CATS];
  const dopts = mode === 'bot' ? [['e', 'Easy'], ['m', 'Medium'], ['h', 'Hard']] : [['mix', 'Mixed'], ['e', 'Easy'], ['m', 'Medium'], ['h', 'Hard']];
  const poolCount = () => {
    const categories = sel.cat === 'mix' ? BA.CATS.map(c => c.id) : [sel.cat];
    const diffs = mode === 'bot' || sel.diff === 'mix' ? BA.DIFFS : [sel.diff];
    return categories.reduce((total, c) => total + diffs.reduce((sum, d) => sum + BA.Q[c][d].length, 0), 0);
  };
  const draw = () => {
    show(`<div class="full"><div class="topbar"><button class="icon-btn" id="back">${I('back', 22)}</button><h2>${mode === 'bot' ? 'vs Computer' : 'Solo Classic'}</h2></div>
    <h3 class="sec" style="margin-top:14px">Category</h3>
    <div class="cats">${cats.map(c => `<button class="cat ${sel.cat === c.id ? 'on' : ''}" style="--c:${c.color}" data-c="${c.id}"><span class="dot">${c.id === 'mix' ? I('target', 20) : I(UI.CI[c.id], 20, c.id === 'afr' ? 'f' : '')}</span><b>${c.name}</b></button>`).join('')}</div>
    <h3 class="sec">${mode === 'bot' ? 'Opponent strength' : 'Difficulty'}</h3>
    <div class="chips">${dopts.map(d => `<button class="chip ${sel.diff === d[0] ? 'on' : ''}" data-d="${d[0]}">${d[1]}</button>`).join('')}</div>
    <p class="note">${sel.cat !== 'mix' ? CAT(sel.cat).desc : 'Questions from all eight categories.'}<br><b>${poolCount()} questions in this pool</b></p>
    <div style="flex:1"></div><button class="btn" id="start">Start ${I('play', 18, 'f')}</button></div>`, 'picker');
    $('#back').onclick = home;
    app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sel.cat = b.dataset.c; snd('click'); draw(); });
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { sel.diff = b.dataset.d; snd('click'); draw(); });
    $('#start').onclick = () => mode === 'bot' ? game({ mode: 'bot', cat: sel.cat, diff: 'mix', n: 8, bot: mkBot(sel.diff) }) : game({ mode: 'classic', cat: sel.cat, diff: sel.diff, n: 10 });
  };
  draw();
}
const BOTS = ['Zara', 'Tunde', 'Amaka', 'Kofi', 'Neo', 'Sade', 'Musa', 'Lerato', 'Imani', 'Chidi'];
const mkBot = lv => ({ name: BOTS[Math.floor(Math.random() * BOTS.length)] + ' (AI)', acc: { e: .5, m: .68, h: .85 }[lv] || .68 });

// ---------- ranks ----------
function ranks() {
  page('ranks', `<div class="topbar"><h2>Leaderboard</h2></div><div id="lb"><p class="empty">Loading…</p></div>`);
  const r = BA.rankFor(P.xp);
  const mine = `<h3 class="sec">Your progress</h3><div class="card" style="display:flex;gap:14px;align-items:center">${badge(r.idx, 54)}<div style="flex:1"><b style="font-size:18px">${r.name}</b><div class="bar" style="margin-top:8px"><i style="width:${r.pct}%"></i></div><small style="display:block;margin-top:6px">${P.xp} XP${r.next ? ' · ' + (r.next - P.xp) + ' to ' + r.nextName : ''}</small></div></div>
  <div class="stats"><div class="stat"><b>${P.best.classic}</b><small>Best classic</small></div><div class="stat"><b>${P.best.survival}</b><small>Best survival</small></div><div class="stat"><b>${P.best.blitz}</b><small>Best blitz</small></div></div>`;
  if (!SERVER) { $('#lb').innerHTML = `<div class="card empty">${I('users', 30)}<br>The global leaderboard goes live when the app is connected to the Brain Arena server.</div>` + mine; return; }
  pushScore();
  const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000);
  setTimeout(() => fetch(SERVER + '/api/leaderboard', { signal: ctl.signal }).then(r => r.json()).then(list => {
    const el = $('#lb'); if (!el) return;
    const me = p => p.id === P.id.slice(0, 6);
    const pod = list.slice(0, 3), order = [1, 0, 2].filter(i => pod[i]);
    const podium = pod.length >= 3 ? `<div class="podium">${order.map(i => { const p = pod[i]; return `<div class="pod p${i + 1}">${i === 0 ? I('crown', 24, 'f').replace('class="ic', 'style="color:var(--gold)" class="ic') : '<span style="height:24px"></span>'}${avatar(p.av, p.th, i === 0 ? 60 : 50)}<b>${esc(p.name)}</b><span class="xp">${p.xp} XP</span><small>#${i + 1}</small></div>`; }).join('')}</div>` : '';
    const rest = (pod.length >= 3 ? list.slice(3) : list);
    const off = pod.length >= 3 ? 3 : 0;
    el.innerHTML = podium + (list.length ? rest.map((p, i) => `<div class="row ${me(p) ? 'me' : ''}"><span class="n">${i + 1 + off}</span>${avatar(p.av, p.th, 38)}<span class="nm">${esc(p.name)}<small>${esc(p.rank)}</small></span><span class="xp">${p.xp} XP</span></div>`).join('') : '<p class="empty">No players yet — be the first on the board!</p>') + mine;
  }).catch(() => { const el = $('#lb'); if (el) el.innerHTML = '<div class="card empty">Could not reach the server. Check your connection.</div>' + mine; }), 300);
}
function pushScore() {
  if (!SERVER) return;
  fetch(SERVER + '/api/score', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: P.id, name: P.name, xp: P.xp, av: P.av, th: P.theme }) }).catch(() => {});
}

// ---------- shop (coins economy, cosmetic themes, demo purchases) ----------
function shop() {
  const left = 3 - (P.ads.d === today() ? P.ads.n : 0);
  const packs = [['Starter pack', 500, 500], ['Value pack', 1300, 1000], ['Mega pack', 3500, 2500]];
  page('shop', `<div class="topbar"><h2>Shop</h2></div>
  <div class="wallet"><small style="color:#e9d08a">Your coins</small><b>${I('coin', 40)}<span>${P.coins}</span></b></div>
  <h3 class="sec">Free coins</h3>
  <button class="item" id="adc"><span class="ico" style="background:linear-gradient(135deg,#ff8a3d,#ff5468)">${I('video', 24)}</span><span class="t"><b>Watch a short video</b><small>+50 coins · ${Math.max(0, left)} left today</small></span><span class="price">Free</span></button>
  <h3 class="sec">Coin packs</h3>
  ${packs.map((p, i) => `<button class="item" data-pack="${i}"><span class="ico" style="background:linear-gradient(135deg,#ffc83d,#e08a00)">${I('coin', 26)}</span><span class="t"><b>${p[0]}</b><small>${p[1].toLocaleString()} coins</small></span><span class="price gold">₦${p[2].toLocaleString()}</span></button>`).join('')}
  <h3 class="sec">Brain Arena Plus</h3>
  <div class="plus"><b style="font-size:18px;font-weight:800">${I('crown', 20, 'f').replace('class="ic', 'style="color:var(--gold)" class="ic')} Plus · ₦1,500 / month</b><ul><li>No ads, ever</li><li>Double coins and XP</li><li>Free lifelines every round</li><li>Exclusive Plus avatar frame</li></ul><button class="btn" id="plus" style="margin:0">Go Plus</button></div>
  <h3 class="sec">Avatar themes</h3>
  <div class="tgrid">${THEMES.map((t, i) => { const own = P.owned.includes(i); return `<button class="th ${P.theme === i ? 'on' : ''}" data-th="${i}">${avatar(P.av, i, 52)}${t.name}${own ? `<small style="color:${P.theme === i ? 'var(--acc)' : 'var(--mut)'}">${P.theme === i ? 'Equipped' : 'Owned'}</small>` : `<small>${I('coin', 13)} ${t.p}</small>`}</button>`; }).join('')}</div>
  <p class="note">Demo build: real payments (Paystack / Google Play Billing) and ads are placeholders.</p>`);
  $('#adc').onclick = () => {
    if (left <= 0) return toast('Daily video limit reached. Come back tomorrow!');
    watchAd(() => { if (P.ads.d !== today()) P.ads = { d: today(), n: 0 }; P.ads.n++; P.coins += 50; save(); snd('coin'); toast('+50 coins'); shop(); });
  };
  app.querySelectorAll('[data-pack]').forEach(b => b.onclick = () => { const p = packs[b.dataset.pack]; modal({ title: p[0], body: `In the live app this opens Paystack / Google Play Billing for ₦${p[2].toLocaleString()} and credits ${p[1].toLocaleString()} coins.<br><br>Payments are not connected in this demo.`, btns: [{ t: 'Got it', cls: 'alt' }] }); });
  $('#plus').onclick = () => modal({ title: 'Brain Arena Plus', body: 'Subscriptions are part of the post-hackathon roadmap. Billing is not connected in this demo.', btns: [{ t: 'Got it', cls: 'alt' }] });
  app.querySelectorAll('[data-th]').forEach(b => b.onclick = () => {
    const i = +b.dataset.th, t = THEMES[i];
    if (!P.owned.includes(i)) { if (P.coins < t.p) return toast(`Need ${t.p - P.coins} more coins`); P.coins -= t.p; P.owned.push(i); snd('coin'); }
    P.theme = i; save(); shop();
  });
}

// ---------- me ----------
function me() {
  const r = BA.rankFor(P.xp);
  const tot = Object.values(P.stats).reduce((a, s) => ({ a: a.a + s.a, c: a.c + s.c }), { a: 0, c: 0 });
  page('me', `<div style="text-align:center;margin-top:6px">${avatar(P.av, P.theme, 84)}<h2 style="margin-top:10px">${esc(P.name)}</h2>
    <div class="rk" style="justify-content:center;display:flex;align-items:center;gap:6px;color:var(--mut);margin-top:4px">${badge(r.idx, 20)} ${r.name} · ${P.xp} XP</div></div>
  <div class="stats" style="grid-template-columns:repeat(4,1fr)"><div class="stat"><b>${P.games}</b><small>Games</small></div><div class="stat"><b>${P.wins}</b><small>Wins</small></div><div class="stat"><b>${tot.a ? Math.round(tot.c / tot.a * 100) : 0}%</b><small>Accuracy</small></div><div class="stat"><b>${P.best.combo}</b><small>Best combo</small></div></div>
  <h3 class="sec">Accuracy by category</h3><div class="card">${BA.CATS.map(c => { const s = P.stats[c.id] || { a: 0, c: 0 }, p = s.a ? Math.round(s.c / s.a * 100) : 0; return `<div class="crow" style="--c:${c.color}"><span style="color:${c.color}">${I(UI.CI[c.id], 20, c.id === 'afr' ? 'f' : '')}</span><span class="nm">${c.name.replace(' History & Culture', '')}</span><div class="bar"><i style="width:${p}%"></i></div><span class="pc">${s.a ? p + '%' : '–'}</span></div>`; }).join('')}</div>
  <h3 class="sec">Achievements · ${Object.keys(P.ach).length}/${ACH.length}</h3>
  <div class="agrid">${ACH.map(a => `<div class="ach ${P.ach[a.id] ? '' : 'lock'}"><span class="b">${I(P.ach[a.id] ? a.ic : 'lock', 22, a.ic === 'afr' && P.ach[a.id] ? 'f' : '')}</span><b>${a.name}</b><small>${ACH_DESC[a.id]}</small></div>`).join('')}</div>
  <h3 class="sec">Avatar</h3><div class="avpick">${UI.AV_CATS.map((c, i) => `<button data-av="${i}" class="${i === P.av ? 'on' : ''}" style="border-radius:50%">${avatar(i, P.theme, 46)}</button>`).join('')}</div>
  <h3 class="sec">Settings</h3><div class="card" style="padding:4px 16px">
   <div class="set"><span>Sound effects</span><button class="tg ${P.set.snd ? 'on' : ''}" data-set="snd"></button></div>
   <div class="set"><span>Vibration</span><button class="tg ${P.set.vib ? 'on' : ''}" data-set="vib"></button></div>
   <div class="set"><span>Player name</span><button class="btn sm alt" id="ren">${I('edit', 16)} Change</button></div>
   <div class="set"><span>Reset all progress</span><button class="btn sm warn" id="rst">Reset</button></div></div>
  <p class="note">Brain Arena v1.0 · Built for the Mavuly Hackathon 2026</p>`);
  app.querySelectorAll('[data-av]').forEach(b => b.onclick = () => { P.av = +b.dataset.av; save(); snd('click'); me(); });
  app.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const k = b.dataset.set; P.set[k] = P.set[k] ? 0 : 1; save(); me(); snd('click'); });
  $('#ren').onclick = () => modal({ title: 'Player name', body: `<input id="nn" maxlength="16" value="${esc(P.name)}">`, btns: [{ t: 'Save', cb: el => { const v = clean(el.querySelector('#nn').value); if (v) { P.name = v; save(); toast('Saved'); } me(); } }, { t: 'Cancel', cls: 'alt' }] });
  $('#rst').onclick = () => modal({ title: 'Reset everything?', body: 'This permanently deletes your XP, coins, stats and achievements on this device.', btns: [{ t: 'Keep my progress' }, { t: 'Yes, reset', cls: 'warn', cb: () => { localStorage.removeItem('ba_profile'); P = null; welcome(); } }] });
}

// ---------- question view (shared by offline and online play) ----------
const hearts = n => [0, 1, 2].map(i => I('heart', 22, 'f' + (i >= n ? ' lost' : ''))).join('');
const LIFE = { f50: ['half', '50/50'], skip: ['skip', 'Skip'], freeze: ['hourglass', '+8 sec'] };
const lifeRow = l => Object.keys(l).map(k => `<button class="lf ${l[k].free > 0 ? 'free' : ''}" data-l="${k}">${I(LIFE[k][0], 22)}<span>${LIFE[k][1]}</span><small>${l[k].free > 0 ? 'FREE' : I('coin', 12) + ' ' + l[k].cost}</small></button>`).join('');
const tug = (a, b) => a + b ? Math.round(a / (a + b) * 100) : 50;

function ask(q, o) {
  const cm = CAT(q.cat), d = o.duel, di = ['e', 'm', 'h'].indexOf(q.diff) + 1;
  const prog = o.lives != null ? `<div class="lives" id="lv">${hearts(o.lives)}</div><small id="pl">${o.label}</small>`
    : o.total ? `<div class="bar"><i id="pg" style="width:${o.index / o.total * 100}%"></i></div><small id="pl">${o.label}</small>`
    : `<small id="pl" style="font-size:15px;font-weight:700;color:var(--txt)">${o.label}</small>`;
  const duel = d ? `<div class="vs"><div class="pl">${avatar(P.av, P.theme, 34)}<div><b>You</b><span id="you">${d.you}</span></div></div><div class="tug"><i id="tg" style="width:${tug(d.you, d.opp)}%"></i></div><div class="pl r">${d.bot ? botAvatar(34) : avatar(d.oav || 0, 1, 34)}<div><b>${esc(d.name)}</b><span id="opp">${d.opp}</span></div></div></div>` : '';
  show(`<div class="full">
   <div class="gtop"><button class="icon-btn" id="quit">${I('x', 20)}</button><div class="prog">${prog}</div>${d ? '' : `<div class="score"><b id="sc">${o.score || 0}</b><small>pts</small><span class="pop" id="pp"></span></div>`}</div>
   ${duel}
   <div class="meta"><span class="catchip" style="--c:${cm.color}">${I(UI.CI[q.cat], 15, q.cat === 'afr' ? 'f' : '')} ${cm.name}</span><span class="diff">${[1, 2, 3].map(n => I('bolt', 13, 'f' + (n <= di ? '' : ' off'))).join('')}</span><span class="combo" id="cb"></span></div>
   <div class="timerw"><div class="bar t"><i id="tm"></i></div><b id="tt"></b></div>
   <div class="qwrap"><div class="qcard">${esc(q.q)}</div></div>
   <div class="opts">${q.opts.map((t, i) => `<button class="opt" data-i="${i}"><span class="lt">${'ABCD'[i]}</span><span class="tx">${esc(t)}</span><span class="mk"></span></button>`).join('')}</div>
   <div class="lifes" id="lifes">${o.life ? lifeRow(o.life) : ''}</div><div class="say" id="say"></div></div>`, 'game');
  const btns = [...app.querySelectorAll('.opt')], tm = $('#tm'), tt = $('#tt');
  let t0 = performance.now(), limit = o.time || 0, done = false, paused = false, pAt = 0, lastSec = -1;
  const upd = (frac, secs) => { tm.style.width = Math.max(0, frac * 100) + '%'; tm.classList.toggle('low', secs <= 4); tt.textContent = secs; };
  const left = () => Math.max(0, limit - (performance.now() - t0));
  if (o.global) upd(o.gleft / 60000, Math.ceil(o.gleft / 1000)); else upd(1, Math.ceil(limit / 1000));
  const iv = o.global ? 0 : setInterval(() => {
    if (paused || done) return;
    const l = left(), s = Math.ceil(l / 1000); upd(l / limit, s);
    if (s !== lastSec) { lastSec = s; if (s <= 3 && s > 0) snd('tick'); }
    if (l <= 0) { done = true; clearInterval(iv); btns.forEach(b => b.disabled = true); o.onTimeout && o.onTimeout(); }
  }, 100);
  const c = {
    stop() { done = true; clearInterval(iv); },
    lock(i) { btns.forEach(b => b.disabled = true); if (btns[i]) btns[i].classList.add('sel'); },
    reveal(a, p) { c.stop(); btns.forEach((b, i) => { b.disabled = true; b.classList.remove('sel'); const mk = b.querySelector('.mk'); if (i === a) { b.classList.add('ok'); mk.innerHTML = I('check', 20); } else if (i === p) { b.classList.add('bad'); mk.innerHTML = I('x', 20); } }); },
    say(t) { const e = $('#say'); if (e) e.textContent = t; },
    setScore(v) { const e = $('#sc'); if (e) e.textContent = v; },
    pop(t, good) { const e = $('#pp'); if (!e) return; e.textContent = t; e.className = 'pop ' + (good ? '' : 'neg'); void e.offsetWidth; e.classList.add('show'); },
    setCombo(s) { const e = $('#cb'); if (!e) return; if (s >= 2) { e.innerHTML = I('flame', 16, 'f') + ' +' + Math.round((BA.comboMult(s) - 1) * 100) + '%'; e.classList.add('on'); } else e.classList.remove('on'); },
    setLives(n) { const e = $('#lv'); if (e) e.innerHTML = hearts(n); },
    duel(a, b) { const y = $('#you'), p = $('#opp'), t = $('#tg'); if (y) y.textContent = a; if (p) p.textContent = b; if (t) t.style.width = tug(a, b) + '%'; },
    setTimer: upd, left,
    pause() { if (paused || done) return; paused = true; pAt = performance.now(); },
    resume() { if (!paused) return; paused = false; t0 += performance.now() - pAt; },
    addTime(ms) { limit += ms; },
    used50() { return btns.some(b => b.classList.contains('gone')); },
    f50(a) { BA.shuffle(btns.map((_, i) => i).filter(i => i !== a)).slice(0, 2).forEach(i => { btns[i].classList.add('gone'); btns[i].disabled = true; }); },
    refreshLife() { const e = $('#lifes'); if (e && o.life) { e.innerHTML = lifeRow(o.life); wireLife(); } }
  };
  btns.forEach((b, i) => b.onclick = () => { if (done || paused) return; done = true; clearInterval(iv); const el = performance.now() - t0; snd('click'); o.onPick(i, el, limit - el); });
  $('#quit').onclick = () => o.onQuit && o.onQuit();
  function wireLife() { app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (done) return; snd('click'); o.onLife && o.onLife(b.dataset.l); }); }
  wireLife();
  return c;
}

// ---------- offline game loop: classic / daily / survival / blitz / vs bot ----------
function game(cfg) {
  const mode = cfg.mode, surv = mode === 'survival', blitz = mode === 'blitz', bot = cfg.bot || null;
  const r = cfg.seed != null ? BA.rng(cfg.seed) : Math.random, seen = new Set();
  const TIME = surv ? 12000 : blitz ? 10000 : 15000;
  const g = { score: 0, correct: 0, i: 0, lives: surv ? 3 : null, streak: 0, best: 0, bot: 0, botStreak: 0, ans: [], fast: 0, revived: false, left: 60000, life: { f50: { free: 1, cost: 25 } } };
  if (!bot) { g.life.skip = { free: 1, cost: 40 }; if (!blitz) g.life.freeze = { free: 1, cost: 30 }; }
  const qs = (surv || blitz) ? null : (cfg.diff === 'mix' ? BA.ladder(cfg.cat, cfg.n, r, seen) : BA.pick(cfg.cat, cfg.diff, cfg.n, r, seen));
  let dead = false, finished = false, cur = null, tmo = null, biv = null, paused = false;
  const stopAll = () => { dead = true; clearTimeout(tmo); clearInterval(biv); };
  const quit = () => {
    if (cur) cur.pause(); paused = true;
    const resume = () => { paused = false; cur && cur.resume(); };
    modal({ title: 'Leave this game?', body: 'Your progress in this round will be lost.', btns: [{ t: 'Keep playing', cb: resume }, { t: 'Leave', cls: 'alt', cb: () => { stopAll(); window.__quit = null; home(); } }], onCancel: resume });
  };
  window.__quit = quit;
  const tier = () => { const n = blitz ? g.ans.length : g.i; return n < (blitz ? 6 : 5) ? 'e' : n < (blitz ? 14 : 12) ? 'm' : 'h'; };

  function next(again) {
    if (dead) return;
    if (!again && qs && g.i >= qs.length) return done();
    const q = again || (qs ? qs[g.i] : BA.pick('mix', tier(), 1, r, seen)[0]);
    let settled = false, botDone = !bot, pPick = -2, botPts = 0, botOk = false, botT;
    const c = cur = ask(q, {
      time: blitz ? null : TIME, global: blitz, gleft: g.left, total: qs ? qs.length : null, index: g.i, score: g.score, lives: g.lives, life: g.life,
      label: blitz ? 'Blitz · ' + g.correct + ' correct' : surv ? 'Question ' + (g.i + 1) + ' · best streak ' + g.best : 'Question ' + (g.i + 1) + ' of ' + qs.length,
      duel: bot ? { you: g.score, opp: g.bot, name: bot.name, bot: true } : null,
      onQuit: quit, onLife: k => life(k), onPick, onTimeout
    });
    if (g.streak >= 2) c.setCombo(g.streak);
    function life(k) {
      const L = g.life[k]; if (!L || settled) return;
      if (k === 'f50' && c.used50()) return toast('Already used on this question');
      const run = () => {
        if (k === 'f50') c.f50(q.a);
        else if (k === 'freeze') { c.addTime(8000); toast('+8 seconds'); }
        else { settled = true; clearTimeout(botT); c.stop(); g.i++; next(); return; }
        c.refreshLife();
      };
      if (L.free > 0) { L.free--; run(); return; }
      if (P.coins >= L.cost) { P.coins -= L.cost; save(); snd('coin'); run(); return; }
      c.pause(); paused = true;
      const resume = () => { paused = false; c.resume(); };
      modal({ title: 'Not enough coins', body: `This power-up costs ${L.cost} coins. You have ${P.coins}.`, btns: [{ t: 'Watch ad · +50 coins', cb: () => watchAd(() => { P.coins += 50; save(); snd('coin'); toast('+50 coins'); resume(); c.refreshLife(); }, resume) }, { t: 'Not now', cls: 'alt', cb: resume }], onCancel: resume });
    }
    function onPick(i, ms, lf) {
      pPick = i;
      if (i === q.a) {
        const pts = BA.scoreFor(q.diff, blitz ? TIME - ms : Math.min(lf, TIME), TIME, g.streak);
        g.score += pts; g.correct++; g.streak++; g.best = Math.max(g.best, g.streak); if (ms < 3000) g.fast++;
        c.pop('+' + pts, true); c.setScore(g.score); c.setCombo(g.streak); snd('ok');
      } else {
        g.streak = 0; c.setCombo(0); if (surv) { g.lives--; c.setLives(g.lives); } if (blitz) { g.left -= 3000; c.pop('-3s', false); } buzz(100); snd('bad');
      }
      g.ans.push({ cat: q.cat, ok: i === q.a });
      if (botDone) settle(); else { c.lock(i); c.say('Waiting for ' + bot.name + '…'); }
    }
    function onTimeout() {
      pPick = -1; g.streak = 0; c.setCombo(0); if (surv) { g.lives--; c.setLives(g.lives); }
      g.ans.push({ cat: q.cat, ok: false }); buzz(100); snd('bad'); settle();
    }
    function settle() {
      if (settled) return; settled = true; clearTimeout(botT);
      if (bot) { g.bot += botPts; g.botStreak = botOk ? g.botStreak + 1 : 0; c.duel(g.score, g.bot); }
      c.reveal(q.a, pPick);
      tmo = setTimeout(() => { if (dead) return; g.i++; after(); }, blitz ? (pPick === q.a ? 350 : 650) : (pPick === q.a ? 1000 : 1600));
    }
    if (bot) {
      const delay = 2200 + Math.random() * (TIME - 6500);
      botT = setTimeout(() => {
        botDone = true; if (Math.random() < bot.acc) { botOk = true; botPts = BA.scoreFor(q.diff, TIME - delay, TIME, g.botStreak); }
        if (pPick !== -2 && !settled) settle(); else if (!settled) c.say(bot.name + ' has answered');
      }, delay);
    }
  }
  function after() {
    if (dead) return;
    if (surv && g.lives <= 0) { if (g.revived) return done(); return revive(); }
    next();
  }
  function revive() {
    show(`<div class="full"><div class="center"><div style="color:var(--bad)">${I('heart', 72, 'f')}</div><h2 style="margin-top:12px">Out of lives</h2><p class="note">${g.correct} correct · ${g.score} pts so far</p>
      <button class="btn" id="rv">${I('video', 20)} Watch ad to revive</button>${P.coins >= 60 ? `<button class="btn alt" id="rvc">${I('coin', 20)} Revive for 60 coins</button>` : ''}<button class="btn alt" id="fin">Finish run</button></div></div>`, 'game');
    window.__quit = done;
    $('#rv').onclick = () => watchAd(() => { g.lives = 1; g.revived = true; window.__quit = quit; next(); });
    const rc = $('#rvc'); if (rc) rc.onclick = () => { P.coins -= 60; save(); g.lives = 1; g.revived = true; snd('coin'); window.__quit = quit; next(); };
    $('#fin').onclick = done;
  }
  function done() {
    if (finished) return; finished = true; stopAll(); window.__quit = null;
    results({ mode, score: g.score, correct: g.correct, total: g.ans.length, planned: qs ? qs.length : null, ans: g.ans, won: bot ? g.score > g.bot : false, opp: bot ? g.bot : null, oppName: bot && bot.name, best: g.best, fast: g.fast, again: () => game(cfg) });
  }
  if (blitz) biv = setInterval(() => {
    if (paused || dead) return; g.left -= 100; if (cur) cur.setTimer(Math.max(0, g.left) / 60000, Math.ceil(Math.max(0, g.left) / 1000));
    if (g.left <= 0) { clearInterval(biv); if (cur) cur.stop(); clearTimeout(tmo); setTimeout(done, 300); }
  }, 100);
  next();
}

// ---------- online 1v1 (WebSocket) with automatic AI fallback ----------
function online() {
  let active = true, started = false, finished = false, picked = -1, cur = null, my = 0, opp = 0, oppName = 'Opponent', oav = 0, ans = [], best = 0, ws, to;
  const fb = msg => { toast(msg); setTimeout(() => game({ mode: 'bot', cat: 'mix', diff: 'mix', n: 8, bot: mkBot('m') }), 600); };
  const cancel = () => { active = false; clearTimeout(to); try { ws && ws.send(JSON.stringify({ t: 'cancel' })); ws && ws.close(); } catch (e) {} window.__quit = null; home(); };
  window.__quit = () => started ? modal({ title: 'Forfeit the match?', body: 'Leaving counts as a loss.', btns: [{ t: 'Keep playing' }, { t: 'Forfeit', cls: 'alt', cb: cancel }] }) : cancel();
  show(`<div class="full"><div class="center"><div class="radar">${avatar(P.av, P.theme, 64)}</div><h2>Finding an opponent…</h2><p class="note">Nobody online? You'll face an AI rival in a few seconds.</p><button class="btn alt" id="cx">Cancel</button></div></div>`, 'game');
  $('#cx').onclick = cancel;
  if (!SERVER) { to = setTimeout(() => { if (active) { active = false; fb('Matched with an AI rival'); } }, 1600); return; }
  try { ws = new WebSocket(SERVER.replace(/^http/, 'ws')); } catch (e) { active = false; return fb('Matched with an AI rival'); }
  to = setTimeout(() => { if (!started && active) { active = false; try { ws.send(JSON.stringify({ t: 'cancel' })); ws.close(); } catch (e) {} fb('No one online — matched with an AI rival'); } }, 9000);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'find', name: P.name, av: P.av }));
  ws.onerror = () => { if (!started && active) { active = false; clearTimeout(to); fb('Server unreachable — matched with an AI rival'); } };
  ws.onclose = () => { if (started && !finished && active) { active = false; toast('Connection lost'); home(); } };
  ws.onmessage = ev => {
    if (!active) return; const m = JSON.parse(ev.data);
    if (m.t === 'match') {
      started = true; clearTimeout(to); oppName = m.opp; oav = m.oav || 0; snd('coin');
      show(`<div class="full"><div class="center"><h2>Match found!</h2><div class="vsrow"><div class="p">${avatar(P.av, P.theme, 72)}${esc(P.name)}</div><b>VS</b><div class="p">${avatar(oav, 1, 72)}${esc(m.opp)}</div></div><p class="note">Get ready…</p></div></div>`, 'game');
    } else if (m.t === 'q') {
      picked = -1;
      cur = ask({ q: m.q, opts: m.opts, cat: m.cat, diff: m.diff, a: -1 }, {
        time: m.time, total: m.n, index: m.i, label: 'Question ' + (m.i + 1) + ' of ' + m.n, duel: { you: my, opp, name: oppName, oav },
        onQuit: window.__quit, onPick(i) { picked = i; ws.send(JSON.stringify({ t: 'ans', i: m.i, c: i })); cur.lock(i); cur.say('Waiting for ' + oppName + '…'); }, onTimeout() { cur.lock(-1); }
      });
    } else if (m.t === 'rev') {
      my = m.you.score; opp = m.opp.score; ans.push({ cat: m.cat, ok: m.you.ok }); best = Math.max(best, m.you.streak || 0);
      if (cur) { cur.reveal(m.a, picked); cur.duel(my, opp); cur.setCombo(m.you.streak || 0); if (m.you.ok) snd('ok'); else { snd('bad'); buzz(100); } }
    } else if (m.t === 'end') {
      finished = true; window.__quit = null; try { ws.close(); } catch (e) {}
      results({ mode: 'online', score: m.you, correct: ans.filter(a => a.ok).length, total: ans.length, ans, won: m.you > m.opp || m.forfeit, opp: m.opp, oppName, forfeit: m.forfeit, best, again: online });
    }
  };
}

// ---------- results + progression ----------
function results(o) {
  const before = BA.rankFor(P.xp), duel = o.opp != null;
  const pct = o.total ? Math.round(o.correct / o.total * 100) : 0, stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
  let xp = Math.floor(o.score / 10) + (o.won ? 50 : 0), coins = Math.floor(o.score / 50) + (o.won ? 20 : 0);
  if (o.mode === 'daily') {
    if (P.lastDaily !== today()) { P.streak = P.lastDaily === yesterday() ? P.streak + 1 : 1; P.lastDaily = today(); }
    P.days[today()] = 1; P.dailyScore = o.score; P.best.daily = Math.max(P.best.daily, o.score); xp += 50 + Math.min(P.streak, 10) * 5; coins += 30;
  }
  if (o.mode === 'classic') P.best.classic = Math.max(P.best.classic, o.score);
  if (o.mode === 'survival') P.best.survival = Math.max(P.best.survival, o.correct);
  if (o.mode === 'blitz') P.best.blitz = Math.max(P.best.blitz, o.correct);
  P.best.combo = Math.max(P.best.combo, o.best || 0);
  if ((o.mode === 'classic' || o.mode === 'daily') && o.planned && o.correct === o.planned) P.c.perfect++;
  P.c.fast += o.fast || 0; P.xp += xp; P.games++; if (o.won) P.wins++;
  o.ans.forEach(a => { const s = P.stats[a.cat] || (P.stats[a.cat] = { a: 0, c: 0 }); s.a++; if (a.ok) s.c++; });
  P.hist.unshift({ m: o.mode, s: o.score, t: Date.now() }); P.hist = P.hist.slice(0, 20);
  const newAch = ACH.filter(a => !P.ach[a.id] && a.ok(P)); newAch.forEach(a => { P.ach[a.id] = Date.now(); coins += 25; });
  P.coins += coins; save();
  const after = BA.rankFor(P.xp), up = after.idx > before.idx;
  const title = duel ? (o.won ? 'Victory!' : o.score === o.opp ? 'Draw' : 'Defeat') : ({ survival: 'Run over', blitz: "Time's up!", daily: 'Daily complete!' }[o.mode] || 'Round complete!');
  const sub = o.forfeit ? 'Your opponent left the match' : o.mode === 'blitz' ? o.correct + ' correct in 60 seconds' : o.mode === 'survival' ? o.correct + ' correct before the end' : pct + '% accuracy';
  show(`<div class="full"><div class="res">
   <div class="ttl">${title}</div><div class="sub">${sub}</div>
   <div class="stars">${[0, 1, 2].map(i => I('star', i === 1 ? 54 : 42, 'f' + (i < stars ? ' on' : ''))).join('')}</div>
   <div class="big" id="bg">0</div><div class="sub">${duel ? 'vs ' + esc(o.oppName) + ' · ' + o.opp + ' pts' : 'points'}</div>
   <div class="stats"><div class="stat"><b>${o.correct}/${o.total}</b><small>Correct</small></div><div class="stat"><b>${o.best || 0}</b><small>Best combo</small></div><div class="stat"><b>${P.games}</b><small>Games played</small></div></div>
   <div class="rew"><span class="pill">${I('bolt', 18, 'f')} +${xp} XP</span><span class="pill gold">${I('coin', 18)} +${coins}</span></div>
   ${up ? `<div class="banner">${badge(after.idx, 34)} Rank up! You are now ${after.name}</div>` : `<div class="lvl" style="text-align:left"><div class="bar"><i id="xb" style="width:${before.pct}%"></i></div><small>${P.xp} XP${after.next ? ' · ' + (after.next - P.xp) + ' to ' + after.nextName : ''}</small></div>`}
   ${newAch.map(a => `<div class="achv"><span class="b">${I(a.ic, 22, a.ic === 'afr' ? 'f' : '')}</span><span><b>Achievement unlocked</b><small>${a.name} · +25 coins</small></span></div>`).join('')}
   <button class="btn" id="again">${o.mode === 'daily' ? 'Back to home' : 'Play again'}</button>
   <button class="btn alt" id="share">${I('share', 18)} Share score</button><button class="btn alt" id="hm">Home</button></div></div>`, 'results');
  countUp($('#bg'), o.score); const xb = $('#xb'); if (xb) requestAnimationFrame(() => requestAnimationFrame(() => { xb.style.width = after.pct + '%'; }));
  snd(o.won || stars >= 2 ? 'win' : 'lose'); if (o.won || up || stars === 3 || newAch.length) confetti();
  $('#again').onclick = o.mode === 'daily' ? home : o.again; $('#hm').onclick = home;
  $('#share').onclick = () => {
    const text = `I scored ${o.score} in Brain Arena (${after.name})! Think you can beat me? #BrainArena`;
    if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Copied to clipboard!')); else toast(text);
  };
  pushScore();
}

if (P && P.name) home(); else welcome();
})();
