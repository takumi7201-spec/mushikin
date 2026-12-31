// 札の絵を描く(ブラウザ側)。render-cards.cjs が Chromium の中で読み込む
const CardStudio = (() => {
  const SPECS = { kabuto: () => Kabuto3D, noko: () => Nokogiri3D, ougon: () => Ougon3D, golofa: () => Golofa3D, hercules: () => Hercules3D, niji: () => Nijiiro3D, caucasus: () => Caucasus3D, giraffa: () => Giraffa3D, elephas: () => Elephas3D, miyama: () => Miyama3D, goliath: () => Goliath3D, palawan: () => Palawan3D, gohon: () => Gohon3D, tenaga: () => Tenaga3D, tarandus: () => Tarandus3D, metallifer: () => Metallifer3D, grant: () => Grant3D, sacer: () => Sacer3D, neptune: () => Neptune3D, okuwa: () => Okuwa3D };
  const LAMPS = [[-4, 9, 3, 7, .1, 5, 9], [9, 4, -3, .1, 5, 6, 4], [0, 3, 10, 8, 3, .1, 2], [0, -6, 0, 20, .1, 20, 1.1]]; // 観察ページと同じ照明
  let gl; const made = {};
  const scene = (id, detail) => made[id] ??= (() => {
    gl ??= Object.assign(new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), { toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const model = SPECS[id]().build(THREE, { detail }), page = model.spec.page || {}, s = new THREE.Scene(), env = new THREE.Scene(); s.add(model.root);
    env.background = new THREE.Color(...(page.sky || [.42, .34, .2]));
    for (const [x, y, z, w, h, d, i] of page.lamps || LAMPS) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * .95, i * .82) })); m.position.set(x, y, z); env.add(m); }
    s.environment = new THREE.PMREMGenerator(gl).fromScene(env, .03).texture;
    const sun = new THREE.DirectionalLight('#fff0d6', 2.6); sun.position.set(-4, 10, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow, { bias: -.0004, normalBias: .02, radius: 5 }); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); s.add(sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    const rim = new THREE.DirectionalLight('#fff', 0); s.add(rim); // 表だけで使う、後ろからの縁の光
    return { model, scene: s, floor, rim };
  })();
  const shoot = (s, camera, w, h) => { gl.setPixelRatio(1); gl.setSize(w, h, false); gl.render(s.scene, camera); const c = canvas(w, h); c.g.drawImage(gl.domElement, 0, 0); return c; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.g = c.getContext('2d'); return c; };
  const points = (root, test, every, f) => { const v = new THREE.Vector3(); root.updateMatrixWorld(true); root.traverse(o => { if (!o.isMesh || !test(o.name)) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += every) f(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld), o.name); }); };
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // 表の虫: 体(脚を除く)が rect [左, 上, 右, 下](札の割合)にちょうど入るよう、写した後の像を拡大して寄せる
  function hero(id, { t, clip = 'lift', az, pol, near = 1, fov = 62, roll = 0, rect }, { deep, rim }, w, h, detail) {
    const s = scene(id, detail), { model } = s, cam = new THREE.PerspectiveCamera(fov, w / h, .05, 200), at = new THREE.Vector3(...model.spec.view.target);
    model.root.scale.setScalar(1); model.pose(clip, t); s.floor.material.color.set(deep); s.floor.material.opacity = .62;
    s.rim.intensity = 6; s.rim.color.set(rim); s.rim.position.setFromSphericalCoords(12, 1.05, az + Math.PI + .5);
    cam.position.setFromSphericalCoords(model.spec.view.dist * .3 * near, pol, az).add(at); cam.lookAt(at); cam.rotateZ(roll); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const b = new THREE.Box2(), eye = new THREE.Vector3(), tip = new THREE.Vector3(); let n = 0, far = 0;
    const arms = model.spec.arms ? /^tibia_shell_fore/ : /^$/; // 前脚で戦う虫は、腕も枠に収める
    points(model.root, k => arms.test(k) || !/femur|tibia|tarsus|hair|fringe|antenna/.test(k), 5, p => b.expandByPoint(p.project(cam)));
    points(model.root, k => /^eye/.test(k), 1, p => { eye.add(p); n++; }); eye.divideScalar(n);
    const weapon = model.spec.arms ? /^tibia_shell_fore_L/ : id === 'kabuto' ? /^head_shell/ : /mandible|cephalic_horn/; points(model.root, k => weapon.test(k), 3, p => { const d = p.distanceTo(eye); if (d > far) { far = d; tip.copy(p); } });
    const [l, u, r, d] = rect, X = [l * 2 - 1, r * 2 - 1], Y = [1 - d * 2, 1 - u * 2], k = Math.min((X[1] - X[0]) / (b.max.x - b.min.x), (Y[1] - Y[0]) / (b.max.y - b.min.y));
    const fit = new THREE.Matrix4().set(k, 0, 0, (X[0] + X[1]) / 2 - k * (b.min.x + b.max.x) / 2, 0, k, 0, (Y[0] + Y[1]) / 2 - k * (b.min.y + b.max.y) / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    cam.projectionMatrix.premultiply(fit); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const at2 = p => { p.project(cam); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; };
    const all = shoot(s, cam, w, h); s.floor.visible = false; const bug = shoot(s, cam, w, h); s.floor.visible = true;
    return { all, bug, eye: at2(eye), tip: at2(tip) };
  }

  // 背景: 中心から外へ広がる光と集中線
  function burst(g, w, h, [x, y], { glow, main, deep, rainbow }, rnd, strength = 1) {
    const R = Math.hypot(w, h), ray = (a, half, r0, r1, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a - half) * r1, y + Math.sin(a - half) * r1); g.lineTo(x + Math.cos(a + half) * r1, y + Math.sin(a + half) * r1); g.fill(); };
    const sky = g.createRadialGradient(x, y, 0, x, y, R * .8); [[0, '#ffffff'], [.1, glow], [.42, main], [1, deep]].forEach(q => sky.addColorStop(...q)); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    if (rainbow) { const c = g.createConicGradient(.4, x, y); for (let i = 0; i <= 12; i++) c.addColorStop(i / 12, `hsl(${i * 60 % 360} 95% 55%)`); g.globalCompositeOperation = 'hard-light'; g.globalAlpha = .75; g.fillStyle = c; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; const q = g.createRadialGradient(x, y, 0, x, y, R * .36); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    g.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 26; i++) { g.globalAlpha = .9 * strength; ray((i + rnd() * .5) / 26 * Math.PI * 2, .05 + rnd() * .05, 0, R, '#ffffff'); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 150; i++) { g.globalAlpha = (.25 + rnd() * .5) * strength; ray(rnd() * Math.PI * 2, .003 + rnd() * .011, R * (.26 + rnd() * .3), R, i % 3 ? deep : glow); }
    g.globalAlpha = 1;
  }
  const frame = (g, w, h, light, dark) => { // 角を落とした金属の枠。虫は枠の手前に出る
    const m = w * .024, k = w * .07, path = o => { const a = m + o, b = w - a, c = h - a; g.beginPath(); [[a + k, a], [b, a], [b, c - k], [b - k, c], [a, c], [a, a + k]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    const metal = g.createLinearGradient(0, 0, w, h); [[0, '#ffffff'], [.18, light], [.34, dark], [.5, '#ffffff'], [.62, light], [.8, dark], [1, '#ffffff']].forEach(q => metal.addColorStop(...q));
    g.lineJoin = 'miter'; for (const [c, t] of [['#000000b0', .024], [metal, .015]]) { g.strokeStyle = c; g.lineWidth = w * t; path(0); g.stroke(); }
  };
  const drop = (g, x, y, r, a, stretch) => { // 樹液のしずく
    g.save(); g.translate(x, y); g.rotate(a); g.scale(stretch, 1); const q = g.createRadialGradient(-r * .2, -r * .3, r * .1, 0, 0, r); [[0, '#fff3b0'], [.35, '#ffb51f'], [.85, '#b34700'], [1, '#6e2200']].forEach(p => q.addColorStop(...p));
    g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#ffffffd0'; g.beginPath(); g.ellipse(-r * .3, -r * .42, r * .28, r * .16, -.4, 0, 7); g.fill(); g.restore();
  };
  const chip = (g, x, y, r, a, rnd) => { g.save(); g.translate(x, y); g.rotate(a); const p = [[-1, -.25 - rnd() * .2], [.1, -.5 * rnd() - .15], [1, .05], [.2, .4 * rnd() + .1], [-.8, .3]].map(q => q.map(v => v * r)), draw = (o, c) => { g.fillStyle = c; g.beginPath(); p.forEach(([u, v], i) => i ? g.lineTo(u, v + o) : g.moveTo(u, v + o)); g.fill(); }; draw(r * .16, '#2b1006'); draw(0, '#a8662c'); g.restore(); }; // 樹皮のかけら

  function front(card, w, h, detail) {
    const c = canvas(w, h), { g } = c, rnd = dice(card.seed), { all, bug, eye, tip } = hero(card.id, card.art, card, w, h, detail), from = [eye[0] * .6 + tip[0] * .4, eye[1] * .6 + tip[1] * .4];
    burst(g, w, h, from, card, rnd); frame(g, w, h, card.metal[0], card.metal[1]);
    const fly = (n, near) => { for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, d = w * (near ? .5 + rnd() * .35 : .2 + rnd() * .55), x = from[0] + Math.cos(a) * d, y = from[1] + Math.sin(a) * d * 1.2, r = w * (near ? .012 + rnd() * .017 : .004 + rnd() * .011); if (y > h * .74) continue; i % 3 ? drop(g, x, y, r, a, 1.2 + rnd() * .9) : chip(g, x, y, r * 1.9, a + rnd(), rnd); } };
    fly(46, false); g.drawImage(all, 0, 0);
    const edge = canvas(w, h); edge.g.drawImage(bug, 0, 0); edge.g.globalCompositeOperation = 'source-in'; edge.g.fillStyle = '#fff'; edge.g.fillRect(0, 0, w, h);
    g.save(); g.shadowColor = card.glow; g.shadowBlur = w * .035; g.drawImage(edge, 0, 0); g.restore(); // 縁の光と白いふちどり
    for (let i = 0; i < 20; i++) g.drawImage(edge, Math.cos(i / 20 * Math.PI * 2) * w * .0042, Math.sin(i / 20 * Math.PI * 2) * w * .0042);
    g.drawImage(bug, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(...tip); const f = g.createRadialGradient(0, 0, 0, 0, 0, w * .2); [[0, '#ffffff'], [.12, '#fff2c0d0'], [.4, '#ff9a2050'], [1, '#ff600000']].forEach(q => f.addColorStop(...q)); g.fillStyle = f; g.beginPath(); // 武器の先の衝撃
    for (let i = 0; i < 22; i++) { const r = w * (i % 2 ? .035 : .08 + rnd() * .12), a = i / 22 * Math.PI * 2 + .2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
    fly(16, true);
    const foot = g.createLinearGradient(0, h * .56, 0, h * .8); foot.addColorStop(0, card.deep + '00'); foot.addColorStop(1, card.deep + 'e6'); g.save(); g.beginPath(); const m = w * .032; g.rect(m, h * .5, w - m * 2, h * .5 - m); g.fillStyle = foot; g.fill(); g.restore();
    return c;
  }

  // 裏: 真上からの実物大。w×h ミリの窓に、1ミリ px 画素で写す。長い虫は角の先を上端にそろえ、下をはみ出させる
  function back(card, { w, h, px, top }, detail) {
    const s = scene(card.id, detail), { model } = s, real = model.spec.scale || 1; model.root.scale.setScalar(real); model.pose('rest', 0); s.floor.material.color.set(card.deep); s.floor.material.opacity = .4; s.rim.intensity = 0;
    const b = new THREE.Box3(); points(model.root, k => !/femur|tibia|tarsus|antenna|palp|hair|fringe/.test(k), 3, p => b.expandByPoint(p));
    const len = (b.max.z - b.min.z) * 10, z = len < h - 1.4 ? (b.max.z + b.min.z) / 2 : b.max.z + top / 10 - h / 20; // 窓の中央に来る位置(cm)
    const cam = new THREE.OrthographicCamera(-w / 20, w / 20, h / 20, -h / 20, .1, 60); cam.up.set(0, 0, 1); cam.position.set(0, 30, z); cam.lookAt(0, 0, z); cam.updateMatrixWorld();
    const W = w * px, H = h * px, c = canvas(W, H), { g } = c; burst(g, W, H, [W / 2, H * .45], card, dice(card.seed), .35);
    for (let i = 5; i < Math.max(w, h); i += 5) { g.fillStyle = i % 10 ? '#ffffff30' : '#ffffff80'; const t = i % 10 ? 2 : 3; g.fillRect(0, i * px - t / 2, W, t); } // 5mmごとの横線
    g.drawImage(shoot(s, cam, W, H), 0, 0); return c;
  }
  return { SPECS, hero, front, back };
})();
