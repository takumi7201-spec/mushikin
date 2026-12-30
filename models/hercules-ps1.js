// ヘラクレスオオカブトのローポリ版。
const HerculesPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, BACKHORN, TEETH } = node ? require('./hercules3d.js') : Hercules3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const OLIVE = ['0c0d0b', '2b260f', '4b4219', '6d6129', '8e803c', 'ac9e58', 'cabd80', 'eee6bc'];
  const DARK = ['0c0d0b', '1a1d1e', '2c3235', '475055', '707c82', 'c6d0d3'];
  const HAIR = ['6e3615', 'a35f28', 'd08e4c'];
  const BLOTS = [[.2, .2, 1], [.34, .13, 1.6], [.52, .17, 1], [.7, .24, 1.3], [.27, .33, 1], [.45, .3, 1], [.62, .4, 1.8], [.18, .47, 1.7], [.38, .5, 1], [.53, .56, 1.2], [.74, .53, 1], [.28, .64, 2], [.47, .7, 1], [.66, .68, 1.2], [.2, .79, 1], [.4, .83, 1.5], [.58, .81, 1]];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [OLIVE, u < .055 + .03 * (1 - v) || u > .94 || v < .025 || BLOTS.some(([a, b, r]) => Math.hypot(u - a, (v - b) * .8) < .012 * r) ? .02 : .5 + .42 * spot(u, v, .38, .28, .12, .22) + .1 * spot(u, v, .5, .7, .2, .2) - .2 * Math.max(0, u - .68) / .32 - .2 * v * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [DARK, v < .06 || e > .6 ? .04 : .26 + .5 * spot(u, v, .4, .4, .05, .5) - .1 * e]; },
    horn: (u, v) => [DARK, .22 + .5 * spot(u, 0, .12, 0, .08, 1) * (1 - .4 * v) - .1 * v],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .85 - .5 * v + ((u * 32 | 0) % 3 ? .12 : -.3)],
    belly: (u, v) => { const s = (v * 7 + .5 * (u - .5) ** 2 * 4) % 1; return [DARK, v > .36 && s < .13 ? .02 : .12 + .2 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.12, z], [-w * .74, 1.0 - d * .78, z], [0, 1.0 - d, z], [w * .74, 1.0 - d * .78, z], [w, 1.12, z]];
    const trunk = new Part().loft('belly', [under(.55, .85, .5), under(-.3, 1.06, .52), under(-1.2, 1.13, .5), under(-1.95, .86, .36), under(-2.4, .3, .08)], { close: false, inner: c => [0, 1.5, c[2]] });
    const collar = z => [[-.86, 1.35, z], [-.62, 1.92, z], [0, 2.16, z], [.62, 1.92, z], [.86, 1.35, z]]; // 前胸と上翅の間の毛
    trunk.loft('hair', [collar(.62), collar(.2)], { close: false, inner: c => [0, 1.1, c[2]], v: [.1, .6] });
    put('abdomen', trunk, k.body);

    // 前胸はそのまま胸角につながる
    put('pronotum', new Part().loft('pro', [[.5, .97, .75, .73, 1.57], [.85, 1.03, .78, .77, 1.58], [1.3, .75, .73, .72, 1.62], [1.7, .44, .5, .49, 1.83], [2.1, .27, .25, .25, 2.05]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2)), { caps: [true, false] }), k.body);
    const horn = new Part().limb('horn', [[0, 2.02, 1.98, .33], [0, 2.2, 2.52, .22], [0, 2.43, 3.2, .155], [0, 2.48, 4.1, .125], [0, 2.33, 5.05, .085], [0, 2.03, 5.47, 0]]);
    for (const s of [1, -1]) horn.limb('horn', [[s * .1, 2.02, 2.44, .11], [s * .25, 1.76, 2.53, 0]], 3, { v: [.6, 1] });
    for (const [a, b] of [[2.8, 3.4], [3.3, 3.9], [3.8, 4.4], [4.3, 4.85], [4.75, 5.2]]) { const y = z => { const i = BACKHORN.findIndex(p => p[2] > z), p = BACKHORN[i - 1], c = BACKHORN[i], t = (z - p[2]) / (c[2] - p[2]); return p[1] + (c[1] - p[1]) * t; }; horn.leaf('hair', [[0, y(a) - .02, a], [0, y(b) - .02, b], [0, y((a + b) / 2) - .24, (a + b) / 2]]); }
    put('pronotal_horn', horn, k.body);
    const y = 2.33, sc = new Part(), P = [[-.23, y - .2, .36], [.23, y - .2, .36], [0, y + .01, -.04]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[1.3, .28, .24, .24, 1.05], [1.7, .38, .28, .28, .98], [1.98, .27, .17, .17, .88], [2.16, .15, .05, .06, .78]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    const saw = new Part(HEAD).limb('horn', [[0, 1.1, 1.72, .23], [0, 1.2, 2.35, .16], [0, 1.3, 3.2, .135], [0, 1.58, 3.86, .11], [0, 1.86, 4.2, .075], [0, 2.07, 4.27, 0]]);
    for (const [a, b, r] of TEETH) saw.limb('horn', [[a[0], a[1], a[2], r * 1.15], [b[0], b[1] + .03, b[2] - .01, 0]], 3, { v: [.6, 1] });
    put('cephalic_horn', saw, k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.29, .96, 1.72], .14, .17);
      face.leaf('hair', [[s * .02, .8, 1.9], [s * .2, .8, 1.86], [s * .11, .6, 2.1]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('horn', [[.24 * s, .86, 1.92, .045], [.64 * s, .9, 1.99, .04]], 3, { v: [.7, .8] }).limb('horn', [[.64 * s, .91, 1.93, .05], [.66 * s, .92, 2.07, .1], [.66 * s, .93, 2.21, 0]], 3, { v: [.3, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = HerculesPS1;
