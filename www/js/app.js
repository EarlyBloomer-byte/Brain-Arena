(function () {
'use strict';
const app = document.getElementById('app');
const NATIVE = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const SERVER = String(window.BA_SERVER || (!NATIVE && /^https?:/.test(location.protocol) ? location.origin : '')).replace(/\/$/, '');
const CAT = id => BA.CATS.find(c => c.id === id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => app.querySelector(s);

// ---------- profile (stored on device; synced to the global leaderboard when online) ----------
function load() { try { return JSON.parse(localStorage.getItem('ba_profile')); } catch (e) { return null; } }
let P = load();
function save() { try { localStorage.setItem('ba_profile', JSON.stringify(P)); } catch (e) {} }
const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => dkey(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dkey(d); };
const streakNow = () => (P.lastDaily === today() || P.lastDaily === yesterday()) ? P.streak : 0;

let toastT;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function show(html) { app.innerHTML = html; window.scrollTo(0, 0); }
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

// ---------- rewarded-ad placeholder (swap for AdMob / any ad SDK in production) ----------
function rewarded(cb, skip) {
  if (document.querySelector('.ad')) return; // one ad at a time (guards double taps)
  const el = document.createElement('div'); el.className = 'ad';
  let n = 3; el.innerHTML = `<div><h3>Sponsored</h3><p class="note">Demo ad slot — a rewarded video plays here in production.</p><h2 id="adn">${n}</h2><button class="btn alt" id="adx">Skip (no reward)</button></div>`;
  document.body.appendChild(el);
  const iv = setInterval(() => { n--; el.querySelector('#adn').textContent = n; if (n <= 0) { clearInterval(iv); el.remove(); cb(); } }, 1000);
  el.querySelector('#adx').onclick = () => { clearInterval(iv); el.remove(); skip && skip(); };
}

// ---------- screens ----------
function welcome() {
  show(`<div class="logo"><h1>Brain <b>Arena</b></h1><p>Challenge Your Mind. Compete With the World.</p></div>
  <div class="lbl">Choose your player name</div>
  <input id="nm" maxlength="16" placeholder="e.g. QuizKing" autocomplete="off">
  <button class="btn" id="go">Enter the Arena</button>
  <p class="note">8 categories · Solo, daily and 1v1 battles · No account needed</p>`);
  $('#go').onclick = () => {
    const name = $('#nm').value.replace(/[<>&"'`]/g, '').trim() || 'Player' + Math.floor(1000 + Math.random() * 9000);
    P = { id: Math.random().toString(36).slice(2) + Date.now().toString(36), name, xp: 0, games: 0, wins: 0, streak: 0, lastDaily: '', dailyScore: 0, best: { classic: 0, survival: 0, daily: 0 }, stats: {}, hist: [] };
    save(); home();
  };
}

function home() {
  const r = BA.rankFor(P.xp), s = streakNow(), doneToday = P.lastDaily === today();
  show(`<div class="top"><div><div class="hi">Hi, ${esc(P.name)}</div><div class="rank">${r.icon} ${r.name}</div></div><button class="ghost" id="prof">👤</button></div>
  <div class="xpbar"><i style="width:${r.pct}%"></i></div>
  <div class="xpl">${P.xp} XP ${r.next ? '· ' + (r.next - P.xp) + ' to ' + r.nextName : '· Max rank reached'}</div>
  <div class="streak">🔥 ${s}-day streak</div>
  <div class="grid">
   <button class="mode wide hot" data-m="daily"><span class="i">📅</span><span><b>Daily Challenge</b><br><small>${doneToday ? 'Done today — score ' + P.dailyScore + '. Back tomorrow!' : '10 fresh questions, same for everyone. Keep your streak!'}</small></span></button>
   <button class="mode" data-m="classic"><span class="i">🎯</span><b>Solo Classic</b><small>10 questions. Pick category &amp; difficulty.</small></button>
   <button class="mode" data-m="survival"><span class="i">❤️</span><b>Survival</b><small>3 lives. Questions get harder.</small></button>
   <button class="mode" data-m="bot"><span class="i">🤖</span><b>vs Computer</b><small>Head-to-head against an AI rival.</small></button>
   <button class="mode" data-m="online"><span class="i">⚔️</span><b>Online 1v1</b><small>${SERVER ? 'Battle a real player.' : 'Needs a server — falls back to AI.'}</small></button>
   <button class="mode wide" data-m="lb"><span class="i">🏆</span><span><b>Leaderboard</b><br><small>Top players by XP</small></span></button>
  </div>`);
  $('#prof').onclick = profile;
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = b.dataset.m;
    if (m === 'daily') {
      if (doneToday) return toast('Daily challenge already completed. Come back tomorrow!');
      return game({ mode: 'daily', cat: 'mix', diff: 'mix', n: 10, seed: BA.hash('daily-' + today()) });
    }
    if (m === 'survival') return game({ mode: 'survival', cat: 'mix' });
    if (m === 'online') return online();
    if (m === 'lb') return leaderboard();
    picker(m);
  });
}

function picker(mode) {
  const sel = { cat: 'mix', diff: mode === 'bot' ? 'm' : 'mix' };
  const cats = [{ id: 'mix', name: 'Mixed', icon: '🎲', color: '#00c853' }, ...BA.CATS];
  const dopts = mode === 'bot' ? [['e', 'Easy bot'], ['m', 'Medium bot'], ['h', 'Hard bot']] : [['mix', 'Mixed'], ['e', 'Easy'], ['m', 'Medium'], ['h', 'Hard']];
  function draw() {
    show(`<div class="top"><button class="ghost sm" id="back">← Back</button><div></div></div>
    <h2>${mode === 'bot' ? 'Challenge the computer' : 'Solo Classic'}</h2>
    <div class="lbl">Category</div>
    <div class="cats">${cats.map(c => `<button class="cat ${sel.cat === c.id ? 'on' : ''}" style="--c:${c.color}" data-c="${c.id}"><span class="i">${c.icon}</span><b>${c.name}</b></button>`).join('')}</div>
    <div class="lbl">${mode === 'bot' ? 'Opponent strength' : 'Difficulty'}</div>
    <div class="chips">${dopts.map(d => `<button class="chip ${sel.diff === d[0] ? 'on' : ''}" data-d="${d[0]}">${d[1]}</button>`).join('')}</div>
    <p class="note">${sel.cat !== 'mix' ? CAT(sel.cat).desc : 'Questions from all eight categories.'}</p>
    <button class="btn" id="start">Start</button>`);
    $('#back').onclick = home;
    app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { sel.cat = b.dataset.c; draw(); });
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { sel.diff = b.dataset.d; draw(); });
    $('#start').onclick = () => mode === 'bot' ? game({ mode: 'bot', cat: sel.cat, diff: 'mix', n: 8, bot: mkBot(sel.diff) }) : game({ mode: 'classic', cat: sel.cat, diff: sel.diff, n: 10 });
  }
  draw();
}

const BOT_NAMES = ['Zara', 'Tunde', 'Amaka', 'Kofi', 'Neo', 'Sade', 'Musa', 'Lerato', 'Imani', 'Chidi'];
function mkBot(level) { return { name: '🤖 ' + BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)], acc: { e: .5, m: .68, h: .85 }[level] || .68 }; }

// ---------- question view (shared by offline and online play) ----------
function ask(q, o) {
  const cm = CAT(q.cat);
  show(`<div class="qtop"><button class="ghost sm" id="quit">✕</button>
    <div class="qmeta">${cm.icon} ${cm.name} · ${BA.DN[q.diff]}<br>${o.label}</div><div class="sc" id="sc">${o.lives != null ? '<span class="lives">' + '❤️'.repeat(Math.max(0, o.lives)) + '</span> ' : ''}${o.score != null && !o.duel ? o.score : ''}</div></div>
    <div class="timer"><i id="tm"></i></div>
    ${o.duel ? `<div class="duel"><span id="you">You ${o.duel.you}</span><span id="opp">${esc(o.duel.name)} ${o.duel.opp}</span></div>` : ''}
    <div class="qcard pop" style="--c:${cm.color}">${esc(q.q)}</div>
    <div class="opts">${q.opts.map((t, i) => `<button class="opt" data-i="${i}">${esc(t)}</button>`).join('')}</div>
    <div class="tools" id="tools">${o.fifty != null ? (o.fifty > 0 ? '<button id="f50">50 / 50</button>' : '<button id="f50">🎬 Ad → 50 / 50</button>') : ''}</div>`);
  const btns = [...app.querySelectorAll('.opt')], tm = $('#tm'), t0 = performance.now();
  let done = false;
  const iv = setInterval(() => {
    const left = Math.max(0, o.time - (performance.now() - t0));
    tm.style.width = (left / o.time * 100) + '%'; tm.classList.toggle('low', left < 4000);
    if (left <= 0 && !done) { done = true; clearInterval(iv); btns.forEach(b => b.disabled = true); o.onTimeout && o.onTimeout(); }
  }, 100);
  const c = {
    stop() { done = true; clearInterval(iv); },
    lock(i) { btns.forEach(b => b.disabled = true); if (btns[i]) btns[i].classList.add('sel'); },
    reveal(a, picked) { c.stop(); btns.forEach((b, i) => { b.disabled = true; b.classList.remove('sel'); if (i === a) b.classList.add('ok'); else if (i === picked) b.classList.add('bad'); }); },
    say(t) { const el = $('#tools'); if (el) el.textContent = t; },
    set(id, t) { const el = $(id); if (el) el.textContent = t; }
  };
  btns.forEach((b, i) => b.onclick = () => { if (done) return; done = true; clearInterval(iv); o.onPick(i, performance.now() - t0); });
  $('#quit').onclick = () => { c.stop(); o.onQuit && o.onQuit(); };
  const f = $('#f50');
  if (f) f.onclick = () => {
    if (done) return;
    if (o.fifty <= 0) return o.onAdFifty && o.onAdFifty();
    const wrong = btns.map((_, i) => i).filter(i => i !== q.a);
    BA.shuffle(wrong).slice(0, 2).forEach(i => { btns[i].classList.add('gone'); btns[i].disabled = true; });
    f.disabled = true; o.onFifty && o.onFifty();
  };
  return c;
}

// ---------- offline game loop: classic / survival / daily / vs bot ----------
function game(cfg) {
  const r = cfg.seed != null ? BA.rng(cfg.seed) : Math.random, seen = new Set();
  const surv = cfg.mode === 'survival';
  const g = { score: 0, correct: 0, i: 0, lives: surv ? 3 : null, fifty: 1, bot: 0, ans: [], revived: false, streak: 0, best: 0 };
  const qs = surv ? null : (cfg.diff === 'mix' ? BA.ladder(cfg.cat, cfg.n, r, seen) : BA.pick(cfg.cat, cfg.diff, cfg.n, r, seen));
  const TIME = surv ? 12000 : 15000;
  let dead = false, curTimer = null;
  const quit = () => { dead = true; clearTimeout(curTimer); home(); };

  function next(again) {
    if (dead) return;
    if (!again && qs && g.i >= qs.length) return done();
    const q = again || (qs ? qs[g.i] : BA.pick('mix', g.i < 5 ? 'e' : g.i < 12 ? 'm' : 'h', 1, r, seen)[0]);
    let settled = false, botDone = !cfg.bot, pPick = -2, botPts = 0, botTimer;
    const c = ask(q, {
      time: TIME, lives: g.lives, score: g.score, fifty: g.fifty, onQuit: quit,
      label: surv ? 'Question ' + (g.i + 1) + ' · streak ' + g.streak : 'Question ' + (g.i + 1) + '/' + qs.length,
      duel: cfg.bot ? { you: g.score, opp: g.bot, name: cfg.bot.name } : null,
      onFifty: () => { g.fifty--; },
      onAdFifty: () => { c.stop(); settled = true; clearTimeout(botTimer); rewarded(() => { g.fifty = 1; toast('50/50 unlocked!'); next(q); }, () => next(q)); },
      onPick(i, ms) {
        pPick = i; const ok = i === q.a;
        if (ok) { g.score += BA.scoreFor(q.diff, TIME - ms, TIME); g.correct++; g.streak++; g.best = Math.max(g.best, g.streak); }
        else { g.streak = 0; if (surv) g.lives--; buzz(120); }
        g.ans.push({ cat: q.cat, ok });
        if (botDone) settle(); else { c.lock(i); c.say('Waiting for ' + cfg.bot.name + '…'); }
      },
      onTimeout() { pPick = -1; g.streak = 0; if (surv) g.lives--; g.ans.push({ cat: q.cat, ok: false }); buzz(120); settle(); }
    });
    function settle() {
      if (settled) return; settled = true; clearTimeout(botTimer);
      g.bot += botPts; c.reveal(q.a, pPick);
      c.set('#sc', (g.lives != null ? '❤️'.repeat(Math.max(0, g.lives)) + ' ' : '') + (cfg.bot ? '' : g.score));
      if (cfg.bot) { c.set('#you', 'You ' + g.score); c.set('#opp', cfg.bot.name + ' ' + g.bot); }
      curTimer = setTimeout(() => { g.i++; after(); }, 1500);
    }
    if (cfg.bot) {
      const delay = 2500 + Math.random() * 6500;
      botTimer = setTimeout(() => {
        botDone = true;
        if (Math.random() < cfg.bot.acc) botPts = BA.scoreFor(q.diff, TIME - delay, TIME);
        if (pPick !== -2 && !settled) settle();
      }, delay);
    }
  }
  function after() {
    if (dead) return;
    if (surv && g.lives <= 0) {
      if (g.revived) return done();
      show(`<div class="center res pop"><div class="big">💔</div><h2>Out of lives!</h2><p class="note">${g.correct} correct so far — score ${g.score}</p>
        <button class="btn" id="rv">🎬 Watch ad to revive (+1 life)</button><button class="btn alt" id="fin">Finish run</button></div>`);
      $('#rv').onclick = () => rewarded(() => { g.lives = 1; g.revived = true; next(); });
      $('#fin').onclick = done; return;
    }
    next();
  }
  function done() {
    const won = cfg.bot ? g.score > g.bot : false;
    results({ mode: cfg.mode, score: g.score, correct: g.correct, total: g.ans.length, ans: g.ans, won, opp: cfg.bot ? g.bot : null, oppName: cfg.bot && cfg.bot.name, best: g.best, again: () => game(cfg) });
  }
  next();
}

// ---------- online 1v1 (WebSocket) with automatic AI fallback ----------
function online() {
  const botFallback = msg => { toast(msg); setTimeout(() => game({ mode: 'bot', cat: 'mix', diff: 'mix', n: 8, bot: mkBot('m') }), 400); };
  if (!SERVER) return botFallback('Online server not configured — playing the computer instead.');
  show(`<div class="center"><div class="spin">⚔️</div><h2>Finding an opponent…</h2><p class="note">If nobody is online, you'll be matched with an AI rival.</p><button class="btn alt" id="cx">Cancel</button></div>`);
  let ws, started = false, finished = false, picked = -1, cur = null, my = 0, opp = 0, oppName = 'Opponent', ans = [];
  try { ws = new WebSocket(SERVER.replace(/^http/, 'ws')); } catch (e) { return botFallback('Could not reach server — playing the computer.'); }
  const to = setTimeout(() => { if (!started) { finished = true; try { ws.send(JSON.stringify({ t: 'cancel' })); ws.close(); } catch (e) {} botFallback('No opponent found — playing the computer.'); } }, 10000);
  $('#cx').onclick = () => { finished = true; clearTimeout(to); try { ws.close(); } catch (e) {} home(); };
  ws.onopen = () => ws.send(JSON.stringify({ t: 'find', name: P.name }));
  ws.onerror = () => { if (!started && !finished) { finished = true; clearTimeout(to); botFallback('Server unreachable — playing the computer.'); } };
  ws.onclose = () => { if (started && !finished) { finished = true; toast('Connection lost.'); home(); } };
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.t === 'match') { started = true; clearTimeout(to); oppName = m.opp; show(`<div class="center res pop"><div class="big">⚔️</div><h2>Match found!</h2><p>You vs <b>${esc(m.opp)}</b></p></div>`); }
    else if (m.t === 'q') {
      picked = -1;
      cur = ask({ q: m.q, opts: m.opts, cat: m.cat, diff: m.diff, a: -1 }, {
        time: m.time, label: 'Question ' + (m.i + 1) + '/' + m.n, duel: { you: my, opp, name: oppName },
        onQuit: () => { finished = true; try { ws.close(); } catch (e) {} home(); },
        onPick(i) { picked = i; ws.send(JSON.stringify({ t: 'ans', i: m.i, c: i })); cur.lock(i); cur.say('Waiting for ' + oppName + '…'); },
        onTimeout() { cur.lock(-1); }
      });
    } else if (m.t === 'rev') {
      my = m.you.score; opp = m.opp.score; ans.push({ cat: m.cat, ok: m.you.ok });
      if (cur) { cur.reveal(m.a, picked); cur.set('#you', 'You ' + my); cur.set('#opp', oppName + ' ' + opp); if (!m.you.ok) buzz(120); }
    } else if (m.t === 'end') {
      finished = true; try { ws.close(); } catch (e) {}
      results({ mode: 'online', score: m.you, correct: ans.filter(a => a.ok).length, total: ans.length, ans, won: m.you > m.opp || m.forfeit, opp: m.opp, oppName, forfeit: m.forfeit, again: online });
    }
  };
}

// ---------- results + progression ----------
function results(o) {
  const before = BA.rankFor(P.xp);
  let xp = Math.floor(o.score / 10) + (o.won ? 50 : 0);
  if (o.mode === 'daily') {
    if (P.lastDaily !== today()) { P.streak = P.lastDaily === yesterday() ? P.streak + 1 : 1; P.lastDaily = today(); }
    P.dailyScore = o.score; P.best.daily = Math.max(P.best.daily, o.score); xp += 50 + Math.min(P.streak, 10) * 5;
  }
  if (o.mode === 'classic') P.best.classic = Math.max(P.best.classic, o.score);
  if (o.mode === 'survival') P.best.survival = Math.max(P.best.survival, o.correct);
  P.xp += xp; P.games++; if (o.won) P.wins++;
  o.ans.forEach(a => { const s = P.stats[a.cat] || (P.stats[a.cat] = { a: 0, c: 0 }); s.a++; if (a.ok) s.c++; });
  P.hist.unshift({ m: o.mode, s: o.score, t: Date.now() }); P.hist = P.hist.slice(0, 20);
  save();
  const after = BA.rankFor(P.xp), up = after.idx > before.idx, duel = o.opp != null;
  const title = duel ? (o.won ? '🏆 Victory!' : o.score === o.opp ? '🤝 Draw' : 'Defeat') : o.mode === 'survival' ? 'Run over' : o.mode === 'daily' ? 'Daily complete!' : 'Round complete!';
  const pct = o.total ? Math.round(o.correct / o.total * 100) : 0;
  show(`<div class="res pop" style="margin-top:16px"><div class="tag">${title}</div>
    ${o.forfeit ? '<p class="note">Your opponent left the match.</p>' : ''}
    <div class="big">${o.score}</div>${duel ? `<div class="note">vs ${esc(o.oppName)}: ${o.opp}</div>` : '<div class="note">points</div>'}
    <div class="stats"><div class="stat"><b>${o.correct}/${o.total}</b><small>Correct</small></div><div class="stat"><b>${pct}%</b><small>Accuracy</small></div><div class="stat"><b>+${xp}</b><small>XP</small></div></div>
    ${up ? `<div class="tag" style="color:var(--gold)">${after.icon} Rank up: ${after.name}!</div>` : `<p class="note">${after.icon} ${after.name} · ${P.xp} XP${after.next ? ' · ' + (after.next - P.xp) + ' to ' + after.nextName : ''}</p>`}
    ${o.mode === 'survival' ? `<p class="note">Longest streak: ${o.best} · Personal best: ${P.best.survival} correct</p>` : ''}
    <button class="btn" id="again">${o.mode === 'daily' ? 'Back to home' : 'Play again'}</button>
    <button class="btn alt" id="share">Share score</button><button class="btn alt" id="hm">Home</button></div>`);
  $('#again').onclick = o.mode === 'daily' ? home : o.again; $('#hm').onclick = home;
  $('#share').onclick = () => {
    const text = `I scored ${o.score} in Brain Arena (${after.name})! Think you can beat me? 🧠⚔️`;
    if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Copied to clipboard!')); else toast(text);
  };
  pushScore();
}

function pushScore() {
  if (!SERVER) return;
  fetch(SERVER + '/api/score', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: P.id, name: P.name, xp: P.xp }) }).catch(() => {});
}

function leaderboard() {
  show(`<div class="top"><button class="ghost sm" id="back">← Back</button></div><h2>🏆 Leaderboard</h2><div id="lb"><p class="note">Loading…</p></div>`);
  $('#back').onclick = home;
  const mine = `<div class="lbl">Your bests</div><div class="row"><span class="nm">Classic best</span><span class="xp">${P.best.classic}</span></div><div class="row"><span class="nm">Survival best (correct)</span><span class="xp">${P.best.survival}</span></div><div class="row"><span class="nm">Daily best</span><span class="xp">${P.best.daily}</span></div>`;
  if (!SERVER) { $('#lb').innerHTML = '<p class="note">Global leaderboard is available when the app is connected to a server.</p>' + mine; return; }
  pushScore();
  const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000);
  setTimeout(() => fetch(SERVER + '/api/leaderboard', { signal: ctl.signal }).then(r => r.json()).then(list => {
    const el = $('#lb'); if (!el) return;
    el.innerHTML = (list.length ? list.map((p, i) => `<div class="row ${p.id === P.id.slice(0, 6) ? 'me' : ''}"><span class="n">${i + 1}</span><span class="nm">${esc(p.name)}<br><small style="color:var(--mut)">${esc(p.rank)}</small></span><span class="xp">${p.xp} XP</span></div>`).join('') : '<p class="note">No players yet — be the first!</p>') + mine;
  }).catch(() => { const el = $('#lb'); if (el) el.innerHTML = '<p class="note">Could not reach the server.</p>' + mine; }), 300);
}

function profile() {
  const r = BA.rankFor(P.xp);
  show(`<div class="top"><button class="ghost sm" id="back">← Back</button></div>
  <h2>${r.icon} ${esc(P.name)}</h2><p class="note" style="text-align:left">${r.name} · ${P.xp} XP</p>
  <div class="stats"><div class="stat"><b>${P.games}</b><small>Games</small></div><div class="stat"><b>${P.wins}</b><small>Wins</small></div><div class="stat"><b>🔥 ${streakNow()}</b><small>Daily streak</small></div></div>
  <div class="lbl">Accuracy by category</div>
  ${BA.CATS.map(c => { const s = P.stats[c.id] || { a: 0, c: 0 }, p = s.a ? Math.round(s.c / s.a * 100) : 0; return `<div class="row" style="--c:${c.color}"><span>${c.icon}</span><span class="nm" style="flex:0 0 38%;font-size:13px">${c.name}</span><div class="bar"><i style="width:${p}%"></i></div><span class="xp">${s.a ? p + '%' : '–'}</span></div>`; }).join('')}
  <div class="lbl">Change name</div><input id="nm" maxlength="16" value="${esc(P.name)}"><button class="btn alt" id="sv">Save name</button>`);
  $('#back').onclick = home;
  $('#sv').onclick = () => { P.name = $('#nm').value.replace(/[<>&"'`]/g, '').trim() || P.name; save(); toast('Saved'); profile(); };
}

if (P && P.name) home(); else welcome();
})();
