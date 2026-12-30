const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/hercules3d.js'), require('../models/hercules-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs');
const span = (m, a, b) => measure(m.root, a).max.z - measure(m.root, b).min.z;
test('ヘラクレスオオカブト: 実寸で約13.5cm、前胸と胸角は上翅の約1.7倍', () => {
  for (const m of [hi, lo]) {
    const all = span(m, 'pronotal_horn', 'elytron_shell_L'), front = span(m, 'pronotal_horn', 'pronotum'), wing = span(m, 'elytron_shell_L', 'elytron_shell_L');
    assert.ok(all > 13 && all < 14, `全長 ${all}`); assert.ok(front / wing > 1.6 && front / wing < 1.85, `比 ${front / wing}`);
    assert.ok(measure(m.root, 'pronotal_horn').max.z > measure(m.root, 'cephalic_horn').max.z + 1.5, '胸角の方が長い');
  }
});
test('ヘラクレスオオカブト: 角は閉じても重ならない', () => {
  const points = name => { hi.root.updateMatrixWorld(true); const o = hi.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 500)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  for (let i = 0; i <= 30; i++) {
    hi.pose('lift', i / 30); const a = points('cephalic_horn'), b = points('pronotal_horn'); let near = 99;
    for (const p of a) for (const q of b) near = Math.min(near, p.distanceTo(q));
    assert.ok(near > .15, `${i}: ${near}`);
  }
  hi.pose('rest', 0);
});
test('ヘラクレスオオカブト: 持ち上げる時は後脚だけが床に残る', () => {
  for (const m of [hi, lo]) {
    m.pose('lift', .6);
    for (const s of ['L', 'R']) { for (const l of ['fore', 'mid']) assert.ok(measure(m.root, `tarsus_shell_${l}_${s}`).min.y > .8, l); assert.ok(measure(m.root, `tarsus_shell_hind_${s}`).min.y < .3, 'hind'); }
    m.pose('rest', 0);
  }
});
