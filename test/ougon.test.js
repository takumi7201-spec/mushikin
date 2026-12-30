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
test('オウゴンオニクワガタ: 体の細長さと大アゴの線が標本写真の比率に近い', () => {
  for (const m of [hi, lo]) {
    const jaw = measure(m.root, 'mandible_shell_L'), wing = measure(m.root, 'elytron_shell_L'), slim = (jaw.max.z - wing.min.z) / (wing.max.x * 2);
    assert.ok(Math.abs(slim - 3) < .12, `全長/体幅 ${slim}`); // 写真では3.0
    assert.ok(jaw.max.x - jaw.min.x < .3 * (jaw.max.z - jaw.min.z), `大アゴの横幅 ${jaw.max.x - jaw.min.x}`); // まっすぐ
  }
});
test('オウゴンオニクワガタ: 脛節は先端近くまで金色で、符節は黒い', () => {
  const tone = (name, from, to) => { // 脚の軸方向の範囲 from〜to(cm)の平均の明るさ
    const g = hi.root.getObjectByName(name).geometry, p = g.attributes.position, c = g.attributes.color; let sum = 0, n = 0;
    for (let i = 0; i < p.count; i++) if (p.getZ(i) >= from && p.getZ(i) <= to) { sum += c.getX(i); n++; }
    return sum / n;
  };
  for (const { tag, l2, l3 } of hi.rig) assert.ok(tone('tibia_shell_' + tag, l2 * .15, l2 * .85) > 8 * tone('tarsus_shell_' + tag, 0, l3), tag);
});
