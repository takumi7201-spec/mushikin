// レアリティごとの絵を描く(ブラウザ側)。render-rare.cjs が Chromium の中で読み込む。
// 1枚につき、奥の絵(back)と、虫と手前の飛沫だけの絵(front、背景は透明)の2枚を返す。画面では、傾けると虫が浮いて見える
const RareStudio = (() => {
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const dice = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.g = c.getContext('2d'); return c; };
  let gl; const renderer = () => gl ??= (() => { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setPixelRatio(1); return r; })();
  const shoot = (scene, cam, w, h, over) => { const r = renderer(), W = Math.round(w * over), H = Math.round(h * over); r.setSize(W, H, false); r.setClearColor(0, 0); r.render(scene, cam); const c = canvas(w, h); c.g.imageSmoothingQuality = 'high'; c.g.drawImage(r.domElement, 0, 0, w, h); return c; };
  // 虫の層。ずらしても端が切れて見えないように、四方を札の PAD 倍だけ広く描く。描きこむ時の座標は札と同じ
  const PAD = .04, layer = (scene, cam, w, h, over) => { const k = 1 + 2 * PAD, was = cam.projectionMatrix.clone(); cam.projectionMatrix.premultiply(new THREE.Matrix4().makeScale(1 / k, 1 / k, 1)); const c = shoot(scene, cam, Math.round(w * k), Math.round(h * k), over); cam.projectionMatrix.copy(was); c.g.translate(w * PAD, h * PAD); return c; };
  const lay = (g, c, w, h) => g.drawImage(c, -w * PAD, -h * PAD, w * (1 + 2 * PAD), h * (1 + 2 * PAD));
  // まわりの光: 箱 [x, y, z, 幅, 高さ, 奥行き, 色, 強さ] を並べて映りこませる
  const surround = (sky, lamps) => { const env = new THREE.Scene(); env.background = C(sky); for (const [x, y, z, w, h, d, c, k] of lamps) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k) })); m.position.set(x, y, z); m.lookAt(0, 1, 0); env.add(m); } return new THREE.PMREMGenerator(renderer()).fromScene(env, .012).texture; };
  const spot = (scene, color, k, at, to = [0, 1, 0], shadow) => { const l = new THREE.DirectionalLight(color, k); l.position.set(...at); l.target.position.set(...to); scene.add(l, l.target); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(4096, 4096); Object.assign(l.shadow, { bias: -.0004, normalBias: .02, radius: 4 }); Object.assign(l.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 60 }); } return l; };
  // 好きな姿勢: 胴の傾きと、床から離す脚の [足首, 足先](胴に対する位置、左側で書く。右は左右を返す)
  function stance(model, { legs = {}, right = {}, wings = 0, ...m }) {
    const { spec, rig, elytra } = model, was = spec.lift; for (const l of rig) { const p = l.tag.endsWith('_R') ? right[l.id] || legs[l.id] : legs[l.id], s = Math.sign(l.H.x); l.air = p && p.map(q => V(q[0] * s, q[1], q[2])); }
    spec.lift = () => ({ air: 1, nod: 0, pitch: 0, y: 0, ...m }); model.pose('lift', 0); spec.lift = was;
    for (const [k, n] of [[1, 'L'], [-1, 'R']]) elytra[n].rotation.set(.62 * wings, -.98 * wings * k, -.42 * wings * k); model.root.updateMatrixWorld(true);
  }
  // 後ろばね: 前縁に太い脈が集まり、そこから枝分かれする。薄い膜で、少し波打つ
  function hindwing(rnd, look) {
    const { film, vein, glow } = look;
    const W = 2048, H = 1024, edge = canvas(W, H), art = canvas(W, H), L = 6.6, lead = u => .34 * Math.sin(Math.PI * Math.min(1, u * .9 + .06)), chord = u => (u < .5 ? mix(.95, 2.62, Math.sin(u / .5 * Math.PI / 2)) : .9 + 1.72 * (1 - ((u - .5) / .5) ** 2.2) ** .5);
    const X = u => u * W, Y = v => (.02 + .96 * v) * H, line = (g, pts, w0, w1) => { const c = new THREE.CatmullRomCurve3(pts.map(([u, v]) => V(X(u), Y(v), 0))), n = 90; for (let i = 0; i < n; i++) { const a = c.getPoint(i / n), b = c.getPoint((i + 1) / n); g.lineWidth = mix(w0, w1, i / n); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } };
    const veins = [[[[0, .05], [.3, .03], [.56, .03], [.8, .05], [.97, .3]], 26, 8], [[[0, .13], [.3, .1], [.56, .08], [.62, .06]], 22, 12], [[[0, .2], [.25, .2], [.5, .17], [.6, .1]], 17, 9], [[[.56, .06], [.7, .14], [.84, .26], [.93, .46]], 12, 4], [[[.58, .1], [.7, .27], [.8, .48], [.84, .74]], 11, 4], [[[.5, .17], [.6, .38], [.68, .64], [.7, .96]], 12, 4], [[[.02, .26], [.24, .38], [.44, .56], [.57, .98]], 14, 4], [[[.24, .38], [.36, .6], [.44, .8], [.46, .99]], 10, 4], [[[.02, .34], [.16, .54], [.28, .78], [.33, .99]], 12, 4], [[[.02, .44], [.1, .66], [.17, .86], [.2, .98]], 10, 4], [[[.36, .19], [.4, .34], [.44, .56]], 8, 6], [[[.62, .07], [.63, .22], [.6, .38]], 7, 5]];
    for (const [c, k] of [[art, 1], [edge, 0]]) { const g = c.g; g.lineCap = 'round'; g.fillStyle = k ? film : glow; g.fillRect(0, 0, W, H); if (k) { g.globalAlpha = .1; for (let i = 0; i < 900; i++) { g.strokeStyle = i % 2 ? '#fff' : vein; g.lineWidth = 1 + rnd() * 2; const x = rnd() * W, y = rnd() * H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + 20 * rnd(), x + 60 + rnd() * 90, y + (rnd() - .3) * 90); g.stroke(); } g.globalAlpha = 1; } g.strokeStyle = k ? vein : '#000'; for (const [p, a, b] of veins) line(g, p, a, b); }
    const alpha = canvas(W, H), ag = alpha.g; ag.fillStyle = '#9c9c9c'; ag.fillRect(0, 0, W, H); ag.lineCap = 'round'; ag.strokeStyle = '#fff'; for (const [p, a, b] of veins) line(ag, p, a, b);
    const tex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = c === alpha ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t; };
    const nu = 110, nv = 34, P = [], U = [], I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = i / nu, u = 1 - (1 - q) ** 1.6, v = j / nv, tip = Math.max(0, (u - .7) / .3), z = lead(u) - mix(.9 * (1 - Math.sqrt(1 - Math.min(1, tip * tip))), chord(Math.min(u, 1)), v); P.push(u * L, .34 * Math.sin(u * 2.4) - .42 * v * v * (.4 + u) + .055 * Math.sin(v * 17 + u * 5) * v + .05 * Math.sin(u * 13 + v * 4) * v, z); U.push(u, 1 - (.02 + .96 * v)); if (i && j) { const q = i * (nv + 1) + j; I.push(q - nv - 2, q - nv - 1, q - 1, q - 1, q - nv - 1, q); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    return [g, new THREE.MeshPhysicalMaterial({ map: tex(art), alphaMap: tex(alpha), emissiveMap: tex(edge), emissive: '#fff', emissiveIntensity: look.shine ?? .85, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .28, clearcoat: .6, clearcoatRoughness: .2, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 520] })];
  }
  const addWings = (model, look, rnd, { yaw, up, twist, beat = 0 }) => { const [g, solid] = hindwing(rnd, look); for (const [d, o] of beat ? [[0, 1], [-1, .34], [-2, .16], [1, .3]] : [[0, 1]]) for (const [s, n] of [[1, 'L'], [-1, 'R']]) { const m = Object.assign(solid.clone(), { opacity: o * (look.alpha ?? 1) }); const w = new THREE.Group(), q = new THREE.Mesh(g, m); w.name = 'hindwing_' + n; w.position.copy(model.elytra[n].position).add(V(-.1 * s, -.16, -.15)); w.scale.x = s; q.rotation.set(twist, yaw, up + d * beat, 'ZYX'); w.add(q); model.body.add(w); } };
  // 明るい所をにじませる
  const bloom = (c, r, k, cut = 1.6) => { const w = c.width, h = c.height, q = canvas(w / 4, h / 4); q.g.filter = `brightness(${.62}) contrast(${cut * 2.4})`; q.g.drawImage(c, 0, 0, w / 4, h / 4); for (const [f, a] of [[r, k], [r * 3, k * .6]]) { c.g.save(); c.g.globalCompositeOperation = 'lighter'; c.g.globalAlpha = a; c.g.filter = `blur(${f * w}px)`; c.g.drawImage(q, 0, 0, w, h); c.g.restore(); } return c; };
  const silhouette = (c, color) => { const e = canvas(c.width, c.height); e.g.drawImage(c, 0, 0); e.g.globalCompositeOperation = 'source-in'; e.g.fillStyle = color; e.g.fillRect(0, 0, c.width, c.height); return e; };
  const camera = ({ at, az, pol, dist, fov, roll = 0, shift = [0, 0] }, w, h) => { const c = new THREE.PerspectiveCamera(fov, w / h, .05, 400), t = V(...at); c.position.setFromSphericalCoords(dist, pol, az).add(t); c.lookAt(t); c.rotateZ(roll); c.updateMatrixWorld(); c.updateProjectionMatrix(); c.projectionMatrix.premultiply(new THREE.Matrix4().makeTranslation(shift[0], shift[1], 0)); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); return c; };
  const seen = (cam, p, w, h) => { const q = p.clone().project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
  const face = (s, cam, color, k, x = -3, y = 3) => spot(s, color, k, V(x, y, 0).applyQuaternion(cam.quaternion).add(cam.position).toArray(), [0, 1.6, 1.5]);
  const polish = (model, o) => model.root.traverse(m => { if (m.isMesh && m.material.name === 'cuticle') Object.assign(m.material, o); });
  const noise = seed => { const r = dice(seed), T = Array.from({ length: 4096 }, r), at = (x, y) => T[((x & 63) + (y & 63) * 64)], n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = ease(x - i), b = ease(y - j); return mix(mix(at(i, j), at(i + 1, j), a), mix(at(i, j + 1), at(i + 1, j + 1), a), b); }; return (x, y, o = 4) => { let s = 0, k = .5, z = 0; for (let i = 0; i < o; i++) { s += k * n(x, y); z += k; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; k *= .5; } return s / z; }; };

  // 角の先の光。横に長い十字
  const tipOf = (model, cam, w, h, side = 1) => { const v = V(), best = V(); let far = 0; model.head.traverse(m => { if (m.name !== 'head_shell') return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); if (v.x * side > 0 && v.length() > far) { far = v.length(); best.copy(v).applyMatrix4(m.matrixWorld); } } }); return seen(cam, best, w, h); };
  const glint = (g, [x, y], w, tint) => { g.save(); g.translate(x, y); for (const [a, l, t] of [[.1, .21, .0075], [1.67, .13, .0065], [.88, .06, .0035], [2.45, .06, .0035]]) { g.save(); g.rotate(a); const q = g.createRadialGradient(0, 0, 0, 0, 0, w * l); [[0, '#ffffff'], [.25, tint + 'e0'], [1, tint + '00']].forEach(p => q.addColorStop(...p)); g.fillStyle = q; g.beginPath(); g.moveTo(-w * l, 0); g.quadraticCurveTo(0, 0, 0, -w * t); g.quadraticCurveTo(0, 0, w * l, 0); g.quadraticCurveTo(0, 0, 0, w * t); g.quadraticCurveTo(0, 0, -w * l, 0); g.fill(); g.beginPath(); g.ellipse(0, 0, w * l * .6, w * t * .8, 0, 0, 7); g.fill(); g.restore(); } const q = g.createRadialGradient(0, 0, 0, 0, 0, w * .05); [[0, '#ffffff'], [.22, '#fffbe8f0'], [.5, tint + '70'], [1, tint + '00']].forEach(p => q.addColorStop(...p)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, w * .05, 0, 7); g.fill(); g.restore(); };

  // 枠: 角を落とした金属の帯。N と同じ形で、色と飾りを変える。虫は枠の手前に出る
  const band = (g, w, h, m, cut, all) => { const c = cut * w, a = m * w, b = w - a, d = h - a, k = all ? c : 0; g.moveTo(a + c, a); g.lineTo(b - k, a); if (k) g.lineTo(b, a + k); g.lineTo(b, d - c); g.lineTo(b - c, d); g.lineTo(a + k, d); if (k) g.lineTo(a, d - k); g.lineTo(a, a + c); g.closePath(); };
  function rim(g, w, h, { m, t, cut, all, stops, edge, inner }) {
    const metal = g.createLinearGradient(0, 0, w, h * .72); for (let i = 0; i < 3; i++) stops.forEach(([q, c]) => metal.addColorStop(Math.min(1, (i + q) / 3), c));
    g.save(); g.beginPath(); band(g, w, h, m, cut, all); band(g, w, h, m + t, cut - t * .25, all); g.shadowColor = '#000c'; g.shadowBlur = w * .012; g.fillStyle = metal; g.fill('evenodd'); g.shadowBlur = 0; g.lineWidth = w * .0022; g.strokeStyle = edge; g.stroke();
    g.beginPath(); band(g, w, h, m + t * .3, cut - t * .08, all); g.strokeStyle = '#ffffffb0'; g.lineWidth = w * .0014; g.stroke();
    if (inner) { g.beginPath(); band(g, w, h, m + t + inner, cut - t * .3, all); g.strokeStyle = metal; g.lineWidth = w * .0036; g.stroke(); }
    if (all) for (const [x, y] of [[m + cut / 2, m + cut / 2], [1 - m - cut / 2, m + cut / 2], [m + cut / 2, h / w - m - cut / 2], [1 - m - cut / 2, h / w - m - cut / 2]]) for (const [z, c] of [[.026, edge], [.021, metal], [.011, edge], [.008, '#fff3c0']]) { g.save(); g.translate(x * w, y * w); g.rotate(Math.PI / 4); g.fillStyle = c; g.fillRect(-z * w / 1.41, -z * w / 1.41, z * w * 1.41, z * w * 1.41); g.restore(); }
    g.restore();
  }

  // ---- R: 月夜の飛翔 ----
  function flight(Bug, o, w, h, { detail, over }) {
    const rnd = dice(o.seed), model = Bug.build(THREE, { detail }), s = new THREE.Scene(), cam = camera(o.cam, w, h); s.add(model.root); stance(model, o.pose); addWings(model, o.film, rnd, o.wing); model.root.updateMatrixWorld(true);
    polish(model, { roughness: .36, clearcoat: .85, clearcoatRoughness: .16 }); renderer().toneMappingExposure = 1.2;
    s.environment = surround('#0a1a3c', [[-7, 7, 9, 4, 9, .2, '#dcecff', 7], [9, 2, 7, 1.2, 10, .2, '#ffb978', 9], [0, 12, 0, 9, 5, .2, '#8fc4ff', 5], [0, 3, -13, 13, 10, .2, '#bfe0ff', 6], [0, -9, 3, 12, 6, .2, '#123a86', 2.4]]);
    spot(s, '#ffe3c0', 2.7, [6, 5, 12], [0, 1, 0], 9); spot(s, '#a8d4ff', 6, [-5, 9, -10]); spot(s, '#7fb8ff', 4, [9, 3, -9]); face(s, cam, '#dfeaff', o.fill ?? 1.6);
    const front = layer(s, cam, w, h, over), back = canvas(w, h), g = back.g, [mx, my] = [o.moon[0] * w, o.moon[1] * h], mr = o.moon[2] * w, fbm = noise(o.seed + 5);
    // 夜空、月、雲
    const sky = g.createLinearGradient(0, 0, 0, h); [[0, '#03082a'], [.3, '#0a2568'], [.6, '#1a5aa6'], [.8, '#0a2658'], [1, '#02081c']].forEach(q => sky.addColorStop(...q)); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const x = rnd() * w, y = rnd() * h * .7, r = w * (.0006 + .0018 * rnd() ** 4); g.globalAlpha = .3 + .7 * rnd(); g.fillStyle = i % 5 ? '#fff' : '#ffe0a8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1;
    const halo = g.createRadialGradient(mx, my, mr * .8, mx, my, mr * 2.9); [[0, '#bfe4ffb0'], [.14, '#6cb4f080'], [.42, '#2f74c83c'], [1, '#1a50b000']].forEach(q => halo.addColorStop(...q)); g.globalCompositeOperation = 'lighter'; g.fillStyle = halo; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
    const k = 3, moon = canvas(Math.round(mr * 2 / k), Math.round(mr * 2 / k)), id = moon.g.createImageData(moon.width, moon.height), mw = moon.width, crater = Array.from({ length: 26 }, () => [rnd() * 2 - 1, rnd() * 2 - 1, .03 + .13 * rnd() ** 2]);
    for (let y = 0; y < mw; y++) for (let x = 0; x < mw; x++) { const u = x / mw * 2 - 1, v = y / mw * 2 - 1, d = Math.hypot(u, v), i = (y * mw + x) * 4; let c = .98 - .5 * ease((fbm(u * 2.1 + 9, v * 2.1 + 4) - .44) * 5) - .16 * fbm(u * 9 + 3, v * 9); for (const [a, b, r] of crater) { const q = Math.hypot(u - a, v - b) / r; if (q < 1.4) c += .1 * Math.exp(-(((q - 1) / .14) ** 2)) - (q < 1 ? .07 : 0); } c *= 1 - .16 * d ** 4; id.data.set([mix(96, 250, c), mix(140, 246, c), mix(206, 226, c), 255 * clamp((1 - d) * mw / 3)], i); }
    moon.g.putImageData(id, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(moon, mx - mr, my - mr, mr * 2, mr * 2);
    const veil = canvas(Math.round(w / 5), Math.round(h / 5)), vd = veil.g.createImageData(veil.width, veil.height); for (let y = 0; y < veil.height; y++) for (let x = 0; x < veil.width; x++) { const u = x / veil.width, v = y / veil.height, n = fbm(u * 3.2 + v * 1.6, v * 9 - u * 2, 5), a = ease((n - .47) * 4.4) * (.2 + .8 * ease((v - .2) / .45)), l = clamp(1.25 - Math.hypot(u - o.moon[0], (v - o.moon[1]) * 1.4) * 1.5); vd.data.set([mix(16, 176, l), mix(44, 214, l), mix(110, 255, l), 205 * a], (y * veil.width + x) * 4); } veil.g.putImageData(vd, 0, 0); g.drawImage(veil, 0, 0, w, h);
    // 遠い森の影と、夜霧
    for (const [y0, col, sz, n] of [[.665, '#0b3a7a', .05, 60], [.72, '#07234f', .075, 46], [.8, '#030e28', .11, 34]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= n; i++) { const x = i / n * w, top = h * (y0 + .03 * Math.sin(i * .37 + y0 * 50)); g.lineTo(x, top); } g.lineTo(w, h); g.fill(); for (let i = 0; i < n * 26; i++) { const x = rnd() * w, r = w * sz * (.1 + .4 * rnd() ** 2), y = h * (y0 + .03 * Math.sin(x / w * n * .37 + y0 * 50)) + r * .3 - rnd() * r * .6; g.beginPath(); for (let a = 0; a < 14; a++) { const b = a / 14 * 6.283, d = r * (.72 + .5 * rnd()); g.lineTo(x + Math.cos(b) * d, y + Math.sin(b) * d * .7); } g.fill(); } const fog = g.createLinearGradient(0, h * (y0 - .04), 0, h * (y0 + .12)); fog.addColorStop(0, '#5fb0ff00'); fog.addColorStop(.6, '#5fb0ff30'); fog.addColorStop(1, '#5fb0ff00'); g.fillStyle = fog; g.fillRect(0, h * (y0 - .04), w, h * .16); }
    // 羽ばたきの風: 進む向きの消失点から流れる線
    const [vx, vy] = [o.wind[0] * w, o.wind[1] * h], R = Math.hypot(w, h); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 230; i++) { const a = rnd() * 6.283, r0 = R * (.3 + .35 * rnd()), l = R * (.1 + .4 * rnd()), t = w * (.0008 + .004 * rnd() ** 2), q = g.createLinearGradient(vx + Math.cos(a) * r0, vy + Math.sin(a) * r0, vx + Math.cos(a) * (r0 + l), vy + Math.sin(a) * (r0 + l)); q.addColorStop(0, '#bfe6ff00'); q.addColorStop(.5, `rgba(200,234,255,${.1 + .4 * rnd()})`); q.addColorStop(1, '#bfe6ff00'); g.strokeStyle = q; g.lineWidth = t; g.beginPath(); g.moveTo(vx + Math.cos(a) * r0, vy + Math.sin(a) * r0); g.lineTo(vx + Math.cos(a) * (r0 + l), vy + Math.sin(a) * (r0 + l)); g.stroke(); } g.globalCompositeOperation = 'source-over';
    { const e = silhouette(front, '#9fd8ff'); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${w * .02}px)`; g.globalAlpha = .55; lay(g, e, w, h); g.restore(); }
    // 光る鱗粉のような粒を、虫の手前にも散らす
    const f = front.g; for (let i = 0; i < 110; i++) { const a = rnd() * 6.283, d = w * (.18 + .75 * rnd()), x = vx + Math.cos(a) * d, y = vy + Math.sin(a) * d, r = w * (.0016 + .006 * rnd() ** 3); if (Math.hypot(x - mx, y - my) < mr * 1.05) continue; const q = f.createRadialGradient(x, y, 0, x, y, r * 3); q.addColorStop(0, '#fff'); q.addColorStop(.3, i % 3 ? '#a8e0ffcc' : '#ffd890cc'); q.addColorStop(1, '#4aa8ff00'); f.fillStyle = q; f.beginPath(); f.arc(x, y, r * 3, 0, 7); f.fill(); }
    glint(f, tipOf(model, cam, w, h), w, '#8fd0ff'); bloom(back, .006, .1, 2); rim(g, w, h, { m: .013, t: .019, cut: .078, edge: '#04102e', inner: .008, stops: [[0, '#f4fbff'], [.22, '#9cc4ea'], [.45, '#33659f'], [.62, '#d8ecff'], [.8, '#5f92c8'], [1, '#f4fbff']] }); return { back, front };
  }

  // ---- SR で使う光 ----
  // 立ちのぼる気: 虫の輪郭から上へ流し、むらのある減り方で舌の形にする
  function aura(bug, w, h, seed, { reach = .17 }) {
    const f = noise(seed), k = 2.4, W = Math.round(bug.width / k), H = Math.round(bug.height / k), a = canvas(W, H), out = canvas(W, H); a.g.filter = `blur(${W * .006}px)`; a.g.drawImage(bug, 0, 0, W, H);
    const src = a.g.getImageData(0, 0, W, H).data, F = new Float32Array(W * H), id = out.g.createImageData(W, H), L = H * reach, ramp = [[0, [120, 30, 0, 0]], [.18, [190, 70, 0, 50]], [.45, [255, 140, 10, 160]], [.75, [255, 196, 60, 240]], [1, [255, 244, 190, 255]]];
    for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) { const u = x / W, v = y / W, bend = (f(u * 9 + 4, v * 6 + 8, 3) - .5) * 2.6, n = f(u * 40 + 11, v * 7, 3), below = y < H - 1 ? (() => { const q = clamp(x + bend, 0, W - 1.001), i = Math.floor(q), t = q - i, o = (y + 1) * W; return F[o + i] * (1 - t) + F[o + i + 1] * t; })() : 0; F[y * W + x] = Math.max(src[(y * W + x) * 4 + 3] / 255 * .98, below - (.35 + 2.6 * ease((n - .26) * 2.4)) / L); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = clamp(F[y * W + x]) ** 1.25 * (.62 + .6 * f(x / W * 34, y / W * 11 + 3, 3)); let i = 0; while (i < ramp.length - 2 && ramp[i + 1][0] < v) i++; const t = clamp((v - ramp[i][0]) / (ramp[i + 1][0] - ramp[i][0])); id.data.set(ramp[i][1].map((c, m) => mix(c, ramp[i + 1][1][m], t)), (y * W + x) * 4); }
    out.g.putImageData(id, 0, 0); return out;
  }
  // 稲妻: 折れながら進み、時々枝を出す
  function bolt(g, w, rnd, a, b, { size = 1, bend = .16, fork = 2, tint = '#ffc040' } = {}) {
    let P = [a, b]; for (let n = 0; n < 6; n++) P = P.flatMap((p, i) => { if (i === P.length - 1) return [p]; const q = P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), o = (rnd() - .5) * l * bend * 2.4; return [p, [(p[0] + q[0]) / 2 - (q[1] - p[1]) / l * o, (p[1] + q[1]) / 2 + (q[0] - p[0]) / l * o]]; });
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round'; for (const [t, c] of [[.0042, tint + '90'], [.002, '#fffdf0']]) { g.strokeStyle = c; for (let i = 0; i < P.length - 1; i++) { g.lineWidth = w * t * size * (1 - .55 * i / P.length); g.beginPath(); g.moveTo(...P[i]); g.lineTo(...P[i + 1]); g.stroke(); } } g.restore();
    for (let i = 0; i < fork; i++) { const m = P[Math.floor(P.length * (.2 + .6 * rnd()))], e = Math.atan2(b[1] - a[1], b[0] - a[0]) + (rnd() < .5 ? -1 : 1) * (.5 + rnd() * .7), l = Math.hypot(b[0] - a[0], b[1] - a[1]) * (.18 + .25 * rnd()); bolt(g, w, rnd, m, [m[0] + Math.cos(e) * l, m[1] + Math.sin(e) * l], { size: size * .42, bend, fork: size > 1.5 ? 1 : 0, tint }); }
  }
  const flash = (dst, z, w, h) => { dst.save(); dst.globalCompositeOperation = 'lighter'; for (const [b, a] of [[.018, .9], [.006, .8], [0, 1]]) { dst.filter = b ? `blur(${b * w}px)` : 'none'; dst.globalAlpha = a; lay(dst, z, w, h); } dst.restore(); };

  // 気を好きな向きへ流す。to: 画面での流れる向き(ラジアン、-π/2 が真上)
  function trail(bug, w, h, seed, to, o) {
    const W = bug.width, H = bug.height, D = Math.ceil(Math.hypot(W, H)), turn = (c, a) => { const q = canvas(D, D); q.g.translate(D / 2, D / 2); q.g.rotate(a); q.g.imageSmoothingQuality = 'high'; q.g.drawImage(c, -(c === bug ? W : D) / 2, -(c === bug ? H : D) / 2, c === bug ? W : D, c === bug ? H : D); return q; };
    const back = turn(aura(turn(bug, -Math.PI / 2 - to), w, h, seed, o), Math.PI / 2 + to), out = canvas(W, H); out.g.drawImage(back, (W - D) / 2, (H - D) / 2); return out;
  }
  // 嵐の夜空: 暗い紫の雲。光の源のまわりだけ、雲の縁が照らされる
  function storm(g, w, h, [lx, ly], seed) {
    const f = noise(seed), k = 4, W = Math.round(w / k), H = Math.round(h / k), s = canvas(W, H), d = s.g.createImageData(W, H), dens = (u, v) => f(u * 3.1 + 3 + .9 * f(u * 2.2 + 9, v * 2.6, 3), v * 4.6 + .9 * f(u * 2 + 30, v * 3 + 4, 3), 6);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W, v = j / H, a = dens(u, v), dx = lx / w - u, dy = (ly / h - v) * 1.4, l = Math.hypot(dx, dy) + .02, edge = clamp((a - dens(u + dx / l * .014, v + dy / l * .01)) * 9 + .3), body = ease((a - .3) * 2), lit = Math.exp(-l * l * 5) * edge, dim = 1 - .75 * ease((v - .45) / .4), c = (.16 + .5 * body * (.4 + .6 * edge)) * dim; d.data.set([10 + 62 * c + 215 * lit, 6 + 40 * c + 150 * lit, 20 + 92 * c + 92 * lit, 255], (j * W + i) * 4); }
    s.g.putImageData(d, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, w, h);
  }
  const GOLD = { m: .012, t: .013, cut: .06, all: true, edge: '#3a0c02', inner: .009, stops: [[0, '#fff8d0'], [.2, '#ffd24a'], [.45, '#8a4a06'], [.6, '#fff2b0'], [.8, '#d8931a'], [1, '#fff8d0']] };

  // ---- SR: 虫ごとに、その虫の超必殺技の一瞬を描く。虫を中央にはっきり見せ、光は虫の後ろと角の先だけに置く ----
  // 奥の絵(back)、虫(front)、気と火花(fx、ぼけた絵なので7割の大きさ)、稲妻(arc)を返す
  // カブトムシ「天雷落とし」: 雷に乗って、角から落ちてくる
  function tenrai(Bug, o, w, h, { detail, over }) {
    const rnd = dice(o.seed), model = Bug.build(THREE, { detail }), s = new THREE.Scene(), cam = camera(o.cam, w, h); s.add(model.root); stance(model, o.pose); addWings(model, o.film, rnd, o.wing); model.root.updateMatrixWorld(true);
    polish(model, { roughness: .32, clearcoat: 1, clearcoatRoughness: .12 }); renderer().toneMappingExposure = 1.15;
    s.environment = surround('#0c0818', [[-8, 6, 8, 3, 11, .2, '#fff2dc', 10], [9, 3, 6, 1.4, 11, .2, '#ffb050', 11], [0, 13, 2, 8, 6, .2, '#fff0c8', 7], [0, 3, -14, 14, 11, .2, '#ffd070', 8], [-3, -8, 6, 16, 9, .2, '#5a4a78', .55]]);
    spot(s, '#fff0dc', 2.6, [5, 8, 11], [0, 1, 0], 9); spot(s, '#ffd878', 14, [6, 10, -9]); spot(s, '#c8a8ff', 5, [-9, 2, -8]); face(s, cam, '#ffeccc', o.fill ?? 1.9);
    const front = layer(s, cam, w, h, over), f = front.g, body = layer(s, cam, w, h, 1), back = canvas(w, h), g = back.g, at = p => seen(cam, p, w, h);
    const tips = [1, -1].map(k => tipOf(model, cam, w, h, k)), core = [0, 1].map(i => (tips[0][i] + tips[1][i]) / 2), tail = at(model.body.localToWorld(V(0, 1.2, -3))), sky = [o.from[0] * w, o.from[1] * h], fly = Math.atan2(tail[1] - core[1], tail[0] - core[0]);
    storm(g, w, h, [mix(sky[0], core[0], .25), mix(sky[1], core[1], .4)], o.seed + 9);
    const fx = canvas(front.width, front.height), arc = canvas(front.width, front.height), line = canvas(front.width, front.height), near = canvas(front.width, front.height), x = fx.g; for (const c of [fx, arc, line, near]) c.g.translate(w * PAD, h * PAD);
    // 気の尾。体の後ろへ流れる
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = .8; lay(x, trail(body, w, h, o.seed + 21, fly, o.aura), w, h); x.globalAlpha = .3; x.filter = `blur(${w * .06}px)`; lay(x, silhouette(body, '#ffa838'), w, h); x.filter = 'none'; x.globalAlpha = 1;
    // 落ちる速さの線と、火花。どちらも進む向きにそろえる
    for (let i = 0; i < 260; i++) { const q = rnd() * w, r = h * (rnd() * .72), z = w * (.0006 + .0016 * rnd() ** 3), t = i % 5 ? 2 + 9 * rnd() ** 2 : 30 + 60 * rnd(), c = x.createRadialGradient(0, 0, 0, 0, 0, z * 3); c.addColorStop(0, '#fffbe6'); c.addColorStop(.35, i % 4 ? '#ffc040d0' : '#c8a8ffd0'); c.addColorStop(1, '#ff8a0000'); x.save(); x.translate(q, r); x.rotate(fly + (rnd() - .5) * .1); x.scale(t, 1); x.globalAlpha = i % 5 ? 1 : .35; x.fillStyle = c; x.beginPath(); x.arc(0, 0, z * 3, 0, 7); x.fill(); x.restore(); }
    // 空から角の先へ落ちる本流は、虫のいない所を通す。体の後ろには細い流れだけ
    bolt(line.g, w, rnd, core, sky, { size: 5, bend: .15, fork: 7 }); bolt(line.g, w, rnd, tail, core, { size: 1.6, bend: .16, fork: 3 }); bolt(line.g, w, rnd, tail, [w * 1.04, h * .02], { size: 2, bend: .2, fork: 3 });
    // 体を巻く稲妻の輪。奥の半分だけを描く
    const axis = [Math.cos(fly), Math.sin(fly)]; for (const [t, r] of o.coils || []) { const c = [mix(core[0], tail[0], t), mix(core[1], tail[1], t)], P = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8), u = Math.cos(a) * r * w, v = -Math.sin(a) * r * w * .42; return [c[0] - axis[1] * u + axis[0] * -v, c[1] + axis[0] * u + axis[1] * -v]; }); for (let i = 0; i < 8; i++) bolt(line.g, w, rnd, P[i], P[i + 1], { size: 1.25 * (1 - .75 * Math.abs(i - 3.5) / 4), bend: .2, fork: i % 3 ? 0 : 1 }); }
    // 角の先からほとばしる放電
    for (let i = 0; i < 7; i++) { const a = fly + Math.PI + (i / 6 - .5) * 2.5 + (rnd() - .5) * .3, l = w * (.1 + .12 * rnd()); bolt(line.g, w, rnd, core, [core[0] + Math.cos(a) * l, core[1] + Math.sin(a) * l], { size: 1.1, bend: .26, fork: 2 }); }
    flash(arc.g, line, w, h); for (const [c, r, a] of [[arc.g, .26, .55], [arc.g, .11, .9], [f, .04, 1]]) { const q = c.createRadialGradient(...core, 0, ...core, w * r); [[0, '#ffffff'], [.2, '#fff3c0'], [.5, '#ffb83080'], [1, '#ff8a0000']].forEach(p => q.addColorStop(...p)); c.save(); c.globalAlpha = a; c.fillStyle = q; c.beginPath(); c.arc(...core, w * r, 0, 7); c.fill(); c.restore(); } glint(f, core, w * 1.15, '#ffd878');
    { const b = g.createLinearGradient(0, h * .55, 0, h * .85); b.addColorStop(0, '#07040c00'); b.addColorStop(1, '#07040ce0'); g.fillStyle = b; g.fillRect(0, h * .55, w, h * .45); } rim(g, w, h, GOLD);
    const soft = canvas(Math.floor(fx.width * .7), Math.floor(fx.height * .7)); soft.g.imageSmoothingQuality = 'high'; soft.g.drawImage(fx, 0, 0, soft.width, soft.height); return { back, front, fx: soft, arc };
  }

  // ---- EPIC: 初代プレイステーション世代の描き方 ----
  // 札 63×88mm を 252×352 ドット(1mm = 4ドット)で描き、ぼかさずに拡大して見せる。頂点は荒い格子に丸め、色は15bitとディザ、輪郭はぎざぎざのまま
  const DOT = 4, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let raw; const plain = () => raw ??= (() => { const r = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); r.setPixelRatio(1); r.setClearColor(0, 0); return r; })();
  // 色を各32段階に落とし、半端な所を網目で散らす。cut があれば、透明度も有るか無いかの2つにする
  const crush = (c, cut) => { const { width: W, height: H } = c, d = c.g.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = i / 4, t = (BAYER[(n / W | 0) % 4 * 4 + n % W % 4] + .5) / 16; for (let k = 0; k < 3; k++) a[i + k] = Math.min(31, Math.floor(a[i + k] / 255 * 31 + t)) * 255 / 31; if (cut) a[i + 3] = a[i + 3] > cut * 255 ? 255 : 0; } c.g.putImageData(d, 0, 0); return c; };
  // 低い解像度の立体文字。並べ方は lettering.js の letters と同じ
  const stamp = (g, text, x, y, size, { tint, deep }, { width, tilt = -5 } = {}) => {
    g.save(); g.font = `${size * DOT}px "Dela Gothic One"`; g.lineJoin = 'round'; g.translate(x * DOT, y * DOT); g.rotate(tilt * Math.PI / 180); g.transform(1, 0, Math.tan(-9 * Math.PI / 180), 1, 0, 0); if (width) g.scale(width * DOT / g.measureText(text).width, 1);
    const z = size * DOT, f = g.createLinearGradient(0, -z * .84, 0, z * .1); [[0, '#ffffff'], [.46, tint[0]], [.5, tint[1]], [1, tint[2]]].forEach(q => f.addColorStop(...q));
    for (let i = 5; i > 0; i--) { g.fillStyle = g.strokeStyle = i > 1 ? deep : tint[3]; g.lineWidth = z * .25; g.strokeText(text, i * z * .018, i * z * .036); } g.strokeStyle = '#ffffff'; g.lineWidth = z * .12; g.strokeText(text, 0, 0); g.strokeStyle = deep; g.lineWidth = z * .03; g.strokeText(text, 0, 0); g.fillStyle = f; g.fillText(text, 0, 0); g.restore();
  };
  // 面の数をしぼった後ろばね。1枚10三角形、64ドットの絵、奥が半分透ける
  function flatWing(look) {
    const N = 64, art = canvas(N, N), g = art.g; g.fillStyle = look.film; g.fillRect(0, 0, N, N); g.fillStyle = look.glow; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8 + i * 11, 20 + i * 3); g.lineTo(18 + i * 11, 22 + i * 3); g.lineTo(14 + i * 10, 60); g.lineTo(4 + i * 10, 56); g.fill(); }
    g.strokeStyle = look.vein; for (const [a, k] of [[[0, 5, 64, 7], 4], [[0, 13, 40, 9], 2], [[34, 9, 60, 40], 2], [[30, 10, 46, 63], 2], [[0, 16, 34, 63], 2], [[0, 20, 18, 63], 1.5], [[16, 38, 40, 36], 1.5], [[40, 14, 56, 60], 1.5]]) { g.lineWidth = k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.stroke(); }
    const map = new THREE.CanvasTexture(crush(art)); map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false;
    const top = [[0, 0, .2], [2.3, .3, .5], [4.4, .15, .55], [6.3, -.2, .1]], low = [[0, 0, -.5], [1.7, -.25, -1.9], [3.9, -.2, -2.2], [6.0, -.4, -1.3]], P = [], U = []; for (let i = 0; i < 3; i++) for (const [e, j] of [[top, i], [low, i], [low, i + 1], [top, i], [low, i + 1], [top, i + 1]]) { P.push(...e[j]); U.push(j / 3, e === top ? 1 : 0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.computeVertexNormals(); return { geo, map };
  }
  // 奥の絵(back)、虫のコマを横に並べた絵(reel)、題字(text)を返す。地面は描かない
  function ps1(Bug, o) {
    const W = 63 * DOT, H = 88 * DOT, k = 1 + 2 * PAD, w1 = Math.round(W * k), h1 = Math.round(H * k), rnd = dice(o.seed), model = Bug.build(THREE), s = new THREE.Scene(), cam = camera(o.cam, W, H), gl = plain(); s.add(model.root); cam.projectionMatrix.premultiply(new THREE.Matrix4().makeScale(1 / k, 1 / k, 1));
    const skin = (map, alpha = 1) => { const m = PS1Kit.material(THREE, map); m.uniforms.res.value.set(w1, h1); m.uniforms.sun.value.set(...o.sun).normalize(); m.side = THREE.DoubleSide; m.vertexShader = m.vertexShader.replace('float w =', `vC = vC * ${o.lit[0].toFixed(2)} + vec3(${C(o.lit[1]).toArray().map(v => (v * o.lit[2]).toFixed(3)).join()}) * max(dot(n, normalize(vec3(${o.lit[3].map(v => v.toFixed(2)).join()}))), 0.); float w =`); if (alpha < 1) { m.transparent = true; m.depthWrite = false; m.fragmentShader = m.fragmentShader.replace('rough), 1.)', `rough), ${alpha.toFixed(2)})`); } return m; };
    const hide = skin(model.map); model.root.traverse(m => { if (m.isMesh) m.material = hide; });
    // 上翅の下になる腹の背中側。はねを開くと見えるので、ここで足す
    const lid = new PS1Kit.Part().loft('belly', [[.5, .85, 1.75], [-.6, 1.12, 2.0], [-1.7, 1.02, 1.85], [-2.45, .5, 1.5], [-2.7, .12, 1.3]].map(([z, x, y]) => [[-x, 1.3, z], [-x * .6, y, z], [x * .6, y, z], [x, 1.3, z]]), { close: false, inner: c => [0, 1.1, c[2]] }); model.body.add(new THREE.Mesh(lid.geometry(THREE), hide));
    const wing = flatWing(o.film), film = skin(wing.map, .62), wings = [[1, 'L'], [-1, 'R']].map(([e, n]) => { const g = new THREE.Group(), q = new THREE.Mesh(wing.geo, film); g.position.copy(model.elytra[n].position).add(V(-.1 * e, -.16, -.15)); g.scale.x = e; g.add(q); model.body.add(g); return q; });
    // まわりを回る結晶。同じ形を等間隔に置き、1周期で隣の位置まで進めるので、つなぎ目が出ない
    const gem = o.gems && (() => { const px = new Uint8Array(4 * 4 * 4).map((_, i) => i % 4 === 3 ? 255 : 0), c = C(o.gems.color).convertLinearToSRGB(); for (let i = 0; i < 16; i++) [c.r, c.g, c.b].forEach((v, j) => px[i * 4 + j] = 255 * Math.min(1, v * (.8 + .4 * (i % 3) / 2))); const t = new THREE.DataTexture(px, 4, 4); t.needsUpdate = true; const g = new THREE.OctahedronGeometry(1, 0), m = skin(t), G = new THREE.Group(); G.position.set(...o.gems.at); G.rotation.set(...o.gems.tilt); for (let i = 0; i < o.gems.n; i++) { const q = new THREE.Mesh(g, m); q.scale.set(.42, 1, .42).multiplyScalar(o.gems.size); G.add(q); } s.add(G); return G; })();
    const reel = canvas(w1 * o.frames, h1); gl.setSize(w1, h1, false);
    for (let i = 0; i < o.frames; i++) {
      const p = i / o.frames, a = p * Math.PI * 2, { pitch, nod, roll = 0, y = 0, wings: open, legs } = o.pose, m = o.move, sway = (l, q) => l.map(v => [v[0], v[1] + .16 * Math.sin(a + q), v[2] + .12 * Math.cos(a + q)]);
      stance(model, { pitch: pitch + m.pitch * Math.sin(a), nod: nod + m.nod * Math.sin(a + 1), roll: roll + m.roll * Math.sin(a + .6), y: y + m.y * Math.sin(a), wings: open, legs: { fore: sway(legs.fore, 0), mid: sway(legs.mid, 2), hind: sway(legs.hind, 4) } }); model.root.rotation.y = m.yaw * Math.sin(a + 2);
      const beat = [1, .3, -.8, .1][i % 4]; for (const q of wings) q.rotation.set(o.wing.twist, o.wing.yaw, o.wing.up + o.wing.beat * beat, 'ZYX');
      if (gem) gem.children.forEach((q, j) => { const t = (j + p) / gem.children.length * Math.PI * 2; q.position.set(Math.cos(t) * o.gems.r, 0, Math.sin(t) * o.gems.r); q.visible = seen(cam, gem.localToWorld(q.position.clone()), 1, 1)[1] < .66; q.quaternion.copy(gem.quaternion).invert().multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), p * Math.PI / 2)); });
      model.root.updateMatrixWorld(true); gl.render(s, cam); reel.g.drawImage(gl.domElement, i * w1, 0);
      if (o.star) { const [x, y0] = tipOf(model, cam, w1, h1, o.star.side).map(Math.round), l = [5, 9, 13, 8, 4, 0, 0, 0][i % 8]; if (l) for (const [dx, dy] of [[1, 0], [0, 1]]) for (let j = -l; j <= l; j++) { const f = 1 - Math.abs(j) / (l + 1), g = reel.g; g.fillStyle = f > .66 ? '#ffffff' : f > .33 ? o.star.color : o.star.edge; const z = f > .7 ? 1 : 0; g.fillRect(i * w1 + x + dx * j - dy * z, y0 + dy * j - dx * z, 1 + 2 * dy * z, 1 + 2 * dx * z); } }
    }
    // 奥: なめらかな階調を15bitに落とした網目。虫のまわりだけ少し明るい
    const back = canvas(W, H), g = back.g, [c0, c1, c2] = o.sky, q = g.createLinearGradient(0, 0, 0, H); [[0, c0], [.55, c1], [1, c0]].forEach(z => q.addColorStop(...z)); g.fillStyle = q; g.fillRect(0, 0, W, H); const [gx, gy, gr] = o.halo, e = g.createRadialGradient(gx * W, gy * H, 0, gx * W, gy * H, gr * W); [[0, c2], [.45, c2 + '88'], [1, c2 + '00']].forEach(z => e.addColorStop(...z)); g.fillStyle = e; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { g.fillStyle = ['#ffffff', '#ff9af0', '#8ae8ff'][i % 3]; g.globalAlpha = .25 + .6 * rnd(); const z = i % 9 ? 1 : 2; g.fillRect(rnd() * W | 0, rnd() * H * .72 | 0, z, z); } g.globalAlpha = 1;
    rim(g, W, H, o.metal); crush(back);
    const text = canvas(W, H); for (const [t, ...a] of o.text) stamp(text.g, t, ...a); crush(text, .5);
    return { back, reel, text, cell: [w1, h1] };
  }

  return { PAD, lay, flight, tenrai, ps1, stance, addWings, V, C, clamp, ease, mix, dice, canvas, renderer, shoot, surround, spot, bloom, silhouette, camera, seen, polish, noise, hindwing };
})();
