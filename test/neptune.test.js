const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/neptune3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/neptune-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs'), S = Hi.spec.scale, box = (m, n) => measure(m.root, n);
test('ネプチューンオオカブト: 比率が標本画像の実測に合う', () => {
  // 真上の標本画像では、上翅の長さ/幅が約1.27、前胸の幅/上翅の幅が約0.75、角と前胸が上翅の約1.75倍
  for (const m of [hi, lo]) {
    const horn = box(m, 'pronotal_horn'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = horn.max.z - wing.min.z, len = wing.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 12.5 && all < 14, `全長 ${all}`); assert.ok(len / w > 1.18 && len / w < 1.36, `上翅の長さ/幅 ${len / w}`);
    assert.ok(pro.max.x * 2 / w > .7 && pro.max.x * 2 / w < .82, `前胸/上翅 ${pro.max.x * 2 / w}`);
    const front = (horn.max.z - wing.max.z) / len; assert.ok(front > 1.55 && front < 1.85, `角と前胸/上翅 ${front}`);
  }
});
test('ネプチューンオオカブト: 頭角は胸角に迫る長さで、両脇に短い角が1対ある', () => {
  const run = L => L.slice(1).reduce((s, p, i) => s + Math.hypot(...[0, 1, 2].map(j => p[j] - L[i][j])), 0), back = Hi.BACKHORN.filter(p => p[2] > 1.4), head = run(Hi.HEADHORN), side = run(Hi.SIDEHORN);
  assert.ok(head / run(back) > .85 && head / run(back) < 1.1, `頭角/胸角 ${head / run(back)}`); assert.ok(side / run(back) > .25 && side / run(back) < .4, `両脇の角/胸角 ${side / run(back)}`);
  const top = Hi.BACKHORN.reduce((m, p, i, L) => p[1] > L[m][1] ? i : m, 0), tip = Hi.BACKHORN.at(-1), low = Hi.HEADHORN.reduce((m, p, i, L) => p[1] < L[m][1] ? i : m, 0);
  assert.ok(Hi.BACKHORN[top][1] - tip[1] > .6, '胸角の先は下へ'); assert.ok(Hi.HEADHORN.at(-1)[1] - Hi.HEADHORN[low][1] > 1, '頭角の先は上へ');
  const high = Hi.TEETH.map(([a, b]) => Math.hypot(b[1] - a[1], b[2] - a[2])); assert.ok(high.length >= 8 && high.slice(1).every(v => v < high[0] * .7), '大きな歯は1本');
  for (const m of [hi, lo]) assert.ok(box(m, 'pronotal_horn').max.z > box(m, 'cephalic_horn').max.z + .3 * S);
});
test('ネプチューンオオカブト: 全身が黒く、上翅は暗い赤みを帯びる', () => {
  const mean = n => { const c = hi.root.getObjectByName(n).geometry.attributes.color, s = [0, 0, 0]; for (let i = 0; i < c.count; i++) [c.getX(i), c.getY(i), c.getZ(i)].forEach((v, j) => s[j] += v / c.count); return s; };
  for (const n of ['pronotum', 'pronotal_horn', 'cephalic_horn', 'tibia_shell_fore_L', 'elytron_shell_L', 'elytron_shell_R']) assert.ok(Math.max(...mean(n)) < .04, `${n} ${mean(n)}`);
  const [r, g] = mean('elytron_shell_L'); assert.ok(r > g * 1.5);
});
test('ネプチューンオオカブト: 角は動いても重ならない', () => {
  const points = name => { hi.root.updateMatrixWorld(true); const o = hi.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 700)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  for (const [name, n] of [['lift', 30], ['idle', 8], ['walk', 8]]) for (let i = 0; i <= n; i++) {
    hi.pose(name, i / n); const a = points('cephalic_horn'), b = points('pronotal_horn'); let near = 99;
    for (const p of a) for (const q of b) near = Math.min(near, p.distanceTo(q));
    assert.ok(near > .1, `${name} ${i}: ${near}`);
  }
  hi.pose('rest', 0);
});
test('ネプチューンオオカブト: 持ち上げる時は前脚と中脚が浮き、後脚が床に残る', () => {
  for (const m of [hi, lo]) {
    m.pose('lift', .59);
    for (const s of ['L', 'R']) { for (const l of ['fore', 'mid']) assert.ok(box(m, `tarsus_shell_${l}_${s}`).min.y > .35, l); assert.ok(box(m, `tarsus_shell_hind_${s}`).min.y < .3, 'hind'); }
    m.pose('rest', 0);
  }
});
