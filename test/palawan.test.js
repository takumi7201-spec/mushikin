const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/palawan3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/palawan-ps1.js'));
const box = (m, n) => measure(m.root, n);
test('パラワンオオヒラタクワガタ: 比率が生体写真の実測に合う', () => {
  // 写真では、全長を1250とすると 大アゴ380、頭250、前胸の前の縁632、前胸の幅450、上翅の幅416
  for (const m of [hi, lo]) {
    const jaw = box(m, 'mandible_shell_L'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = jaw.max.z - wing.min.z, w = pro.max.x * 2;
    assert.ok(all > 8.4 && all < 9, `全長 ${all}`); assert.ok(all / w > 2.65 && all / w < 2.95, `全長/前胸幅 ${all / w}`);
    assert.ok(wing.max.x / pro.max.x > .88 && wing.max.x / pro.max.x < .98, `上翅/前胸 ${wing.max.x / pro.max.x}`); assert.ok(jaw.max.x / pro.max.x > 1 && jaw.max.x / pro.max.x < 1.14, `大アゴの張り出し ${jaw.max.x / pro.max.x}`);
  }
});
test('パラワンオオヒラタクワガタ: 体が平たい', () => {
  for (const m of [hi, lo]) { const pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'); assert.ok(Math.max(pro.max.y, wing.max.y) < pro.max.x * 1.25, `高さ ${pro.max.y} / 半分の幅 ${pro.max.x}`); }
});
test('パラワンオオヒラタクワガタ: 大アゴは太くまっすぐ伸び、先だけ内へ曲がる', () => {
  const L = Hi.JAWLINE, a = L[2], b = L[6], tip = L.at(-1); assert.ok(b[0] >= a[0] && (b[0] - a[0]) / (b[2] - a[2]) < .2, '途中までほぼまっすぐ'); assert.ok(b[0] - tip[0] > .4, '先は内へ'); assert.ok(L[4][3] > L[1][3] * .8, '中ほどまで太い');
});
test('パラワンオオヒラタクワガタ: 付け根寄りに大きな内歯が1本、その先に小さな歯が7本並ぶ', () => {
  const [big, ...small] = Hi.TEETH; assert.equal(small.length, 7); assert.ok(small.every(t => t[1][2] > big[1][2] + .15 && t[2] < big[2]), '大きな歯がいちばん付け根側');
  for (let i = 1; i < 7; i++) assert.ok(small[i][1][2] > small[i - 1][1][2]);
  for (const m of [hi, lo]) { // 内側の縁に、大きな歯の先が出ている
    m.root.updateMatrixWorld(true); const o = m.root.getObjectByName('mandible_shell_L'), p = o.geometry.attributes.position, v = new (require('three').Vector3)(); let x = 9; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const z = v.z / Hi.spec.scale; if (z > 3.15 && z < 3.4) x = Math.min(x, v.x / Hi.spec.scale); } assert.ok(x < .68, `歯の先 ${x}`);
  }
});
test('パラワンオオヒラタクワガタ: 前脚の脛節の歯は、先へ向かって大きくなる', () => { const s = Hi.spec.LEGS[0].spikes; assert.ok(s.length >= 7); for (let i = 1; i < s.length; i++) assert.ok(s[i][0] > s[i - 1][0] && s[i][1] >= s[i - 1][1]); });
