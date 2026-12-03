// UI toolkit: SVG icon set (no emoji), badges, avatars, synthesized sound, confetti, modals, toasts.
(function () {
  const IC = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h4.5v-5.5h4v5.5h4.5V10"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5v1.5A3.5 3.5 0 0 0 8.5 11M16 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 13v4M8.5 20.5h7M10 17h4l.5 3.5h-5z"/>',
    bag: '<path d="M5 8h14l-1.2 12H6.2L5 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-6.5 8-6.5s8 2.3 8 6.5"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .6 3.5 2.2 3.5 5"/>',
    flame: '<path d="M12 3c.8 3.4 5 5.6 5 10.2A5 5 0 0 1 7 13.2c0-1.9.9-3.1 2-4.2.3 1.3 1 2 2 2.1C11 8.5 10.5 5.5 12 3z"/>',
    heart: '<path d="M12 20.5S4.5 16 4.5 10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 6-7.5 10.5-7.5 10.5z"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M13 6.5 8.5 13H12l-1 4.5 4.5-6.5H12z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3.5"/><path d="M12 8V4.5M9 13v1.5M15 13v1.5M9.5 17.5h5"/><circle cx="12" cy="3.5" r="1"/>',
    swords: '<path d="M5 3l7 9M19 3l-7 9"/><path d="M8 14l-4 4M16 14l4 4M6 13l4 4M18 13l-4 4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    vol: '<path d="M4 9.5v5h4l5 4v-13l-5 4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    volx: '<path d="M4 9.5v5h4l5 4v-13l-5 4H4z"/><path d="M17 9.5l4 5M21 9.5l-4 5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 11l7.6-4M8.2 13l7.6 4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3"/>',
    skip: '<path d="M5 5l9 7-9 7z"/><path d="M18 5v14"/>',
    half: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
    hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    gamepad: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r=".9" fill="currentColor"/><circle cx="18" cy="13.5" r=".9" fill="currentColor"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
    // category icons
    flask: '<path d="M9 3h6M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3"/>',
    landmark: '<path d="M3 9.5 12 4l9 5.5M5 10.5v7.5M9.5 10.5v7.5M14.5 10.5v7.5M19 10.5v7.5M3 20.5h18"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="m12 7.5 4 2.9-1.5 4.7h-5L8 10.4zM12 3v4.5M3.6 9.6 8 10.4M20.4 9.6 16 10.4M8.6 19.6 9.5 15M15.4 19.6 14.5 15"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/>',
    afr: '<polygon points="6,4.5 10,3 14,3.5 16.5,5 19.5,5.5 20.5,9 22,12 19.5,14 18,18 15.5,21.5 13,21.5 11.5,17 11,13.5 8.5,13 4.5,12.5 3,9.5 4,6.5" fill="currentColor"/>',
    film: '<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M3 12h18M7 8l2-4M12 8l2-4M17 8l2-4"/>'
  };
  const CI = { sci: 'flask', math: 'calc', tech: 'cpu', hist: 'landmark', sport: 'ball', gk: 'globe', afr: 'afr', ent: 'film' };
  const AV_CATS = ['sci', 'math', 'tech', 'hist', 'sport', 'gk', 'afr', 'ent'];
  const THEMES = [
    { name: 'Emerald', g: ['#14e07a', '#0a9a55'], p: 0 }, { name: 'Ocean', g: ['#3bd5ff', '#2563eb'], p: 100 },
    { name: 'Sunset', g: ['#ff9a3d', '#ff3d81'], p: 150 }, { name: 'Royal', g: ['#a78bfa', '#6d28d9'], p: 200 },
    { name: 'Midnight', g: ['#64748b', '#1e293b'], p: 150 }, { name: 'Gold', g: ['#ffd95a', '#e08a00'], p: 300 }
  ];
  const RC = [['#e0914a', '#a35a1d'], ['#d5dde6', '#8393a6'], ['#ffd95a', '#e08a00'], ['#6ee7ff', '#2b8cff'], ['#c4a7ff', '#7c3aed'], ['#ff8fc4', '#e11d74'], ['#ffb36b', '#ff4d2e']];
  const UI = { set: { snd: 1, vib: 1 }, IC, CI, THEMES, AV_CATS };

  UI.I = (n, s, c) => `<svg class="ic ${c || ''}" width="${s || 22}" height="${s || 22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;
  UI.avatar = (av, theme, size) => { const t = THEMES[theme] || THEMES[0]; return `<span class="av" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,${t.g[0]},${t.g[1]})">${UI.I(CI[AV_CATS[av || 0]], Math.round(size * .52))}</span>`; };
  UI.botAvatar = size => `<span class="av" style="width:${size}px;height:${size}px;background:linear-gradient(135deg,#ff5ea8,#7c3aed)">${UI.I('bot', Math.round(size * .55))}</span>`;
  UI.badge = (i, s) => { const c = RC[i] || RC[0]; return `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24"><defs><linearGradient id="rg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="M12 2.2 20.5 5.4v6.2c0 4.8-3.4 8.3-8.5 10.2-5.1-1.9-8.5-5.4-8.5-10.2V5.4z" fill="url(#rg${i})"/><path d="M12 7.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="rgba(0,0,0,.35)"/></svg>`; };
  UI.logo = s => `<svg width="${s}" height="${s}" viewBox="0 0 1024 1024"><defs><linearGradient id="lb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14264d"/><stop offset="1" stop-color="#070b17"/></linearGradient><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3bd5ff"/><stop offset="1" stop-color="#14e07a"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#lb)"/><polygon points="512,182 798,347 798,677 512,842 226,677 226,347" fill="none" stroke="url(#lg)" stroke-width="46" stroke-linejoin="round"/><polygon points="575,285 385,565 500,565 448,745 645,455 530,455" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/></svg>`;

  // ---- sound (synthesized with WebAudio: zero asset weight) ----
  const TONES = { ok: [[660, .09], [990, .15]], bad: [[200, .24, 'sawtooth']], tick: [[1200, .04, 'square']], click: [[620, .03]], coin: [[988, .07], [1319, .14]], win: [[523, .1], [659, .1], [784, .1], [1047, .32]], lose: [[330, .16], [262, .34]] };
  let ac;
  UI.snd = n => {
    if (!UI.set.snd) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      let t = ac.currentTime;
      TONES[n].forEach(([f, d, ty]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(n === 'tick' ? .05 : .16, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .03); t += d * .9; });
    } catch (e) {}
  };
  UI.buzz = n => { if (UI.set.vib) try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

  UI.confetti = () => {
    if (/jsdom/i.test(navigator.userAgent)) return;
    const cv = document.createElement('canvas'); cv.id = 'confetti'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
    const x = cv.getContext('2d'), cols = ['#14e07a', '#3bd5ff', '#ffc83d', '#ff5ea8', '#a78bfa'];
    const ps = Array.from({ length: 90 }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .4, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 4, s: 6 + Math.random() * 7, c: cols[Math.random() * 5 | 0], r: Math.random() * 6, vr: (Math.random() - .5) * .3 }));
    let f = 0; (function tick() { x.clearRect(0, 0, cv.width, cv.height); ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .05; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); x.restore(); }); if (++f < 150) requestAnimationFrame(tick); else cv.remove(); })();
  };
  UI.countUp = (el, to, ms) => { ms = ms || 900; const t0 = performance.now(); (function s(t) { if (!el.isConnected) return; const k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0); };

  // ---- toast + bottom-sheet modal ----
  let tt; UI.toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2400); };
  let cancelFn = null;
  UI.closeModal = () => { const m = document.getElementById('modal'); if (m) m.remove(); cancelFn = null; };
  UI.hasModal = () => !!document.getElementById('modal');
  UI.cancelModal = () => { const f = cancelFn; UI.closeModal(); f && f(); };
  UI.modal = o => {
    UI.closeModal();
    const el = document.createElement('div'); el.className = 'modal'; el.id = 'modal';
    el.innerHTML = `<div class="sheet"><h3>${o.title}</h3><p>${o.body || ''}</p>${(o.btns || []).map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${b.t}</button>`).join('')}</div>`;
    document.body.appendChild(el); cancelFn = o.onCancel || null;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const f = o.btns[b.dataset.i].cb; UI.closeModal(); f && f(el); });
    el.addEventListener('click', e => { if (e.target === el) UI.cancelModal(); });
    return el;
  };
  window.UI = UI;
})();
