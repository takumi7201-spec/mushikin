const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/goliath3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/goliath-ps1.js'));
const box = (m, n) => measure(m.root, n);
test('ゴライアスオオツノハナムグリ: 比率が標本写真の実測に合う', () => {
  for (const m of [hi, lo]) {
    const head = box(m, 'head_shell'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = head.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 9 && all < 9.7, `全長 ${all}`); assert.ok(all / w > 1.95 && all / w < 2.15, `全長/上翅幅 ${all / w}`);
    assert.ok(pro.max.x / wing.max.x > .82 && pro.max.x / wing.max.x < .92, `前胸/上翅 ${pro.max.x / wing.max.x}`); assert.ok(head.max.x < pro.max.x * .5, '頭は前胸の半分より狭い');
  }
});
test('ゴライアスオオツノハナムグリ: 前胸は白地に黒の縦縞で、中央に白い線が通る', () => {
  const kinds = z => { let s = '', last = null; for (let x = 0; x < 1.1; x += .004) { const v = Hi.white(x, z); if (v > .2 && v < .8) continue; const c = v > .5 ? '白' : '黒'; if (c !== last) s += last = c; } return s; };
  for (const z of [.3, .6, .9]) assert.equal(kinds(z), '白黒白黒白', `z=${z}`); assert.equal(kinds(1.3), '白黒白黒白黒白', '前寄りの外側には、短い黒が1本多い');
});
test('ゴライアスオオツノハナムグリ: 角は左右に開いたY字で、先が上を向く', () => {
  const [a, b] = [Hi.HORN[0], Hi.HORN.at(-1)]; assert.ok(b[0] > a[0] * 2 && b[1] - a[1] > .25 && b[2] > a[2]);
  for (const m of [hi, lo]) { // 先端の列では、中央があいている
    m.root.updateMatrixWorld(true); const o = m.root.getObjectByName('head_shell'), p = o.geometry.attributes.position; let front = -9; for (let i = 0; i < p.count; i++) front = Math.max(front, p.getZ(i));
    let gap = 9, side = [0, 0]; for (let i = 0; i < p.count; i++) if (p.getZ(i) > front - .2) { gap = Math.min(gap, Math.abs(p.getX(i))); side[+(p.getX(i) > 0)]++; } assert.ok(gap > .15, `すき間 ${gap}`); assert.ok(side[0] && side[1]);
  }
});
test('ゴライアスオオツノハナムグリ: 後脚の脛節に毛の列がある', () => { for (const tag of ['mid_L', 'mid_R', 'hind_L', 'hind_R']) assert.ok(hi.root.getObjectByName('tibia_fringe_' + tag), tag); assert.ok(!hi.root.getObjectByName('tibia_fringe_fore_L')); });
