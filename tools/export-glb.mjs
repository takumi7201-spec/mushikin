// models/*.glb を書き出す: npm install && npm run export
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
globalThis.FileReader ??= class { // Node に無いので、exporter が使う分だけ補う
  async readAsArrayBuffer(b) { this.result = await b.arrayBuffer(); this.onloadend?.(); }
};
const Kabuto3D = createRequire(import.meta.url)('../models/kabuto3d.js');
for (const [name, detail] of [['kabuto', 1], ['kabuto-low', .55]]) { // low はゲーム用
  const { root, animations } = Kabuto3D.build(THREE, { detail });
  root.traverse(o => o.geometry?.normalizeNormals());
  const glb = await new GLTFExporter().parseAsync(root, { binary: true, animations });
  writeFileSync(new URL(`../models/${name}.glb`, import.meta.url), Buffer.from(glb));
  let tri = 0; root.traverse(o => { if (o.isMesh) tri += o.geometry.index.count / 3; });
  console.log(`${name}.glb ${(glb.byteLength / 1e6).toFixed(1)}MB, ${tri} triangles, clips: ${animations.map(a => a.name)}`);
}
