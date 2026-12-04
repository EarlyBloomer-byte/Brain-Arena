// Shared game logic. Used by the Android/web client AND the multiplayer server.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./questions.js'), require('./questions2.js'), require('./questions3.js'));
  else root.BA = factory(root.BA_Q, root.BA_Q2, root.BA_Q3);
})(typeof self !== 'undefined' ? self : this, function (Q1, Q2, Q3) {
  const Q = {};
  Object.keys(Q1).forEach(c => { Q[c] = {}; ['e', 'm', 'h'].forEach(d => { Q[c][d] = Q1[c][d].concat((Q2 && Q2[c] && Q2[c][d]) || [], (Q3 && Q3[c] && Q3[c][d]) || []); }); });
  const CATS = [
    { id: 'sci', name: 'Science', color: '#22c55e', desc: 'Physics, biology, chemistry and the natural world' },
    { id: 'math', name: 'Mathematics', color: '#3b82f6', desc: 'Numbers, logic, geometry and quick mental maths' },
    { id: 'tech', name: 'Technology', color: '#a855f7', desc: 'Computing, the internet and modern inventions' },
    { id: 'hist', name: 'History', color: '#e0b341', desc: 'Empires, revolutions and turning points worldwide' },
    { id: 'sport', name: 'Sports', color: '#ef4444', desc: 'Football, athletics, the Olympics and more' },
    { id: 'gk', name: 'General Knowledge', color: '#14b8a6', desc: 'Geography, nature and everyday facts' },
    { id: 'afr', name: 'African History & Culture', color: '#ff7a3d', desc: 'Kingdoms, leaders, literature and culture across Africa' },
    { id: 'ent', name: 'Entertainment', color: '#ec4899', desc: 'Film, music, TV and books' }
  ];
  const DIFFS = ['e', 'm', 'h'];
  const DN = { e: 'Easy', m: 'Medium', h: 'Hard' };
  const MULT = { e: 1, m: 1.5, h: 2 };
  const RANKS = [
    { name: 'Rookie', xp: 0 }, { name: 'Challenger', xp: 300 },
    { name: 'Contender', xp: 800 }, { name: 'Scholar', xp: 1600 },
    { name: 'Master', xp: 3000 }, { name: 'Grandmaster', xp: 5000 },
    { name: 'Legend', xp: 8000 }
  ];

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffle(a, r) { r = r || Math.random; a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  function prep(raw, cat, diff, r, id) {
    const sh = shuffle(raw.slice(1), r);
    return { id, cat, diff, q: raw[0], opts: sh, a: sh.indexOf(raw[1]) };
  }

  // Procedurally generated maths questions: unlimited variety.
  function genMath(d, r) {
    let q, ans;
    if (d === 'e') {
      if (r() < .5) { const a = ri(r, 6, 19), b = ri(r, 3, 12); q = `${a} + ${b} = ?`; ans = a + b; }
      else { const x = ri(r, 3, 12), y = ri(r, 3, 12); q = `${x} × ${y} = ?`; ans = x * y; }
    } else if (d === 'm') {
      const k = r();
      if (k < .34) { const x = ri(r, 12, 29), y = ri(r, 3, 9); q = `${x} × ${y} = ?`; ans = x * y; }
      else if (k < .67) { const p = [10, 20, 25, 50][ri(r, 0, 3)], n = ri(r, 2, 20) * 20; q = `What is ${p}% of ${n}?`; ans = p * n / 100; }
      else { const x = ri(r, 2, 9), m = ri(r, 2, 9), b = ri(r, 1, 20); q = `Solve for x: ${x}x + ${b} = ${x * m + b}`; ans = m; }
    } else {
      if (r() < .5) { const x = ri(r, 13, 25); q = `What is ${x}² ?`; ans = x * x; }
      else { const x = ri(r, 12, 19), y = ri(r, 12, 19); q = `${x} × ${y} = ?`; ans = x * y; }
    }
    const set = new Set([ans]); let guard = 0;
    while (set.size < 4 && guard++ < 50) { const w = ans + ri(r, -10, 10); if (w > 0) set.add(w); }
    while (set.size < 4) set.add(ans + set.size * 11);
    const opts = shuffle([...set].map(String), r);
    return { id: 'gen' + Math.floor(r() * 1e9), cat: 'math', diff: d, q, opts, a: opts.indexOf(String(ans)) };
  }

  const ORDER = { e: ['e', 'm', 'h'], m: ['m', 'e', 'h'], h: ['h', 'm', 'e'] };
  // Pick n unseen questions. diff: 'e'|'m'|'h'|'mix'. If a tier runs short, the nearest tiers fill in.
  function pick(cat, diff, n, r, seen, retry) {
    r = r || Math.random; seen = seen || new Set();
    const cats = cat === 'mix' ? CATS.map(c => c.id) : [cat];
    const groups = diff === 'mix' ? [DIFFS] : ORDER[diff].map(d => [d]);
    const out = [];
    for (const g of groups) {
      if (out.length >= n) break;
      let p = [];
      for (const c of cats) for (const d of g) (Q[c][d] || []).forEach((raw, i) => { const id = c + d + i; if (!seen.has(id)) p.push({ raw, c, d, id }); });
      shuffle(p, r).slice(0, n - out.length).forEach(x => { seen.add(x.id); out.push(x); });
    }
    if (out.length < n && !retry) { seen.clear(); return pick(cat, diff, n, r, seen, true); }
    return out.map(x => (x.c === 'math' && r() < .5) ? genMath(x.d, r) : prep(x.raw, x.c, x.d, r, x.id));
  }
  // Easy -> medium -> hard ladder (40/30/30 split)
  function ladder(cat, n, r, seen) {
    seen = seen || new Set();
    const ne = Math.round(n * .4), nm = Math.round(n * .3), nh = n - ne - nm;
    return [...pick(cat, 'e', ne, r, seen), ...pick(cat, 'm', nm, r, seen), ...pick(cat, 'h', nh, r, seen)];
  }
  function comboMult(streak) { return 1 + Math.min(streak || 0, 5) * 0.1; }
  function scoreFor(d, leftMs, totalMs, streak) { return Math.round((100 + 50 * Math.max(0, leftMs) / totalMs) * MULT[d] * comboMult(streak)); }
  function rankFor(xp) {
    let i = 0; RANKS.forEach((r, k) => { if (xp >= r.xp) i = k; });
    const cur = RANKS[i], nx = RANKS[i + 1];
    return { idx: i, name: cur.name, next: nx ? nx.xp : null, nextName: nx ? nx.name : null,
      pct: nx ? Math.round((xp - cur.xp) / (nx.xp - cur.xp) * 100) : 100 };
  }
  return { CATS, DIFFS, DN, MULT, RANKS, rng, hash, shuffle, prep, genMath, pick, ladder, scoreFor, rankFor, comboMult, Q };
});
