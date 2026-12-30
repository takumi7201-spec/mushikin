const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/tarandus3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/tarandus-ps1.js'));
const box = (m, n) => measure(m.root, n), inner = (m, name, z0, z1) => { // z0〜z1 で、いちばん内側に来る点の x
  m.root.updateMatrixWorld(true); const o = m.root.getObjectByName(name), p = o.geometry.attributes.position, v = new (require('three').Vector3)(); let x = 9;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const z = v.z / Hi.spec.scale; if (z > z0 && z < z1) x = Math.min(x, v.x / Hi.spec.scale); } return x;
};
test('タランドゥスツヤクワガタ: 比率が標本写真の実測に合う', () => {
  // 写真では、全長674pxのうち 大アゴ147、頭118、前胸138、上翅282。前胸の幅248、上翅の幅236、アゴの張り出し207
  for (const m of [hi, lo]) {
    const jaw = box(m, 'mandible_shell_L'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = jaw.max.z - wing.min.z, w = pro.max.x * 2;
    assert.ok(all > 8.2 && all < 8.8, `全長 ${all}`); assert.ok(all / w > 2.45 && all / w < 2.8, `全長/前胸幅 ${all / w}`);
    assert.ok(wing.max.x / pro.max.x > .88 && wing.max.x / pro.max.x < .98, `上翅/前胸 ${wing.max.x / pro.max.x}`);
    assert.ok(jaw.max.x / pro.max.x > .76 && jaw.max.x / pro.max.x < .88, `アゴの張り出し/前胸 ${jaw.max.x / pro.max.x}`);
    assert.ok((wing.max.z - wing.min.z) / all > .39 && (wing.max.z - wing.min.z) / all < .45, `上翅の長さ/全長 ${(wing.max.z - wing.min.z) / all}`);
  }
});
test('タランドゥスツヤクワガタ: 体に厚みがある', () => {
  for (const m of [hi, lo]) { const pro = box(m, 'pronotum'), under = box(m, 'abdomen'); const t = (pro.max.y - under.min.y) / (pro.max.x * 2); assert.ok(t > .5 && t < .68, `厚み/幅 ${t}`); }
});
test('タランドゥスツヤクワガタ: 大アゴはC字に折れ、先は内へ、下へ向かう', () => {
  const L = Hi.JAWLINE, wide = L.reduce((m, p, i) => p[0] > L[m][0] ? i : m, 0), tip = L.at(-1); assert.ok(wide >= 3 && wide <= 5, '中ほどがいちばん外へ張り出す');
  assert.ok(L[wide][0] - L[0][0] > .3 && L[wide][0] - tip[0] > .45, '付け根も先も内寄り'); assert.ok(L[wide][1] - tip[1] > .35, '先は下へ');
});
test('タランドゥスツヤクワガタ: アゴの先は三つ又で、付け根の上に内へ向く歯がある', () => {
  const [big, small, base] = Hi.TEETH, tip = Hi.JAWLINE.at(-1); assert.ok(big[1][2] < small[1][2] && small[1][2] < tip[2] && big[2] > small[2]); assert.ok(base[1][2] < 3 && base[1][1] > Hi.JAWLINE[2][1] + .15, '付け根の歯は上に立つ');
  for (const m of [hi, lo]) { const at = (a, b) => inner(m, 'mandible_shell_L', a, b); assert.ok(at(3.6, 3.67) < at(3.4, 3.5) - .06, `大きいほうの歯 ${at(3.6, 3.67)} / その手前 ${at(3.4, 3.5)}`); assert.ok(at(2.78, 2.9) < .6, `付け根の歯 ${at(2.78, 2.9)}`); }
});
test('タランドゥスツヤクワガタ: 頭は大きく、前の縁の隆起がいちばん前へ出る', () => {
  for (const m of [hi, lo]) { const head = box(m, 'head_shell'), pro = box(m, 'pronotum'); const r = head.max.x / pro.max.x; assert.ok(r > .8 && r < .92, `頭/前胸 ${r}`); assert.ok(head.max.z / Hi.spec.scale > 2.58 && head.max.z / Hi.spec.scale < 2.75, `隆起の先 ${head.max.z / Hi.spec.scale}`); }
});
test('タランドゥスツヤクワガタ: 前脚の脛節に5本、中脚と後脚は少ないとげ', () => { const [f, m, h] = Hi.spec.LEGS.map(l => l.spikes.length); assert.equal(f, 5); assert.ok(m < f && h < m); });
