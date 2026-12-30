const test = require('node:test'), assert = require('node:assert');
const THREE = require('../node_modules/three/build/three.cjs'), Kabuto3D = require('../models/kabuto3d.js');
const { root, animations, pose } = Kabuto3D.build(THREE, { detail: .55 });
const box = o => { root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o, true); };

test('座標に異常値がなく、面は外向き', () => {
  const a = new THREE.Vector3(), b = a.clone(), c = a.clone(), n = a.clone();
  root.traverse(o => {
    if (!o.isMesh || o.material.name === 'hair') return;
    const { position: p, normal } = o.geometry.attributes, ix = o.geometry.index; let bad = 0;
    for (const v of p.array) if (!Number.isFinite(v)) assert.fail(o.name);
    for (let i = 0; i < ix.count; i += 3) {
      a.fromBufferAttribute(p, ix.getX(i)); b.fromBufferAttribute(p, ix.getX(i + 1)); c.fromBufferAttribute(p, ix.getX(i + 2)); n.fromBufferAttribute(normal, ix.getX(i));
      if (b.sub(a).cross(c.sub(a)).normalize().dot(n) < -.3) bad++;
    }
    assert.ok(bad / (ix.count / 3) < .02, `${o.name}: ${bad}`);
  });
  // 上翅の体積が正なら、殻が裏返っていない
  for (const s of ['L', 'R']) {
    const g = root.getObjectByName('elytron_shell_' + s).geometry, p = g.attributes.position; let v = 0;
    for (let i = 0; i < g.index.count; i += 3) { a.fromBufferAttribute(p, g.index.getX(i)); b.fromBufferAttribute(p, g.index.getX(i + 1)); c.fromBufferAttribute(p, g.index.getX(i + 2)); v += a.dot(b.cross(c)); }
    assert.ok(v > 0, s);
  }
});
test('頭角は体長の1/3〜2/3', () => {
  pose('rest', 0);
  const horn = box(root.getObjectByName('head_shell')).max, tail = box(root.getObjectByName('abdomen')).min.z, front = 2.88;
  const ratio = Math.hypot(horn.z - front, horn.y - 1) / (front - tail);
  assert.ok(ratio > 1 / 3 && ratio < 2 / 3, String(ratio));
});
test('歩行中、接地した足は床に沿う。どの動きも床に潜らない', () => {
  for (const name of ['idle', 'walk', 'lift']) for (let i = 0; i < 12; i++) {
    pose(name, i / 12); const low = box(root).min.y;
    assert.ok(low > -.12 && low < .1, `${name} ${i}: ${low}`);
  }
});
test('動きは始点と終点がつながる', () => {
  for (const c of animations) for (const t of c.tracks) {
    const n = t.getValueSize(), v = t.values, end = v.length - n; let d = 0, e = 0;
    for (let i = 0; i < n; i++) { d = Math.max(d, Math.abs(v[i] - v[end + i])); e = Math.max(e, Math.abs(v[i] + v[end + i])); }
    assert.ok(Math.min(d, e) < .02, c.name + t.name);
  }
});
