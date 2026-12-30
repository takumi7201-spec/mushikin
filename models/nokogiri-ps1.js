// ノコギリクワガタのローポリ版。
const NokogiriPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TEETH } = node ? require('./nokogiri3d.js') : Nokogiri3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const RED = ['150605', '33100c', '4c1810', '662214', '7a2e1c', '8f3f28', 'b0623f', 'e0a07c'];
  const DARK = ['150605', '220b09', '33100c', '4c1810', '6b3a2e', '96685a', 'e0c0ae'];
  const HAIR = ['4c1810', '7a2e1c', 'b0702e', 'dba045'];
  const PAINT = {
    // 条溝は描かず、面の広い光沢でなめらかさを出す
    wing: (u, v) => [RED, u < .035 ? .02 : v < .05 ? .12 : .42 + .5 * spot(u, v, .42, .3, .13, .3) + .14 * spot(u, v, .3, .7, .2, .2) - .42 * Math.max(0, u - .66) / .34 - .2 * v * v],
    pro: (u, v) => [DARK, .52 + .42 * spot(u, v, .4, .45, .08, .2) + .2 * spot(u, v, .62, .4, .08, .2) - .32 * Math.abs(u - .5) * 2 - (Math.abs(u - .5) < .012 ? .1 : 0) + (v < .07 || v > .94 ? -.25 : 0)],
    horn: (u, v) => [DARK, .5 + .38 * spot(u, 0, .12, 0, .07, 1) * (1 - .3 * v) - .22 * spot(u, 0, .62, 0, .16, 1) - .12 * v],
    eye: (u, v) => [DARK, .06 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .25 + .6 * v + ((u * 32 | 0) % 3 ? .15 : -.3)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [RED, v > .36 && s < .13 ? .02 : .2 + .22 * s + .1 * v]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, .97, z], [-w * .74, .88 - d * .8, z], [0, .88 - d, z], [w * .74, .88 - d * .8, z], [w, .97, z]];
    put('abdomen', new Part().loft('belly', [under(.4, .8, .4), under(-.3, .96, .42), under(-1.1, 1.0, .38), under(-1.75, .78, .28), under(-2.2, .25, .08)], { close: false, inner: c => [0, 1.2, c[2]] }), k.body);

    // 前胸: 角ばった平たい板
    put('pronotum', new Part().loft('pro', [[.28, .92, .5], [.78, 1.04, .52], [1.18, .93, .42], [1.34, .72, .28]].map(([z, x, t]) => ring(8, z, x, t, t * .8, .98, -Math.PI / 2, .72)), { caps: [true, true] }), k.body);
    const y = 1.575, sc = new Part(), P = [[-.2, y - .06, .36], [.2, y - .06, .36], [0, y + .02, .06]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 前へ広がる箱
    const face = new Part(HEAD).loft('pro', [[1.12, .6, .3], [1.55, .82, .34], [1.95, .84, .27], [2.1, .5, .1]].map(([z, x, t]) => ring(8, z, x, t, t * .9, .96, -Math.PI / 2, .7)), { caps: [false, true], v: [.12, .88] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.76, .96, 1.76], .16, .2);
      face.leaf('hair', [[s * .02, .8, 2.02], [s * .18, .8, 2.0], [s * .1, .68, 2.3]]);

      // 大アゴ: 中心線を4区間に間引く。大きい歯は三角錐、小さい歯は薄い三角
      const jaw = new Part(flip(JAW, s)), line = [0, 2, 3, 4, 6].map((i, j, a) => { const p = flip(JAWLINE[i], s); p[3] *= 1.12; if (j === a.length - 1) p[3] = 0; return p; });
      jaw.limb('horn', line);
      TEETH.forEach(([a, b, r], i) => {
        if (i === 1) return jaw.limb('horn', [[...flip(a, s), .14], [...flip(b, s), 0]], 3, { v: [.6, 1] });
        if (i === 0) return;
        const p = flip(a, s), q = flip(b, s), d = r * 1.3; jaw.leaf('horn', [[p[0], p[1] + d * .3, p[2] - d], [p[0], p[1] - d * .5, p[2] + d], q]);
      });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[.7 * s, .88, 1.96, .045], [1.34 * s, .95, 2.2, .05]], 3, { v: [.5, .6] });
      ant.limb('belly', [[1.34 * s, .95, 2.16, .045], [1.34 * s, .97, 2.56, .05]], 3, { v: [.5, .6] }).limb('belly', [[1.34 * s, .97, 2.52, .05], [1.31 * s, .975, 2.68, .12], [1.33 * s, .985, 2.86, 0]], 4, { v: [.5, .7] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = NokogiriPS1;
