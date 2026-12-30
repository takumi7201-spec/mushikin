const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { CARDS, ARTS, STATS, ITEMS, LIFE } = require('../cards/data.js'), SIZES = require('../cards/sizes.js'), { measure, FILES } = require('../tools/measure.cjs');

test('札の寸法は今のモデルから測った値と同じ', () => {
  assert.deepStrictEqual(CARDS.map(c => c.id).sort(), Object.keys(FILES).sort());
  for (const { id } of CARDS) {
    const now = measure(id);
    for (const [k] of ITEMS) assert.ok(Math.abs(now[k] - SIZES[id][k]) < .051, `${id} ${k}: 札 ${SIZES[id][k]} / モデル ${now[k]}(tools/render-cards.cjs art を実行し直す)`);
    assert.ok(now.weapon < now.length && now.height < now.length, id);
  }
});
test('札の全長は、モデルの説明にある大きさと合う', () => {
  for (const { id } of CARDS) {
    const text = require(`../models/${FILES[id]}.js`).spec.size; if (/除く/.test(text)) continue;
    const cm = +text.match(/約([\d.]+)cm/)[1]; assert.ok(Math.abs(SIZES[id].length - cm) < cm * .05, `${id} ${SIZES[id].length} / ${cm}`);
  }
});
test('名前と説明が札に収まる長さ', () => {
  for (const c of CARDS) { assert.ok(c.name.length <= 2 && c.name.every((n, i) => n.length <= (i ? 9 : 6)), c.id); // 2行目は faces.js が9文字まで縮める
    assert.ok(c.fact.length <= 44, `${c.id} ${c.fact.length}`); assert.ok(Math.min(3.7 * c.name.join('').length, 31) + [...c.from].reduce((a, q) => a + (q < '~' ? .5 : 1), 0) * 2.3 <= 57.4, `${c.id} 裏の1行目`); }
});
test('絵がそろい、裏の絵は実物大の窓と同じ縦横比', () => {
  const size = f => { const b = fs.readFileSync(path.join(__dirname, '../cards', f)); let i = 2; while (b[i + 1] < 0xc0 || b[i + 1] > 0xc2) i += 2 + b.readUInt16BE(i + 2); return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; }; // JPEGの大きさ
  for (const { id } of CARDS) { assert.deepStrictEqual(size(`${id}.jpg`), [1260, 1760]); assert.deepStrictEqual(size(`${id}-life.jpg`), [LIFE.w * LIFE.px, LIFE.h * LIFE.px]); }
  for (const { id } of ARTS) assert.deepStrictEqual(size(`waza/${id}.jpg`), [945, 930]);
});
test('虫カードの数はゲージに収まり、技カードの説明は4行まで', () => {
  const top = { life: 105, goo: 30, choki: 30, par: 30 }; for (const c of CARDS) for (const [k] of STATS) assert.ok(c.stat[k] > 0 && c.stat[k] <= top[k], c.id + k);
  const { LIST } = require('../waza.js'); for (const { id } of ARTS) { const s = LIST.find(w => w.id === id).text; let n = 0; for (let i = 0; i < s.length; n++) { i += 13; while (i < s.length && '、。'.includes(s[i])) i++; } assert.ok(n <= 4, `${id} ${n}行`); }
});
