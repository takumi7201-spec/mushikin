const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/golofa3d.js'), require('../models/golofa-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs');
const size = (m, name) => { const b = measure(m.root, name); return [b.max.y - b.min.y, b.max.z - b.min.z]; };
test('ゴロファ・ポルテリ: 前脚は体長より長く、符節は体長の半分を超える', () => {
  const body = measure(hi.root, 'head_shell').max.z - measure(hi.root, 'elytron_shell_L').min.z, { l1, l2, l3 } = hi.rig.find(l => l.id === 'fore');
  assert.ok(body > 4 && body < 5.2, `体長 ${body}`); assert.ok(l1 + l2 + l3 > body && l3 > body / 2, `${l1 + l2 + l3} / ${body}`);
});
test('ゴロファ・ポルテリ: 胸角は縦に、頭角は前に長い', () => {
  for (const m of [hi, lo]) { const [ty, tz] = size(m, 'pronotal_horn'), [, hz] = size(m, 'cephalic_horn'); assert.ok(ty > tz * 1.2, `${ty} ${tz}`); assert.ok(hz > 1.5, String(hz)); }
});
test('ゴロファ・ポルテリ: はね上げた頭角が胸角にめり込まない', () => {
  const points = (m, name) => { m.root.updateMatrixWorld(true); const o = m.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 400)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  for (let i = 0; i <= 30; i++) {
    hi.pose('lift', i / 30); const a = points(hi, 'cephalic_horn'), b = points(hi, 'pronotal_horn'); let near = 9;
    for (const p of a) for (const q of b) near = Math.min(near, p.distanceTo(q));
    assert.ok(near > .15, `${i}: ${near}`);
  }
  hi.pose('rest', 0);
});
