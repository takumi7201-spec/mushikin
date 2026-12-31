const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/sacer3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/sacer-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs'), box = (m, n) => measure(m.root, n);
test('ヒジリタマオシコガネ: 比率と実寸が、真上の写真と文献に合う', () => {
  // 真上の写真2枚で、上翅の長さ/幅は約0.84、前胸の長さ/幅は0.51と0.57、頭の幅/上翅の幅は約0.6。体長は文献で19〜40mm
  for (const m of [hi, lo]) {
    const head = box(m, 'head_shell'), wing = box(m, 'elytron_shell_L'), pro = box(m, 'pronotum'), w = wing.max.x * 2, all = head.max.z - wing.min.z;
    assert.ok(all > 1.9 && all < 4, `体長 ${all}`); assert.ok(Math.abs(all - 3.3) < .2, `体長 ${all}`);
    assert.ok(Math.abs((wing.max.z - wing.min.z) / w - .84) < .06, `上翅 ${(wing.max.z - wing.min.z) / w}`); assert.ok(Math.abs(head.max.x * 2 / w - .6) < .05, `頭 ${head.max.x * 2 / w}`);
    const p = (pro.max.z - pro.min.z) / (pro.max.x * 2); assert.ok(p > .47 && p < .62, `前胸 ${p}`); assert.ok(Math.abs(pro.max.x * 2 / w - 1) < .06, `前胸の幅 ${pro.max.x * 2 / w}`);
  }
});
test('ヒジリタマオシコガネ: 頭の前に6つの突起が並ぶ', () => {
  const S = Hi.SHOVEL, tips = S.filter(([x, z], i) => i && i < S.length - 1 && x > 0 && z > 2.2 && z >= S[i - 1][1] && z > S[i + 1][1]); assert.equal(tips.length * 2, 6, JSON.stringify(tips));
  // できあがった頭を前の縁に沿ってたどり、出っぱりを数える
  hi.pose('rest', 0); hi.root.updateMatrixWorld(true); const p = hi.root.getObjectByName('head_shell').geometry.attributes.position, edge = new Map(); for (let i = 0; i < p.count; i++) { const k = Math.round((p.getX(i)) / .03); edge.set(k, Math.max(edge.get(k) ?? -9, p.getZ(i))); }
  const at = x => edge.get(Math.round(x / .03)); for (const s of [1, -1]) { assert.ok(at(.16 * s) > at(0) + .1 && at(.16 * s) > at(.31 * s) + .1, '中央の突起'); assert.ok(at(.42 * s) > at(.31 * s) + .05 && at(.42 * s) > at(.54 * s) + .15, '外の突起'); assert.ok(at(.66 * s) > at(.54 * s) + .05, '頬の突起'); }
});
test('ヒジリタマオシコガネ: 前脚の脛節は外側に歯が4本、先に符節がない', () => {
  const [fore, mid] = Hi.spec.LEGS; assert.equal(fore.spikes.length, 4); assert.ok(fore.spur && !mid.spur);
  const l = hi.rig.find(l => l.id === 'fore'), m = hi.rig.find(l => l.id === 'mid'); assert.ok(l.l3 < l.l2 * .25 && l.l3 < m.l3 * .5);
  const g = hi.root.getObjectByName('tibia_shell_fore_L').geometry.attributes.position, top = Array(60).fill(-9); for (let i = 0; i < g.count; i++) { const t = Math.floor(g.getZ(i) / l.l2 * 50); if (t >= 0 && t < 60) top[t] = Math.max(top[t], g.getY(i)); }
  let peaks = 0; for (let i = 3; i < 57; i++) if (top[i] > .25 && top[i] === Math.max(...top.slice(i - 3, i + 4)) && top[i] > top[i - 1]) peaks++; assert.equal(peaks, 4, `歯 ${peaks}`);
});
test('ヒジリタマオシコガネ: 角も大アゴもなく、全身が黒い', () => {
  for (const m of [hi, lo]) for (const n of ['cephalic_horn', 'pronotal_horn', 'mandible_shell_L']) assert.ok(!m.root.getObjectByName(n), n);
  hi.root.traverse(o => { const c = o.isMesh && o.geometry.attributes.color; if (!c || /antenna|palp/.test(o.name)) return; for (let i = 0; i < c.count; i += 7) assert.ok(Math.max(c.getX(i), c.getY(i), c.getZ(i)) < .06, o.name); });
});
test('ヒジリタマオシコガネ: すくい上げる間、頭は低く入ってから大きく上がる', () => {
  let lo2 = 9, hi2 = -9; for (let i = 0; i <= 24; i++) { hi.pose('lift', i / 24); hi.root.updateMatrixWorld(true); for (const n of ['abdomen', 'elytron_shell_L']) assert.ok(measure(hi.root, n).min.y > 0, `${i} ${n}`); const y = box(hi, 'head_shell').max.y / Hi.spec.scale; lo2 = Math.min(lo2, y); hi2 = Math.max(hi2, y); }
  assert.ok(hi2 > lo2 + .8, `${lo2} ${hi2}`); hi.pose('rest', 0);
});
