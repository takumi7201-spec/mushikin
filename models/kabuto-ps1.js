// カブトムシのローポリ版。初代プレイステーション世代の制約を目安にした独自モデル。
// 骨格と動きは kabuto3d.js と共用。面は手組み、テクスチャは128×128・16色を1枚だけ使う。
const KabutoPS1 = (() => {
  const Base = typeof module !== 'undefined' ? require('./kabuto3d.js') : Kabuto3D;
  const SIZE = 128, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // ---- テクスチャ: 部位ごとの矩形に、光と影まで描き込む ----
  const R = { wing: [0, 0, 64, 64], pro: [64, 0, 64, 64], horn: [0, 64, 32, 64], eye: [32, 64, 32, 32], hair: [32, 96, 32, 32], belly: [64, 64, 64, 64] };
  const RED = ['120705', '2f140d', '431c10', '5a2613', '743319', '8f4322', 'b05c33', 'd08a57', 'f0c79a'];
  const DARK = ['120705', '1f0d09', '2f140d', '3a2620', '574038', '80665a', 'd9c3ae'];
  const HAIR = ['431c10', '743319', 'c07a34', 'e8a850'];
  const PALETTE = [...new Set([...RED, ...DARK, ...HAIR])];
  const spot = (u, v, cu, cv, su, sv) => Math.exp(-(((u - cu) / su) ** 2) - ((v - cv) / sv) ** 2);
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => {
      let l = .46 + .5 * spot(u, v, .38, .3, .16, .24) + .16 * spot(u, v, .5, .75, .2, .2) - .42 * Math.max(0, u - .68) / .32 - .22 * v * v;
      for (const c of [.2, .36, .52, .66]) if (Math.abs(u - c) < .012 && v > .08 && v < .86) l -= .13;
      return [RED, u < .035 ? .02 : v < .05 ? .1 : l];
    },
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => [DARK, .54 + .5 * spot(u, v, .36, .4, .1, .16) + .24 * spot(u, v, .66, .45, .14, .25) - .34 * Math.abs(u - .5) * 2 - .16 * v + (v < .06 ? -.3 : 0)],
    horn: (u, v) => [DARK, .46 + .36 * spot(u, 0, .12, 0, .07, 1) * (1 - .4 * v) - .22 * spot(u, 0, .62, 0, .16, 1) - .1 * v],
    eye: (u, v) => [DARK, .06 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .25 + .6 * v + ((u * 32 | 0) % 3 ? .15 : -.3)],
    belly: (u, v) => { const s = (v * 7 + .5 * (u - .5) ** 2 * 4) % 1; return u < .1 || u > .9 ? [HAIR, .2 + ((v * 64 | 0) % 3) * .28] : [RED, v > .36 && s < .13 ? .02 : .2 + .2 * s + .1 * v]; },
  };
  function atlas() {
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
    leaf(name, pts) { // 裏表とも見える薄い三角
      const c = mid(pts), uvs = [this.uv(name, .2, .1), this.uv(name, .8, .1), this.uv(name, .5, .9)], e = pts[1].map((v, i) => v - pts[0][i]), f = pts[2].map((v, i) => v - pts[0][i]);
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

  function build(THREE) {
    const k = Base.skeleton(THREE), { HEAD, HINGE, FEELER, wing } = Base;
    const map = new THREE.DataTexture(atlas(), SIZE, SIZE); map.name = 'kabuto_ps1'; map.magFilter = map.minFilter = THREE.NearestFilter; map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ name: 'ps1', map, roughness: 1, metalness: 0 });
    const put = (name, part, parent) => { const m = new THREE.Mesh(part.geometry(THREE), mat); m.name = name; parent.add(m); };
    const ring = (n, z, rx, top, bottom, y, from = 0) => Array.from({ length: n }, (_, j) => { const a = from + j / n * Math.PI * 2, s = Math.sin(a); return [Math.cos(a) * rx, y + s * (s > 0 ? top : bottom), z]; });

    // 腹側。上は上翅に隠れるので作らない
    const under = (z, w, d) => [[-w, 1.3, z], [-w * .72, 1.18 - d * .75, z], [0, 1.18 - d, z], [w * .72, 1.18 - d * .75, z], [w, 1.3, z]];
    put('abdomen', new Part().loft('belly', [under(.55, .95, .55), under(-.3, 1.15, .64), under(-1.3, 1.22, .58), under(-2.1, .95, .42), under(-2.6, .3, .1)], { close: false, inner: c => [0, 1.6, c[2]] }), k.body);

    // 前胸と胸角
    const chest = new Part().loft('pro', [[.42, .98, .86, .7, 1.28], [1.0, 1.16, .94, .78, 1.3], [1.6, .92, .66, .62, 1.24], [2.0, .5, .3, .34, 1.12]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2)), { caps: [true, true] });
    chest.limb('horn', [[0, 1.9, 1.15, .36], [0, 2.38, 1.92, .18], [0, 2.6, 2.42, .15]]);
    for (const s of [1, -1]) chest.limb('horn', [[0, 2.6, 2.36, .14], [s * .34, 2.66, 2.8, 0]], 3, { v: [.6, 1] });
    put('pronotum', chest, k.body);
    const y = 2.27, sc = new Part(), P = [[-.32, y - .1, .5], [.32, y - .1, .5], [0, y + .03, .02]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭と、二度分かれる頭角
    const face = new Part(HEAD).loft('horn', [[1.6, .36, .3, .3, 1.12], [2.12, .5, .34, .34, 1.1], [2.55, .36, .2, .2, 1.0], [2.88, .27, .07, .07, .96]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    face.limb('horn', [[0, 1.2, 2.2, .33], [0, 1.5, 3.05, .2], [0, 2.1, 3.92, .165], [0, 2.86, 4.34, .2]]);
    for (const s of [1, -1]) {
      face.limb('horn', [[0, 2.76, 4.3, .17], [s * .44, 3.17, 4.5, .13]], 4, { v: [.5, .8] });
      face.limb('horn', [[s * .4, 3.13, 4.48, .125], [s * .84, 3.21, 4.76, 0]], 3, { v: [.7, 1] }); face.limb('horn', [[s * .4, 3.13, 4.48, .125], [s * .58, 3.58, 4.46, 0]], 3, { v: [.7, 1] });
      // 複眼は四角錐
      const e = [[.42, 1.24, 2.14], [.42, 1.06, 2.34], [.42, .88, 2.14], [.42, 1.06, 1.96]].map(p => [p[0] * s, p[1], p[2]]), tip = [.68 * s, 1.07, 2.17];
      e.forEach((p, i) => { const c = [[.5, 0], [1, .5], [.5, 1], [0, .5]]; face.tri([p, e[(i + 1) % 4], tip], [face.uv('eye', ...c[i]), face.uv('eye', ...c[(i + 1) % 4]), face.uv('eye', .5, .5)], [0, 1.06, 2.15]); });
      face.leaf('hair', [[s * .02, .9, 2.6], [s * .24, .9, 2.55], [s * .13, .74, 2.96]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('belly', [[.36 * s, .92, 2.42, .05], [.95 * s, 1.0, 2.8, .05]], 3, { v: [.5, .6] }).limb('belly', [[.93 * s, 1.0, 2.76, .05], [1.02 * s, 1.02, 2.95, .13], [1.06 * s, 1.03, 3.1, 0]], 4, { v: [.5, .7] });
      put('antenna_shell_' + n, ant, k.antennae[n]);

      // 上翅: 精細版と同じ曲面を粗く取る
      const wingPart = new Part([HINGE[0] * s, HINGE[1], HINGE[2]]), rows = [0, .12, .4, .68, .88, .9995];
      wingPart.loft('wing', rows.map(u => [0, .5, 1.0, 1.5, 1.86].map(a => { const p = wing(u, a); return [p[0] * s, p[1], p[2]]; })), { close: false, inner: c => [.45 * s, 1.1, Math.max(-1.9, Math.min(.1, c[2]))] });
      put('elytron_shell_' + n, wingPart, k.elytra[n]);
    }
    put('head_shell', face, k.head);

    // 脚
    for (const { tag, id, f, t, r, l1, l2, l3 } of k.rig) {
      const fore = id === 'fore', shin = new Part().limb('horn', [[0, 0, -.04, .1], [0, .02, l2, .16]], 4, { flat: .8 }), foot = new Part();
      put('femur_shell_' + tag, new Part().limb('horn', [[0, 0, -.16, .13], [0, 0, l1 * .45, .23], [0, 0, l1 + .05, .12]], 4, { flat: .8, cap: true }), f);
      for (const [q, h] of fore ? [[.4, .19], [.68, .25], [.97, .3]] : [[.5, .17], [.97, .24]]) shin.leaf('horn', [[0, .05, l2 * q - .16], [0, .05, l2 * q + .02], [0, .1 + h, l2 * q + .09]]);
      put('tibia_shell_' + tag, shin, t);
      foot.limb('horn', [[0, 0, 0, .06], [0, 0, l3 * .78, .05]], 3, { v: [.5, .9] });
      for (const s of [1, -1]) foot.leaf('horn', [[s * .01, .02, l3 * .7], [s * .09, .03, l3 * .76], [s * .15, -.04, l3 * 1.04]]);
      put('tarsus_shell_' + tag, foot, r);
    }
    return { ...k, map };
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
  function ground(THREE) {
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
    const inner = ring(2.3, 0), rim = ring(4.5, 0), foot = ring(4.2, -.7);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8; tri([[0, 0, 0], inner[j], inner[i]], [[0, 0], top(inner[j]), top(inner[i])]);
      quad(inner[i], inner[j], rim[j], rim[i], [inner[i], inner[j], rim[j], rim[i]].map(top)); quad(rim[i], rim[j], foot[j], foot[i], [[i, 0], [i + 1, 0], [i + 1, .3], [i, .3]]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, mat));
    // 影は半透明の八角形1枚
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 8), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .5, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.scale.set(1.7, 2.9, 1); blob.position.set(0, .02, .1); group.add(blob);
    return { group, mat };
  }
  return { build, material, ground, atlas, PALETTE, SIZE };
})();
if (typeof module !== 'undefined') module.exports = KabutoPS1;
