// models/*.glb を書き出す: npm install && npm run export
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { crc32, deflateSync } from 'node:zlib';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
globalThis.FileReader ??= class { // Node に無いので、exporter が使う分だけ補う
  async readAsArrayBuffer(b) { this.result = await b.arrayBuffer(); this.onloadend?.(); }
};
// テクスチャをPNGにするための最小限のキャンバス
const png = ({ data, width, height }) => {
  const chunk = (type, body) => { const b = Buffer.concat([Buffer.from(type), body]), n = Buffer.alloc(8); n.writeUInt32BE(body.length); n.writeUInt32BE(crc32(b), 4); return Buffer.concat([n.subarray(0, 4), b, n.subarray(4)]); };
  const head = Buffer.alloc(13); head.writeUInt32BE(width); head.writeUInt32BE(height, 4); head.set([8, 6, 0, 0, 0], 8);
  const rows = Array.from({ length: height }, (_, y) => Buffer.concat([Buffer.from([0]), Buffer.from(data.subarray(y * width * 4, (y + 1) * width * 4))]));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(Buffer.concat(rows))), chunk('IEND', Buffer.alloc(0))]);
};
globalThis.ImageData ??= class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
globalThis.OffscreenCanvas ??= class { getContext() { return { putImageData: d => { this.d = d; } }; } async convertToBlob() { return new Blob([png(this.d)], { type: 'image/png' }); } };
const require = createRequire(import.meta.url), load = name => require(`../models/${name}.js`);
const jobs = ['kabuto', 'nokogiri', 'ougon', 'golofa', 'hercules', 'nijiiro', 'caucasus', 'giraffa', 'elephas', 'miyama', 'goliath', 'palawan', 'gohon', 'tenaga', 'tarandus', 'metallifer', 'grant', 'sacer', 'neptune', 'okuwa'].flatMap(id => [[id, () => load(id + '3d').build(THREE)], [id + '-low', () => load(id + '3d').build(THREE, { detail: .55 })], [id + '-ps1', () => load(id + '-ps1').build(THREE)]]);
for (const [name, make] of jobs.filter(([n]) => !process.argv[2] || n.startsWith(process.argv[2]))) { // 引数で虫を絞れる
  const { root, animations } = make();
  root.traverse(o => o.geometry?.normalizeNormals());
  const glb = await new GLTFExporter().parseAsync(root, { binary: true, animations });
  writeFileSync(new URL(`../models/${name}.glb`, import.meta.url), Buffer.from(glb));
  let tri = 0; root.traverse(o => { if (o.isMesh) tri += (o.geometry.index || o.geometry.attributes.position).count / 3; });
  console.log(`${name}.glb ${(glb.byteLength / 1e6).toFixed(2)}MB, ${tri} triangles, clips: ${animations.map(a => a.name)}`);
}
