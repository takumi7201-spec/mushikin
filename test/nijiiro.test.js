const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/nijiiro3d.js'), require('../models/nijiiro-ps1.js'));
test('ニジイロクワガタ: 体の比率が写真に近い', () => {
  for (const m of [hi, lo]) {
    const jaw = measure(m.root, 'mandible_shell_L'), wing = measure(m.root, 'elytron_shell_L'), pro = measure(m.root, 'pronotum'), w = wing.max.x * 2, all = jaw.max.z - wing.min.z;
    assert.ok(all > 6.6 && all < 7.2, `全長 ${all}`); assert.ok(Math.abs(all / w - 3.06) < .12, `全長/上翅幅 ${all / w}`); // 写真では3.06
    assert.ok(pro.max.x * 2 > w, '前胸は上翅より広い'); assert.ok(pro.max.y > wing.max.y + .2, '前胸は上翅より高い');
    assert.ok(jaw.max.y - jaw.min.y > .5 * (jaw.max.z - jaw.min.z), '大アゴが反り上がる');
  }
});
test('ニジイロクワガタ: はさんでも左右の大アゴが重ならない', () => {
  for (const m of [hi, lo]) { for (let i = 0; i <= 40; i++) { m.pose('lift', i / 40); assert.ok(measure(m.root, 'mandible_shell_L').min.x > 0, `${i}`); } m.pose('rest', 0); }
});
test('ニジイロクワガタ: 上翅は薄膜干渉の材質で、中央は赤く縁は緑', () => {
  const o = hi.root.getObjectByName('elytron_shell_L'), p = o.geometry.attributes.position, c = o.geometry.attributes.color, x0 = 0.4, sum = { mid: [0, 0], rim: [0, 0] };
  assert.ok(o.material.iridescence > .5);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + x0, z = p.getZ(i) + .36; if (z < -1.6 || z > 0) continue; const k = x > .1 && x < .45 ? 'mid' : x > 1.05 ? 'rim' : ''; if (k) { sum[k][0] += c.getX(i); sum[k][1] += c.getY(i); } }
  assert.ok(sum.mid[0] > 3 * sum.mid[1], 'mid'); assert.ok(sum.rim[1] > sum.rim[0], 'rim');
});
