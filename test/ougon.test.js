const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/ougon3d.js'), require('../models/ougon-ps1.js'));
test('オウゴンオニクワガタ: 体長が5〜7.5cm', () => {
  const all = measure(hi.root, 'mandible_shell_L').max.z - Math.min(measure(hi.root, 'abdomen').min.z, measure(hi.root, 'elytron_shell_L').min.z);
  assert.ok(all > 5 && all < 7.5, String(all));
});
test('オウゴンオニクワガタ: はさんでも左右の大アゴが重ならない', () => {
  for (const m of [hi, lo]) { for (let i = 0; i <= 40; i++) { m.pose('lift', i / 40); assert.ok(measure(m.root, 'mandible_shell_L').min.x > 0, `${i}`); } m.pose('rest', 0); }
});
test('オウゴンオニクワガタ: 上翅の平均色が金色', () => {
  const c = hi.root.getObjectByName('elytron_shell_L').geometry.attributes.color.array, m = [0, 0, 0]; c.forEach((v, i) => { m[i % 3] += v; });
  assert.ok(m[0] > m[1] && m[1] > m[2] * 2.5, m.join());
});
