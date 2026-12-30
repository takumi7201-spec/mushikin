// ゴライアスオオツノハナムグリのローポリ版。
const GoliathPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { wing } = node ? require('./kit.js') : BeetleKit, { spec, CHEST, HORN, HEM, row, white, back } = node ? require('./goliath3d.js') : Goliath3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const WINE = ['0b0808', '1f0b0b', '3d120d', '5e1f13', '85341f', 'b4583a'];
  const BONE = ['0b0808', '2a2523', '8f8876', 'cfc8b4', 'f1ecdd'];
  const LIMB = ['0b0808', '131b14', '22352a', '4c6653'];
  const HAIR = ['85341f', 'b4702a', 'dda04c'];
  const wave = (u, v) => Math.sin(u * 17 + 2 * Math.sin(v * 8)) * Math.sin(v * 21 + 2 * Math.sin(u * 13));
  const cuts = [0, .12, .4, .68, .88, .9995], surface = wing(spec.wing), Z = [-.1, .46, .92, 1.29, 1.59, 1.8]; // 前胸の輪の位置
  const along = (T, v) => { const t = v * (T.length - 1), i = Math.min(T.length - 2, t | 0); return [i, t - i]; };
  const chestZ = (f, v) => { const [i, t] = along(Z, v), at = j => j ? Z[j] : back(Math.abs(f)); return at(i) + (at(i + 1) - at(i)) * t; };
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端。白い帯とVは精細版と同じ位置
    wing: (u, v) => {
      const [i, t] = along(cuts, v), [x, , z] = surface(cuts[i] + (cuts[i + 1] - cuts[i]) * t, u * 1.86), V = .285 * (1 - (-.1 - z) / .52);
      if (u < .8 && ((x > .3 && x < 1.27 && z > row(HEM, x)[1] + .03 * Math.sin(x * 40)) || (z > -.62 && x < Math.max(.02, V)))) return [BONE, .95];
      if (u > .74 && u < .8 && v > .1 && v < .42 && (v * 64 | 0) % 5 < 2) return [BONE, .8];
      return [WINE, u < .025 ? .02 : .42 + .36 * spot(u, v, .34, .36, .13, .24) + .06 * wave(u, v) - .5 * Math.max(0, u - .55) - .12 * v];
    },
    // u: 右の縁→背→左の縁、v: 後ろ→前。縞も精細版と同じ
    pro: (u, v) => { const f = (u - .5) * 2, z = chestZ(f, v), w = white(Math.abs(f) * row(CHEST, z)[4], z) > .5; return [BONE, v < .02 ? .05 : w ? .96 - .12 * Math.abs(f) : .05 + .2 * spot(u, v, .42, .4, .07, .2)]; },
    horn: (u, v) => [LIMB, .3 + .5 * spot(u, 0, .12, 0, .08, 1) * (1 - .6 * v) - .25 * spot(u, 0, .62, 0, .16, 1)],
    eye: (u, v) => [WINE, .1 + spot(u, v, .35, .3, .12, .12) * 1.1],
    hair: (u, v) => v < .5 ? [BONE, Math.abs(u - .5) < .3 * (1 - v * 1.7) ? .95 : .12] : [HAIR, .3 + ((u * 32 | 0) % 3 ? .4 : 0)], // 上半分: 小楯板、下半分: 毛
    belly: (u, v) => v > .8 ? [BONE, u > .15 && u < .35 ? .95 : .08] : [LIMB, (v * 7 + 2 * (u - .5) ** 2) % 1 < .14 ? .05 : .32 + .1 * wave(u, v)], // 前の端: 頭の上
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.12, z], [-w * .74, .98 - d * .8, z], [0, .98 - d, z], [w * .74, .98 - d * .8, z], [w, 1.12, z]];
    put('abdomen', new Part().loft('belly', [under(.75, .95, .5), under(.1, 1.12, .58), under(-.9, 1.2, .56), under(-1.75, .95, .42), under(-2.4, .4, .14)], { close: false, inner: c => [0, 1.4, c[2]], v: [0, .78] }), k.body);
    // 前胸: 背は縞が正しく乗るように x を等分する。脇から下は別の帯
    const F = [-1, -.667, -.333, 0, .333, .667, 1], arc = (i, f) => { const z = i ? Z[i] : back(Math.abs(f)), [, c, up, , w] = row(CHEST, Math.max(0, z)); return [f * w, c + up * Math.sqrt(Math.max(0, 1 - f * f)) * (i ? 1 : .985), z]; };
    const pro = new Part().loft('pro', Z.map((_, i) => F.map(f => arc(i, f))), { close: false, inner: c => [0, .8, Math.min(1.2, Math.max(.3, c[2]))] });
    for (const s of [1, -1]) pro.loft('pro', Z.slice(1).map((z, i) => { const [, c, , low, w] = row(CHEST, z); return [[s * w, c, z], [s * w * .8, c - low * .62, z]]; }), { close: false, inner: c => [0, c[1] + .2, c[2]], v: [.96, .99] });
    put('pronotum', pro, k.body);
    const sc = new Part(), P = [[-.2, 2.16, -.04], [.2, 2.16, -.04], [0, 2.235, -.64]];
    sc.tri(P, [sc.uv('hair', .1, .02), sc.uv('hair', .9, .02), sc.uv('hair', .5, .44)], [0, 0, -.3]); put('scutellum', sc, k.body);

    // 頭: 上は白、脇は黒。先にY字の角
    const face = new Part(HEAD).loft('belly', [[1.7, .3, 1.36, .9], [1.98, .32, 1.26, .8], [2.24, .2, 1.05, .74], [2.44, .12, .92, .8]].map(([z, w, y, b]) => [[-w * 1.35, (y + b) / 2, z], [-w * .8, y, z], [w * .8, y, z], [w * 1.35, (y + b) / 2, z], [w * .6, b, z], [-w * .6, b, z]]), { caps: [false, true], v: [.9, .9] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.38, 1.0, 1.86], .13, .15);
      face.limb('horn', [HORN[0], HORN[2], HORN[3], HORN[5]].map((p, i) => { const q = flip(p, s); q[3] *= [1.2, 1.1, 1.1, 1.15][i]; return q; }), 4, { v: [.1, .8] });
      { const [x, y, z] = flip(HORN[5], s), r = .1; face.tri([[x - r, y, z - r], [x + r, y, z - r], [x, y + .01, z + r]], [face.uv('horn', .1, .2), face.uv('horn', .3, .2), face.uv('horn', .2, .4)], [x, y - 1, z]); }
      face.leaf('horn', [[s * .3, .94, 1.96], [s * .42, .95, 2.0], [s * .38, .95, 2.3]]);
      face.leaf('hair', [[s * .02, .74, 2.2], [s * .16, .74, 2.18], [s * .07, .62, 2.46]], [.6, .95]);
      const ant = new Part(flip(FEELER, s)).limb('horn', [[.35 * s, .95, 1.99, .05], [.8 * s, .99, 1.98, .04]], 3, { v: [.2, .5] }).limb('horn', [[.82 * s, 1.0, 1.98, .03], [.84 * s, 1.01, 2.14, .07], [.85 * s, 1.02, 2.29, .03]], 3, { v: [.2, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.05, .4], tibia: [.4, .8], spike: [.7, .9], foot: [.6, .95] });
    for (const L of k.rig) if (L.id !== 'fore') { // 中脚と後脚の内側の毛
      const f = new Part(); for (const [a, b] of [[.08, .5], [.3, .72], [.52, .94]]) f.leaf('hair', [[0, -.05, a * L.l2], [0, -.09, b * L.l2], [0, -.34, (b + .02) * L.l2]], [.6, .95]);
      put('tibia_fringe_' + L.tag, f, L.t);
    }
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = GoliathPS1;
