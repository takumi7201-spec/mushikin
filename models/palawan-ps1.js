// パラワンオオヒラタクワガタのローポリ版。
const PalawanPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TEETH } = node ? require('./palawan3d.js') : Palawan3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const IRON = ['08070a', '121118', '1e1e28', '2f313f', '4a5064', '7a8398', 'c3cbd8'];
  const ROOT = ['08070a', '2c0f0a', '5a2012'];
  const HAIR = ['5a3413', 'a8662a', 'd9a050'];
  const wave = (u, v) => Math.sin(u * 19 + 2 * Math.sin(v * 9)) * Math.sin(v * 25 + 2 * Math.sin(u * 11));
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [IRON, u < .03 ? .02 : .2 + .62 * spot(u, v, .42, .34, .09, .22) + .16 * spot(u, v, .5, .5, .3, .4) - .1 * Math.max(0, u - .6) - .06 * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前。前の縁に銅色の線
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return v > .955 && e < .62 ? [HAIR, .12] : [IRON, .22 + .55 * spot(u, v, .42, .45, .06, .2) + .14 * spot(u, v, .5, .5, .24, .4) + .05 * wave(u, v) + (e > .74 && e < .8 ? .16 : 0)]; },
    horn: (u, v) => v < .32 ? [IRON, .16 + .3 * spot(u, 0, .12, 0, .08, 1)] : [IRON, .2 + .6 * spot(u, 0, .12, 0, .07, 1) + .2 * spot(u, 0, .3, 0, .1, 1) - .1 * Math.max(0, v - .6)],
    eye: (u, v) => [IRON, .03 + spot(u, v, .35, .3, .12, .12) * 1.1],
    hair: (u, v) => [HAIR, v > .55 ? .95 : .2 + ((u * 32 | 0) % 3 ? .4 : 0)],
    // v .4 より前は頭の下と触角、後ろは腹の節
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return v > .9 ? [ROOT, .6] : [IRON, v > .36 && s < .13 ? .02 : .14 + .16 * s + .05 * wave(u, v)]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, .9, z], [-w * .76, .84 - d * .8, z], [0, .84 - d, z], [w * .76, .84 - d * .8, z], [w, .9, z]];
    put('abdomen', new Part().loft('belly', [under(.8, .8, .4), under(.05, 1.02, .4), under(-.75, 1.08, .37), under(-1.45, .86, .28), under(-1.94, .32, .08)], { close: false, inner: c => [0, 1.2, c[2]], v: [0, .86] }), k.body);
    put('pronotum', new Part().loft('pro', [[.02, .84, .42], [.36, 1.14, .5], [.95, 1.25, .52], [1.42, 1.18, .44]].map(([z, x, t]) => ring(8, z, x, t, t * .76, .92, -Math.PI / 2, .72)), { caps: [true, true] }), k.body);
    const y = 1.42, sc = new Part(), P = [[-.18, y - .06, .06], [.18, y - .06, .06], [0, y - .01, -.2]];
    sc.tri(P, [sc.uv('belly', .1, .1), sc.uv('belly', .6, .1), sc.uv('belly', .3, .3)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 前へ低くなる大きな箱。前の縁の中央に2つのこぶ
    const face = new Part(HEAD).loft('pro', [[1.26, 1.02, .42], [1.75, 1.13, .47], [2.3, 1.12, .38], [2.68, 1.02, .22]].map(([z, x, t]) => ring(8, z, x, t, Math.min(.36, t * 1.1), .9, -Math.PI / 2, .7)), { caps: [false, true], v: [.1, .9] });
    face.limb('horn', [[-.22, .96, 2.66, .13], [-.28, 1.0, 2.92, 0]], 3, { v: [.5, .6] }).limb('horn', [[.22, .96, 2.66, .13], [.28, 1.0, 2.92, 0]], 3, { v: [.5, .6] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [1.02, .92, 2.2], .15, .16);
      face.leaf('hair', [[s * .02, .9, 2.66], [s * .17, .9, 2.66], [s * .07, .88, 2.92]]);

      // 大アゴ: 中心線を6区間に間引く。大きな内歯は三角錐、小さな歯は薄い三角
      const jaw = new Part(flip(JAW, s)), line = [0, 2, 4, 6, 7, 9].map((i, j, a) => { const p = flip(JAWLINE[i], s); p[3] *= 1.08; if (j === a.length - 1) p[3] = 0; return p; });
      jaw.limb('horn', line, 5, { v: [.36, 1] }).limb('horn', [[.86 * s, .98, 2.84, .2], [.36 * s, .94, 2.68, .05]], 3, { v: [.4, .5] });
      TEETH.forEach(([a, b, r], i) => {
        const p = flip(a, s), q = flip(b, s); if (!i) return jaw.limb('horn', [[...p, r], [...q, 0]], 3, { v: [.6, 1] });
        jaw.leaf('horn', [[p[0] - s * .02, p[1], p[2] - .075], [p[0] - s * .02, p[1], p[2] + .075], [q[0] - s * .035, q[1], q[2]]], [.45, .6]);
      });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[1.06 * s, .86, 2.52, .042], [1.86 * s, .96, 2.82, .048]], 3, { v: [.1, .2] }).limb('belly', [[1.86 * s, .96, 2.8, .042], [2.46 * s, 1.06, 3.56, .036]], 3, { v: [.1, .2] });
      for (const t of [.7, .83, .96]) { const x = 1.86 + .6 * t, z = 2.82 + .74 * t; ant.leaf('belly', [[(x + .035) * s, 1.04, z + .045], [(x - .035) * s, 1.04, z - .045], [(x - .13) * s, 1.05, z + .16]], [.1, .3]); }
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.02, .28], tibia: [.4, .85], spike: [.5, .7] });
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = PalawanPS1;
