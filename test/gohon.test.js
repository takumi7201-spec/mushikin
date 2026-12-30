const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/gohon3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/gohon-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs'), box = (m, n) => measure(m.root, n);
test('ゴホンヅノカブト: 比率が、同じ個体を真上と真横から撮った写真に合う', () => {
  // 真上の写真では、上翅の幅を423とすると 前胸の幅348、上翅の長さ515。真横の写真では、上翅770に対して 尾端から頭角の先まで1720
  for (const m of [hi, lo]) {
    const horn = box(m, 'cephalic_horn'), wing = box(m, 'elytron_shell_L'), pro = box(m, 'pronotum'), all = horn.max.z - wing.min.z, len = wing.max.z - wing.min.z;
    assert.ok(all > 8.1 && all < 8.9, `全長 ${all}`); assert.ok(Math.abs(all / len - 2.23) < .12, `全長/上翅 ${all / len}`);
    assert.ok(pro.max.x / wing.max.x > .78 && pro.max.x / wing.max.x < .88, `前胸/上翅 ${pro.max.x / wing.max.x}`);
  }
  const { wing } = Hi.spec; assert.ok(Math.max(...Hi.CHEST.map(r => r[1] + r[2])) < wing.ye + wing.t, '前胸の背は上翅より低い');
});
test('ゴホンヅノカブト: 角は5本。胸の下の1対が、上の1対より外へ、前へ出る', () => {
  for (const m of [hi, lo]) {
    const names = []; m.root.traverse(o => { if (o.isMesh && /_horn/.test(o.name)) names.push(o.name); }); assert.equal(names.length, 5, names.join());
    for (const n of ['L', 'R']) { const a = box(m, 'pronotal_horn_' + n), b = box(m, 'pronotal_horn_low_' + n), far = q => Math.max(q.max.x, -q.min.x); assert.ok(far(b) > far(a) * 1.5, '外へ'); assert.ok(b.max.z > a.max.z + .3, '前へ'); assert.ok(a.max.y > b.max.y + .9, '高さ'); }
  }
});
test('ゴホンヅノカブト: 頭角は、低く前へ伸びてから弓なりに立ち上がり、先まで枝がない', () => {
  const L = Hi.HEADHORN; assert.ok(L[3][1] < L[0][1], '初めは低い'); assert.ok(L.at(-1)[1] - L[3][1] > 1.4, '立ち上がる'); for (let i = 2; i < L.length; i++) assert.ok(L[i][3] < L[i - 1][3], '先へ細くなる');
  for (const m of [hi, lo]) { const q = box(m, 'cephalic_horn'); assert.ok(q.max.x - q.min.x < .55 * Hi.spec.scale, `横幅 ${q.max.x - q.min.x}`); assert.ok(q.max.z - box(m, 'pronotal_horn_low_L').max.z > 1.2, '胸角より前へ'); }
});
test('ゴホンヅノカブト: 投げる間、角どうしが重ならず、体が床に沈まない', () => {
  const points = name => { const o = hi.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 400)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  for (let i = 0; i <= 30; i++) {
    hi.pose('lift', i / 30); hi.root.updateMatrixWorld(true); const a = points('cephalic_horn');
    for (const n of ['L', 'low_L']) { let near = 99; for (const q of points('pronotal_horn_' + n)) for (const p of a) near = Math.min(near, p.distanceTo(q)); assert.ok(near > .1, `${i} ${n}: ${near}`); }
    for (const n of ['abdomen', 'elytron_shell_L', 'cephalic_horn', 'head_shell']) assert.ok(measure(hi.root, n).min.y > 0, `${i} ${n}`);
  }
  hi.pose('rest', 0);
});
