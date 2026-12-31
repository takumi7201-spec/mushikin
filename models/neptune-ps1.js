// ネプチューンオオカブトのローポリ版。
const NeptunePS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, BACKHORN, SIDEHORN, TEETH } = node ? require('./neptune3d.js') : Neptune3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const WINE = ['0b0a0b', '1f0d11', '3d1119', '6b2430', 'a8707c', 'e2cdd2'];
  const DARK = ['0b0a0b', '1b1a1d', '2f3238', '4d565f', '7f8d97', 'd3dee3'];
  const HAIR = ['5e2c10', 'a9551c', 'd9a04c'];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [WINE, u < .05 || u > .95 || v < .025 ? .01 : .2 + .85 * spot(u, v, .34, .26, .09, .2) + .3 * spot(u, v, .55, .55, .22, .3) - .1 * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2, pit = e > .5 && ((u * 64 | 0) * 7 + (v * 64 | 0) * 5) % 11 < 2 ? .16 : 0; return [DARK, v < .05 ? .03 : .16 + .7 * spot(u, v, .38, .4, .05, .3) + .25 * spot(u, v, .66, .5, .05, .3) + pit]; },
    horn: (u, v) => [DARK, .2 + .62 * spot(u, 0, .12, 0, .08, 1) * (1 - .4 * v) - .1 * v],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, (v < .5 ? .97 : .6 - .4 * v) + ((u * 32 | 0) % 3 ? 0 : -.22)], // 上半分は体の黄褐色の毛、下半分は胸角のだいだい色のブラシ
    belly: (u, v) => { const s = (v * 7 + .5 * (u - .5) ** 2 * 4) % 1; return [DARK, v > .36 && s < .13 ? .02 : .1 + .2 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.12, z], [-w * .74, 1.0 - d * .78, z], [0, 1.0 - d, z], [w * .74, 1.0 - d * .78, z], [w, 1.12, z]];
    const trunk = new Part().loft('belly', [under(.55, .85, .5), under(-.3, 1.06, .52), under(-1.3, 1.13, .5), under(-2.1, .86, .36), under(-2.72, .3, .08)], { close: false, inner: c => [0, 1.5, c[2]] });
    const collar = z => [[-.86, 1.35, z], [-.62, 1.92, z], [0, 2.14, z], [.62, 1.92, z], [.86, 1.35, z]]; // 前胸と上翅の間の毛
    trunk.loft('hair', [collar(.6), collar(.2)], { close: false, inner: c => [0, 1.1, c[2]], v: [.05, .4] });
    for (const [x, z, X, Z] of [[.98, -1.8, 1.2, -2.24], [.7, -2.32, .84, -2.84], [.12, -2.62, .2, -3.06]]) for (const s of [1, -1]) trunk.leaf('hair', [[s * (x + .02), 1.02, z + .3], [s * (x - .3), 1.0, z - .16], [s * X, .92, Z]], [.05, .4]); // 腹の縁の毛
    put('abdomen', trunk, k.body);

    // 前胸から胸角へ。前の面は切り立つので、角の付け根まで細くしてから前をふさぐ
    put('pronotum', new Part().loft('pro', [[.18, .9, .62, .6, 1.5], [.5, .98, .7, .7, 1.5], [.95, .84, .78, .74, 1.48], [1.4, .57, .84, .62, 1.42]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2)), { caps: [true, true] }), k.body);
    const horn = new Part().limb('horn', [[0, 2.02, .98, .36], [0, 2.4, 1.56, .25], [0, 2.72, 2.3, .175], [0, 2.84, 3.1, .145], [0, 2.77, 3.92, .125], [0, 2.56, 4.74, .1], [0, 2.28, 5.34, .06], [0, 2.05, 5.64, 0]]);
    for (const s of [1, -1]) horn.limb('horn', [0, 2, 4, 6].map(i => { const [x, y, z, r] = SIDEHORN[i]; return [s * x, y, z, i === 6 ? 0 : r * 1.2]; }), 4, { v: [.3, 1] });
    const y = z => { const i = BACKHORN.findIndex(p => p[2] > z), p = BACKHORN[i - 1], c = BACKHORN[i], t = (z - p[2]) / (c[2] - p[2]); return p[1] + (c[1] - p[1]) * t; };
    for (const [a, b] of [[1.75, 2.35], [2.25, 2.85], [2.75, 3.35], [3.25, 3.85], [3.75, 4.35], [4.25, 4.8]]) horn.leaf('hair', [[0, y(a) - .04, a], [0, y(b) - .04, b], [0, y((a + b) / 2) - .3, (a + b) / 2]], [.95, .6]);
    for (const s of [1, -1]) for (const [x, X, h] of [[0, .28, 1.45], [.22, .44, 1.26]]) horn.leaf('hair', [[s * x, h + .06, 1.44], [s * X, h - .1, 1.4], [s * (x + X) / 2, h - .16, 1.74]], [.05, .4]); // 頭と前胸のすき間の毛の束
    put('pronotal_horn', horn, k.body);
    const sc = new Part(), P = [[-.23, 2.08, .37], [.23, 2.08, .37], [0, 2.36, -.08]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[1.3, .28, .24, .24, 1.05], [1.7, .38, .28, .28, .98], [1.98, .27, .17, .17, .88], [2.16, .15, .05, .06, .78]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    const saw = new Part(HEAD).limb('horn', [[0, 1.08, 1.66, .22], [0, .8, 3.1, .15], [0, .9, 3.92, .125], [0, 1.22, 4.5, .1], [0, 1.7, 4.92, .06], [0, 2.06, 5.11, 0]]);
    for (const i of [0, 1, 2, 4, 6]) { const [a, b, r] = TEETH[i], long = i ? 1.9 : 1.15; saw.leaf('horn', [[0, a[1], a[2] - r * 1.3], [0, a[1], a[2] + r * 1.3], [0, a[1] + (b[1] - a[1]) * long, a[2] + (b[2] - a[2]) * long]], [.5, .9]); }
    put('cephalic_horn', saw, k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.29, .96, 1.72], .14, .17);
      face.leaf('hair', [[s * .02, .8, 1.9], [s * .2, .8, 1.86], [s * .11, .6, 2.1]], [.95, .6]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('horn', [[.24 * s, .86, 1.92, .045], [.64 * s, .9, 1.99, .04]], 3, { v: [.7, .8] }).limb('horn', [[.64 * s, .91, 1.93, .05], [.66 * s, .92, 2.07, .1], [.66 * s, .93, 2.21, 0]], 3, { v: [.3, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = NeptunePS1;
