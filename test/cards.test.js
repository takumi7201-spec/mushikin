const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { CARDS, ARTS, STATS, ITEMS, LIFE, RANKS, RARE } = require('../cards/data.js'), SIZES = require('../cards/sizes.js'), { measure, FILES } = require('../tools/measure.cjs');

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
test('レアリティ: 絵柄だけを変え、奥の絵と透明な虫の絵がそろう', () => {
  const head = f => fs.readFileSync(path.join(__dirname, '../cards', f)), jpg = b => { let i = 2; while (b[i + 1] < 0xc0 || b[i + 1] > 0xc2) i += 2 + b.readUInt16BE(i + 2); return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; };
  const studio = fs.readFileSync(path.join(__dirname, '../tools/rare-studio.js'), 'utf8'), pad = +studio.match(/PAD = ([\d.]+)/)[1], css = fs.readFileSync(path.join(__dirname, '../cards/faces.css'), 'utf8');
  assert.deepStrictEqual(RANKS.map(r => r[0]), ['n', 'r', 'sr', 'ep']);
  for (const [id, set] of Object.entries(RARE)) {
    assert.ok(CARDS.some(c => c.id === id), id); assert.deepStrictEqual(Object.keys(set), ['r', 'sr', 'ep']);
    for (const [rank, x] of Object.entries(set)) {
      assert.ok(!('stat' in x), '強さは変えない'); assert.match(studio, new RegExp(`function ${x.scene}\\(`)); 
      if (x.frames) { // ドット絵は可逆の webp(VP8L: 幅と高さは1引いた14bitずつ)。コマの広さは CSS と合う
        const dot = f => { const b = head(`${id}-ep${f}.webp`), at = b.indexOf('VP8L') + 9; assert.ok(at > 8, '可逆'); const n = b.readUInt32LE(at); return [(n & 0x3fff) + 1, (n >>> 14 & 0x3fff) + 1]; }, [w, h] = [252, 352], [rw, rh] = dot('-reel');
        assert.deepStrictEqual(jpg(head(`${id}-${rank}.jpg`)), [1260, 1760]); assert.equal(x.art.frames, x.frames); assert.equal(rw % x.frames, 0); const size = css.match(/\.reel\{left:-([\d.]+)%;top:-([\d.]+)%;width:([\d.]+)%;height:([\d.]+)%/).slice(1).map(Number), cw = rw / x.frames;
        [(cw / w - 1) * 50, (rh / h - 1) * 50, cw / w * 100, rh / h * 100].forEach((v, i) => assert.ok(Math.abs(v - size[i]) < .002, `${v} ${size[i]}`)); assert.ok(fs.existsSync(path.join(__dirname, '../models', FILES[id].replace('3d', '-ps1') + '.js'))); continue;
      }
      assert.deepStrictEqual(jpg(head(`${id}-${rank}.jpg`)), [1260, 1760]);
      for (const [f, k] of [[`${id}-${rank}.webp`, 1], ...(x.fx ? [[`${id}-${rank}-fx.webp`, .7], [`${id}-${rank}-arc.webp`, 1]] : [])]) { const b = head(f); assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 16), 'RIFFWEBPVP8X'); assert.ok(b[20] & 16, '背景が透明'); // VP8X: 幅と高さは1引いた24bit
      assert.deepStrictEqual([b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1], [1260, 1760].map(n => Math.floor(Math.round(n * (1 + 2 * pad)) * k))); }
    }
  }
  assert.ok(css.includes(`left:-${pad * 100}%;top:-${pad * 100}%;width:${100 + pad * 200}%`), '虫の層の重ね方が、描いた広さと合う');
});
