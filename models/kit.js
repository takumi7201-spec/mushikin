// 甲虫の3Dモデルに共通する道具: 形づくり、骨格、動き、脚と上翅の組み立て。
// 単位 1 = 1cm、+Y が上、+Z が前。虫ごとの寸法は spec として渡す。
const BeetleKit = (() => {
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

  // 中心線 [x, y, z, 半径, 横の半径(省くと円)] に沿う滑らかな管。YZ面内の曲線向け。粗く探してから近くだけを調べる
  const tube = line => {
    const q = smooth(line, 48), n = q.length, d2 = (i, x, y, z) => (x - q[i][0]) ** 2 + (y - q[i][1]) ** 2 + (z - q[i][2]) ** 2;
    return (x, y, z) => {
      let b = 0, m = 1e9; for (let i = 0; i < n; i += 12) { const d = d2(i, x, y, z); if (d < m) { m = d; b = i; } }
      const from = Math.max(0, b - 12), to = Math.min(n - 1, b + 12); for (let i = from; i <= to; i++) { const d = d2(i, x, y, z); if (d < m) { m = d; b = i; } }
      let best = 1e9; for (const i of [b - 1, b]) if (i >= 0 && i < n - 1) {
        const a = q[i], c = q[i + 1], e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], t = clamp(((x - a[0]) * e[0] + (y - a[1]) * e[1] + (z - a[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2));
        const X = x - a[0] - e[0] * t, Y = y - a[1] - e[1] * t, Z = z - a[2] - e[2] * t, r = a[3] + (c[3] - a[3]) * t;
        if (a.length < 5) { best = Math.min(best, Math.hypot(X, Y, Z) - a[3] - (c[3] - a[3]) * t); continue; }
        const rx = a[4] + (c[4] - a[4]) * t, v = Math.hypot(Y, Z), A = Math.hypot(X / rx, v / r), B = Math.hypot(X / rx / rx, v / r / r);
        best = Math.min(best, B < 1e-9 ? -Math.min(r, rx) : A * (A - 1) / B);
      }
      return best;
    };
  };

  // z で切った楕円を前後につなぐ。rows: [z, 中心の高さ, 上の半径, 下の半径, 横の半径]
  const sliced = rows => {
    const q = smooth(rows, 10);
    return (x, y, z) => {
      let i = 0; while (i < q.length - 2 && q[i + 1][0] < z) i++;
      const a = q[i], b = q[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])), [, c, up, low, u] = a.map((w, j) => w + (b[j] - w) * t), Y = y - c, v = Y > 0 ? up : low;
      const A = Math.hypot(x / u, Y / v), B = Math.hypot(x / u / u, Y / v / v); return B < 1e-9 ? -Math.min(u, v) : A * (A - 1) / B;
    };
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

  // 角の丸い箱
  const rbox = (c, h, r) => (x, y, z) => {
    x = Math.abs(x - c[0]) - h[0] + r; y = Math.abs(y - c[1]) - h[1] + r; z = Math.abs(z - c[2]) - h[2] + r;
    return len3(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - r;
  };
  const mirror = (p, s) => [p[0] * s, p[1], p[2]], SIDES = [[1, 'L'], [-1, 'R']];

  // 上翅の曲面。u: 付け根→翅端、a: 会合線からの角度。会合線・肩と翅端の隆起・弱い条溝を持つ
  const wing = ({ w: W, t: H, ye: Y, z0, len, stria = .0075, outline: [front, mid, p, q] = [.82, .45, 2.7, 2.3], crest, drop = .1, lines = [.24, .42, .6, .78] }) => (u, a) => { // drop: 縁が翅端へ向かって下がる高さ。lines: すじの位置(会合線からの角度)。outline: 肩の幅、最も広い位置、翅端のすぼまり方。crest: 最も高い位置と、付け根の高さの割合。rows: 行の番号(0〜1)→u。付け根の模様を細かく描きたい時に使う
    const w = W * (u < mid ? front + (1 - front) * Math.sin(u / mid * Math.PI / 2) : (1 - ((u - mid) / (1 - mid)) ** p) ** (1 / q));
    const t = H * (crest ? (u < crest[0] ? crest[1] + (1 - crest[1]) * Math.sin(u / crest[0] * Math.PI / 2) : (1 - ((u - crest[0]) / (1 - crest[0])) ** 2.5) ** (1 / 2.1)) : u < .38 ? .9 + .1 * Math.sin(u / .38 * Math.PI / 2) : (1 - ((u - .38) / .62) ** 2.5) ** (1 / 2.1));
    const ye = Y - drop * u, lip = 1 - .2 * (1 - clamp(u / .07)) ** 2, bump = (cu, ca, su, sa) => Math.exp(-(((u - cu) / su) ** 2) - ((a - ca) / sa) ** 2);
    let r = 1 + .045 * bump(.1, .95, .07, .2) + .04 * bump(.83, .8, .06, .22);
    const fade = step(.04, .16, u) * (1 - step(.78, .92, u));
    for (const c of lines) r -= stria * fade * Math.exp(-(((a - c) / .022) ** 2));
    const x = w * lip * Math.sin(a), y = (t * lip * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .92) * (a > Math.PI / 2 ? .5 : 1);
    const seam = .03 * Math.exp(-((x / .025) ** 2)) - .012 * Math.exp(-(((x - .07) / .03) ** 2));
    return [x * r + .004, ye + y * r - seam, z0 - len * u];
  };

  // クワガタの戦う動き: アゴを開いて差し込み、はさんで持ち上げる
  const grab = (t, ease) => {
    const open = ease(t / .2) - ease((t - .3) / .07), grip = ease((t - .3) / .07) - ease((t - .78) / .2), up = ease((t - .4) / .13) - ease((t - .68) / .3), down = ease(t / .22) - ease((t - .4) / .1);
    return { jaw: .3 * open - .13 * grip, nod: .08 * down - .3 * up, pitch: .03 * down - .15 * up, y: .1 * up };
  };

  // ---- 骨格: 関節ノードと動き。精細版とローポリ版で共用する ----
  function skeleton(THREE, spec) {
    const { HEAD, HINGE, FEELER, JAW, LEGS } = spec;
    const V = (x, y, z) => new THREE.Vector3(x, y, z), dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), sub = (a, b) => a.map((v, i) => v - b[i]), rig = [];
    const node = (name, parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.name = name; g.position.set(...p); parent.add(g); return g; };
    const root = new THREE.Group(); root.name = spec.id; if (spec.scale) root.scale.setScalar(spec.scale); // 大きい虫は標準の大きさで作り、倍率で実寸にする
    const body = node('body', root), head = node('head', body, HEAD), elytra = {}, antennae = {}, jaws = {};
    for (const [s, n] of SIDES) {
      elytra[n] = node('elytron_' + n, body, mirror(HINGE, s));
      antennae[n] = node('antenna_' + n, head, sub(mirror(FEELER, s), HEAD));
      if (JAW) jaws[n] = node('mandible_' + n, head, sub(mirror(JAW, s), HEAD));
      for (const L of LEGS) {
        const l1 = dist(L.H, L.K), l2 = dist(L.K, L.A), l3 = dist(L.A, L.T), tag = `${L.id}_${n}`, m = p => V(p[0] * s, p[1], p[2]);
        const f = node('femur_' + tag, body, [L.H[0] * s, L.H[1], L.H[2]]), t = node('tibia_' + tag, f, [0, 0, l1]), r = node('tarsus_' + tag, t, [0, 0, l2]);
        rig.push({ tag, id: L.id, f, t, r, l1, l2, l3, H: m(L.H), A: m(L.A), T: m(L.T), air: L.air && L.air.map(m), pole: m(L.K).sub(m(L.H).add(m(L.A)).multiplyScalar(.5)).normalize(), group: (L.id === 'mid') === (s > 0) ? 1 : 0 });
      }
    }

    const frame = (dir, up) => { const z = dir.clone().normalize(), x = up.clone().cross(z).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)); };
    function plant(leg, offset, air = 0) { // 足先の位置から腿節・脛節・符節の角度を逆算
      const inv = body.quaternion.clone().invert(), toBody = p => p.clone().sub(body.position).applyQuaternion(inv);
      const A = toBody(leg.A.clone().add(offset)), T = toBody(leg.T.clone().add(offset)); if (air) { A.lerp(leg.air[0], air); T.lerp(leg.air[1], air); }
      const H = leg.H, d = A.clone().sub(H), len = Math.min(d.length(), (leg.l1 + leg.l2) * .999), dir = d.normalize();
      const a = (leg.l1 ** 2 - leg.l2 ** 2 + len ** 2) / 2 / len, up = leg.pole.clone().addScaledVector(dir, -leg.pole.dot(dir)).normalize();
      const K = H.clone().addScaledVector(dir, a).addScaledVector(up, Math.sqrt(Math.max(0, leg.l1 ** 2 - a * a))), end = H.clone().addScaledVector(dir, len);
      const qf = frame(K.clone().sub(H), leg.pole), qt = frame(end.clone().sub(K), leg.pole), qr = frame(T.sub(A), V(0, 1, 0).applyQuaternion(inv));
      leg.f.quaternion.copy(qf); leg.t.quaternion.copy(qf.clone().invert().multiply(qt)); leg.r.quaternion.copy(qt.clone().invert().multiply(qr));
    }
    const PI2 = Math.PI * 2, center = V(0, 1, -.6), still = V(0, 0, 0), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
    const feelers = [antennae.L, antennae.R];
    // 走る足運び: 前後の脚と反対側の中脚の3本を1組にして、交互に踏みかえる。1周期で RUN.length 進めば、接地した足は地面に対して滑らない
    const RUN = { half: .7, duty: .55, height: .55 }; RUN.length = RUN.half * 2 / RUN.duty;
    for (const leg of rig) { const L = (leg.l1 + leg.l2) * .985, fits = d => leg.A.clone().sub(leg.H).add(V(0, 0, d)).length() < L; let a = 0, b = 0; while (fits(a) && a < 2) a += .02; while (fits(-b) && b < 2) b += .02; leg.mid = Math.min(0, a - RUN.half - .06) + Math.max(0, RUN.half + .06 - b); } // 脚の届く範囲に合わせて、振る中心を前後にずらす
    function stride(leg, phase) {
      const { half: h, duty: d, height } = RUN, p = (((phase + leg.group * .5 + (leg.id === 'fore' ? .03 : leg.id === 'hind' ? -.03 : 0)) % 1) + 1) % 1, side = Math.sign(leg.A.x);
      if (p < d) return V(0, 0, leg.mid + h - 2 * h * p / d);
      const q = (p - d) / (1 - d), m = -2 * h * (1 - d) / d, z = (2 * q ** 3 - 3 * q * q + 1) * -h + (q ** 3 - 2 * q * q + q) * m + (3 * q * q - 2 * q ** 3) * h + (q ** 3 - q * q) * m, up = Math.sin(Math.PI * q ** .8); // 離れる時も着く時も、地面の流れと同じ速さ
      return V(side * .16 * up, height * up, leg.mid + z);
    }
    function pose(name, t, gait, lean) { // t は 0〜1。gait: { p: 足運びの周期, k: 強さ 0〜1 } を渡すと、その姿勢のまま走る。lean: { y, pitch, roll, nod } は、足を着けたまま胴に足す傾き
      const m = { pitch: 0, y: 0, nod: 0, roll: 0, jaw: 0 }, w = Math.sin(t * PI2); let feet = () => still, air = 0; // air: L.air のある脚を床から離し、体に対する位置 [足首, 足先] へ伸ばす割合
      if (name === 'idle') { m.y = .025 * w; m.nod = .03 * Math.sin(t * PI2 + 1); m.jaw = .04 * w; }
      if (name === 'walk') {
        m.y = .02 * Math.cos(t * PI2 * 2); m.roll = .02 * w; m.nod = .03 * Math.sin(t * PI2 * 2);
        feet = leg => { const p = (t + leg.group * .5) % 1; return p < .5 ? V(0, 0, .36 - p * 1.44) : V(0, .34 * Math.sin((p - .5) * PI2), -.36 + (p - .5) * 1.44); };
      }
      if (name === 'lift') { // 虫ごとの戦う動き。reach があれば前脚の足先も動かす [外, 上, 前]
        Object.assign(m, spec.lift(t, ease)); air = m.air || 0;
        if (spec.reach) { const [x, y, z] = spec.reach(t, ease); feet = leg => leg.id === 'fore' ? V(x * Math.sign(leg.A.x), y, z) : still; }
      }
      if (lean) for (const k in lean) m[k] += lean[k];
      const run = gait ? gait.k * (1 - air) : 0; let yaw = 0;
      if (run) { const a = gait.p * PI2, base = feet; feet = leg => base(leg).clone().add(stride(leg, gait.p).multiplyScalar(run)); m.y += run * (.05 * Math.cos(a * 2 + .5) - .05); m.pitch += run * .022 * Math.sin(a * 2); m.roll += run * .03 * Math.sin(a); m.nod += run * .035 * Math.sin(a * 2 + .9); yaw = run * .035 * Math.cos(a); }
      body.quaternion.setFromEuler(new THREE.Euler(m.pitch, yaw, m.roll));
      body.position.copy(center).sub(center.clone().applyQuaternion(body.quaternion)); body.position.y += m.y;
      head.rotation.set(m.nod, 0, 0);
      if (JAW) { jaws.L.rotation.set(0, m.jaw, 0); jaws.R.rotation.set(0, -m.jaw, 0); }
      feelers.forEach((a, i) => a.rotation.set(.12 * Math.sin(t * PI2 + i) + (run ? run * .16 * Math.sin(gait.p * PI2 * 2 + i) : 0), .1 * Math.sin(t * PI2 * 2 + i * 2) * (i ? -1 : 1), 0));
      rig.forEach(leg => plant(leg, feet(leg), leg.air ? air : 0));
    }
    // 他のツールでも使えるキーフレームに変換する
    function clip(name, seconds, n) {
      const moving = [body, head, ...feelers, ...Object.values(jaws), ...rig.flatMap(l => [l.f, l.t, l.r])], times = [], q = moving.map(() => []), p = [];
      for (let i = 0; i <= n; i++) { pose(name, i / n); times.push(i / n * seconds); moving.forEach((o, j) => { const a = o.quaternion.clone(), b = q[j]; if (b.length && a.x * b.at(-4) + a.y * b.at(-3) + a.z * b.at(-2) + a.w * b.at(-1) < 0) a.set(-a.x, -a.y, -a.z, -a.w); b.push(...a.toArray()); }); p.push(...body.position.toArray()); }
      return new THREE.AnimationClip(name, seconds, [new THREE.VectorKeyframeTrack('body.position', times, p), ...moving.map((o, j) => new THREE.QuaternionKeyframeTrack(o.name + '.quaternion', times, q[j]))]);
    }
    const animations = [clip('idle', 3, 24), clip('walk', 1.1, 32), clip('lift', spec.liftTime || 1.5, Math.round((spec.liftTime || 1.5) * 30))];
    pose('rest', 0);
    // 部位名を指す点。胴・頭・アゴは立ち姿での位置、脚は関節の局所位置で書く
    const spots = { body: [body, [0, 0, 0]], head: [head, HEAD], jaw: [jaws.L, JAW] };
    const parts = spec.parts.map(({ name, note, on, p, n }) => {
      if (spots[on]) return { name, note, node: spots[on][0], pos: V(...sub(p, spots[on][1])), dir: V(...n) };
      const [tag, joint] = on.split('.'); return { name, note, node: rig.find(l => l.tag === tag)[joint], pos: V(...p), dir: V(...n) };
    });
    return { spec, root, body, head, elytra, antennae, jaws, rig, animations, parts, pose, stride: RUN.length };
  }

  // ---- 精細版の組み立て ----
  function studio(THREE, spec, detail) {
    const k = skeleton(THREE, spec), h = .042 / detail, rgb = s => new THREE.Color(s), mix = (a, b, t) => a.clone().lerp(b, clamp(t));
    const COL = Object.fromEntries(Object.entries(spec.colors).map(([n, c]) => [n, rgb(c)]));
    const shell = new THREE.MeshPhysicalMaterial({ name: 'cuticle', vertexColors: true, roughness: .5, metalness: 0, clearcoat: .4, clearcoatRoughness: .34, ...spec.finish });
    const eyeMat = new THREE.MeshPhysicalMaterial({ name: 'eye', color: '#0b0706', roughness: .12, clearcoat: 1, clearcoatRoughness: .05 });
    const hairMat = new THREE.MeshStandardMaterial({ name: 'hair', color: COL.hair, roughness: .8, side: THREE.DoubleSide });
    function add(name, geo, mat, parent) { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
    function make(name, g, mat, paint, parent, origin = [0, 0, 0]) {
      const geo = new THREE.BufferGeometry(), p = new Float32Array(g.pos);
      if (paint) { const c = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const q = paint(p[i], p[i + 1], p[i + 2]); c[i] = q.r; c[i + 1] = q.g; c[i + 2] = q.b; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
      for (let i = 0; i < p.length; i++) p[i] -= origin[i % 3];
      geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setIndex(g.idx);
      g.nor ? geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(g.nor), 3)) : geo.computeVertexNormals();
      return add(name, geo, mat, parent);
    }
    // 根元から先へ細くなる毛
    function hairs(name, list, parent, origin = [0, 0, 0], color = null) { // color: その束だけ色を変える
      const pos = [], idx = [];
      for (const [p, d, w] of list) {
        const n = pos.length / 3, s = Math.hypot(d[0], d[2]) || 1, a = [d[2] / s * w, 0, -d[0] / s * w];
        for (const q of [[0, 1], [0, -1], [.6, .6], [.6, -.6], [1, 0]]) pos.push(...p.map((c, i) => c + d[i] * q[0] + a[i] * q[1] - (i === 1 ? q[0] ** 2 * .05 : 0)));
        idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
      }
      return make(name, { pos, idx }, color ? Object.assign(hairMat.clone(), { color }) : hairMat, null, parent, origin);
    }
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;


    function eye(n, c, r) { const s = n === 'L' ? 1 : -1, g = new THREE.SphereGeometry(r, 28, 20); g.scale(.8, 1, 1); g.translate(c[0] * s - spec.HEAD[0], c[1] - spec.HEAD[1], c[2] - spec.HEAD[2]); add('eye_' + n, g, eyeMat, k.head); }
    // カブトムシ亜科の顔: 複眼とその途中まで横切る棒、触角、口ひげ。[dy, dz] だけずらして置く
    function face(fine, [dy, dz] = [0, 0]) {
      const { HEAD, FEELER } = spec, box = (s, lo, hi) => [[s > 0 ? lo[0] : -hi[0], lo[1] + dy, lo[2] + dz], [s > 0 ? hi[0] : -lo[0], hi[1] + dy, hi[2] + dz]];
      for (const [s, n] of SIDES) {
        const m = p => [p[0] * s, p[1] + dy, p[2] + dz, ...p.slice(3)];
        eye(n, [.33, .96 + dy, 1.72 + dz], .125);
        make('canthus_' + n, mesh(chain([[.24, .98, 1.98, .05], [.38, .985, 1.88, .042], [.455, .975, 1.78, .025]].map(m), .02), ...box(s, [.1, .86, 1.66], [.56, 1.1, 2.1]), fine), shell, () => COL.deep, k.head, HEAD);
        const beads = [0, 1, 2, 3, 4].map(i => ell(m([.44 + i * .04, .87 + i * .006, 1.98 + i * .006]), [.032, .032, .032])), lam = [0, 1, 2].map(i => ell(m([.62 + i * .046, .92 + i * .008, 2.07 + i * .008]), [.027, .055, .13]));
        make('antenna_shell_' + n, mesh(blend(.015, chain([[.24, .86, 1.92, .036], [.34, .86, 1.97, .032], [.43, .87, 1.98, .042]].map(m)), ...beads, cone(m([.58, .9, 1.99]), m([.72, .92, 2.0]), .03, .028), ...lam), ...box(s, [.1, .74, 1.8], [.84, 1.08, 2.3]), Math.min(h * .45, .024)), shell, () => COL.black, k.antennae[n], mirror(FEELER, s));
        make('palp_' + n, mesh(chain(smooth([[.14, .74, 1.9, .036], [.23, .66, 2.02, .034], [.25, .61, 2.14, .036], [.22, .6, 2.22, .026]].map(m))), ...box(s, [.02, .47, 1.76], [.38, .88, 2.34]), Math.min(h * .6, .03)), shell, () => COL.deep, k.head, HEAD);
      }
    }

    // 上翅: 曲面に厚みをつけた左右の殻
    function elytra(paint, mat = shell) {
      const surface = wing(spec.wing);
      for (const [s, n] of SIDES) {
        const [gm, gn] = spec.wing.grid || [72, 100], M = Math.round(gm * detail), N = Math.round(gn * detail), aMax = Math.PI / 2 + .32;
        const geo = sheet(M, N, (i, j) => {
          const u = spec.wing.rows ? spec.wing.rows(i) : 1 - (1 - i) ** 1.9, inner = j > .8, q = inner ? (1 - j) / .2 : j / .8, a = aMax * (1 - Math.cos(Math.PI * q)) / 2, p = surface(Math.min(u, .9995), a);
          if (inner) { const d = .045; p[0] = Math.max(.004, p[0] - d * Math.sin(a)); p[1] -= d * Math.max(0, Math.cos(a)); }
          return [p[0] * s, p[1], p[2]];
        }, true);
        if (s > 0) for (let i = 0; i < geo.idx.length; i += 3) [geo.idx[i], geo.idx[i + 1]] = [geo.idx[i + 1], geo.idx[i]];
        make('elytron_shell_' + n, geo, mat, (x, y, z) => paint(Math.abs(x), y, z, s), k.elytra[n], mirror(spec.HINGE, s));
      }
    }
    // 小楯板: 前翅の付け根にはさまる三角の板
    function scutellum({ z: Z, y: Y, w: W, len, rise = .05, bend = 1, fine = .55, outline = t => 1 - t, ink = () => COL.deep, mat = shell, over }) { // outline: 前(0)から後ろ(1)への半幅の割合。bend: 1より小さいと、上翅の肩に沿って丸く上がる。over: 上翅の曲面からの高さ(指定すると y, rise, bend の代わりに使う)
      let lift = t => Y + rise * clamp(t) ** bend;
      if (over !== undefined) { // 会合線のすぐ脇の高さをたどる。上翅より前は、付け根の傾きのまま下げる
        const f = wing(spec.wing), row = Array.from({ length: 41 }, (_, i) => f(i / 100, .12));
        lift = t => { const z = Z - t * len; let i = 0; while (i < 39 && row[i + 1][2] > z) i++; const [, y0, z0] = row[i], [, y1, z1] = row[i + 1]; return y0 + (y1 - y0) * (z - z0) / (z1 - z0) + over - .111; };
        Y = lift(0); rise = lift(1) - Y; bend = .5;
      }
      make('scutellum', mesh((x, y, z) => {
        const t = (Z - z) / len, w = W * outline(clamp(t)) + .015;
        return Math.max(Math.abs(x) - w, Math.abs(z - Z + len / 2) - len / 2 - .02, Math.abs(y - .045 - lift(t) + x * x * .5) - .045) * .8 - .02;
      }, [-W - .12, Y - .2, Z - len - .09], [W + .12, Y + (bend < 1 ? rise + .2 : .25), Z + .35], h * fine), mat, (x, y, z) => ink(x, clamp((Z - z) / len)), k.body);
    }
    // 脚: 腿節・脛節・符節。局所座標は +Z が先端、+Y が外側。色は (外側への高さ, 根元からの割合, 脚の種類) で決める
    // L.shin: 脛節の太さ4点。spec.tarsus か L.tarsus: 符節の節目の位置(符節の長さに対する割合)
    // L.curve: 脛節の外側への反り(cm)
    // L.inner: 脛節の内側の棘や突起。[y, z, 太さ] の折れ線の並び(反りを入れる前の座標)
    // L.spur: 符節がなく、先に1本のとげだけがある脚。とげの太さ
    // L.club: 符節の最後の節の先の太さの倍率
    // L.arch, L.bow: 符節の弓なりの高さと、外へのふくらみ。L.claw: 爪の長さ(cm)
    function legs({ femur: femurInk = (y, t) => mix(COL.red, COL.deep, .35 + t * .6), tibia: tibiaInk = (y, t) => mix(COL.deep, COL.black, t + y), thigh = shell } = {}) { // thigh: 腿節の材質
      const thin = (f, kx) => (x, y, z) => f(x / kx, y, z) * kx, q = spec.legSize || 1, toeSize = spec.toeSize || 1; // toeSize: 符節と、脛節の先のとげの太さの倍率
      for (const L of spec.LEGS) {
        const pair = k.rig.filter(l => l.id === L.id), { l1, l2, l3 } = pair[0], cell = h * .78, one = L.id === 'fore', [w0, w1, w2, w3] = L.shin || [.1, .095, .135, .15];
        const femur = mesh(thin(blend(.08, chain(smooth([[0, 0, -.12, .15 * q], [0, 0, l1 * .25, .21 * q], [0, .01, l1 * .6, .215 * q], [0, 0, l1, .125 * q]])), ell([0, 0, -.02], [.26 * q, .22 * q, .24 * q])), .78), [-.3, -.35, -.4], [.3, .35, l1 + .25], cell);
        const crown = L.crown ? [-1, 0, 1].map(i => cone([i * .09 * toeSize, .08 * toeSize, l2 * .96], [i * .15 * toeSize, .17 * toeSize, l2 + .13 * toeSize], .05 * toeSize, .012)) : [];
        const shin = blend(.05, thin(chain(smooth([[0, 0, 0, w0 * q], [0, 0, l2 * .3, w1 * q], [0, .015, l2 * .7, w2 * q], [0, .02, l2 * .97, w3 * q]])), .8),
          ...(L.inner || []).map(p => chain(smooth(p.map(([y, z, r]) => [0, y, z, r])), .02)), ...L.spikes.map(([t, n, b = .075]) => cone([0, .06 * q, l2 * (t - .05)], [0, .1 * q + n, l2 * t + .07], b, .015)), ...crown,
          ...[-1, 1].slice(one ? 1 : 0).map(i => cone([i * .06 * toeSize, -.09 * q, l2 * .97], [i * .1 * toeSize, -.16 * toeSize, l2 + .2 * toeSize], .035 * toeSize, .01))), tibia = mesh(L.curve ? (x, y, z) => shin(x, y - L.curve * Math.sin(Math.PI * clamp(z / l2)), z) : shin, [-.26, Math.min(-.32, ...(L.inner || []).flat().map(p => p[0] - .08)), -.18], [.26, .5 + (L.curve || 0), l2 + (L.inner ? .5 : .32)], cell * .9 * q);
        const seg = l3 * .72 / 5, cut = L.tarsus || spec.tarsus, at = i => cut ? l3 * cut[i] : i * seg, up = z => L.arch ? L.arch * Math.sin(Math.PI * Math.min(1, z / l3)) : 0, tip = f => L.claw ? l3 - L.claw * (1.01 - f) / .24 : l3 * f, bits = [];
        for (let i = 0; i < 5; i++) bits.push(cone([0, up(at(i)), at(i) + .02], [0, up(at(i + 1)), at(i + 1) - .015 + (i === 4 ? .06 : 0)], .032 * toeSize, (i === 4 ? .055 * (L.club || 1) : .052) * toeSize), ...(i < 4 ? [-1, 1].map(s => cone([s * .02 * toeSize, up(at(i + 1)) - .02 * toeSize, at(i + 1) - .04], [s * .05 * toeSize, up(at(i + 1)) - .06 * toeSize, at(i + 1) + .03], .024 * toeSize, .016 * toeSize)) : []));
        const claws = [-1, 1].map(s => chain(smooth([[s * .02, up(tip(.77)) + .01, tip(.77), .034 * toeSize], [s * .1, up(tip(.88)) + .03, tip(.88), .031 * toeSize], [s * .14, up(tip(.98)) - .02, tip(.98), .026 * toeSize], [s * .135, up(tip(1.01)) - .06, tip(1.01), .018 * toeSize]]), .01));
        const toe = L.spur ? cone([0, .01, .02], [0, -.03, l3], L.spur, .014) : blend(.012, ...bits, ...claws), shape = side => { const b = side * (L.bow || 0); return mesh(b ? (x, y, z) => toe(x - b * Math.sin(Math.PI * clamp(z / l3)), y, z) : toe, [-.24 + Math.min(0, b), -.16, -.08], [.24 + Math.max(0, b), .14 + (L.arch || 0), l3 + .12], Math.min(h * .42, .0235) * Math.sqrt(toeSize)); };
        const tarsus = L.bow ? { L: shape(1), R: shape(-1) } : shape(1);
        for (const { tag, f, t, r } of pair) {
          make('femur_shell_' + tag, femur, thigh, (x, y, z) => femurInk(y, z / l1, L.id), f);
          make('tibia_shell_' + tag, tibia, shell, (x, y, z) => tibiaInk(y, z / l2, L.id), t);
          make('tarsus_shell_' + tag, L.bow ? tarsus[tag.at(-1)] : tarsus, shell, () => COL.black, r);
        }
      }
    }
    return { k, h, COL, shell, mix, make, hairs, rnd, eye, face, elytra, scutellum, legs };
  }
  return { clamp, step, smin, ell, cone, chain, blend, both, rbox, hornShaft, smooth, sliced, tube, mesh, mirror, SIDES, wing, grab, skeleton, studio };
})();
if (typeof module !== 'undefined') module.exports = BeetleKit;
