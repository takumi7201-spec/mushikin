// エレファスゾウカブトのローポリ版。
const ElephasPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, HORN, KNOB } = node ? require('./elephas3d.js') : Elephas3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const FUR = ['0c0c0d', '33240f', '57401b', '7a5b27', '9a7736', 'b8954c', 'd8b970'];
  const DARK = ['0c0c0d', '1f2023', '3a3c42', '62666f', '979ca6', 'dde1e8'];
  const HAIR = ['5f3d15', '8f6426', 'c4974a'];
  const wave = (u, v) => Math.sin(u * 17 + 2 * Math.sin(v * 9)) * Math.sin(v * 23 + 2 * Math.sin(u * 11));
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [FUR, u < .03 || u > .95 || v < .025 ? .02 : .56 + .24 * spot(u, v, .42, .36, .14, .26) + .07 * wave(u, v) - .4 * spot(u, v, .72, .1, .05, .05) - .22 * Math.exp(-u * 12) - .16 * v * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [FUR, v < .06 || e > .84 ? .04 : .52 + .26 * spot(u, v, .42, .42, .09, .22) + .06 * wave(u, v) - .55 * spot(u, v, .5, .7, .035, .09) - .16 * v - .1 * e]; },
    horn: (u, v) => [DARK, .2 + .62 * spot(u, 0, .12, 0, .07, 1) * (1 - .3 * v) + .16 * spot(u, 0, .6, 0, .05, 1)],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .85 - .5 * v + ((u * 32 | 0) % 3 ? .12 : -.3)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [DARK, v > .36 && s < .13 ? .02 : .12 + .2 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.12, z], [-w * .74, 1.0 - d * .78, z], [0, 1.0 - d, z], [w * .74, 1.0 - d * .78, z], [w, 1.12, z]];
    const trunk = new Part().loft('belly', [under(.62, .95, .58), under(-.3, 1.16, .6), under(-1.3, 1.22, .58), under(-2.1, .92, .42), under(-2.62, .32, .1)], { close: false, inner: c => [0, 1.5, c[2]] });
    const collar = z => [[-.96, 1.35, z], [-.7, 2.02, z], [0, 2.26, z], [.7, 2.02, z], [.96, 1.35, z]]; // 前胸と上翅の間の毛
    trunk.loft('hair', [collar(.6), collar(.12)], { close: false, inner: c => [0, 1.1, c[2]], v: [.1, .6] });
    put('abdomen', trunk, k.body);

    // 前胸と、前の両すみの角
    const pro = new Part().loft('pro', [[.38, 1.08, .86, .6, 1.5], [.8, 1.25, 1.02, .64, 1.48], [1.22, 1.1, 1.0, .58, 1.46], [1.56, .76, .8, .46, 1.4], [1.84, .34, .36, .26, 1.32]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2, .85)), { caps: [true, true] });
    for (const s of [1, -1]) pro.limb('pro', [[.62 * s, 1.36, .95, .36], [.98 * s, 1.47, 1.46, .22], [1.25 * s, 1.67, 1.84, 0]], 4, { v: [.6, .98] });
    put('pronotum', pro, k.body);
    const y = 2.34, sc = new Part(), P = [[-.3, y - .1, .34], [.3, y - .1, .34], [0, y + .05, -.14]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[1.4, .3, .26, .26, 1.16], [1.8, .42, .34, .32, 1.12], [2.16, .28, .2, .19, 1.03], [2.38, .17, .06, .07, .92]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    const horn = new Part(HEAD).limb('horn', [0, 2, 4, 6, 7, 8, 10].map(i => { const [x, y, z, r, w] = HORN[i]; return [x, y, z, (r + w) / 2 * 1.08]; }), 5, { cap: true });
    for (const s of [1, -1]) horn.limb('horn', [[0, 2.16, 4.23, .085], [s * .2, 2.48, 4.28, 0]], 3, { v: [.7, 1] });
    horn.limb('pro', [[0, 1.24, 1.86, .28], [0, 1.44, 2.38, .19], [0, 1.74, 2.88, 0]], 5, { v: [.55, .95] });
    put('cephalic_horn', horn, k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.31, 1.1, 1.9], .14, .17);
      face.leaf('hair', [[s * .02, .93, 2.1], [s * .2, .93, 2.06], [s * .11, .73, 2.3]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('horn', [[.24 * s, .99, 2.12, .045], [.64 * s, 1.03, 2.19, .04]], 3, { v: [.7, .8] }).limb('horn', [[.64 * s, 1.04, 2.13, .05], [.66 * s, 1.05, 2.27, .1], [.66 * s, 1.06, 2.41, 0]], 3, { v: [.3, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = ElephasPS1;
