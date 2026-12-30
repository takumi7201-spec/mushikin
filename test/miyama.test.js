const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/miyama3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/miyama-ps1.js'));
const box = (m, n) => measure(m.root, n);
test('ミヤマクワガタ: 比率が写真の実測に合う', () => {
  for (const m of [hi, lo]) {
    const jaw = box(m, 'mandible_shell_L'), head = box(m, 'head_shell'), pro = box(m, 'pronotum'), wing = box(m, 'elytron_shell_L'), all = jaw.max.z - wing.min.z, w = wing.max.x * 2;
    assert.ok(all > 6.4 && all < 7.1, `全長 ${all}`); assert.ok(all / w > 3.2 && all / w < 3.6, `全長/上翅幅 ${all / w}`); // 写真2枚で3.31と3.54
    assert.ok(head.max.x / wing.max.x > .88 && head.max.x / wing.max.x < 1, `頭/上翅 ${head.max.x / wing.max.x}`); assert.ok(pro.max.x < head.max.x, '前胸は頭より狭い');
    assert.ok(jaw.max.x > wing.max.x * 1.3, '大アゴは上翅より外へ張り出す');
  }
});
test('ミヤマクワガタ: 耳状突起は頭の後ろの両すみにあり、中央より高い', () => {
  for (const m of [hi, lo]) {
    m.root.updateMatrixWorld(true); const o = m.root.getObjectByName('head_shell'), p = o.geometry.attributes.position; let ear = [-9, -9], mid = -9;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i) + Hi.spec.HEAD[2]; if (z > 1.5) continue; if (x > .4) ear[0] = Math.max(ear[0], y); else if (x < -.4) ear[1] = Math.max(ear[1], y); if (Math.abs(x) < .12) mid = Math.max(mid, y); }
    assert.ok(Math.min(...ear) > mid + .18, `${ear} / ${mid}`); assert.ok(Math.abs(ear[0] - ear[1]) < .03);
  }
});
test('ミヤマクワガタ: 大アゴは先が二又で、はさんでも左右が重ならない', () => {
  const [a, b] = Hi.TEETH[0], tip = Hi.JAWLINE.at(-1); assert.ok(tip[2] - b[2] > .25 && b[0] < tip[0] && a[0] - b[0] > .3);
  for (const m of [hi, lo]) { for (let i = 0; i <= 40; i++) { m.pose('lift', i / 40); assert.ok(box(m, 'mandible_shell_L').min.x > 0, `${i}`); } m.pose('rest', 0); }
});
