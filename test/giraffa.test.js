const test = require('node:test'), assert = require('node:assert');
const Hi = require('../models/giraffa3d.js'), { hi, lo, measure } = require('../tools/check-model.js')(Hi, require('../models/giraffa-ps1.js'));
const box = n => measure(hi.root, n), S = Hi.spec.scale;
test('ギラファノコギリクワガタ: 比率が写真の実測に合う', () => {
  const jaw = box('mandible_shell_L'), head = box('head_shell'), pro = box('pronotum'), wing = box('elytron_shell_L'), all = jaw.max.z - Math.min(wing.min.z, box('abdomen').min.z);
  assert.ok(all > 9.5 && all < 11.8, `全長 ${all}`); const near = (v, want, tol, what) => assert.ok(Math.abs(v / all - want) < tol, `${what} ${(v / all).toFixed(3)} / ${want}`);
  near(jaw.max.z - head.max.z + .1 * S, .4, .04, '大アゴ'); near(wing.max.x * 2, .265, .025, '上翅の幅'); near(wing.max.z - wing.min.z, .37, .03, '上翅の長さ'); near(pro.max.z - pro.min.z, .125, .025, '前胸');
  assert.ok(head.max.x / wing.max.x > .74 && head.max.x / wing.max.x < .9, `頭の幅 ${head.max.x / wing.max.x}`);
});
test('ギラファノコギリクワガタ: 大アゴは先が上を向き、はさんでも左右が重ならない', () => {
  const y = Hi.JAWLINE.map(p => p[1]), low = Math.min(...y); assert.ok(y[0] > low + .1 && y.at(-1) > low + .15);
  for (const m of [hi, lo]) { for (let i = 0; i <= 40; i++) { m.pose('lift', i / 40); assert.ok(measure(m.root, 'mandible_shell_L').min.x > 0, `${i}`); } m.pose('rest', 0); }
});
