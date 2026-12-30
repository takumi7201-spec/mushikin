const test = require('node:test'), assert = require('node:assert');
const T = require('../taisen.js'), Waza = require('../waza.js'), { CARDS } = require('../cards/data.js');
const DT = 1 / 60, ids = Object.keys(T.STATS), rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const run = (m, sec, a = {}, b = {}) => { const seen = []; for (let t = 0; t < sec && !m.over; t += DT) { T.step(m, DT, typeof a === 'function' ? a(m) : a, typeof b === 'function' ? b(m) : b); seen.push(...m.events); } return seen; };
const pushing = (me = 'kabuto', foe = 'noko') => { const m = T.create(me, foe, () => .5); run(m, m.go + T.GRACE + DT); assert.equal(m.phase, 'push'); return m; };
const play = (a, b, sa, sb, seed, mine) => { const r = rng(seed), m = T.create(a, b, r); let sec = 0; while (!m.over && sec < 600) { T.step(m, DT, mine ? mine(m) : T.think(m, 'me', sa, DT, r), T.think(m, 'foe', sb, DT, r)); sec += DT; } return { ...m.over, sec }; };

test('能力値は7匹すべてにあり、合計が同じ', () => { assert.deepEqual(ids.sort(), CARDS.map(c => c.id).sort()); for (const id of ids) assert.equal(Object.values(T.STATS[id]).reduce((a, b) => a + b), 20, id); });
test('技の決まる瞬間は、当たりの演出と重なる', () => { for (const w of Waza.LIST) { assert.ok(w.fx.some(([t, k]) => /hit|slam/.test(k) && Math.abs(t - w.crash) < .05), w.id); assert.ok(w.crash > T.FROM + .9 && w.crash < w.end - .5, `${w.id} 輪を出す時間`); } });
test('立ち合いは、輪に近く合わせた方が有利になる', () => {
  const at = (p, q) => { const m = T.create('kabuto', 'noko', () => .5); run(m, m.go + T.GRACE + DT, m => ({ hit: m.t >= m.go + p }), m => ({ hit: m.t >= m.go + q })); return m; };
  assert.ok(at(0, -.4).x > at(-.13, -.4).x); assert.ok(at(-.13, -.4).x > 0); assert.equal(at(0, 0).x, 0); assert.ok(at(-.4, 0).x < 0); assert.ok(at(.06, 9).x > 0, '少し遅れても合う');
  const m = T.create('kabuto', 'noko', () => .5); run(m, m.go + .1, m => ({ hit: m.go - m.t < .5 })); assert.equal(m.me.mark, 0, '押し直しはできない');
});
test('かち上げは、粘りの少ない相手にだけ決まって投げ技になる', () => {
  for (const [grip, brace, kind] of [[1, false, 'miss'], [.33, false, 'move'], [.33, true, 'miss'], [.08, true, 'move']]) { const m = pushing(); m.foe.grip = m.foe.gripMax * grip; const seen = run(m, .1, { lift: true }, { brace }); const e = [...seen, ...run(m, .6, {}, { brace })].find(e => /miss|move/.test(e.type)); assert.equal(e.type, kind, `粘り${grip} ふんばり${brace}`); assert.equal(e.who, 'me'); if (kind === 'move') assert.equal(m.move.w.id, 'gachirin'); }
});
test('超必殺技はゲージが満ちた時だけ出て、使うと空になる', () => { const m = pushing(); m.me.sap = 99; run(m, DT, { super: true }); assert.equal(m.phase, 'push'); m.me.sap = 100; run(m, DT, { super: true }); assert.equal(m.move.w.id, 'tenrai'); assert.equal(m.me.sap, 0); });
test('追い打ちで傷が増え、受け身で減る。技の後は立ち合いに戻る', () => {
  const dmg = (a, b) => { const m = pushing(); m.me.sap = 100; run(m, DT, { super: true }); const hit = on => m => { const c = T.cue(m); return { hit: on && !!c && c.left <= .02 }; }; const seen = run(m, 9, hit(a), hit(b)); assert.equal(m.over, null); assert.ok(seen.some(e => e.type === 'rise')); assert.ok(seen.some(e => e.type === 'ready')); return seen.find(e => e.type === 'damage').dmg; };
  const [none, chase, ukemi] = [dmg(false, false), dmg(true, false), dmg(false, true)]; assert.ok(chase > none && ukemi < none, `${none} ${chase} ${ukemi}`);
});
test('押すと相手が下がり、ふんばると止まる。押し切れば押し出しで勝つ', () => {
  const x = b => { const m = pushing(); run(m, 1, { push: true }, b); return m.x; }; assert.ok(x({}) > 15); assert.ok(x({ brace: true }) < x({}) * .5); const m = pushing(); run(m, 20, { push: true }); assert.deepEqual([m.over.win, m.over.by], ['me', 'out']);
});
test('時間切れは、残り体力の割合で決まる', () => { const m = pushing(); m.me.life = 50; run(m, T.TIME + 5); assert.deepEqual([m.over.win, m.over.by], ['foe', 'time']); });
test('どの虫も極端に強くも弱くもなく、試合は必ず終わる', () => {
  const win = {}, by = {}; let sec = 0, g = 0; ids.forEach((a, i) => ids.forEach((b, j) => { if (a !== b) for (let k = 1; k <= 24; k++) { const r = play(a, b, .5, .5, (i * 7 + j) * 1000 + k * 7919); assert.ok(r.win, `${a} 対 ${b} が終わらない`); for (const id of [a, b]) (win[id] ??= [0, 0])[1]++; win[r.win === 'me' ? a : b][0]++; by[r.by] = (by[r.by] || 0) + 1; sec += r.sec; g++; } }));
  for (const id of ids) { const r = win[id][0] / win[id][1]; assert.ok(r > .38 && r < .62, `${id} の勝率 ${r.toFixed(2)}`); } assert.ok(sec / g > 45 && sec / g < 100, `平均 ${sec / g | 0}秒`); assert.ok(by.ko > by.out && by.out > g * .05, JSON.stringify(by));
});
test('番付が上がるほど手ごわく、放置や連打では上位に勝てない', () => {
  const rate = (s, q, n, mine) => { let w = 0; for (let k = 0; k < n; k++) w += play(ids[k % 7], ids[(k + 1 + k % 5) % 7], s, q, k * 7919 + 1, mine).win === 'me'; return w / n; }, r = T.RANKS.map(([, q]) => rate(.8, q, 60));
  assert.ok(r[0] > .85 && r[5] < .5 && r[5] > .08, r.join(' ')); assert.ok(r[0] > r[3] && r[3] > r[5]); assert.ok(rate(0, T.RANKS[1][1], 40, () => ({})) < .05); let n = 0; assert.ok(rate(0, T.RANKS[3][1], 40, () => ({ push: ++n % 2, lift: n % 9 === 0, hit: n % 7 === 0, super: true })) < .2);
});
