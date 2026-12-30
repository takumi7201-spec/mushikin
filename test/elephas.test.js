const test = require('node:test'), assert = require('node:assert');
const { hi, lo, measure } = require('../tools/check-model.js')(require('../models/elephas3d.js'), require('../models/elephas-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs');
test('エレファスゾウカブト: 実寸で約10.8cm、比率が写真に近い', () => {
  for (const m of [hi, lo]) {
    const horn = measure(m.root, 'cephalic_horn'), wing = measure(m.root, 'elytron_shell_L'), pro = measure(m.root, 'pronotum'), all = horn.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 10.4 && all < 11.4, `全長 ${all}`); assert.ok(all / w > 2.4 && all / w < 2.72, `全長/体幅 ${all / w}`); // 写真4枚で2.3〜2.7
    assert.ok(pro.max.x * 2 / w > .88 && pro.max.x * 2 / w < 1, `前胸/上翅 ${pro.max.x * 2 / w}`); // 写真では0.92前後
  }
});
test('エレファスゾウカブト: 頭角は二又で、付け根に突起、前胸の角は左右1対', () => {
  for (const m of [hi, lo]) {
    m.root.updateMatrixWorld(true);
    const o = m.root.getObjectByName('cephalic_horn'), p = o.geometry.attributes.position, box = measure(m.root, 'cephalic_horn'), v = new THREE.Vector3(), tip = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y > box.max.y - .1) tip.push(v.x); }
    assert.ok(Math.min(...tip) < -.2 && Math.max(...tip) > .2 && !tip.some(x => Math.abs(x) < .1), '先が左右に分かれる');
    const q = m.root.getObjectByName('pronotum').geometry.attributes.position, front = []; let mid = -9;
    for (let i = 0; i < q.count; i++) { if (Math.abs(q.getX(i)) > 1.1 && q.getZ(i) > 1.6) front.push(q.getX(i)); if (Math.abs(q.getX(i)) < .1) mid = Math.max(mid, q.getZ(i)); }
    assert.ok(front.some(x => x > 0) && front.some(x => x < 0), '前の両すみに角がある'); assert.ok(mid > 1.8 && mid < 1.95, String(mid));
  }
});
test('エレファスゾウカブト: 突き上げる間、角や突起が前胸に入らず、体が床に沈まない', () => {
  const points = name => { const o = hi.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 700)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  let top = 0;
  for (let i = 0; i <= 30; i++) {
    hi.pose('lift', i / 30); hi.root.updateMatrixWorld(true); top = Math.max(top, measure(hi.root, 'cephalic_horn').max.y);
    const a = points('cephalic_horn').filter(p => hi.head.worldToLocal(p.clone()).z > .75); let near = 99; // 突起の先と角
    for (const q of points('pronotum')) for (const p of a) near = Math.min(near, p.distanceTo(q)); assert.ok(near > .08, `${i}: ${near}`);
    for (const n of ['abdomen', 'elytron_shell_L']) assert.ok(measure(hi.root, n).min.y > 0, `${i} ${n}`);
  }
  hi.pose('rest', 0); assert.ok(top > measure(hi.root, 'cephalic_horn').max.y + 1.5, '角が大きく上がる');
});
