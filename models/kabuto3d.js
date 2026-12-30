// カブトムシ(Trypoxylus dichotomus)オスの3Dモデル。形はすべてこのコードで生成する。
// 単位 1 = 1cm、+Y が上、+Z が前。THREE を渡して build() を呼ぶ。
const Kabuto3D = (() => {
  // ---- 距離関数 ----
  const clamp = t => Math.max(0, Math.min(1, t)), step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const ell = (c, r) => (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    const a = len3(x / r[0], y / r[1], z / r[2]), b = len3(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
    return b < 1e-9 ? -Math.min(...r) : a * (a - 1) / b;
  };
  const cone = (a, b, ra, rb) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
    return (x, y, z) => {
      x -= a[0]; y -= a[1]; z -= a[2];
      const t = Math.max(0, Math.min(1, (x * d[0] + y * d[1] + z * d[2]) / l));
      return len3(x - d[0] * t, y - d[1] * t, z - d[2] * t) - ra - (rb - ra) * t;
    };
  };
  const chain = (pts, k = .03) => blend(k, ...pts.slice(1).map((p, i) => cone(pts[i], p, pts[i][3], p[3])));
  const blend = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = smin(d, f[i](x, y, z), k); return d; };
  const flip = p => [-p[0], ...p.slice(1)];
  const both = make => blend(.02, make(p => p), make(flip));
  // YZ面内の曲線に沿う角。断面は三角形に寄せる
  const hornShaft = (pts, tri) => (x, y, z) => {
    let best = 1e9, out = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dy = b[0] - a[0], dz = b[1] - a[1], l = len3(dy, dz, 0);
      const t = Math.max(0, Math.min(1, ((y - a[0]) * dy + (z - a[1]) * dz) / l / l));
      const ny = y - a[0] - dy * t, nz = z - a[1] - dz * t, q = len3(x, ny, nz);
      if (q < best) {
        best = q;
        const side = (ny * dz - nz * dy) / l, r = a[2] + (b[2] - a[2]) * t;
        out = q - r * (1 + tri * Math.sin(3 * Math.atan2(side, x)));
      }
    }
    return out;
  };
  // 曲線を滑らかに細分する
  const smooth = (p, n = 6) => {
    const o = [];
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) {
      const t = j / n, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      o.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    }
    return [...o, p[p.length - 1]];
  };

  // ---- 距離関数からメッシュへ (surface nets) ----
  function mesh(f, lo, hi, h) {
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / h) + 1), [nx, ny, nz] = n, v = new Float32Array(nx * ny * nz).fill(9);
    const id = (i, j, k) => i + nx * (j + ny * k), B = 5, reach = h * B * 1.6;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
      const c = f(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), far = Math.abs(c) > reach;
      for (let c2 = k; c2 < Math.min(nz, k + B); c2++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++)
        v[id(a, b, c2)] = far ? c : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h);
    }
    const pos = [], nor = [], idx = [], cell = new Int32Array(v.length).fill(-1), e = h * .15;
    const grad = (x, y, z) => { const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = len3(g[0], g[1], g[2]) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / 2 / e]; };
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let c = 0, s = [0, 0, 0];
      const q = m => v[id(i + (m & 1), j + (m >> 1 & 1), k + (m >> 2))];
      for (let m = 0; m < 8; m++) for (const bit of [1, 2, 4]) if (!(m & bit)) {
        const a = q(m), b = q(m | bit);
        if (a < 0 !== b < 0) { const t = a / (a - b); c++; s[0] += (m & 1) + (bit === 1 ? t : 0); s[1] += (m >> 1 & 1) + (bit === 2 ? t : 0); s[2] += (m >> 2) + (bit === 4 ? t : 0); }
      }
      if (!c) continue;
      let p = [lo[0] + (i + s[0] / c) * h, lo[1] + (j + s[1] / c) * h, lo[2] + (k + s[2] / c) * h], g;
      for (let r = 0; r < 2; r++) { g = grad(...p); const d = Math.max(-h * .4, Math.min(h * .4, f(...p) / Math.max(g[3], .3))); p = p.map((w, m) => w - g[m] * d); }
      g = grad(...p); cell[id(i, j, k)] = pos.length / 3; pos.push(...p); nor.push(g[0], g[1], g[2]);
    }
    const quad = (a, b, c, d, turn) => { if (Math.min(a, b, c, d) >= 0) idx.push(...(turn ? [a, c, b, a, d, c] : [a, b, c, a, c, d])); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const a = v[id(i, j, k)] < 0, C = (x, y, z) => cell[id(i - x, j - y, k - z)];
      if (a !== v[id(i + 1, j, k)] < 0) quad(C(0, 1, 1), C(0, 0, 1), C(0, 0, 0), C(0, 1, 0), !a);
      if (a !== v[id(i, j + 1, k)] < 0) quad(C(1, 0, 1), C(1, 0, 0), C(0, 0, 0), C(0, 0, 1), !a);
      if (a !== v[id(i, j, k + 1)] < 0) quad(C(1, 1, 0), C(0, 1, 0), C(0, 0, 0), C(1, 0, 0), !a);
    }
    return { pos, nor, idx };
  }
  // 格子状の面。closeV なら v 方向に閉じる
  function sheet(nu, nv, f, closeV) {
    const pos = [], idx = [], w = closeV ? nv : nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j < w; j++) pos.push(...f(i / nu, j / nv));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j, b = i * w + (j + 1) % w; idx.push(a, a + w, b, b, a + w, b + w); }
    return { pos, idx };
  }

  // ---- 寸法 ----
  const HEAD = [0, 1.12, 1.9];
  const LEGS = [
    { id: 'fore', H: [.5, .72, 1.3], K: [1.42, 1.2, 2.0], A: [2.12, .3, 2.95], T: [2.72, .05, 3.45] },
    { id: 'mid', H: [.62, .62, .0], K: [1.78, 1.2, .32], A: [2.72, .3, .12], T: [3.42, .05, -.18] },
    { id: 'hind', H: [.55, .62, -.7], K: [1.62, 1.12, -1.28], A: [2.3, .3, -2.35], T: [2.72, .05, -3.0] },
  ];
  const HINGE = [.45, 1.95, .45], FEELER = [.36, .92, 2.42];
  const SCUT = { z: .5, y: 2.15 };

  // 上翅。会合線・肩の隆起・翅端の隆起・弱い条溝を持つ薄い殻
  const wing = (u, a) => {
    const w = 1.29 * (u < .45 ? .82 + .18 * Math.sin(u / .45 * Math.PI / 2) : (1 - ((u - .45) / .55) ** 2.7) ** (1 / 2.3));
    const t = 1.08 * (u < .38 ? .9 + .1 * Math.sin(u / .38 * Math.PI / 2) : (1 - ((u - .38) / .62) ** 2.5) ** (1 / 2.1));
    const ye = 1.24 - .1 * u, lip = 1 - .2 * (1 - clamp(u / .07)) ** 2, bump = (cu, ca, su, sa) => Math.exp(-(((u - cu) / su) ** 2) - ((a - ca) / sa) ** 2);
    let r = 1 + .045 * bump(.1, .95, .07, .2) + .04 * bump(.83, .8, .06, .22);
    const fade = step(.04, .16, u) * (1 - step(.78, .92, u));
    for (const c of [.24, .42, .6, .78]) r -= .0075 * fade * Math.exp(-(((a - c) / .022) ** 2));
    const x = w * lip * Math.sin(a), y = (t * lip * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .92) * (a > Math.PI / 2 ? .5 : 1);
    const seam = .03 * Math.exp(-((x / .025) ** 2)) - .012 * Math.exp(-(((x - .07) / .03) ** 2));
    return [x * r + .004, ye + y * r - seam, .52 - 3.08 * u];
  };

  // ---- 骨格: 関節ノードと動き。形の違うモデルで共用する ----
  function skeleton(THREE) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z), dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), rig = [];
    const node = (name, parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.name = name; g.position.set(...p); parent.add(g); return g; };
    const root = new THREE.Group(); root.name = 'kabutomushi';
    const body = node('body', root), head = node('head', body, HEAD), elytra = {}, antennae = {};
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      elytra[n] = node('elytron_' + n, body, [HINGE[0] * s, HINGE[1], HINGE[2]]);
      antennae[n] = node('antenna_' + n, head, [FEELER[0] * s - HEAD[0], FEELER[1] - HEAD[1], FEELER[2] - HEAD[2]]);
      for (const L of LEGS) {
        const l1 = dist(L.H, L.K), l2 = dist(L.K, L.A), l3 = dist(L.A, L.T), tag = `${L.id}_${n}`, m = p => V(p[0] * s, p[1], p[2]);
        const f = node('femur_' + tag, body, [L.H[0] * s, L.H[1], L.H[2]]), t = node('tibia_' + tag, f, [0, 0, l1]), r = node('tarsus_' + tag, t, [0, 0, l2]);
        rig.push({ tag, id: L.id, f, t, r, l1, l2, l3, H: m(L.H), A: m(L.A), T: m(L.T), pole: m(L.K).sub(m(L.H).add(m(L.A)).multiplyScalar(.5)).normalize(), group: (L.id === 'mid') === (s > 0) ? 1 : 0 });
      }
    }

    // ---- 姿勢 ----
    const frame = (dir, up) => { const z = dir.clone().normalize(), x = up.clone().cross(z).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)); };
    function plant(leg, offset) { // 足先の位置から腿節・脛節・符節の角度を逆算
      const inv = body.quaternion.clone().invert(), toBody = p => p.clone().sub(body.position).applyQuaternion(inv);
      const A = toBody(leg.A.clone().add(offset)), T = toBody(leg.T.clone().add(offset)), H = leg.H, d = A.clone().sub(H), len = Math.min(d.length(), (leg.l1 + leg.l2) * .999), dir = d.normalize();
      const a = (leg.l1 ** 2 - leg.l2 ** 2 + len ** 2) / 2 / len, up = leg.pole.clone().addScaledVector(dir, -leg.pole.dot(dir)).normalize();
      const K = H.clone().addScaledVector(dir, a).addScaledVector(up, Math.sqrt(Math.max(0, leg.l1 ** 2 - a * a))), end = H.clone().addScaledVector(dir, len);
      const qf = frame(K.clone().sub(H), leg.pole), qt = frame(end.clone().sub(K), leg.pole), qr = frame(T.sub(A), V(0, 1, 0).applyQuaternion(inv));
      leg.f.quaternion.copy(qf); leg.t.quaternion.copy(qf.clone().invert().multiply(qt)); leg.r.quaternion.copy(qt.clone().invert().multiply(qr));
    }
    const PI2 = Math.PI * 2, center = V(0, 1, -.6), still = V(0, 0, 0), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
    const feelers = [antennae.L, antennae.R];
    function pose(name, t) { // t は 0〜1
      let pitch = 0, y = 0, nod = 0, roll = 0, feet = () => still;
      const w = Math.sin(t * PI2);
      if (name === 'idle') { y = .025 * w; nod = .03 * Math.sin(t * PI2 + 1); }
      if (name === 'walk') {
        y = .02 * Math.cos(t * PI2 * 2); roll = .02 * w; nod = .03 * Math.sin(t * PI2 * 2);
        feet = leg => { const p = (t + leg.group * .5) % 1; return p < .5 ? V(0, 0, .36 - p * 1.44) : V(0, .34 * Math.sin((p - .5) * PI2), -.36 + (p - .5) * 1.44); };
      }
      if (name === 'lift') { // 角を差し込み、はね上げて戻す
        const down = ease(t / .28) - ease((t - .34) / .1), up = ease((t - .34) / .1) - ease((t - .6) / .36);
        nod = .22 * down - .42 * up; pitch = .1 * down - .2 * up; y = .12 * up;
      }
      body.quaternion.setFromEuler(new THREE.Euler(pitch, 0, roll));
      body.position.copy(center).sub(center.clone().applyQuaternion(body.quaternion)); body.position.y += y;
      head.rotation.set(nod, 0, 0);
      feelers.forEach((a, i) => a.rotation.set(.12 * Math.sin(t * PI2 + i), .1 * Math.sin(t * PI2 * 2 + i * 2) * (i ? -1 : 1), 0));
      rig.forEach(leg => plant(leg, feet(leg)));
    }
    // 他のツールでも使えるキーフレームに変換する
    function clip(name, seconds, n) {
      const moving = [body, head, ...feelers, ...rig.flatMap(l => [l.f, l.t, l.r])], times = [], q = moving.map(() => []), p = [];
      for (let i = 0; i <= n; i++) { pose(name, i / n); times.push(i / n * seconds); moving.forEach((o, j) => { const a = o.quaternion.clone(), b = q[j]; if (b.length && a.x * b.at(-4) + a.y * b.at(-3) + a.z * b.at(-2) + a.w * b.at(-1) < 0) a.set(-a.x, -a.y, -a.z, -a.w); b.push(...a.toArray()); }); p.push(...body.position.toArray()); }
      return new THREE.AnimationClip(name, seconds, [new THREE.VectorKeyframeTrack('body.position', times, p), ...moving.map((o, j) => new THREE.QuaternionKeyframeTrack(o.name + '.quaternion', times, q[j]))]);
    }
    const animations = [clip('idle', 3, 24), clip('walk', 1.1, 32), clip('lift', 1.5, 45)];
    pose('rest', 0);
    // 部位名を指す点(親ノード, その局所位置, 向き)
    const at = (o, p, n, org = [0, 0, 0]) => ({ node: o, pos: V(...p.map((v, i) => v - org[i])), dir: V(...n) });
    const leg = id => rig.find(l => l.tag === id);
    const parts = [
      { name: '頭角', note: '先が二度分かれ、4つの突起になる', ...at(head, [0, 1.95, 3.7], [0, 0, 0], HEAD) },
      { name: '胸角', note: '短く、先は一度だけ分かれる', ...at(body, [0, 2.6, 2.3], [0, 1, 0]) },
      { name: '複眼', note: '頭の左右', ...at(head, [.58, 1.08, 2.16], [1, 0, 0], HEAD) },
      { name: '触角', note: '先端の3枚が開閉する', ...at(head, [1.0, 1.02, 2.95], [.6, 0, .6], HEAD) },
      { name: '前胸背板', note: '胸の背をおおう板', ...at(body, [.6, 1.98, 1.15], [.3, 1, 0]) },
      { name: '小楯板', note: '左右の上翅にはさまる三角', ...at(body, [0, 2.25, .35], [0, 1, 0]) },
      { name: '上翅', note: '硬い前ばね。飛ぶ時に開く', ...at(body, [.75, 2.05, -1.2], [.6, 1, 0]) },
      { name: '前脚の脛節', note: '外側に3本の歯', ...{ node: leg('fore_L').t, pos: V(0, .12, .8), dir: V(.5, .5, .3) } },
      { name: '符節と爪', note: '5節の先に2本の爪', ...{ node: leg('hind_L').r, pos: V(0, .05, .4), dir: V(.7, .5, -.2) } },
      { name: '腹板', note: '腹側の節', ...at(body, [.3, .6, -1.45], [0, -1, 0]) },
    ];
    return { root, body, head, elytra, antennae, rig, animations, parts, pose };
  }

  function build(THREE, { detail = 1 } = {}) {
    const { root, body, head, elytra, antennae, rig, animations, parts, pose } = skeleton(THREE), rgb = s => new THREE.Color(s), h = .042 / detail;
    const COL = { black: rgb('#1a0907'), deep: rgb('#30110b'), red: rgb('#451c10'), rust: rgb('#6a3219'), hair: rgb('#c07a34') };
    const shell = new THREE.MeshPhysicalMaterial({ name: 'cuticle', vertexColors: true, roughness: .5, metalness: 0, clearcoat: .4, clearcoatRoughness: .34 });
    const eyeMat = new THREE.MeshPhysicalMaterial({ name: 'eye', color: '#0b0706', roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
    const hairMat = new THREE.MeshStandardMaterial({ name: 'hair', color: COL.hair, roughness: .8, side: THREE.DoubleSide });
    const mix = (a, b, t) => a.clone().lerp(b, clamp(t));

    function make(name, g, mat, paint, parent, origin = [0, 0, 0]) {
      const geo = new THREE.BufferGeometry(), p = new Float32Array(g.pos);
      if (paint) { const c = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const q = paint(p[i], p[i + 1], p[i + 2]); c[i] = q.r; c[i + 1] = q.g; c[i + 2] = q.b; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
      for (let i = 0; i < p.length; i++) p[i] -= origin[i % 3];
      geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setIndex(g.idx);
      g.nor ? geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(g.nor), 3)) : geo.computeVertexNormals();
      return add(name, geo, mat, parent);
    }
    function add(name, geo, mat, parent) { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
    // 根元から先へ細くなる毛
    function hairs(name, list, parent, origin = [0, 0, 0]) {
      const pos = [], idx = [];
      for (const [p, d, w] of list) {
        const n = pos.length / 3, s = Math.hypot(d[0], d[2]) || 1, a = [d[2] / s * w, 0, -d[0] / s * w];
        for (const q of [[0, 1], [0, -1], [.6, .6], [.6, -.6], [1, 0]]) pos.push(...p.map((c, i) => c + d[i] * q[0] + a[i] * q[1] - (i === 1 ? q[0] ** 2 * .05 : 0)));
        idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
      }
      return make(name, { pos, idx }, hairMat, null, parent, origin);
    }
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

    // 胸部下面と腹部。腹板の節を溝で表す
    const under = blend(.25, ell([0, 1.12, -.15], [1.06, .56, .95]), ell([0, 1.14, -1.28], [1.12, .58, 1.31]), ell([0, .78, .05], [.5, .25, .7]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.95, -1.28, -1.6, -1.92, -2.24].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return under(x, y, z) + (y < 1.25 ? .028 * s : 0);
    }, [-1.3, .35, -2.85], [1.3, 1.95, .95], h * 1.15), shell, (x, y, z) => mix(COL.red, COL.deep, step(-.6, .4, z) * .8 + step(.7, 1.1, Math.abs(x)) * .3), body);

    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      const hinge = [HINGE[0] * s, HINGE[1], HINGE[2]], g = elytra[n], M = Math.round(72 * detail), N = Math.round(100 * detail), aMax = Math.PI / 2 + .32;
      const geo = sheet(M, N, (i, j) => {
        const u = 1 - (1 - i) ** 1.9, inner = j > .8, k = inner ? (1 - j) / .2 : j / .8, a = aMax * (1 - Math.cos(Math.PI * k)) / 2, p = wing(Math.min(u, .9995), a);
        if (inner) { const q = .045; p[0] = Math.max(.004, p[0] - q * Math.sin(a)); p[1] -= q * Math.max(0, Math.cos(a)); }
        return [p[0] * s, p[1], p[2]];
      }, true);
      if (s > 0) for (let i = 0; i < geo.idx.length; i += 3) [geo.idx[i], geo.idx[i + 1]] = [geo.idx[i + 1], geo.idx[i]];
      make('elytron_shell_' + n, geo, shell, (x, y, z) => { const ax = Math.abs(x); return mix(mix(COL.red, COL.rust, .55 * Math.exp(-(((ax - .55) / .4) ** 2)) * step(-2.4, -.6, z)), COL.black, .75 * Math.exp(-((ax / .05) ** 2)) + .55 * (1 - step(1.15, 1.45, y)) + .45 * step(.1, .5, z)); }, g, hinge);
    }
    // 小楯板: 前翅の付け根にはさまる三角の板
    make('scutellum', mesh((x, y, z) => {
      const t = (SCUT.z - z) / .46, w = .3 * (1 - clamp(t)) + .015;
      return Math.max(Math.abs(x) - w, Math.abs(z - SCUT.z + .23) - .25, Math.abs(y - SCUT.y - .045 - .05 * clamp(t) + x * x * .5) - .045) * .8 - .02;
    }, [-.42, 1.95, -.05], [.42, 2.4, .85], h * .55), shell, () => COL.deep, body);

    // 前胸背板と、先が一度だけ分かれる胸角
    const thHorn = smooth([[1.86, 1.15, .36], [2.12, 1.55, .25], [2.36, 1.9, .165], [2.54, 2.22, .135], [2.62, 2.46, .14]]);
    const thorax = blend(.16,
      blend(.3, ell([0, 1.34, .98], [1.15, .92, .9]), ell([0, 1.22, 1.5], [.86, .66, .6])),
      both(m => chain(smooth([[1.0, 1.2, .5, .045], [1.1, 1.17, .95, .045], [.98, 1.12, 1.42, .045], [.74, 1.08, 1.76, .04]]).map(m), .02)),
      hornShaft(thHorn, .1), both(m => chain(smooth([[0, 2.61, 2.42, .125], [.15, 2.65, 2.6, .1], [.33, 2.66, 2.78, .028]]).map(m), .02)));
    make('pronotum', mesh((x, y, z) => { const d = thorax(x, y, z), c = .4 - z + .1 * x * x; return -smin(-d, -c, .08); }, [-1.35, .3, .25], [1.35, 2.95, 3.0], h),
      shell, (x, y, z) => mix(mix(COL.deep, COL.red, .35 * step(.5, 1, Math.abs(x))), COL.black, .8 * step(1.4, 2.5, z) + .3 * step(2.1, 2.5, y)), body);

    // 頭部: 頭楯、複眼、二度分かれる頭角、触角、口の毛
    const spine = smooth([[1.2, 2.2, .34], [1.36, 2.62, .25], [1.5, 3.05, .19], [1.75, 3.52, .16], [2.14, 3.95, .15], [2.6, 4.24, .16], [2.88, 4.35, .19]]);
    const fork = m => blend(.09,
      chain([[0, 2.84, 4.33, .17], [.24, 3.04, 4.42, .13], [.44, 3.17, 4.5, .105]].map(m), .06),
      chain(smooth([[.42, 3.16, 4.49, .1], [.62, 3.22, 4.6, .075], [.82, 3.21, 4.74, .024]]).map(m), .02),
      chain(smooth([[.42, 3.16, 4.49, .1], [.53, 3.33, 4.5, .078], [.58, 3.54, 4.46, .024]]).map(m), .02));
    const skull = blend(.12, ell([0, 1.1, 2.12], [.52, .36, .46]), ell([0, .98, 2.5], [.34, .16, .34]),
      both(m => ell(m([.17, .97, 2.78]), [.15, .07, .11])), both(m => chain([[.36, 1.08, 2.42, .07], [.52, 1.1, 2.3, .05], [.6, 1.11, 2.16, .03]].map(m))),
      hornShaft(spine, .13), both(fork));
    make('head_shell', mesh(skull, [-.98, .6, 1.55], [.98, 3.7, 4.9], h * .88), shell, (x, y, z) => mix(COL.deep, COL.black, .3 + .7 * step(2.9, 4.2, z)), head, HEAD);
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      const eye = new THREE.SphereGeometry(.17, 28, 20); eye.scale(.8, 1, 1); eye.translate(.5 * s - HEAD[0], 1.06 - HEAD[1], 2.16 - HEAD[2]); add('eye_' + n, eye, eyeMat, head);
      // 触角: 柄節 + 中間節 + 先端3枚の片状部
      const P = [FEELER[0] * s, FEELER[1], FEELER[2]], ant = antennae[n], m = p => [p[0] * s, ...p.slice(1)];
      const beads = []; for (let i = 0; i < 6; i++) beads.push(ell(m([.68 + i * .045, .95 + i * .008, 2.62 + i * .035]), [.036, .034, .036]));
      const lam = [0, 1, 2].map(i => ell(m([.97 + i * .05, 1.0 + i * .015, 2.92 + i * .015]), [.026, .07, .16]));
      make('antenna_shell_' + n, mesh(blend(.02, chain([[.36, .92, 2.42, .04], [.5, .92, 2.5, .035], [.66, .95, 2.6, .055]].map(m)), ...beads, cone(m([.92, .99, 2.8]), m([1.04, 1.02, 2.8]), .03, .03), ...lam), [s > 0 ? .25 : -1.2, .8, 2.3], [s > 0 ? 1.2 : -.25, 1.2, 3.2], h * .45), shell, () => COL.red, ant, P);
      make('palp_' + n, mesh(chain(smooth([[.2, .84, 2.5, .04], [.3, .74, 2.68, .035], [.32, .68, 2.86, .045], [.28, .67, 2.98, .03]]).map(m)), [s > 0 ? .08 : -.45, .55, 2.35], [s > 0 ? .45 : -.08, .95, 3.12], h * .6), shell, () => COL.red, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 150; i++) { const x = (rnd() - .5) * .42; brush.push([[x, .85 + rnd() * .04, 2.5 + rnd() * .24], [x * .3 + (rnd() - .5) * .08, -.1 - rnd() * .1, .14 + rnd() * .1], .007]); }
    hairs('mouth_brush', brush, head, HEAD);
    const fringe = []; for (let i = 0; i < 520; i++) { const s = i & 1 ? 1 : -1, z = -.6 + rnd() * 2.4, w = (z > .55 ? .98 - (z - 1) ** 2 * .3 : .86) * (.8 + rnd() * .2); fringe.push([[s * w, (z > .55 ? .92 : .78) + rnd() * .1, z], [s * (.08 + rnd() * .1), -.13 - rnd() * .1, (rnd() - .5) * .16], .006]); }
    hairs('body_fringe', fringe, body);

    // ---- 脚: 腿節・脛節・符節を関節で接続。局所座標は +Z が先端、+Y が外側 ----
    const thin = (f, kx) => (x, y, z) => f(x / kx, y, z) * kx;
    for (const L of LEGS) {
      const pair = rig.filter(l => l.id === L.id), { l1, l2, l3 } = pair[0], fore = L.id === 'fore', k = h * .78;
      const femur = mesh(thin(blend(.08, chain(smooth([[0, 0, -.12, .15], [0, 0, l1 * .25, .21], [0, .01, l1 * .6, .215], [0, 0, l1, .125]])), ell([0, 0, -.02], [.26, .22, .24])), .78), [-.3, -.35, -.4], [.3, .35, l1 + .25], k);
      const spikes = fore ? [[.4, .19], [.68, .25], [.97, .3]] : [[.42, .13], [.72, .16]];
      const crown = fore ? [] : [-1, 0, 1].map(i => cone([i * .09, .08, l2 * .96], [i * .15, .17, l2 + .13], .05, .012));
      const tibia = mesh(blend(.05, thin(chain(smooth([[0, 0, 0, .1], [0, 0, l2 * .3, .095], [0, .015, l2 * .7, .135], [0, .02, l2 * .97, .15]])), .8),
        ...spikes.map(([t, n]) => cone([0, .06, l2 * (t - .05)], [0, .1 + n, l2 * t + .07], .075, .015)), ...crown,
        ...[-1, 1].slice(fore ? 1 : 0).map(i => cone([i * .06, -.09, l2 * .97], [i * .1, -.16, l2 + .2], .035, .01))), [-.26, -.32, -.18], [.26, .5, l2 + .32], k * .9);
      const seg = l3 * .72 / 5, parts = [];
      for (let i = 0; i < 5; i++) parts.push(cone([0, 0, i * seg + .02], [0, 0, (i + 1) * seg - .015 + (i === 4 ? .06 : 0)], .032, i === 4 ? .055 : .052), ...(i < 4 ? [-1, 1].map(s => cone([s * .02, -.02, (i + 1) * seg - .04], [s * .05, -.06, (i + 1) * seg + .03], .024, .016)) : []));
      const claws = [-1, 1].map(s => chain(smooth([[s * .02, .01, l3 * .77, .034], [s * .1, .03, l3 * .88, .031], [s * .14, -.02, l3 * .98, .026], [s * .135, -.06, l3 * 1.01, .018]]), .01));
      const tarsus = mesh(blend(.012, ...parts, ...claws), [-.24, -.16, -.08], [.24, .14, l3 + .12], Math.min(h * .42, .0235));
      for (const { tag, f, t, r } of pair) {
        make('femur_shell_' + tag, femur, shell, (x, y, z) => mix(COL.red, COL.deep, .35 + z / l1 * .6), f);
        make('tibia_shell_' + tag, tibia, shell, (x, y, z) => mix(COL.deep, COL.black, z / l2 + y), t);
        make('tarsus_shell_' + tag, tarsus, shell, () => COL.black, r);
      }
    }

    return { root, animations, parts, pose };
  }
  return { build, skeleton, wing, HEAD, HINGE, FEELER };
})();
if (typeof module !== 'undefined') module.exports = Kabuto3D;
