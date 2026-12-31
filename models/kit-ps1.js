// ローポリ版に共通する道具。初代プレイステーション世代の制約を目安にする。
// テクスチャは128×128・16色を1枚だけ。面は手組みで、骨格と動きは精細版と共用する。
const PS1Kit = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const SIZE = 128, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 部位ごとの矩形。どの虫も同じ割り付けにする
  const R = {wing: [0, 0, 64, 64], pro: [64, 0, 64, 64], horn: [0, 64, 32, 64], eye: [32, 64, 32, 32], hair: [32, 96, 32, 32], belly: [64, 64, 64, 64] };
  const spot = (u, v, cu, cv, su, sv) => Math.exp(-(((u - cu) / su) ** 2) - ((v - cv) / sv) ** 2);
  function atlas(PAINT) {
    const px = new Uint8Array(SIZE * SIZE * 4);
    for (const [name, [x0, y0, w, h]] of Object.entries(R)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [ramp, l] = PAINT[name]((x + .5) / w, (y + .5) / h), d = (BAYER[y % 4 * 4 + x % 4] + .5) / 16;
      const c = parseInt(ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * (ramp.length - 1) + d)))], 16);
      px.set([c >> 16, c >> 8 & 255, c & 255, 255], ((y0 + y) * SIZE + x0 + x) * 4);
    }
    return px;
  }

  // ---- 面を1枚ずつ積む ----
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), mid = pts => pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
  class Part {
    constructor(origin = [0, 0, 0]) { this.o = origin; this.p = []; this.t = []; }
    uv(name, u, v) { const [x, y, w, h] = R[name]; return [(x + .5 + u * (w - 1)) / SIZE, (y + .5 + v * (h - 1)) / SIZE]; }
    // inner は立体の内側の点。面が必ず外を向くようにする
    tri(pts, uvs, inner) {
      const [a, b, c] = pts, e = b.map((v, i) => v - a[i]), f = c.map((v, i) => v - a[i]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], m = mid(pts);
      if (Math.hypot(...n) < 1e-7) return;
      const o = n[0] * (m[0] - inner[0]) + n[1] * (m[1] - inner[1]) + n[2] * (m[2] - inner[2]) < 0 ? [0, 2, 1] : [0, 1, 2];
      for (const i of o) { this.p.push(...pts[i].map((v, k) => v - this.o[k])); this.t.push(...uvs[i]); }
    }
    leaf(name, pts, v = [.1, .9]) { // 裏表とも見える薄い三角
      const c = mid(pts), uvs = [this.uv(name, .2, v[0]), this.uv(name, .8, v[0]), this.uv(name, .5, v[1])], e = pts[1].map((v, i) => v - pts[0][i]), f = pts[2].map((v, i) => v - pts[0][i]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n);
      for (const s of [1, -1]) this.tri(pts, uvs, c.map((v, i) => v + s * n[i] / l));
    }
    // 輪を並べて筒にする。close: 輪を閉じる / caps: 両端をふさぐ
    loft(name, rings, { close = true, caps = [false, false], inner, v = [0, 1] } = {}) {
      const N = rings[0].length, seg = close ? N : N - 1, at = i => v[0] + (v[1] - v[0]) * i / (rings.length - 1);
      for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < seg; j++) {
        const k = (j + 1) % N, q = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]], c = inner ? inner(mid(q)) : mid([...rings[i], ...rings[i + 1]]);
        const uv = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]].map(([x, y]) => this.uv(name, x / seg, at(y)));
        this.tri([q[0], q[1], q[2]], [uv[0], uv[1], uv[2]], c); this.tri([q[0], q[2], q[3]], [uv[0], uv[2], uv[3]], c);
      }
      caps.forEach((on, e) => { if (!on) return; const r = rings[e ? rings.length - 1 : 0], c = mid(e ? rings[rings.length - 2] : rings[1]), y = e ? v[1] : v[0]; for (let j = 1; j < N - 1; j++) this.tri([r[0], r[j], r[j + 1]], [this.uv(name, 0, y), this.uv(name, j / N, y), this.uv(name, (j + 1) / N, y)], c); });
      return this;
    }
    // 角や脚: 中心線 [x,y,z,半径] に沿う n 角柱。半径0で尖る
    limb(name, line, n = 4, opt = {}) {
      const rings = line.map((c, i) => {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), z = d.map(v => v / l);
        const up = Math.abs(z[1]) > .9 ? [0, 0, -1] : [0, 1, 0], x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]], m = Math.hypot(...x), X = x.map(v => v / m), Y = [z[1] * X[2] - z[2] * X[1], z[2] * X[0] - z[0] * X[2], z[0] * X[1] - z[1] * X[0]];
        return Array.from({ length: n }, (_, j) => { const t = (j + (n === 4 ? .5 : .25)) / n * Math.PI * 2, r = c[3] || .0001; return [0, 1, 2].map(k => c[k] + r * (Math.cos(t) * X[k] * (opt.flat || 1) + Math.sin(t) * Y[k])); });
      });
      return this.loft(name, rings, { caps: [!!opt.cap, false], v: opt.v || [0, 1] });
    }
    geometry(THREE) {
      const g = new THREE.BufferGeometry(), sum = {}, p = this.p, n = new Float32Array(p.length), key = i => [0, 1, 2].map(k => p[i + k].toFixed(3)).join();
      const face = i => { const e = [0, 1, 2].map(k => p[i + 3 + k] - p[i + k]), f = [0, 1, 2].map(k => p[i + 6 + k] - p[i + k]); return [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; };
      for (let i = 0; i < p.length; i += 9) { const f = face(i); for (const j of [0, 3, 6]) { const s = sum[key(i + j)] ??= [0, 0, 0]; f.forEach((v, k) => s[k] += v); } }
      for (let i = 0; i < p.length; i += 9) { const f = face(i); for (const j of [0, 3, 6]) { let s = sum[key(i + j)]; if (Math.hypot(...s) < Math.hypot(...f) * .3) s = f; const l = Math.hypot(...s); s.forEach((v, k) => n[i + j + k] = v / l); } }
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2));
      return g;
    }
  }

  const ring = (n, z, rx, top, bottom, y, from = 0, box = 1) => Array.from({ length: n }, (_, j) => { const a = from + j / n * Math.PI * 2, f = v => Math.sign(v) * Math.abs(v) ** box, s = f(Math.sin(a)); return [f(Math.cos(a)) * rx, y + s * (s > 0 ? top : bottom), z]; });

  function studio(THREE, spec, paint) {
    const k = Kit.skeleton(THREE, spec);
    const map = new THREE.DataTexture(atlas(paint), SIZE, SIZE); map.name = spec.id + '_ps1'; map.magFilter = map.minFilter = THREE.NearestFilter; map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ name: 'ps1', map, roughness: 1, metalness: 0 });
    const put = (name, part, parent) => { const m = new THREE.Mesh(part.geometry(THREE), mat); m.name = name; parent.add(m); };
    // 四角錐の複眼
    const eye = (part, s, [x, y, z], r, out) => {
      const e = [[x, y + r, z - .02], [x, y, z + r], [x, y - r, z - .02], [x, y, z - r]].map(p => Kit.mirror(p, s)), tip = [(x + out) * s, y + .01, z + .01], c = [[.5, 0], [1, .5], [.5, 1], [0, .5]];
      e.forEach((p, i) => part.tri([p, e[(i + 1) % 4], tip], [part.uv('eye', ...c[i]), part.uv('eye', ...c[(i + 1) % 4]), part.uv('eye', .5, .5)], [0, y, z]));
    };
    // 上翅: 精細版と同じ曲面を粗く取る
    const elytra = () => {
      const surface = Kit.wing(spec.wing), { ye, z0, len, cuts = [0, .12, .4, .68, .88, .9995] } = spec.wing;
      for (const [s, n] of Kit.SIDES) put('elytron_shell_' + n, new Part(Kit.mirror(spec.HINGE, s)).loft('wing', cuts.map(u => [0, .5, 1.0, 1.5, 1.86].map(a => Kit.mirror(surface(u, a), s))), { close: false, inner: c => [.45 * s, ye - .14, Math.max(z0 - len * .786, Math.min(z0 - .42, c[2]))] }), k.elytra[n]);
    };
    // femur・tibia・spike・foot: 色の範囲(脚用の絵の根元0〜先端1)
    const legs = ({ femur, tibia, spike, foot: sole = [.5, .9] } = {}) => {
      const q = spec.legSize || 1;
      for (const { tag, id, f, t, r, l1, l2, l3 } of k.rig) {
        const L = spec.LEGS.find(l => l.id === id), c0 = L.curve || 0, out0 = f => c0 * Math.sin(Math.PI * f), shin = new Part().limb('horn', L.inner ? [[0, 0, -.04, .11], [0, out0(.3), l2 * .3, .1], [0, out0(.64), l2 * .64, .1], [0, .02, l2, .12]] : [[0, 0, -.04, .1 * q], ...(c0 ? [[0, c0, l2 * .5, .125 * q]] : []), [0, .02, l2, .16 * q]], 4, { flat: .8, v: tibia }), foot = new Part();
        put('femur_shell_' + tag, new Part().limb('horn', [[0, 0, -.16, .13 * q], [0, 0, l1 * .45, .23 * q], [0, 0, l1 + .05, .12 * q]], 4, { flat: .8, cap: true, v: femur }), f);
        for (const [at, n] of L.low) shin.leaf('horn', [[0, .05 + out0(at), l2 * at - .16], [0, .05 + out0(at), l2 * at + .02], [0, .1 + n + out0(at), l2 * at + .09]], spike);
        for (const p of L.inner || []) { const at = ([y, z, r]) => [0, y + out0(Math.min(1, z / l2)), z, r]; shin.limb('horn', [at(p[0]), at(p[p.length >> 1]), [...at(p.at(-1)).slice(0, 3), 0]], 3, { v: spike }); }
        put('tibia_shell_' + tag, shin, t);
        const end = L.claw ? l3 - L.claw * .8 : l3 * .78, c = f => L.claw ? l3 - L.claw * (1.04 - f) / .34 : l3 * f, up = L.arch ? L.arch * Math.sin(Math.PI * end / l3) : 0, bow = (L.bow || 0) * (tag.at(-1) === 'L' ? 1 : -1), out = bow * Math.sin(Math.PI * end / l3);
        if (L.spur) { foot.limb('horn', [[0, .01, -.04, .07], [0, -.03, l3, 0]], 3, { v: spike }); put('tarsus_shell_' + tag, foot, r); continue; } // 符節がなく、とげが1本だけの脚
        foot.limb('horn', L.arch ? [[0, 0, 0, .06], [bow * .9, L.arch, l3 * .36, .05], [bow * .9, L.arch, l3 * .64, .05], [out, up, end, .06]] : [[0, 0, 0, .06], [0, 0, end, .05]], 3, { v: sole });
        for (const s of [1, -1]) foot.leaf('horn', [[out + s * .01, up + .02, c(.7)], [out + s * .09, up + .03, c(.76)], [s * .15, -.04, c(1.04)]], spike);
        put('tarsus_shell_' + tag, foot, r);
      }
    };
    return { k: { ...k, map }, put, eye, elytra, legs };
  }

  // ---- 当時の描画のくせを再現するマテリアル ----
  // 頂点を荒い格子に丸める、遠近補正なしのテクスチャ、頂点ごとの光、15bit色+ディザ
  function material(THREE, map) {
    const tex = map.clone(); tex.colorSpace = THREE.NoColorSpace; tex.needsUpdate = true;
    return new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, res: { value: new THREE.Vector2(320, 240) }, rough: { value: 1 }, sun: { value: new THREE.Vector3(-.45, .8, .4).normalize() } },
      vertexShader: `uniform vec2 res; uniform float rough; uniform vec3 sun; varying vec3 vT; varying vec3 vC;
        void main() {
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          vec2 g = res * .5; p.xy = mix(p.xy, floor(p.xy / p.w * g + .5) / g * p.w, rough);
          vec3 n = normalize(normalMatrix * normal), l = (viewMatrix * vec4(sun, 0.)).xyz;
          vC = vec3(.62, .58, .6) + vec3(1.05, .98, .85) * max(dot(n, l), 0.) + vec3(.16, .11, .02) * max(-dot(n, (viewMatrix * vec4(0., 1., 0., 0.)).xyz), 0.);
          float w = mix(1., p.w, rough); vT = vec3(uv * w, w); gl_Position = p;
        }`,
      fragmentShader: `uniform sampler2D map; uniform float rough; varying vec3 vT; varying vec3 vC;
        float bayer(vec2 p) { vec2 a = mod(floor(p), 2.), b = mod(floor(p * .5), 2.); return (4. * mod(a.x * 2. + a.y * 3., 4.) + mod(b.x * 2. + b.y * 3., 4.)) / 16.; }
        void main() {
          vec3 c = min(texture2D(map, vT.xy / vT.z).rgb * vC, 1.);
          vec3 d = floor(c * 31. + bayer(gl_FragCoord.xy)) / 31.;
          gl_FragColor = vec4(mix(c, d, rough), 1.);
        }`,
    });
  }

  // 虫を立たせる樹皮の台(40三角形)。面が大きいので、テクスチャの歪みがよく見える
  function ground(THREE, shadow, size = 4.5) {
    const N = 64, px = new Uint8Array(N * N * 4), ramp = ['2b1d16', '3e2b1f', '513a29', '634a35', '775b42'];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const wave = Math.sin(y / N * Math.PI * 4) * 2.5, crack = Math.abs(((x + wave + (y >> 4) * 5) % 16 + 16) % 16 - 8), l = .75 - (crack < 1.2 ? .6 : 0) - ((y + (x >> 4) * 9) % 32 < 2 ? .4 : 0) - .12 * Math.sin(x * 1.7 + y * .3);
      const c = parseInt(ramp[Math.max(0, Math.min(4, Math.floor(l * 4 + (BAYER[y % 4 * 4 + x % 4] + .5) / 16)))], 16);
      px.set([c >> 16, c >> 8 & 255, c & 255, 255], (y * N + x) * 4);
    }
    const map = new THREE.DataTexture(px, N, N); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.needsUpdate = true;
    const group = new THREE.Group(), mat = material(THREE, map), pos = [], uv = [];
    const ring = (q, y) => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * Math.PI / 4; return [Math.cos(a) * q, y, Math.sin(a) * q]; });
    const tri = (pts, uvs) => { pts.forEach(p => pos.push(...p)); uvs.forEach(t => uv.push(...t)); }, top = p => [p[0] / 3, p[2] / 3];
    const quad = (a, b, c, d, t) => { tri([a, b, c], [t[0], t[1], t[2]]); tri([a, c, d], [t[0], t[2], t[3]]); };
    const inner = ring(2.3, 0), rim = ring(size, 0), foot = ring(size - .3, -.7);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8; tri([[0, 0, 0], inner[j], inner[i]], [[0, 0], top(inner[j]), top(inner[i])]);
      quad(inner[i], inner[j], rim[j], rim[i], [inner[i], inner[j], rim[j], rim[i]].map(top)); quad(rim[i], rim[j], foot[j], foot[i], [[i, 0], [i + 1, 0], [i + 1, .3], [i, .3]]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, mat));
    // 影は半透明の八角形1枚
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 8), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .5, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.scale.set(...shadow, 1); blob.position.set(0, .02, .1); group.add(blob);
    return { group, mat };
  }
  return { SIZE, spot, atlas, Part, ring, studio, material, ground };
})();
if (typeof module !== 'undefined') module.exports = PS1Kit;
