const test = require('node:test'), assert = require('node:assert');
const THREE = require('../node_modules/three/build/three.cjs'), PS1 = require('../models/kabuto-ps1.js');
const { root, animations, pose } = PS1.build(THREE);

test('700三角形以下、テクスチャは16色以下', () => {
  let n = 0; root.traverse(o => { if (o.isMesh) n += o.geometry.attributes.position.count / 3; });
  const px = PS1.atlas(), used = new Set(); for (let i = 0; i < px.length; i += 4) if (px[i + 3]) used.add(px.slice(i, i + 3).join());
  assert.ok(n <= 700, String(n)); assert.ok(used.size <= 16, String(used.size));
});
test('座標・法線・UVが正常', () => {
  root.traverse(o => {
    if (!o.isMesh) return; const { position, normal, uv } = o.geometry.attributes;
    for (const v of [...position.array, ...normal.array]) assert.ok(Number.isFinite(v), o.name);
    for (const v of uv.array) assert.ok(v >= 0 && v <= 1, o.name);
    for (let i = 0; i < normal.count; i++) assert.ok(Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1) < 1e-3, o.name);
  });
});
test('共用アニメーションの対象ノードがそろい、床に潜らない', () => {
  for (const c of animations) for (const t of c.tracks) assert.ok(root.getObjectByName(t.name.split('.')[0]), t.name);
  for (const name of ['idle', 'walk', 'lift']) for (let i = 0; i < 12; i++) {
    pose(name, i / 12); root.updateMatrixWorld(true); const low = new THREE.Box3().setFromObject(root, true).min.y;
    assert.ok(low > -.12 && low < .15, `${name} ${i}: ${low}`);
  }
});
