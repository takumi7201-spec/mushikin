const test = require('node:test'), assert = require('node:assert');
const L = require('../logic.js');
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const DT = 1 / 60;
function play(hero, foe, policy, seed) {
  const m = L.create(hero, foe), r = rng(seed);
  while (!m.over) L.step(m, DT, policy(m, r), L.think(m.foe, m.me, -m.tilt, DT, r));
  return m;
}
const rate = (h, f, p, n = 200) => { let w = 0; for (let i = 1; i <= n; i++) w += play(h, f, p, i * 7919).over.win; return w / n; };
const skilled = s => (m, r) => { m.me.skill = s; return L.think(m.me, m.foe, m.tilt, DT, r); };
const grown = i => ({ ...L.HEROES[0], power: 6 + Math.ceil(i / 2), lift: 5 + Math.floor(i / 2) });

test('かち上げは体力の低い相手にだけ決まる', () => {
  for (const [g, type] of [[1, 'miss'], [0.2, 'hit']]) {
    const m = L.create(L.HEROES[0], L.FOES[0]); m.foe.g = m.foe.max * g;
    const seen = [];
    for (let i = 0; i < 40; i++) { L.step(m, DT, { lift: i === 0 }, {}); seen.push(...m.events); }
    assert.deepEqual(seen, [{ type, who: 'me' }]);
    assert.equal(m.x > 0, type === 'hit');
  }
});
test('ふんばりは押し込みを抑える', () => {
  const run = b => { const m = L.create(L.HEROES[0], L.FOES[0]); for (let i = 0; i < 60; i++) L.step(m, DT, { push: true }, b); return m.x; };
  assert.ok(run({ brace: true }) < run({}) * 0.5);
});
test('放置では全敗、終盤ほど難しく、上手ければ横綱に勝てる', () => {
  const good = [], mash = [];
  L.FOES.forEach((f, i) => {
    assert.equal(rate(L.HEROES[0], f, () => ({}), 50), 0);
    good.push(rate(grown(i), f, skilled(0.95))); mash.push(rate(grown(i), f, () => ({ push: true })));
  });
  console.log('上手い', good, '連打', mash);
  assert.ok(good[0] > 0.85 && good[4] > 0.25 && good[4] < good[0]);
  assert.ok(mash[4] < 0.2);
});
test('初期の3匹はどれも序盤を突破できる', () => {
  for (const h of L.HEROES) assert.ok(rate(h, L.FOES[0], skilled(0.8)) > 0.7, h.name);
});
