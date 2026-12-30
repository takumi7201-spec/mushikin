// オウゴンオニクワガタのローポリ版。
const OugonPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, PRONGS } = node ? require('./ougon3d.js') : Ougon3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const GOLD = ['140d06', '33240c', '5a4013', '866017', 'ac8224', 'cba038', 'e6c45e', 'fff0b0'];
  const LEG = ['140d06', '241a0c', '33240c', '5a4013', '866017', 'ac8224', 'e6c45e'];
  const HAIR = ['33240c', '866017', 'cba038'];
  // 金属らしさは、明るい帯のすぐ隣に暗い帯を描いて出す
  const metal = (u, c) => .34 * spot(u, 0, c, 0, .07, 1) - .24 * spot(u, 0, c + .17, 0, .06, 1) + .1 * spot(u, 0, c + .3, 0, .06, 1);
  const PAINT = {
    wing: (u, v) => [GOLD, u < .035 ? .02 : v < .05 || u > .93 ? .08 : .58 + metal(u, .36 + .05 * Math.sin(v * 3)) + .18 * spot(u, v, .36, .28, .12, .16) - .2 * v * v - .14 * Math.max(0, u - .7) / .3],
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [GOLD, v < .08 || v > .93 || (e > .5 && e < .57) ? .06 : e > .57 ? .2 : .56 + metal(u, .4) + .2 * spot(u, v, .4, .45, .07, .2) - .1 * e]; },
    horn: (u, v) => [LEG, Math.max(.06, .74 - .78 * v) + .34 * spot(u, 0, .12, 0, .07, 1) * (1 - .4 * v) - .22 * spot(u, 0, .62, 0, .16, 1)],
    eye: (u, v) => [LEG, .06 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .25 + .6 * v + ((u * 32 | 0) % 3 ? .15 : -.3)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [GOLD, v > .36 && s < .13 ? .02 : .22 + .22 * s + .08 * v]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.15, z], [-w * .74, 1.02 - d * .8, z], [0, 1.02 - d, z], [w * .74, 1.02 - d * .8, z], [w, 1.15, z]];
    put('abdomen', new Part().loft('belly', [under(.45, 1.0, .48), under(-.3, 1.2, .52), under(-1.25, 1.27, .5), under(-2.0, 1.0, .36), under(-2.55, .34, .1)], { close: false, inner: c => [0, 1.45, c[2]] }), k.body);

    put('pronotum', new Part().loft('pro', [[.32, 1.12, .66], [.86, 1.3, .74], [1.32, 1.12, .56], [1.48, .86, .36]].map(([z, x, t]) => ring(8, z, x, t, t * .7, 1.12, -Math.PI / 2, .74)), { caps: [true, true] }), k.body);
    const y = 1.985, sc = new Part(), P = [[-.24, y - .08, .42], [.24, y - .08, .42], [0, y + .02, .04]];
    sc.tri(P, [sc.uv('horn', .1, .6), sc.uv('horn', .6, .6), sc.uv('horn', .3, .3)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 前の角が張り出す
    const face = new Part(HEAD).loft('pro', [[1.28, .72, .38], [1.72, .98, .44], [2.08, .98, .32], [2.24, .6, .12]].map(([z, x, t]) => ring(8, z, x, t, t * .85, 1.09, -Math.PI / 2, .7)), { caps: [false, true], v: [.1, .92] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      face.limb('horn', [[.82 * s, 1.17, 1.98, .15], [1.12 * s, 1.27, 2.26, 0]], 3, { v: [.2, .9] });
      eye(face, s, [.9, 1.06, 1.84], .17, .22);
      face.leaf('hair', [[s * .02, .92, 2.2], [s * .2, .92, 2.18], [s * .11, .78, 2.5]]);

      // 大アゴ: 太い角柱に、内歯と二又の先を三角錐で足す
      const jaw = new Part(flip(JAW, s)).limb('horn', [0, 1, 2, 4].map(i => { const p = flip(JAWLINE[i], s); p[3] *= 1.12; return p; }), 4, { v: [0, .75] });
      for (const [i, r] of [[0, .19], [2, .16], [3, .15]]) { const p = PRONGS[i]; jaw.limb('horn', [[...flip(p[0], s).slice(0, 3), r], [...flip(p[p.length - 1], s).slice(0, 3), 0]], 3, { v: [.55, 1] }); }
      const [a, b] = PRONGS[1].map(p => flip(p, s)); jaw.leaf('horn', [[a[0], a[1] + .06, a[2] - .13], [a[0], a[1] - .06, a[2] + .13], b.slice(0, 3)]);
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('horn', [[.9 * s, .98, 2.06, .045], [1.58 * s, 1.05, 2.26, .05]], 3, { v: [.7, .8] });
      ant.limb('horn', [[1.58 * s, 1.05, 2.22, .045], [1.58 * s, 1.07, 2.62, .05]], 3, { v: [.7, .8] }).limb('horn', [[1.58 * s, 1.07, 2.58, .05], [1.55 * s, 1.075, 2.74, .12], [1.57 * s, 1.085, 2.92, 0]], 4, { v: [.6, .8] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = OugonPS1;
