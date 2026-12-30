const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/tenaga3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/tenaga-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs'), box = (m, n) => measure(m.root, n);
test('ゲストロテナガコガネ: 比率と実寸が、定規つきの写真に合う', () => {
  // 定規つきの写真では、頭の前縁から翅端まで約5.8cm、上翅の幅が約3.2cm、前胸の幅が約2.8cm
  for (const m of [hi, lo]) {
    const head = box(m, 'head_shell'), wing = box(m, 'elytron_shell_L'), pro = box(m, 'pronotum'), all = head.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 5.5 && all < 6.1, `体長 ${all}`); assert.ok(Math.abs(all / w - 1.8) < .1, `体長/上翅幅 ${all / w}`); assert.ok(pro.max.x * 2 > 2.6 && pro.max.x * 2 < 3.2, `前胸の幅 ${pro.max.x * 2}`);
  }
});
test('ゲストロテナガコガネ: 前脚は体より長く、中脚の2倍を超える', () => {
  const body = box(hi, 'head_shell').max.z - box(hi, 'elytron_shell_L').min.z, long = id => { const l = hi.rig.find(l => l.id === id); return (l.l1 + l.l2 + l.l3) * Hi.spec.scale; };
  assert.ok(long('fore') > body * 1.25, `前脚 ${long('fore')} 体 ${body}`); assert.ok(long('fore') < 8.8); assert.ok(long('fore') > long('mid') * 1.7);
});
test('ゲストロテナガコガネ: 前脚の脛節は外へ反り、先に内向きの長い棘がある', () => {
  assert.ok(Hi.THUMB.at(-1)[0] < -.6 && Hi.TOOTH.at(-1)[0] < -.3);
  for (const m of [hi, lo]) for (const s of [1, -1]) {
    m.root.updateMatrixWorld(true); const o = m.root.getObjectByName('tibia_shell_fore_' + (s > 0 ? 'L' : 'R')), g = o.geometry.attributes.position, l2 = m.rig.find(l => l.id === 'fore').l2; let out = -9, thumb = 9;
    for (let i = 0; i < g.count; i++) { const t = g.getZ(i) / l2; if (t > .25 && t < .7) out = Math.max(out, g.getY(i)); if (t > .95) thumb = Math.min(thumb, g.getY(i)); }
    assert.ok(out > .45, `反り ${out}`); assert.ok(thumb < -.6, `棘 ${thumb}`);
  }
});
test('ゲストロテナガコガネ: 上翅の点は列に並び、左右で形が違う', () => {
  for (const d of Hi.DOTS) { assert.ok(d.length > 50 && d.length < 80, String(d.length)); for (const q of d) assert.ok(q.a > .15 && q.a < 1.6 && q.z < .3 && q.z > -2.8); } assert.notDeepEqual(Hi.DOTS[0], Hi.DOTS[1]);
  const c = hi.root.getObjectByName('elytron_shell_L').geometry.attributes.color; let light = 0; for (let i = 0; i < c.count; i++) if (c.getX(i) > .2) light++; assert.ok(light / c.count > .03 && light / c.count < .25, `点の割合 ${light / c.count}`);
});
test('ゲストロテナガコガネ: 投げる間、前脚は体の外にあり、胴が床に沈まない', () => {
  for (let i = 0; i <= 24; i++) { hi.pose('lift', i / 24); hi.root.updateMatrixWorld(true); for (const n of ['abdomen', 'elytron_shell_L', 'head_shell']) assert.ok(measure(hi.root, n).min.y > 0, `${i} ${n}`); const r = box(hi, 'tarsus_shell_fore_L'); assert.ok(r.max.z > box(hi, 'head_shell').max.z, `${i} 前へ伸びる`); }
  hi.pose('rest', 0);
});
