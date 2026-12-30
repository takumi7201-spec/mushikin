// ギラファノコギリクワガタのローポリ版。
const GiraffaPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TEETH } = node ? require('./giraffa3d.js') : Giraffa3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const INK = ['050506', '0f0e11', '1c1a1f', '2f2c33', '514d55', '88848c', 'd8d6dc'];
  const HAIR = ['2f2c33', '6b431f', 'b07a3a', 'd8a860'];
  const PAINT = {
    // 黒い体は、細く強い光沢で丸みを出す
    wing: (u, v) => [INK, u < .035 ? .02 : v < .05 ? .1 : .26 + .7 * spot(u, v, .4, .3, .09, .3) + .16 * spot(u, v, .3, .7, .16, .2) - .2 * Math.max(0, u - .66) / .34 - .1 * v * v],
    pro: (u, v) => [INK, .34 + .5 * spot(u, v, .4, .45, .07, .2) + .22 * spot(u, v, .62, .4, .07, .2) - .2 * Math.abs(u - .5) * 2 - (Math.abs(u - .5) < .012 ? .08 : 0) + (v < .07 || v > .94 ? -.2 : 0)],
    horn: (u, v) => [INK, .36 + .5 * spot(u, 0, .12, 0, .06, 1) * (1 - .25 * v) - .2 * spot(u, 0, .62, 0, .16, 1) - .08 * v],
    eye: (u, v) => [INK, .06 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .25 + .6 * v + ((u * 32 | 0) % 3 ? .15 : -.3)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [INK, v > .36 && s < .13 ? .02 : .2 + .22 * s + .1 * v]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, .97, z], [-w * .74, .88 - d * .8, z], [0, .88 - d, z], [w * .74, .88 - d * .8, z], [w, .97, z]];
    put('abdomen', new Part().loft('belly', [under(.4, .74, .38), under(-.3, .88, .4), under(-1.1, .9, .36), under(-1.8, .7, .27), under(-2.26, .22, .08)], { close: false, inner: c => [0, 1.2, c[2]] }), k.body);

    // 前胸: 後ろへ広がる板と、左右のとげ
    const pro = new Part().loft('pro', [[.26, .86, .46], [.6, .84, .49], [1.0, .76, .42], [1.18, .62, .26]].map(([z, x, t]) => ring(8, z, x, t, t * .8, .97, -Math.PI / 2, .72)), { caps: [true, true] });
    for (const s of [1, -1]) pro.leaf('horn', [[s * .74, .99, 1.02], [s * .78, .99, .82], [s * .97, .99, .98]]);
    put('pronotum', pro, k.body);
    const y = 1.49, sc = new Part(), P = [[-.17, y - .06, .33], [.17, y - .06, .33], [0, y + .02, .06]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 四角い箱
    const face = new Part(HEAD).loft('pro', [[1.0, .6, .32], [1.4, .76, .36], [1.86, .77, .3], [2.02, .5, .1]].map(([z, x, t]) => ring(8, z, x, t, t * .9, .96, -Math.PI / 2, .7)), { caps: [false, true], v: [.12, .88] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.69, .96, 1.64], .15, .18);
      face.leaf('hair', [[s * .02, .8, 1.95], [s * .18, .8, 1.93], [s * .1, .7, 2.22]]);

      // 大アゴ: 中心線を6区間に間引く。大きい歯と先の歯は三角錐、小さい歯は薄い三角
      const jaw = new Part(flip(JAW, s)), line = [0, 1, 3, 4, 6, 7, 8].map((i, j, a) => { const p = flip(JAWLINE[i], s); p[3] *= 1.12; if (j === a.length - 1) p[3] = 0; return p; });
      jaw.limb('horn', line);
      TEETH.forEach(([a, b, r], i) => {
        if (i < 2) return jaw.limb('horn', [[...flip(a, s), r * 1.1], [...flip(b, s), 0]], 3, { v: [.6, 1] });
        if (i === 4 || i === 6) return;
        const p = flip(a, s), q = flip(b, s), d = r * 1.4; jaw.leaf('horn', [[p[0], p[1] + d * .3, p[2] - d], [p[0], p[1] - d * .5, p[2] + d], q]);
      });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[.66 * s, .88, 1.86, .042], [1.32 * s, .95, 2.09, .048]], 3, { v: [.5, .6] });
      ant.limb('belly', [[1.32 * s, .95, 2.05, .042], [1.38 * s, .97, 2.42, .048]], 3, { v: [.5, .6] }).limb('belly', [[1.38 * s, .97, 2.38, .048], [1.37 * s, .975, 2.6, .11], [1.42 * s, .985, 2.82, 0]], 4, { v: [.5, .7] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = GiraffaPS1;
