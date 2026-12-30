const test = require('node:test'), assert = require('node:assert'), THREE = require('three');
const T = require('../taisen.js'), Waza = require('../waza.js'), { CARDS, ARTS, HANDS, HOME } = require('../cards/data.js'), { FILES } = require('../tools/measure.cjs');
const DT = 1 / 60, ids = CARDS.map(c => c.id), arts = ARTS.map(a => a.id), rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const fresh = (me = ['kabuto', 'gachirin'], foe = ['noko', 'uzushio'], sap = 1) => { const m = T.create(me, foe, .5, () => .5); m.me.sap = m.foe.sap = sap; return m; };
// 手を決めて、次に選ぶ番か決着まで進める
const turn = (m, mine, his) => { m.foe.hand = his; assert.ok(T.pick(m, mine)); const seen = []; do { T.step(m, DT); seen.push(...m.events); } while (m.phase === 'show' || m.phase === 'move'); return seen; };
const play = (a, b, skill, mine, seed) => { const r = rng(seed), m = T.create(a, b, skill, r); while (!m.over && m.round < 200) { T.pick(m, mine(m, r)); do T.step(m, .1); while (m.phase === 'show' || m.phase === 'move'); } return m; };

test('三すくみ: どの手も1つに勝ち、1つに負ける', () => {
  assert.deepEqual([T.judge('goo', 'choki'), T.judge('choki', 'par'), T.judge('par', 'goo')], [1, 1, 1]);
  for (const a of T.KEYS) { assert.equal(T.judge(a, a), 0); assert.equal(T.judge(T.counter(a), a), 1); assert.deepEqual(T.KEYS.map(b => T.judge(a, b)).sort(), [-1, 0, 1]); for (const b of T.KEYS) assert.equal(T.judge(a, b) + T.judge(b, a), 0); }
});
test('技カードはすべての技にあり、要る樹液が多いほど強い', () => {
  assert.deepEqual([...arts].sort(), Waza.LIST.map(w => w.id).sort());
  for (const a of ARTS) { const w = T.waza(a.id); assert.ok(HANDS[a.hand] && a.cost >= 1 && a.cost <= T.SAP, a.id); assert.ok(a.at > 0 && a.at < w.end, a.id); for (const b of ARTS) if (a.cost > b.cost) assert.ok(a.power > b.power, a.id + b.id); }
  for (const h of T.KEYS) { const c = ARTS.filter(a => a.hand === h).map(a => a.cost); assert.ok(Math.min(...c) === 1 && Math.max(...c) >= 3, h); }
});
test('勝った手の数だけ相手の体力が減り、負けた方に樹液がたまる', () => { const m = fresh(); turn(m, 'goo', 'choki'); assert.deepEqual([m.foe.life, m.me.life, m.me.sap, m.foe.sap, m.round, m.phase], [95 - 20, 100, 1, 2, 2, 'choose']); turn(m, 'goo', 'par'); assert.deepEqual([m.me.life, m.me.sap, m.foe.sap], [100 - 20 - 15 - HOME, 2, 1]); });
test('技は、カードの手で勝ち、樹液が足りる時だけ出る。持ち主の虫なら強い', () => {
  const m = fresh(['golofa', 'gachirin'], ['noko', 'uzushio'], 1), k = fresh(); assert.deepEqual([T.blow(m, 'me', 'choki').sum, T.blow(k, 'me', 'choki').sum], [30 + 15, 25 + 15 + HOME]); assert.equal(T.blow(m, 'me', 'goo').fires, false);
  m.me.sap = 0; assert.deepEqual([T.blow(m, 'me', 'choki').fires, T.blow(m, 'me', 'choki').sum], [false, 30]); const big = fresh(['kabuto', 'hoshikudaki'], undefined, 4), seen = turn(big, 'par', 'goo'); assert.equal(seen.find(e => e.type === 'move').w.id, 'hoshikudaki'); assert.equal(big.me.sap, 0); assert.equal(big.foe.life, 95 - 15 - 55);
});
test('あいこは2匹に樹液がたまり、次の一撃を重くする。樹液には上限がある', () => { const m = fresh(undefined, undefined, 0); turn(m, 'goo', 'goo'); turn(m, 'par', 'par'); assert.deepEqual([m.me.life, m.foe.life, m.me.sap, m.foe.sap, m.ties], [100, 95, 2, 2, 2]); assert.equal(T.blow(m, 'me', 'goo').sum, 20 + 2 * T.TIE); turn(m, 'goo', 'choki'); assert.deepEqual([m.foe.life, m.ties], [65, 0]); for (let i = 0; i < 9; i++) turn(m, 'goo', 'goo'); assert.equal(m.me.sap, T.SAP); });
test('手は1度しか出せず、相手の手はこちらより先に決まっている', () => { const m = fresh(), his = m.foe.hand; assert.ok(his); assert.ok(T.pick(m, 'goo')); assert.equal(m.foe.hand, his); assert.equal(T.pick(m, 'par'), false); assert.equal(m.me.hand, 'goo'); assert.equal(T.pick(fresh(), 'x'), false); });
test('体力が0になれば決着。グーでとどめを刺すと押し出し', () => { for (const [h, clip] of [['goo', 'oshidashi'], ['choki', 'choki'], ['par', 'par']]) { const m = fresh(undefined, undefined, 0); m.foe.life = 5; const seen = turn(m, h, HANDS[h].beats); assert.deepEqual([m.foe.life, m.over.win, m.over.clip.id, seen.at(-1).type], [0, 'me', clip, 'over']); assert.equal(T.pick(m, 'goo'), false); } });
test('気配はどの格でも当てずっぽうより当たり、上へ行くほど外れる', () => {
  const hit = s => { const r = rng(9); let n = 0; for (let i = 0; i < 3000; i++) { const m = T.create(['kabuto', 'gachirin'], ['noko', 'uzushio'], s, r); n += m.hint === m.foe.hand; } return n / 3000; }, v = T.RANKS.map(([, s]) => hit(s)); v.forEach((x, i) => { assert.ok(Math.abs(x - T.honest(T.RANKS[i][1])) < .04); if (i) assert.ok(x < v[i - 1] + .02); }); assert.ok(v[0] > .7 && v[5] > .345, v.join(' '));
});
test('どの虫カードも技カードも極端に強くも弱くもなく、試合は必ず終わる', () => {
  const b = {}, a = {}, add = (o, k, w) => { (o[k] ??= [0, 0])[1]++; o[k][0] += w; }, r = rng(77), any = l => l[Math.floor(r() * l.length)]; let turns = 0; const N = arts.length * 1200; // 1枚あたり約2400試合(標準誤差は約1%)
  for (let k = 0; k < N; k++) { const x = [any(ids), any(arts)], y = [any(ids), any(arts)], m = play(x, y, .6, (m, r) => T.think(m, 'me', .6, r), k * 7919 + 1), w = +(m.over?.win === 'me'); assert.ok(m.over); turns += m.round; add(b, x[0], w); add(b, y[0], 1 - w); add(a, x[1], w); add(a, y[1], 1 - w); }
  for (const o of [b, a]) for (const k in o) { const q = o[k][0] / o[k][1]; assert.ok(q > .42 && q < .58, `${k} の勝率 ${q.toFixed(2)}`); } assert.ok(turns / N > 5 && turns / N < 10, `平均 ${turns / N} 手`);
});
test('気配を読めば下の格に勝て、上へ行くほど手ごわい。同じ手の連打は上で通じない', () => {
  const rate = (s, f) => { let w = 0; for (let i = 0; i < 700; i++) w += play([ids[i % ids.length], arts[i % arts.length]], [ids[(i * 3 + 2) % ids.length], arts[(i * 5 + 3) % arts.length]], s, f, i * 7919 + 5).over.win === 'me'; return w / 700; }, r = T.RANKS.map(([, s]) => rate(s, m => T.counter(m.hint)));
  assert.ok(r[0] > .9 && r[5] < .68, r.join(' ')); r.forEach((x, i) => { if (i) assert.ok(x < r[i - 1] + .03, r.join(' ')); }); assert.ok(rate(1, () => 'goo') < .4);
});
test('基本の動きは、当たりの瞬間と演出が重なる', () => { assert.deepEqual(Waza.BASE.map(w => w.id), ['goo', 'choki', 'par', 'aiko', 'oshidashi']); for (const w of Waza.BASE) { assert.ok(w.fx.some(([t, k]) => /hit|slam/.test(k) && Math.abs(t - w.crash) < .05), w.id); assert.ok(w.crash < w.end && w.cut === 0, w.id); } });
test('どの虫がどの技を使っても、地面にもぐらず、位置が跳ばない', () => {
  const made = {}, f = (id, s) => made[id + s] ??= Waza.fighter(THREE, require(`../models/${FILES[id]}.js`).build(THREE, { detail: .15 }));
  for (const w of [...Waza.LIST, ...Waza.BASE]) ids.forEach((a, i) => { const d = ids[(i + 3) % ids.length], A = f(a, 'A'), D = f(d, 'D'), p = Waza.plan(THREE, w, A, D); let was = null; for (let t = 0; t <= w.end; t += 1 / 60) { p.state(t); const now = [A.g.position.clone(), D.g.position.clone()]; for (const q of now) assert.ok([q.x, q.y, q.z].every(Number.isFinite)); if (w.id !== 'oshidashi') assert.ok(Math.min(now[0].y, now[1].y) > .5, `${w.id} ${a}→${d} ${t.toFixed(2)}秒 高さ ${Math.min(now[0].y, now[1].y).toFixed(2)}`); if (was) now.forEach((q, j) => assert.ok(q.distanceTo(was[j]) < 7, `${w.id} ${a}→${d} ${t.toFixed(2)}秒`)); was = now; } });
});
