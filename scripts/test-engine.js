const E = require('../www/js/engine.js');
let n = 0, texts = new Set();
for (const c of E.CATS) for (const d of E.DIFFS) {
  const a = E.Q[c.id][d];
  if (!a || a.length < 5) throw new Error(`pool too small: ${c.id}/${d}`);
  a.forEach(x => {
    if (x.length !== 5 || new Set(x.slice(1)).size !== 4 || x.slice(1).some(v => !String(v).trim())) throw new Error('bad question: ' + x[0]);
    if (texts.has(x[0])) throw new Error('duplicate question: ' + x[0]);
    texts.add(x[0]); n++;
  });
}
if (n !== 500) throw new Error(`expected 500 questions, found ${n}`);
const l = E.ladder('mix', 10, Math.random);
if (l.length !== 10 || !l.every(q => q.a >= 0 && q.opts.length === 4)) throw new Error('ladder broken');
const seen = new Set();
for (let i = 0; i < 300; i++) E.pick('afr', 'h', 10, Math.random, seen).forEach(q => { if (q.a < 0) throw new Error('pick'); });
for (const d of E.DIFFS) for (let i = 0; i < 500; i++) { const q = E.genMath(d, Math.random); if (q.a < 0 || new Set(q.opts).size !== 4) throw new Error('genMath'); }
console.log(`engine OK — ${n} handwritten questions, rank@900 = ${E.rankFor(900).name}`);
