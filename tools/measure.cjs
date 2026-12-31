// 札に載せる寸法(cm)を、静止した姿勢の3Dモデルから測る
const THREE = require('../node_modules/three/build/three.cjs');
const FILES = { kabuto: 'kabuto3d', noko: 'nokogiri3d', ougon: 'ougon3d', golofa: 'golofa3d', hercules: 'hercules3d', niji: 'nijiiro3d', caucasus: 'caucasus3d', giraffa: 'giraffa3d', elephas: 'elephas3d', miyama: 'miyama3d', goliath: 'goliath3d', palawan: 'palawan3d', gohon: 'gohon3d', tenaga: 'tenaga3d', tarandus: 'tarandus3d', metallifer: 'metallifer3d', grant: 'grant3d', sacer: 'sacer3d', neptune: 'neptune3d', okuwa: 'okuwa3d' };
function measure(id) {
  const model = require(`../models/${FILES[id]}.js`).build(THREE, { detail: .5 }), v = new THREE.Vector3(); model.root.updateMatrixWorld(true);
  const each = (test, f) => model.root.traverse(o => { if (!o.isMesh || !test(o.name)) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) f(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); });
  const box = test => { const b = new THREE.Box3(); each(test, p => b.expandByPoint(p)); return b; };
  const limb = /femur|tibia|tarsus|claw|antenna|palp|hair|brush|fringe/, body = box(n => !limb.test(n)), eye = box(n => /^eye/.test(n)).getCenter(new THREE.Vector3());
  let weapon = 0; const far = test => each(test, p => { weapon = Math.max(weapon, p.distanceTo(eye)); }); // 複眼の間から、角か大アゴの先まで
  far(n => /mandible|_horn/.test(n)); if (!weapon && !model.spec.arms) far(n => n === 'head_shell'); // カブトムシの頭角は頭と一体。前脚で戦う虫は0(札では「なし」)
  const { l1, l2, l3 } = model.rig.find(r => r.tag === 'fore_L'), cm = v => Math.round(v * 10) / 10;
  return { length: cm(body.max.z - body.min.z), weapon: cm(weapon), leg: cm((l1 + l2 + l3) * (model.spec.scale || 1)), height: cm(body.max.y) };
}
module.exports = { measure, FILES };
if (require.main === module) for (const id in FILES) console.log(id, measure(id));
