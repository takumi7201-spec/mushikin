// グラントシロカブトのローポリ版。
const GrantPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, BACKHORN, TOOTH, FANG, FORK } = node ? require('./grant3d.js') : Grant3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const SHELL = ['120e0d', '3a2015', '77745f', 'a3a28c', 'c0bfab', 'd8d7c6', 'eeede2'];
  const DARK = ['120e0d', '1c1a1b', '30343a', '5a646c', 'b4c0c6'];
  const HAIR = ['8a5a22', 'd98a2c', 'e6cf96'];
  // 斑点 [u, v, 大きさ]。u: 会合線→外縁、v: 付け根→翅端
  const BLOTS = [[.2, .13, 1], [.33, .1, 1.5], [.52, .15, 1.1], [.7, .12, 1.6], [.25, .27, 1.7], [.44, .3, 1], [.6, .27, 1.3], [.8, .32, 1], [.18, .43, 1], [.36, .46, 2], [.55, .48, 1], [.72, .5, 1.8], [.27, .6, 1.2], [.47, .63, 1.7], [.64, .67, 1], [.83, .6, 1.2], [.2, .75, 1.6], [.38, .79, 1.1], [.55, .81, 1.8], [.74, .8, 1.2], [.3, .9, 1.3]];
  const PAINT = {
    wing: (u, v) => { const dark = u < .032 + .02 * (1 - v) || u > .955 || v < .022, b = BLOTS.reduce((m, [a, c, r]) => Math.min(m, Math.hypot(u - a, (v - c) * 1.15) / (.017 * r)), 9); return [SHELL, dark || b < .85 ? .01 : b < 1.15 ? .2 : .72 + .28 * spot(u, v, .36, .3, .14, .26) - .16 * Math.max(0, u - .7) / .3 - .14 * v ** 3]; },
    // u: 右の縁→背→左の縁、v: 後ろ→前。前の縁と角の付け根で黒くなる
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [SHELL, v < .05 || v > .8 - .16 * e + .06 * Math.sin(u * 40) || e > .8 ? .01 : .76 + .24 * spot(u, v, .42, .32, .12, .3) - .2 * e ** 3]; },
    horn: (u, v) => [DARK, .18 + .55 * spot(u, 0, .12, 0, .08, 1) * (1 - .4 * v) - .08 * v],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, (v < .5 ? .97 : .74 - .4 * v) + ((u * 32 | 0) % 3 ? 0 : -.2)], // 上半分は体の淡い毛、下半分は胸角のだいだい色の毛
    belly: (u, v) => { const s = (v * 7 + .5 * (u - .5) ** 2 * 4) % 1; return [DARK, v > .36 && s < .13 ? .02 : .1 + .2 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.1, z], [-w * .74, 1.0 - d * .78, z], [0, 1.0 - d, z], [w * .74, 1.0 - d * .78, z], [w, 1.1, z]];
    const trunk = new Part().loft('belly', [under(.55, .82, .5), under(-.3, 1.04, .52), under(-1.3, 1.1, .5), under(-2.1, .84, .36), under(-2.62, .3, .08)], { close: false, inner: c => [0, 1.5, c[2]] });
    for (const [x, z, X, Z] of [[.98, -1.75, 1.22, -2.2], [.7, -2.25, .86, -2.78], [.12, -2.55, .2, -3.0]]) for (const s of [1, -1]) trunk.leaf('hair', [[s * (x + .02), 1.02, z + .3], [s * (x - .3), 1.0, z - .16], [s * X, .92, Z]], [.05, .4]); // 腹の縁の毛
    put('abdomen', trunk, k.body);

    // 前胸はそのまま胸角につながる
    put('pronotum', new Part().loft('pro', [[.2, .87, .6, .62, 1.47], [.44, .97, .66, .72, 1.465], [.87, .78, .67, .8, 1.465], [1.3, .46, .54, .64, 1.585], [1.66, .29, .29, .3, 1.83], [1.95, .19, .19, .19, 1.92]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2)), { caps: [true, false] }), k.body);
    const horn = new Part().limb('horn', [[0, 1.89, 1.78, .25], [0, 1.95, 2.15, .175], [0, 1.99, 2.65, .14], [0, 1.88, 3.22, .115], [0, 1.63, 3.65, .09], [0, 1.52, 3.78, .06]], 4, { cap: false });
    for (const s of [1, -1]) {
      horn.limb('horn', [[s * FANG[0][0], FANG[0][1], FANG[0][2], .09], [s * (FANG[1][0] + .02), FANG[1][1], FANG[1][2] + .02, 0]], 3, { v: [.6, 1] });
      horn.limb('horn', [[s * FORK[0][0], FORK[0][1] + .02, FORK[0][2], .07], [s * (FORK[1][0] + .02), FORK[1][1], FORK[1][2] + .02, 0]], 3, { v: [.6, 1] });
    }
    const y = z => { const i = BACKHORN.findIndex(p => p[2] > z), p = BACKHORN[i - 1], c = BACKHORN[i], t = (z - p[2]) / (c[2] - p[2]); return p[1] + (c[1] - p[1]) * t; };
    for (const [a, b] of [[1.95, 2.4], [2.3, 2.75], [2.65, 3.1], [3.0, 3.4], [3.3, 3.62]]) horn.leaf('hair', [[0, y(a) - .04, a], [0, y(b) - .04, b], [0, y((a + b) / 2) - .24, (a + b) / 2]], [.95, .6]);
    for (const s of [1, -1]) for (const [x, X, h] of [[0, .2, 1.36], [.16, .34, 1.26], [.27, .42, 1.12]]) horn.leaf('hair', [[s * x, h + .06, 1.4], [s * X, h - .1, 1.36], [s * (x + X) / 2, h - .16, 1.62]], [.05, .4]); // 頭と前胸のすき間の毛の束
    put('pronotal_horn', horn, k.body);
    const sc = new Part(), P = [[-.23, 2.05, .37], [.23, 2.05, .37], [0, 2.34, -.08]];
    sc.tri(P, [sc.uv('horn', .5, .5), sc.uv('horn', .6, .5), sc.uv('horn', .55, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[.95, .27, .24, .24, .98], [1.35, .36, .27, .27, .9], [1.63, .26, .16, .16, .8], [1.81, .15, .05, .06, .7]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    const saw = new Part(HEAD).limb('horn', [[0, .97, 1.36, .2], [0, .92, 1.85, .145], [0, .95, 2.35, .125], [0, 1.16, 2.78, .1], [0, 1.4, 2.98, .07], [0, 1.64, 3.06, 0]]);
    const [a, b, r] = TOOTH; saw.limb('horn', [[a[0], a[1], a[2], r * 1.25], [b[0], b[1] + .03, b[2] - .01, 0]], 3, { v: [.6, 1] });
    put('cephalic_horn', saw, k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.27, .88, 1.39], .13, .16);
      face.leaf('hair', [[s * .02, .72, 1.56], [s * .19, .72, 1.52], [s * .11, .53, 1.76]], [.05, .4]);
      const n = s > 0 ? 'L' : 'R', at = ([x, y, z]) => [x * s, y - .08, z - .32], ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]), limb = (l, v) => ant.limb('horn', l.map(p => [...at(p), p[3]]), 3, { v });
      limb([[.24, .86, 1.92, .045], [.64, .9, 1.99, .04]], [.7, .8]); limb([[.64, .91, 1.93, .05], [.66, .92, 2.07, .1], [.66, .93, 2.21, 0]], [.3, .5]);
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = GrantPS1;
