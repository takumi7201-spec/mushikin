const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/caucasus3d.js'), require('../models/caucasus-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs');
test('コーカサスオオカブト: 実寸で約10.8cm、比率が写真に近い', () => {
  for (const m of [hi, lo]) {
    const side = measure(m.root, 'pronotal_horn_L'), wing = measure(m.root, 'elytron_shell_L'), pro = measure(m.root, 'pronotum'), all = side.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 10.3 && all < 11.3, `全長 ${all}`); assert.ok(Math.abs(all / w - 2.72) < .15, `全長/体幅 ${all / w}`); // 写真では2.7前後
    assert.ok(pro.max.x * 2 < w && pro.max.y > wing.max.y, '前胸は上翅より狭く、高い');
  }
});
test('コーカサスオオカブト: 頭角は体長(角を除く)の5〜7割、中央の胸角は短い', () => {
  for (const m of [hi, lo]) {
    const horn = measure(m.root, 'cephalic_horn'), size = horn.getSize(new THREE.Vector3()), body = measure(m.root, 'head_shell').max.z - measure(m.root, 'elytron_shell_L').min.z, ratio = Math.hypot(size.y, size.z) / body;
    assert.ok(ratio > .5 && ratio < .7, `${ratio}`); // Kawano 2002 の大型オスの平均は 44.6 / 74.8 = 0.60
    assert.ok(measure(m.root, 'pronotal_horn_L').max.z - measure(m.root, 'pronotal_horn_M').max.z > 1.5, '中央は短い');
  }
});
test('コーカサスオオカブト: 投げる間、角どうしが重ならず、体が床に沈まない', () => {
  const points = name => { const o = hi.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 400)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  for (let i = 0; i <= 30; i++) {
    hi.pose('lift', i / 30); hi.root.updateMatrixWorld(true); const a = points('cephalic_horn');
    for (const n of ['L', 'M']) { let near = 99; for (const q of points('pronotal_horn_' + n)) for (const p of a) near = Math.min(near, p.distanceTo(q)); assert.ok(near > .1, `${i} ${n}: ${near}`); }
    for (const n of ['abdomen', 'elytron_shell_L']) assert.ok(measure(hi.root, n).min.y > 0, `${i} ${n}`);
  }
  hi.pose('rest', 0);
});
