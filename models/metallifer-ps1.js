// メタリフェルホソアカクワガタのローポリ版。
const MetalliferPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TEETH } = node ? require('./metallifer3d.js') : Metallifer3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const RED = ['0c0606', '2a100d', '55221a', '8a3f22', 'c2743c', 'f0c08a'], GOLD = ['0c0606', '39301c', '6e5a2c', 'a8904e', 'd9c98a', 'fdf6d2'], AMBER = ['2a100d', '8a4a14', 'd9862a', 'f7bb58'];
  const wave = (u, v) => Math.sin(u * 17 + 2 * Math.sin(v * 9)) * Math.sin(v * 23 + 2 * Math.sin(u * 11));
  const PAINT = {
    // 銅色の上翅。会合線の脇と、斜めの光の帯だけ金。u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => { const g = spot(u, v, .3, .3, .11, .34); return u < .035 ? [RED, .02] : g > .42 ? [GOLD, .34 + .32 * g] : [RED, .34 + .5 * spot(u, v, .56, .36, .1, .3) + .3 * spot(u, v, .5, .95, .5, .1) - .18 * Math.max(0, u - .7) / .3 + .04 * wave(u, v)]; },
    // 頭と前胸。u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [GOLD, .56 - .42 * e ** 1.6 + .5 * spot(u, v, .42, .5, .06, .22) + .22 * spot(u, v, .62, .55, .06, .25) + .05 * wave(u, v) + (v < .05 || v > .95 ? .16 : 0)]; },
    // 大アゴと脚の先は赤銅から黒へ。v .3 より前はだいだいの腿節
    horn: (u, v) => v < .3 ? (v < .2 ? [AMBER, .4 + .4 * spot(u, 0, .12, 0, .1, 1)] : [RED, .06]) : [RED, .5 + .55 * spot(u, 0, .12, 0, .07, 1) - .16 * spot(u, 0, .62, 0, .16, 1) - .42 * Math.max(0, v - .45) / .55],
    eye: (u, v) => [GOLD, .02 + spot(u, v, .35, .3, .13, .13) * 1.1],
    hair: (u, v) => [AMBER, .3 + .5 * v + ((u * 32 | 0) % 3 ? .2 : -.2)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [RED, v > .36 && s < .13 ? .02 : .12 + .2 * s + .03 * wave(u, v)]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, y, d) => [[-w, y, z], [-w * .74, y - d * .8, z], [0, y - d, z], [w * .74, y - d * .8, z], [w, y, z]];
    put('abdomen', new Part().loft('belly', [under(.5, .56, .92, .32), under(-.05, .68, .9, .34), under(-.9, .72, .86, .34), under(-1.7, .58, .8, .28), under(-2.3, .24, .76, .1)], { close: false, inner: c => [0, 1.1, c[2]] }), k.body);
    put('pronotum', new Part().loft('pro', [[.02, .61, .48], [.36, .68, .5], [.6, .77, .49], [.72, .74, .46]].map(([z, x, t]) => ring(8, z, x, t, t * .66, .93, -Math.PI / 2, .84)), { caps: [true, true] }), k.body);
    const y = 1.44, sc = new Part(), P = [[-.13, y - .04, .03], [.13, y - .04, .03], [0, y + .015, -.2]];
    sc.tri(P, [sc.uv('pro', .4, .4), sc.uv('pro', .6, .4), sc.uv('pro', .5, .6)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 前へ広がる箱。左右の角が前へ立ち、前の縁の中央は引っこむ
    const slab = [[.62, .7, .44, 0], [1.05, .8, .45, 0], [1.36, .9, .42, 0], [1.5, .92, .36, .17]].map(([z, x, t, c]) => ring(8, z, x, t, t * .76, .92, -Math.PI / 2, .8).map(p => [p[0], p[1], p[2] + c * (p[0] / x) ** 2]));
    const face = new Part(HEAD).loft('pro', slab, { caps: [false, true], v: [.1, .9] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      face.leaf('pro', [[.74 * s, 1.24, 1.3], [.92 * s, .96, 1.36], [1.0 * s, 1.08, 1.7]], [.4, .7]); face.leaf('pro', [[.56 * s, 1.24, 1.42], [.84 * s, 1.18, 1.36], [.84 * s, 1.3, 1.68]], [.5, .9]);
      eye(face, s, [.86, .9, 1.32], .14, .15);
      face.leaf('hair', [[s * .01, .8, 1.46], [s * .2, .8, 1.46], [s * .06, .74, 1.66]]);

      // 大アゴ: 中心線を8区間に間引く。長い内歯は三角錐、ほかの歯は薄い三角。先の細かい歯は3つに省く
      const jaw = new Part(flip(JAW, s)), line = [0, 2, 4, 5, 6, 7, 8, 9, 12].map((i, j, a) => { const p = flip(JAWLINE[i], s); p[3] *= 1.12; if (j === a.length - 1) p[3] = 0; return p; });
      jaw.limb('horn', line, 4, { v: [.36, 1] }); const fin = (p, q, d) => jaw.leaf('horn', [[p[0] * s, p[1], p[2] - d], [p[0] * s, p[1], p[2] + d], [q[0] * s, q[1], q[2]]], [.7, .95]);
      TEETH.forEach(([a, b, r], i) => i ? fin([a[0] - .03, a[1], a[2]], [b[0] - .02, b[1], b[2]], r * 1.5) : jaw.limb('horn', [[...flip(a, s), r * 1.25], [...flip(b, s), 0]], 3, { v: [.6, 1] }));
      for (const [x, yy, z] of [[.76, .655, 5.42], [.6, .6, 5.66], [.42, .55, 5.86]]) fin([x, yy, z], [x - .13, yy, z - .02], .07);
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[.9 * s, .84, 1.5, .034], [1.3 * s, .93, 1.73, .03], [1.72 * s, 1.0, 1.76, .036]], 3, { v: [.1, .2] }).limb('belly', [[1.71 * s, 1.0, 1.75, .034], [2.02 * s, 1.08, 2.7, .032]], 3, { v: [.1, .2] });
      for (const t of [.74, .87, .99]) { const x = 1.72 + .3 * t, z = 1.78 + .92 * t; ant.leaf('belly', [[(x + .02) * s, 1.07, z + .04], [(x - .02) * s, 1.07, z - .04], [(x - .12) * s, 1.08, z + .08]], [.1, .3]); }
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.02, .28], tibia: [.5, .85], spike: [.7, .9] });
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = MetalliferPS1;
