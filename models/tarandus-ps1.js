// タランドゥスツヤクワガタのローポリ版。
const TarandusPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TEETH } = node ? require('./tarandus3d.js') : Tarandus3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const JET = ['050506', '0d0e12', '1a1c22', '343842', '636a76', 'a9b2bc', 'f2f6f8'];
  const HAIR = ['5a3413', 'a8662a', 'e0a04a'];
  const wave = (u, v) => Math.sin(u * 19 + 2 * Math.sin(v * 9)) * Math.sin(v * 25 + 2 * Math.sin(u * 11));
  const PAINT = {
    // エナメルのつや: 細く明るい帯と、ふちの照り返し。u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [JET, u < .03 ? .0 : .1 + .95 * spot(u, v, .4, .32, .06, .24) + .34 * spot(u, v, .62, .44, .05, .3) + .14 * spot(u, v, .5, .5, .3, .4) - .05 * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前。前の縁に、こがね色の毛の線
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return v > .955 && e < .62 ? [HAIR, .25] : [JET, .1 + .95 * spot(u, v, .4, .48, .045, .24) + .3 * spot(u, v, .64, .45, .04, .26) + .12 * spot(u, v, .5, .5, .24, .4) + .03 * wave(u, v) + (e > .74 && e < .8 ? .2 : 0)]; },
    horn: (u, v) => v < .32 ? [JET, .12 + .35 * spot(u, 0, .12, 0, .07, 1)] : [JET, .12 + .95 * spot(u, 0, .12, 0, .06, 1) + .25 * spot(u, 0, .32, 0, .08, 1) - .05 * Math.max(0, v - .6)],
    eye: (u, v) => [JET, .02 + spot(u, v, .35, .3, .12, .12) * 1.1],
    hair: (u, v) => [HAIR, v > .55 ? .95 : .2 + ((u * 32 | 0) % 3 ? .4 : 0)],
    // v .4 より前は頭の下と触角、後ろは腹の節
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [JET, v > .36 && s < .13 ? .02 : .1 + .2 * s + .04 * wave(u, v)]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, y, d) => [[-w, y, z], [-w * .76, y - d * .8, z], [0, y - d, z], [w * .76, y - d * .8, z], [w, y, z]];
    put('abdomen', new Part().loft('belly', [under(.8, .85, .94, .5), under(.05, 1.04, .94, .52), under(-.8, 1.1, .86, .48), under(-1.7, .96, .72, .36), under(-2.5, .44, .62, .12)], { close: false, inner: c => [0, 1.2, c[2]], v: [0, .86] }), k.body);
    put('pronotum', new Part().loft('pro', [[.02, .9, .62], [.5, 1.27, .83], [.98, 1.21, .81], [1.38, .94, .7]].map(([z, x, t]) => ring(8, z, x, t, t * .46, .95, -Math.PI / 2, .78)), { caps: [true, true] }), k.body);
    const y = 1.76, sc = new Part(), P = [[-.2, y - .05, .05], [.2, y - .05, .05], [0, y + .02, -.32]];
    sc.tri(P, [sc.uv('belly', .1, .1), sc.uv('belly', .6, .1), sc.uv('belly', .3, .3)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 前へ低くなる大きな箱。前の縁にY字の隆起、複眼の前と後ろに角
    const face = new Part(HEAD).loft('pro', [[1.2, .86, .66], [1.62, .95, .62], [2.1, 1.0, .48], [2.5, .84, .33]].map(([z, x, t]) => ring(8, z, x, t, Math.min(.36, t), .97, -Math.PI / 2, .76)), { caps: [false, true], v: [.1, .9] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      face.limb('horn', [[0, 1.2, 2.38, .13], [.24 * s, 1.31, 2.5, .13], [.42 * s, 1.44, 2.66, 0]], 3, { v: [.5, .9] });
      face.leaf('horn', [[.86 * s, 1.0, 2.42], [.9 * s, 1.0, 2.08], [1.11 * s, .99, 2.31]], [.4, .6]); face.leaf('horn', [[.9 * s, 1.0, 1.9], [.84 * s, 1.0, 1.56], [1.12 * s, .99, 1.67]], [.4, .6]);
      eye(face, s, [.93, .97, 1.99], .16, .16);
      face.leaf('hair', [[s * .02, .82, 2.48], [s * .16, .82, 2.48], [s * .07, .78, 2.7]]);

      // 大アゴ: 中心線を6区間に間引く。先の2本と付け根の1本は三角錐
      const jaw = new Part(flip(JAW, s)), line = [0, 2, 3, 4, 5, 6, 9].map((i, j, a) => { const p = flip(JAWLINE[i], s); p[3] *= 1.2; if (j === a.length - 1) p[3] = 0; return p; });
      jaw.limb('horn', line, 5, { v: [.36, 1] }).limb('horn', [[.86 * s, 1.04, 2.7, .19], [.5 * s, 1.28, 2.84, 0]], 3, { v: [.4, .8] });
      TEETH.slice(0, 2).forEach(([a, b, r], i) => {
        const p = flip(a, s), q = flip(b, s); if (!i) return jaw.limb('horn', [[...p, r * 1.1], [q[0] - s * .02, q[1], q[2], 0]], 3, { v: [.6, 1] });
        jaw.leaf('horn', [[p[0], p[1], p[2] - .06], [p[0], p[1], p[2] + .06], [q[0] - s * .03, q[1], q[2]]], [.45, .6]);
      });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[.9 * s, .86, 2.36, .042], [1.36 * s, .97, 2.6, .048]], 3, { v: [.1, .2] }).limb('belly', [[1.36 * s, .97, 2.58, .042], [1.78 * s, 1.07, 3.34, .036]], 3, { v: [.1, .2] });
      for (const t of [.68, .82, .96]) { const x = 1.36 + .42 * t, z = 2.6 + .74 * t; ant.leaf('belly', [[(x + .025) * s, 1.05, z + .045], [(x - .025) * s, 1.05, z - .045], [(x - .14) * s, 1.06, z + .11]], [.1, .3]); }
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.02, .28], tibia: [.4, .85], spike: [.5, .7] });
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = TarandusPS1;
