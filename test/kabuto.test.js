const test = require('node:test'), assert = require('node:assert');
const { hi, measure } = require('../tools/check-model.js')(require('../models/kabuto3d.js'), require('../models/kabuto-ps1.js'));
test('カブトムシ: 頭角は体長の1/3〜2/3', () => {
  const horn = measure(hi.root, 'head_shell').max, tail = measure(hi.root, 'abdomen').min.z, front = 2.88;
  const ratio = Math.hypot(horn.z - front, horn.y - 1) / (front - tail);
  assert.ok(ratio > 1 / 3 && ratio < 2 / 3, String(ratio));
});
