const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/nokogiri3d.js'), require('../models/nokogiri-ps1.js'));
test('ノコギリクワガタ: 寸法が大型オスの範囲', () => {
  const all = measure(hi.root, 'mandible_shell_L').max.z - Math.min(measure(hi.root, 'abdomen').min.z, measure(hi.root, 'elytron_shell_L').min.z), w = measure(hi.root, 'elytron_shell_L');
  assert.ok(all > 5.5 && all < 7.47, `体長 ${all}`); assert.ok(w.max.z - w.min.z > 1.97, '鞘翅長');
});
test('ノコギリクワガタ: はさんでも左右の大アゴが重ならない', () => {
  for (const m of [hi, lo]) { for (let i = 0; i <= 40; i++) { m.pose('lift', i / 40); assert.ok(measure(m.root, 'mandible_shell_L').min.x > 0, `${i}`); } m.pose('rest', 0); }
});
