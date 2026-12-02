// Smoke test: two bots play a full online match against a locally running server.
process.env.PORT = 3111; process.env.DATA_DIR = require('os').tmpdir() + '/ba-test';
const server = require('../server/server.js'); const WebSocket = require('ws');
const mk = name => new Promise(res => { const ws = new WebSocket('ws://localhost:3111'); ws.on('open', () => { ws.send(JSON.stringify({ t: 'find', name })); res(ws); }); });
(async () => {
  const log = { A: [], B: [] };
  const [a, b] = await Promise.all([mk('Alice'), mk('Bob')]);
  const wire = (ws, k, pick) => ws.on('message', raw => { const m = JSON.parse(raw); log[k].push(m.t);
    if (m.t === 'q') setTimeout(() => ws.send(JSON.stringify({ t: 'ans', i: m.i, c: pick })), 50 + Math.random() * 200);
    if (m.t === 'end') { ws.result = m; ws.close(); } });
  wire(a, 'A', 0); wire(b, 'B', 1);
  await new Promise(r => { const iv = setInterval(() => { if (a.result && b.result) { clearInterval(iv); r(); } }, 200); });
  console.log('A events:', log.A.filter(x => x !== 'q' && x !== 'rev').join(','), '| questions:', log.A.filter(x => x === 'q').length, 'reveals:', log.A.filter(x => x === 'rev').length);
  console.log('Alice', a.result.you, 'vs Bob', a.result.opp, '| symmetric:', a.result.you === b.result.opp && a.result.opp === b.result.you);
  const r = await fetch('http://localhost:3111/api/score', { method: 'POST', body: JSON.stringify({ id: 'abc123', name: 'Tester<b>', xp: 420 }) });
  console.log('score post', r.status, JSON.stringify(await (await fetch('http://localhost:3111/api/leaderboard')).json()));
  console.log('static', (await fetch('http://localhost:3111/js/engine.js')).status, 'traversal', (await fetch('http://localhost:3111/..%2fpackage.json')).status);
  process.exit(0);
})();
