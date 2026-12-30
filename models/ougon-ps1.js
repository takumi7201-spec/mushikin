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
    put('abdomen', new Part().loft('belly', [under(.45, .88, .48), under(-.3, 1.06, .52), under(-1.35, 1.1, .5), under(-2.25, .86, .36), under(-2.85, .3, .1)], { close: false, inner: c => [0, 1.45, c[2]] }), k.body);

    put('pronotum', new Part().loft('pro', [[.32, .98, .6], [.9, 1.14, .69], [1.42, 1.0, .53], [1.6, .74, .36]].map(([z, x, t]) => ring(8, z, x, t, t * .7, 1.12, -Math.PI / 2, .74)), { caps: [true, true] }), k.body);
    // 小楯板: 後ろの丸い金色の板。縁を暗くする
    const y = 1.89, sc = new Part(), rim = [[-.21, .4], [-.17, .17], [0, .04], [.17, .17], [.21, .4]].map(([x, z]) => [x, y - .5 * x * x, z]);
    for (let i = 0; i < 4; i++) sc.tri([[0, y + .03, .3], rim[i], rim[i + 1]], [sc.uv('horn', .12, .05), sc.uv('horn', .3, .6), sc.uv('horn', .3, .6)], [0, 0, .2]);
    put('scutellum', sc, k.body);

    // 頭: 前の角が張り出す
    const face = new Part(HEAD).loft('pro', [[1.38, .66, .36], [1.8, .91, .43], [2.2, .9, .33], [2.36, .52, .12]].map(([z, x, t]) => ring(8, z, x, t, t * .85, 1.09, -Math.PI / 2, .7)), { caps: [false, true], v: [.1, .92] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      face.limb('horn', [[.74 * s, 1.15, 2.04, .14], [.98 * s, 1.21, 2.32, 0]], 3, { v: [.2, .9] });
      eye(face, s, [.82, 1.06, 1.93], .16, .21);
      face.leaf('hair', [[s * .02, .92, 2.28], [s * .2, .92, 2.26], [s * .11, .78, 2.56]]);

      // 大アゴ: 角柱に、二又の先を三角錐で、細かい歯を三角で足す
      const jaw = new Part(flip(JAW, s)).limb('horn', [0, 2, 4, 5].map(i => { const p = flip(JAWLINE[i], s); p[3] *= 1.15; return p; }), 4, { v: [0, .55] });
      for (const i of [0, 1]) { const p = PRONGS[i], a = flip(p[0], s), b = flip(p[p.length - 1], s); jaw.limb('horn', [[a[0], a[1], a[2] - .04, .13], [b[0], b[1], b[2], 0]], 3, { v: [.6, 1] }); }
      for (const p of PRONGS.slice(2)) { const [a, b] = p.map(q => flip(q, s)); jaw.leaf('horn', [[a[0], a[1], a[2] - .05], [a[0], a[1], a[2] + .05], b.slice(0, 3)]); }
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('horn', [[.8 * s, .98, 2.14, .045], [1.44 * s, 1.05, 2.34, .05]], 3, { v: [.7, .8] });
      ant.limb('horn', [[1.44 * s, 1.05, 2.3, .045], [1.44 * s, 1.07, 2.7, .05]], 3, { v: [.7, .8] }).limb('horn', [[1.44 * s, 1.07, 2.66, .05], [1.41 * s, 1.075, 2.82, .12], [1.43 * s, 1.085, 3.0, 0]], 4, { v: [.6, .8] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [0, .3], tibia: [.05, .35], spike: [.75, 1], foot: [.8, 1] });
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = OugonPS1;
