// Brain Arena server: static hosting for the web build, global leaderboard API, and 1v1 matchmaking over WebSocket.
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const E = require('../www/js/engine.js');

const PORT = process.env.PORT || 3000;
const WWW = path.join(__dirname, '..', 'www');
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const LB_FILE = path.join(DATA_DIR, 'leaderboard.json');
const QCOUNT = 10, QTIME = 15000, REVEAL_MS = 2500;

fs.mkdirSync(DATA_DIR, { recursive: true });
let lb = {}; try { lb = JSON.parse(fs.readFileSync(LB_FILE, 'utf8')); } catch (e) {}
let dirty = false;
setInterval(() => { if (dirty) { dirty = false; fs.writeFile(LB_FILE, JSON.stringify(lb), () => {}); } }, 5000);

const clean = s => String(s || 'Player').replace(/[<>&"'`]/g, '').trim().slice(0, 16) || 'Player';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', ...CORS }); res.end(JSON.stringify(obj)); };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }
  if (url.pathname === '/health') return json(res, 200, { ok: true, online: wss.clients.size, waiting: waiting ? 1 : 0 });
  if (url.pathname === '/api/leaderboard' && req.method === 'GET') {
    const top = Object.values(lb).sort((a, b) => b.xp - a.xp).slice(0, 25)
      .map(p => ({ id: p.id.slice(0, 6), name: p.name, xp: p.xp, rank: E.rankFor(p.xp).name, ridx: E.rankFor(p.xp).idx, av: p.av || 0, th: p.th || 0 }));
    return json(res, 200, top);
  }
  if (url.pathname === '/api/score' && req.method === 'POST') {
    let body = ''; req.on('data', c => { body += c; if (body.length > 2048) req.destroy(); });
    req.on('end', () => {
      try {
        const d = JSON.parse(body); const id = String(d.id || '').slice(0, 40);
        if (!id) return json(res, 400, { error: 'id' });
        const xp = Math.max(0, Math.min(1e6, Math.floor(Number(d.xp) || 0)));
        lb[id] = { id, av: Math.max(0, Math.min(7, Number(d.av) || 0)), th: Math.max(0, Math.min(9, Number(d.th) || 0)), name: clean(d.name), xp: Math.max(xp, (lb[id] && lb[id].xp) || 0), t: Date.now() };
        dirty = true; json(res, 200, { ok: true });
      } catch (e) { json(res, 400, { error: 'bad json' }); }
    });
    return;
  }
  // static files
  let p = path.normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[\/\\])+/, '');
  if (p === '/' || p === '\\') p = '/index.html';
  const f = path.join(WWW, p);
  if (!f.startsWith(WWW)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(buf);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 2048 });
let waiting = null;
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };

class Match {
  constructor(a, b) {
    this.p = [a, b]; this.score = [0, 0]; this.streak = [0, 0]; this.i = -1; this.over = false; this.timer = null;
    const seen = new Set();
    this.qs = [...E.pick('mix', 'e', 3, null, seen), ...E.pick('mix', 'm', 4, null, seen), ...E.pick('mix', 'h', 3, null, seen)];
    a.match = b.match = this; a.idx = 0; b.idx = 1;
    send(a, { t: 'match', opp: b.name, oav: b.av, n: QCOUNT }); send(b, { t: 'match', opp: a.name, oav: a.av, n: QCOUNT });
    setTimeout(() => this.next(), 1500);
  }
  next() {
    if (this.over) return;
    this.i++;
    if (this.i >= this.qs.length) return this.end(false);
    this.ans = [null, null]; this.t0 = Date.now();
    const q = this.qs[this.i];
    this.p.forEach(ws => send(ws, { t: 'q', i: this.i, n: this.qs.length, q: q.q, opts: q.opts, cat: q.cat, diff: q.diff, time: QTIME }));
    this.timer = setTimeout(() => this.reveal(), QTIME + 400);
  }
  answer(ws, m) {
    if (this.over || m.i !== this.i || this.ans[ws.idx]) return;
    const c = Number(m.c); if (!(c >= 0 && c <= 3)) return;
    this.ans[ws.idx] = { c, ms: Math.min(QTIME, Date.now() - this.t0) };
    if (this.ans[0] && this.ans[1]) this.reveal();
  }
  reveal() {
    clearTimeout(this.timer); if (this.over || this.revealed === this.i) return; this.revealed = this.i;
    const q = this.qs[this.i], res = [0, 1].map(k => {
      const a = this.ans[k], ok = !!a && a.c === q.a;
      const gain = ok ? E.scoreFor(q.diff, QTIME - a.ms, QTIME, this.streak[k]) : 0; this.score[k] += gain; this.streak[k] = ok ? this.streak[k] + 1 : 0;
      return { ok, gain, pick: a ? a.c : -1 };
    });
    this.p.forEach((ws, k) => send(ws, { t: 'rev', i: this.i, a: q.a, cat: q.cat,
      you: { ok: res[k].ok, gain: res[k].gain, score: this.score[k], streak: this.streak[k] }, opp: { ok: res[1 - k].ok, pick: res[1 - k].pick, score: this.score[1 - k] } }));
    this.timer = setTimeout(() => this.next(), REVEAL_MS);
  }
  end(forfeitBy) {
    if (this.over) return; this.over = true; clearTimeout(this.timer);
    this.p.forEach((ws, k) => { ws.match = null; send(ws, { t: 'end', you: this.score[k], opp: this.score[1 - k], forfeit: forfeitBy === false ? false : (forfeitBy !== ws) }); });
  }
  leave(ws) { this.end(ws); }
}

wss.on('connection', ws => {
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.t === 'find') {
      if (ws.match || waiting === ws) return; ws.name = clean(m.name); ws.av = Math.max(0, Math.min(7, Number(m.av) || 0));
      if (waiting && waiting.readyState === 1) { const a = waiting; waiting = null; new Match(a, ws); } else waiting = ws;
    } else if (m.t === 'cancel') { if (waiting === ws) waiting = null; }
    else if (m.t === 'ans' && ws.match) ws.match.answer(ws, m);
  });
  ws.on('close', () => { if (waiting === ws) waiting = null; if (ws.match) ws.match.leave(ws); });
  ws.on('error', () => {});
});

server.listen(PORT, () => console.log('Brain Arena server on :' + PORT));
module.exports = server;
