// ヒジリタマオシコガネのローポリ版。
const SacerPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, CHEST, SHOVEL, lid } = node ? require('./sacer3d.js') : Sacer3D;
  const { Part, spot } = Kit, { HEAD, FEELER } = spec;
  const INK = ['08090b', '12141a', '222732', '3f4857', '8b97a6'];
  const HAIR = ['2e1c14', '6b3420', '9a5434'];
  const wave = (u, v) => Math.sin(u * 17 + 2 * Math.sin(v * 8)) * Math.sin(v * 21 + 2 * Math.sin(u * 13));
  const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const PAINT = {
    wing: (u, v) => [INK, u < .03 || (u * 8.5 + .4) % 1 < .16 && v > .06 && v < .92 ? .06 : .34 + .62 * spot(u, v, .3, .3, .1, .24) + .05 * wave(u, v) - .22 * Math.max(0, u - .55)],
    pro: (u, v) => { const f = Math.abs(u - .5) * 2; return [INK, v < .04 ? 0 : .36 + .62 * spot(f, v, .24, .42, .14, .2) + .05 * wave(u, v) - .22 * f]; }, // u: 右の縁→背→左の縁、v: 後ろ→前
    horn: (u, v) => [INK, .28 + .5 * spot(u, 0, .12, 0, .08, 1) - .16 * spot(u, 0, .62, 0, .16, 1) + .1 * v],
    eye: (u, v) => [INK, .12 + 1.2 * spot(u, v, .45, .4, .2, .2)],
    hair: (u, v) => [HAIR, .3 + ((u * 32 | 0) % 3 ? .5 : 0) - .2 * v],
    belly: (u, v) => v > .8 ? [INK, .34 + .34 * (hash(u * 64 | 0, v * 64 | 0) > .62)] : [INK, (v * 7 + 2 * (u - .5) ** 2) % 1 < .14 ? 0 : .22 + .08 * wave(u, v)], // 前の端: 頭のざらつき
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.06, z], [-w * .76, .98 - d * .8, z], [0, .98 - d, z], [w * .76, .98 - d * .8, z], [w, 1.06, z]];
    put('abdomen', new Part().loft('belly', [under(1.56, .56, .26), under(1.2, .82, .42), under(.7, .9, .5), under(.1, 1.04, .52), under(-.8, 1.16, .54), under(-1.5, 1.0, .42), under(-1.92, .5, .1)], { close: false, inner: c => [0, 1.4, c[2]], v: [0, .78] }), k.body);
    // 前胸: 背は x を等分した弧、脇から下は別の帯
    const F = [-1, -.8, -.42, 0, .42, .8, 1], Z = [CHEST[1], CHEST[3], CHEST[5], CHEST[6], CHEST[7]], arc = ([z, c, up, , w]) => F.map(f => [f * w, c + up * Math.sqrt(Math.max(0, 1 - f * f)), z - (z < .4 ? .14 * (1 - f * f) : 0)]), pro = new Part().loft('pro', Z.map(arc), { close: false, inner: c => [0, .8, Math.min(1.1, Math.max(.4, c[2]))] });
    for (const s of [1, -1]) pro.loft('pro', Z.map(([z, c, , low, w]) => [[s * w, c, z], [s * w * .72, c - low * .7, z]]), { close: false, inner: c => [0, c[1] + .2, c[2]], v: [.8, .99] });
    { const [z, c, , low, w] = CHEST[7], rim = [...arc(CHEST[7]), [w * .72, c - low * .7, z], [-w * .72, c - low * .7, z]], m = [0, 1, z - .06]; rim.forEach((p, i) => pro.tri([p, rim[(i + 1) % rim.length], m], [[.1, .3], [.2, .3], [.15, .5]].map(q => pro.uv('belly', ...q)), [0, 1, .6])); } // 前の口をふさぐ
    put('pronotum', pro, k.body);
    put('collar', new Part().loft('belly', [.42, .2].map((z, i) => [-1.2, -.42, .42, 1.2].map(a => [Math.sin(a) * .98, 1.14 + Math.cos(a) * (.86 - .05 * i), z])), { close: false, inner: () => [0, 1, .3], v: [.1, .13] }), k.body);

    // 頭: 平たいシャベル。突起を1つずつ三角で並べる
    const P = (x, z, d = 0) => [x, lid(x, z) - d, z], face = new Part(HEAD), row = [[1.3, .54], [1.66, .62], [1.9, .79], [2.17, .56], [2.38, .44]].map(([z, w]) => [P(-w, z, .03), P(-w * .4, z), P(w * .4, z), P(w, z, .03), P(w * .5, z, z > 2.3 ? .1 : z < 1.5 ? .6 : .34), P(-w * .5, z, z > 2.3 ? .1 : z < 1.5 ? .6 : .34)]);
    face.loft('belly', row, { caps: [false, true], v: [.81, .99] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      for (const [a, b, t] of [[[.0, 2.38], [.24, 2.38], [.155, 2.63]], [[.24, 2.38], [.46, 2.34], [.43, 2.5]], [[.54, 2.14], [.77, 2.02], [.7, 2.33]]]) face.leaf('belly', [P(s * a[0], a[1], .02), P(s * b[0], b[1], .02), P(s * t[0], t[1], -.02)], [.86, .98]);
      eye(face, s, [.5, lid(.5, 1.62) - .02, 1.62], .12, .1);
      put('antenna_shell_' + n, new Part([FEELER[0] * s, FEELER[1], FEELER[2]]).limb('horn', [[.42 * s, .78, 2.02, .045], [.8 * s, .77, 2.4, .035]], 3, { v: [.2, .5] }).limb('hair', [[.8 * s, .77, 2.38, .03], [.85 * s, .78, 2.46, .08], [.88 * s, .79, 2.56, .02]], 3, { v: [.7, .99] }), k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.05, .4], tibia: [.3, .8], spike: [.7, .9], foot: [.3, .6] });
    for (const L of k.rig) if (L.id === 'hind') { const f = new Part(); for (const [a, b] of [[.12, .5], [.45, .9]]) for (const s of [1, -1]) f.leaf('hair', [[0, .08 + s * .05, a * L.l2], [0, .08 + s * .05, b * L.l2], [0, .08 + s * .24, (b + .05) * L.l2]], [.1, .9]); put('tibia_fringe_' + L.tag, f, L.t); }
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = SacerPS1;
