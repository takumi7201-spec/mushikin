const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/metallifer3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/metallifer-ps1.js'));
const box = (m, n) => measure(m.root, n), S = Hi.spec.scale, inner = (m, z0, z1) => { // z0〜z1 で、左の大アゴのいちばん内側に来る点の x
  m.root.updateMatrixWorld(true); const o = m.root.getObjectByName('mandible_shell_L'), p = o.geometry.attributes.position, v = new (require('three').Vector3)(); let x = 9;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.z / S > z0 && v.z / S < z1) x = Math.min(x, v.x / S); } return x;
};
test('メタリフェルホソアカクワガタ: 比率が標本写真の実測に合う', () => {
  // 写真では、全長941pxのうち 上翅277。上翅の幅168、前胸の幅165、頭の幅217。大アゴは前の縁から先まで約495
  for (const m of [hi, lo]) {
    const jaw = box(m, 'mandible_shell_L'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), head = box(m, 'head_shell'), all = jaw.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 7.8 && all < 8.2, `全長 ${all}`); assert.ok(all / w > 5.2 && all / w < 5.9, `全長/上翅の幅 ${all / w}`);
    assert.ok(pro.max.x / wing.max.x > .9 && pro.max.x / wing.max.x < 1.06, `前胸/上翅 ${pro.max.x / wing.max.x}`);
    assert.ok(head.max.x / wing.max.x > 1.15 && head.max.x / wing.max.x < 1.38, `頭/上翅 ${head.max.x / wing.max.x}`);
    assert.ok((wing.max.z - wing.min.z) / all > .26 && (wing.max.z - wing.min.z) / all < .33, `上翅の長さ/全長 ${(wing.max.z - wing.min.z) / all}`);
    const reach = jaw.max.z - 1.47 * S; assert.ok(reach / all > .5 && reach / all < .56, `大アゴ/全長 ${reach / all}`);
  }
});
test('メタリフェルホソアカクワガタ: 大アゴは長い内歯の先で外へふくらみ、先は内へ、下へ曲がる', () => {
  const L = Hi.JAWLINE, wide = L.reduce((m, p, i) => p[0] > L[m][0] ? i : m, 0), tip = L.at(-1), tooth = Hi.TEETH[0][1];
  assert.ok(L[wide][2] > tooth[2] + .4, '長い内歯より先がいちばん外へ張り出す'); assert.ok(L[wide][0] - L[0][0] > .4 && L[wide][0] - tip[0] > .8); assert.ok(L[wide][1] - tip[1] > .3, '先は下へ');
});
test('メタリフェルホソアカクワガタ: 内歯は長い1本、付け根側に小さな3本、先の近くに1本', () => {
  const [long, far, ...small] = Hi.TEETH, len = ([a, b]) => a[0] - b[0]; assert.equal(small.length, 3); for (const t of [far, ...small]) assert.ok(len(t) < len(long) * .6);
  assert.ok(far[1][2] > long[1][2] + 1 && small.every(t => t[1][2] < long[1][2]));
  for (const m of [hi, lo]) { const at = (a, b) => inner(m, a, b); assert.ok(at(3.55, 3.72) < .34, `長い内歯の先 ${at(3.55, 3.72)}`); assert.ok(at(5.05, 5.2) < .67, `先の近くの歯 ${at(5.05, 5.2)}`); }
});
test('メタリフェルホソアカクワガタ: 頭は前へ広がり、左右の角が前の縁より前へ出る', () => {
  const p = hi.root.getObjectByName('head_shell').geometry.attributes.position; let mid = -9, corner = -9;
  for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), z = p.getZ(i) + Hi.spec.HEAD[2]; if (x < .1) mid = Math.max(mid, z); if (x > .85) corner = Math.max(corner, z); } assert.ok(corner - mid > .12 && corner - mid < .35, `角と中央の差 ${corner - mid}`);
});
test('メタリフェルホソアカクワガタ: 体は薄く、はさむ動きでも大アゴの先が床に触れない', () => {
  for (const m of [hi, lo]) { const w = box(m, 'elytron_shell_L'), under = box(m, 'abdomen'), t = (w.max.y - under.min.y) / (w.max.x * 2); assert.ok(t > .45 && t < .68, `厚み/幅 ${t}`); for (let i = 0; i < 24; i++) { m.pose('lift', i / 24); assert.ok(box(m, 'mandible_shell_L').min.y > .02, `${i}`); } m.pose('rest', 0); }
});
test('メタリフェルホソアカクワガタ: 前脚のとげは小さく、中脚と後脚はほとんどない', () => { const [f, m, h] = Hi.spec.LEGS.map(l => l.spikes.length); assert.equal(f, 5); assert.ok(m <= 1 && h === 0); });
