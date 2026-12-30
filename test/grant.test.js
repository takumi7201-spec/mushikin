const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/grant3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/grant-ps1.js'));
const THREE = require('../node_modules/three/build/three.cjs'), S = Hi.spec.scale, box = (m, n) => measure(m.root, n);
test('グラントシロカブト: 比率が標本と生体の写真の実測に合う', () => {
  // 真上の標本写真では、上翅の長さ/幅が約1.21、前胸の幅/上翅の幅が約0.74。角の長いオスの生体写真では、角と前胸が上翅の約1.1〜1.2倍
  for (const m of [hi, lo]) {
    const horn = box(m, 'pronotal_horn'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = horn.max.z - wing.min.z, len = wing.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 6.7 && all < 7.3, `全長 ${all}`); assert.ok(len / w > 1.12 && len / w < 1.32, `上翅の長さ/幅 ${len / w}`);
    assert.ok(pro.max.x * 2 / w > .68 && pro.max.x * 2 / w < .82, `前胸/上翅 ${pro.max.x * 2 / w}`);
    const front = (horn.max.z - wing.max.z) / len; assert.ok(front > 1.05 && front < 1.22, `角と前胸/上翅 ${front}`);
  }
});
test('グラントシロカブト: 胸角は細く、先で下へ曲がり、小さく二又になる', () => {
  const L = Hi.BACKHORN, top = L.reduce((m, p, i) => p[1] > L[m][1] ? i : m, 0), tip = L.at(-1), mid = L.find(p => p[2] > 2.6);
  assert.ok(L[top][1] - tip[1] > .4 && L[top][2] > 2.2, '先は下へ'); assert.ok(mid[4] < .13, '細い'); assert.ok(Hi.FORK[1][0] > .09 && Hi.FORK[1][2] > tip[2]);
  assert.ok(Math.hypot(...Hi.FANG[1].map((v, i) => v - Hi.FANG[0][i])) < .25, '付け根の突起は短い');
  for (const m of [hi, lo]) assert.ok(box(m, 'pronotal_horn').max.z > box(m, 'cephalic_horn').max.z + .5 * S, '胸角の方が長い');
});
test('グラントシロカブト: 前胸と上翅は白く、上翅に黒い斑点が散り、角と脚は黒い', () => {
  const shade = (n, keep = () => true) => { const g = hi.root.getObjectByName(n).geometry, c = g.attributes.color, p = g.attributes.position, out = []; for (let i = 0; i < c.count; i++) if (keep(p.getX(i), p.getY(i), p.getZ(i))) out.push((c.getX(i) + c.getY(i) + c.getZ(i)) / 3); return out; };
  const share = (a, f) => a.filter(f).length / a.length;
  for (const s of ['L', 'R']) { const a = shade('elytron_shell_' + s); assert.ok(share(a, v => v > .4) > .5, `白 ${share(a, v => v > .4)}`); assert.ok(share(a, v => v < .1) > .06); }
  assert.ok(share(shade('pronotum', (x, y, z) => z > .5 && z < 1.1 && y > 1.5), v => v > .4) > .8);
  for (const n of ['pronotal_horn', 'cephalic_horn', 'tibia_shell_fore_L']) assert.ok(share(shade(n), v => v < .06) > .95, n);
});
test('グラントシロカブト: 角は閉じても重ならない', () => {
  const points = name => { hi.root.updateMatrixWorld(true); const o = hi.root.getObjectByName(name), p = o.geometry.attributes.position, out = []; for (let i = 0; i < p.count; i += Math.ceil(p.count / 500)) out.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); return out; };
  for (let i = 0; i <= 30; i++) {
    hi.pose('lift', i / 30); const a = points('cephalic_horn'), b = points('pronotal_horn'); let near = 99;
    for (const p of a) for (const q of b) near = Math.min(near, p.distanceTo(q));
    assert.ok(near > .06, `${i}: ${near}`);
  }
  hi.pose('rest', 0);
});
test('グラントシロカブト: 持ち上げる時は前脚と中脚が浮き、後脚が床に残る', () => {
  for (const m of [hi, lo]) {
    m.pose('lift', .6);
    for (const s of ['L', 'R']) { for (const l of ['fore', 'mid']) assert.ok(box(m, `tarsus_shell_${l}_${s}`).min.y > .35, l); assert.ok(box(m, `tarsus_shell_hind_${s}`).min.y < .3, 'hind'); }
    m.pose('rest', 0);
  }
});
