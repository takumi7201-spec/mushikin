const test = require('node:test'), assert = require('node:assert'), THREE = require('three');
const Waza = require('../waza.js'), { FILES } = require('../tools/measure.cjs'), { CARDS } = require('../cards/data.js');
const made = {}, fighter = (id, slot) => made[id + slot] ??= Waza.fighter(THREE, require(`../models/${FILES[id]}.js`).build(THREE, { detail: .3 }));
const FX = require('fs').readFileSync(require('path').join(__dirname, '../waza-stage.js'), 'utf8');

test('どの虫にも投げ技と超必殺技が1つずつあり、名前が重ならない', () => {
  for (const { id } of CARDS) assert.deepStrictEqual(Waza.LIST.filter(w => w.bug === id).map(w => w.kind), ['throw', 'super'], id);
  for (const k of ['id', 'name', 'kana', 'text']) assert.strictEqual(new Set(Waza.LIST.map(w => w[k])).size, CARDS.length * 2, k);
  for (const w of Waza.LIST) { assert.match(w.kana, /^[ぁ-んー]+$/, w.id); assert.ok(w.base && w.name.length <= 6, w.id); }
});
test('振り付けは時刻順で、技の長さに収まる', () => {
  for (const w of Waza.LIST) {
    for (const part of ['A', 'D', 'cam']) w[part].reduce((was, [t, set, ease]) => { assert.ok(t >= was, `${w.id} ${part} ${t}`); assert.ok(!ease || ease in Waza.EASE, `${w.id} ${ease}`); for (const k in set) assert.ok(k in Waza.START[part] || (part === 'A' && /^[yz]d$/.test(k)), `${w.id} ${part} ${k}`); return t; }, 0);
    for (const [t, kind, o] of w.fx) { assert.ok(t >= 0 && t < w.end && (!o.until || (o.until > t && o.until <= w.end)), `${w.id} ${kind} ${t}`); assert.ok(FX.includes(`    ${kind}: `) || FX.includes(`${kind}: []`), `${w.id} ${kind}`); }
    assert.ok(w.end <= 6.5, w.id);
  }
});
for (const w of Waza.LIST) test(`${w.name}: 動きが途切れず、地面にもぐらず、最後は相手があお向け`, () => {
  for (const foe of [w.bug === 'kabuto' ? 'noko' : 'kabuto', w.bug === 'hercules' ? 'caucasus' : 'hercules']) {
    const A = fighter(w.bug, 'A'), D = fighter(foe, 'D'), plan = Waza.plan(THREE, w, A, D), was = { A: null, D: null }, turn = { A: null, D: null }, dt = 1 / 240, tag = `${w.id} 対 ${foe}`;
    const first = w.fx.find(([, k, o]) => o.at === 'D' && /hit|slam/.test(k))?.[0] ?? 9, home = new THREE.Vector3(0, 1, 3.6);
    for (let t = -w.cut; t <= w.end; t += dt) {
      plan.state(t); for (const [n, f] of [['A', A], ['D', D]]) {
        const p = f.g.position, q = f.g.quaternion; assert.ok([...p.toArray(), ...q.toArray()].every(Number.isFinite), `${tag} ${n} ${t}`); assert.ok(p.y > .55, `${tag} ${n} の高さ ${p.y.toFixed(2)} (${t.toFixed(2)}秒)`);
        if (was[n]) { const v = p.distanceTo(was[n]) / dt; assert.ok(v < 420, `${tag} ${n} が飛んだ ${v | 0}cm/s (${t.toFixed(2)}秒)`); assert.ok(q.angleTo(turn[n]) < .9, `${tag} ${n} の向きが跳んだ (${t.toFixed(2)}秒)`); }
        was[n] = p.clone(); turn[n] = q.clone();
      }
      if (t < Math.min(first, .4) - .05 && !/nijibashi|nanairo/.test(w.id)) assert.ok(D.g.position.distanceTo(home) < .3, `${tag} 組み付く前に相手が動いた (${t.toFixed(2)}秒)`);
    }
    for (const [t, kind, o] of w.fx) if (kind === 'slam' && o.at === 'D') { plan.state(t); assert.ok(D.g.position.y < 1.9, `${tag} 落ちた瞬間の高さ ${D.g.position.y.toFixed(2)}`); }
    plan.state(w.end); assert.ok(new THREE.Vector3(0, 1, 0).applyQuaternion(D.g.quaternion).y < -.8 || /tenrai|ryusei|senju|kazan|uzushio|marunoko|kusanagi/.test(w.id), `${tag} 最後の向き`); assert.ok(A.g.position.y === 1, tag);
    assert.ok(Math.hypot(D.g.position.x, D.g.position.z) < 17.5, `${tag} 切り株の外`);
  }
});
test('走る時は6本の脚が交互に上がり、接地した足は滑らない', () => {
  const v = new THREE.Vector3();
  for (const w of Waza.LIST.filter(w => w.cut)) {
    const A = fighter(w.bug, 'A'), plan = Waza.plan(THREE, w, A, fighter(w.bug === 'noko' ? 'kabuto' : 'noko', 'D')), dt = 1 / 240, legs = A.model.rig.map(l => ({ l, top: 0, up: 0, n: 0, slip: 0, still: 0, was: null }));
    plan.state(-w.cut); const speed = plan.where('A', -1.5).distanceTo(plan.where('A', -1.6)) / .1; assert.ok(speed > 8, `${w.id} 走る速さ ${speed}`);
    for (let t = -w.cut; t < Waza.CUT.skid - .02; t += dt) {
      plan.state(t); let down = 0;
      for (const o of legs) { o.l.r.getWorldPosition(v); const y = v.y - o.l.A.y; o.top = Math.max(o.top, y); o.n++; if (y > .1) o.up++; else down++; if (o.was && y < .02 && o.was.y - o.l.A.y < .02) { o.slip += Math.hypot(v.x - o.was.x, v.z - o.was.z); o.still += dt; } o.was = v.clone(); }
      assert.ok(down >= 2, `${w.id} 接地が${down}本 (${t.toFixed(2)}秒)`);
    }
    for (const o of legs) { const name = `${w.id} ${o.l.tag}`; assert.ok(o.top > .35, `${name} が上がらない ${o.top.toFixed(2)}`); assert.ok(o.up / o.n > .2 && o.up / o.n < .6, `${name} 浮いている割合 ${(o.up / o.n).toFixed(2)}`); assert.ok(o.slip / o.still < speed * .12, `${name} が滑る ${(o.slip / o.still).toFixed(1)}cm/s`); }
  }
});
