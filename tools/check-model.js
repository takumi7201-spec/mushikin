// どの虫のモデルにも共通する検査。test/ から呼ぶ
const test = require('node:test'), assert = require('node:assert');
const THREE = require('../node_modules/three/build/three.cjs'), Kit = require('../models/kit-ps1.js');
const measure = (root, name) => { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(name ? root.getObjectByName(name) : root, true); };
const v = () => new THREE.Vector3();
function triangles(mesh, fn) {
  const { position: p, normal: n } = mesh.geometry.attributes, ix = mesh.geometry.index, count = ix ? ix.count : p.count, at = i => ix ? ix.getX(i) : i;
  for (let i = 0; i < count; i += 3) fn(v().fromBufferAttribute(p, at(i)), v().fromBufferAttribute(p, at(i + 1)), v().fromBufferAttribute(p, at(i + 2)), v().fromBufferAttribute(n, at(i)));
  return count / 3;
}
module.exports = (Hi, PS1) => {
  const hi = Hi.build(THREE, { detail: .55 }), lo = PS1.build(THREE);
  test(`${Hi.spec.name}: 座標が正常で、面は外向き`, () => {
    for (const { root } of [hi, lo]) root.traverse(o => {
      if (!o.isMesh || o.material.name === 'hair') return; let bad = 0;
      for (const a of Object.values(o.geometry.attributes)) for (const x of a.array) if (!Number.isFinite(x)) assert.fail(o.name);
      const n = triangles(o, (a, b, c, m) => { if (b.sub(a).cross(c.sub(a)).normalize().dot(m) < -.3) bad++; });
      assert.ok(bad / n < .02, `${o.name}: ${bad}/${n}`);
    });
    for (const s of ['L', 'R']) { let vol = 0; triangles(hi.root.getObjectByName('elytron_shell_' + s), (a, b, c) => { vol += a.dot(b.cross(c)); }); assert.ok(vol > 0, '上翅が裏返り: ' + s); }
  });
  test(`${Hi.spec.name}: メッシュに穴がない`, () => {
    hi.root.traverse(o => { // 上翅は付け根と翅端が開いた殻、複眼は継ぎ目のある球なので除く
      if (!o.isMesh || /hair|eye/.test(o.material.name) || /elytron/.test(o.name)) return;
      const ix = o.geometry.index.array, edges = new Map(); let open = 0;
      for (let i = 0; i < ix.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const p = ix[i + a], q = ix[i + b], k = p < q ? p + '_' + q : q + '_' + p; edges.set(k, (edges.get(k) || 0) + 1); }
      for (const n of edges.values()) if (n === 1) open++;
      assert.equal(open, 0, `${o.name}: 開いた辺 ${open}`);
    });
  });
  test(`${Hi.spec.name}: 目・触角・口ひげ・大アゴが頭から離れていない`, () => {
    hi.root.updateMatrixWorld(true);
    const points = o => { const p = o.geometry.attributes.position; return Array.from({ length: p.count }, (_, i) => v().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); }, size = Hi.spec.scale || 1;
    const skull = points(hi.root.getObjectByName('head_shell')); let seen = 0;
    hi.root.traverse(o => {
      if (!o.isMesh || !/^(eye|canthus|antenna_shell|palp|mandible_shell)_[LR]$/.test(o.name)) return; seen++;
      const own = points(o), box = new THREE.Box3().setFromPoints(own).expandByScalar(.05 * size), near = skull.filter(p => box.containsPoint(p)); let d = Infinity;
      for (const p of near) for (const q of own) d = Math.min(d, p.distanceTo(q));
      assert.ok(d / size < .03, `${o.name}: 頭まで ${(d / size).toFixed(3)}`);
    });
    assert.ok(seen >= 6, '顔の部品: ' + seen);
  });
  test(`${Hi.spec.name}: ローポリ版は700三角形・16色以下、UVは0〜1`, () => {
    let n = 0; lo.root.traverse(o => { if (o.isMesh) { n += triangles(o, () => {}); for (const t of o.geometry.attributes.uv.array) assert.ok(t >= 0 && t <= 1, o.name); } });
    const px = Kit.atlas(PS1.PAINT), used = new Set(); for (let i = 0; i < px.length; i += 4) if (px[i + 3]) used.add(px.slice(i, i + 3).join());
    assert.ok(n <= 700, String(n)); assert.ok(used.size <= 16, String(used.size));
  });
  test(`${Hi.spec.name}: 動きは床に潜らず、始点と終点がつながる`, () => {
    for (const { root, pose, animations } of [hi, lo]) {
      for (const name of ['idle', 'walk', 'lift']) for (let i = 0; i < 16; i++) { pose(name, i / 16); const y = measure(root).min.y / (Hi.spec.scale || 1); assert.ok(y > -.12 && y < .15, `${name} ${i}: ${y}`); }
      for (const c of animations) for (const t of c.tracks) {
        assert.ok(root.getObjectByName(t.name.split('.')[0]), t.name);
        const n = t.getValueSize(), a = t.values, end = a.length - n; let d = 0, e = 0;
        for (let i = 0; i < n; i++) { d = Math.max(d, Math.abs(a[i] - a[end + i])); e = Math.max(e, Math.abs(a[i] + a[end + i])); }
        assert.ok(Math.min(d, e) < .02, c.name + t.name);
      }
      pose('rest', 0);
    }
  });
  return { hi, lo, measure };
};
