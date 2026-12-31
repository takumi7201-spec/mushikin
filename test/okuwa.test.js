const test = require('node:test'), assert = require('node:assert');
const Ok = require('../models/okuwa3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Ok, require('../models/okuwa-ps1.js'));
const box = (m, n) => measure(m.root, n), size = Ok.spec.scale;
test('オオクワガタ: 比率が標本写真の実測に合う', () => {
  // 写真では、全長1596に対して 上翅の長さ693と幅514、前胸の幅576(脇のとがりを含む)、大アゴの張り出し582
  for (const m of [hi, lo]) {
    const jaw = box(m, 'mandible_shell_L'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = jaw.max.z - wing.min.z, w = pro.max.x * 2;
    assert.ok(all > 7 && all < 7.6, `全長 ${all}`); assert.ok(all / w > 2.6 && all / w < 2.95, `全長/前胸幅 ${all / w}`);
    assert.ok(wing.max.x / pro.max.x > .84 && wing.max.x / pro.max.x < .97, `上翅/前胸 ${wing.max.x / pro.max.x}`); assert.ok(jaw.max.x / pro.max.x > .94 && jaw.max.x / pro.max.x < 1.1, `大アゴの張り出し ${jaw.max.x / pro.max.x}`);
    assert.ok((wing.max.z - wing.min.z) / (wing.max.x * 2) > 1.25, '上翅は縦に長い');
  }
});
test('オオクワガタ: 大アゴは弓なりに張り出し、先が内へ寄る', () => {
  const L = Ok.JAWLINE, wide = L.reduce((a, b) => b[0] > a[0] ? b : a), i = L.indexOf(wide); assert.ok(i > 2 && i < L.length - 3, '中ほどが最も外'); assert.ok(wide[0] - L.at(-1)[0] > .5, '先は内へ'); assert.ok(L[4][3] > L[1][3] * .7, '中ほどまで太い');
});
test('オオクワガタ: 大型のオスの内歯は、中央より前にあって斜め前を向き、大アゴの上に重なる', () => {
  const T = Ok.TOOTH, tip = T.at(-1), back = T.at(-3), a = Ok.JAWLINE[0][2], b = Ok.JAWLINE.at(-1)[2]; assert.ok(tip[2] > (a + b) / 2 && tip[2] < b - .3, '中央より前'); assert.ok(tip[2] - back[2] > .15 && back[0] - tip[0] > .15, '斜め前'); assert.ok(tip[1] > Ok.JAWLINE[6][1] + .25, '上に重なる');
  for (const m of [hi, lo]) { // 先が大アゴの内側へ出ている
    m.root.updateMatrixWorld(true); const o = m.root.getObjectByName('mandible_shell_L'), p = o.geometry.attributes.position, v = new (require('three').Vector3)(); let x = 9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).divideScalar(size); if (v.z > 3.22 && v.z < 3.34 && v.y > 1.12) x = Math.min(x, v.x); } assert.ok(x < .8, `歯の先 ${x}`);
  }
});
test('オオクワガタ: 前胸の脇の中ほどが小さくとがり、頭は複眼の後ろが角ばる', () => {
  hi.root.updateMatrixWorld(true); const V = require('three').Vector3, wide = (n, z0, z1) => { const o = hi.root.getObjectByName(n), p = o.geometry.attributes.position, v = new V(); let x = 0; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).divideScalar(size); if (v.z > z0 && v.z < z1) x = Math.max(x, v.x); } return x; };
  assert.ok(wide('pronotum', .72, .82) > wide('pronotum', .88, .96) + .03 && wide('pronotum', .72, .82) > wide('pronotum', .3, .5) + .02, '前胸のとがり'); assert.ok(wide('head_shell', 1.42, 1.5) > wide('head_shell', 1.22, 1.28) + .1, '複眼の後ろ');
});
test('オオクワガタ: 前脚の脛節の歯は、先へ向かって大きくなる', () => { const s = Ok.spec.LEGS[0].spikes; assert.ok(s.length >= 7); for (let i = 1; i < s.length; i++) assert.ok(s[i][0] > s[i - 1][0] && s[i][1] >= s[i - 1][1]); });
