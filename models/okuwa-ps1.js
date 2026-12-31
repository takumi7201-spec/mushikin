// オオクワガタのローポリ版。
const OkuwaPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TOOTH } = node ? require('./okuwa3d.js') : Okuwa3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const IRON = ['07070a', '0f0f15', '1a1b24', '2a2d3b', '434a5e', '6d788e', 'bcc6d6'];
  const ROOT = ['07070a', '260d09', '4c1c11'];
  const HAIR = ['5a3413', 'a8662a', 'd9a050'];
  const wave = (u, v) => Math.sin(u * 19 + 2 * Math.sin(v * 9)) * Math.sin(v * 25 + 2 * Math.sin(u * 11));
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [IRON, u < .03 ? .02 : .19 + .62 * spot(u, v, .42, .4, .09, .24) + .16 * spot(u, v, .5, .5, .3, .4) + .22 * spot(u, v, .4, .84, .12, .07) - .1 * Math.max(0, u - .6)],
    // u: 右の縁→背→左の縁、v: 後ろ→前。前の縁に銅色の線
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return v > .955 && e < .62 ? [HAIR, .12] : [IRON, .2 + .58 * spot(u, v, .42, .45, .06, .2) + .14 * spot(u, v, .5, .5, .24, .4) + .05 * wave(u, v) + (e > .74 && e < .8 ? .16 : 0)]; },
    horn: (u, v) => [IRON, .18 + .6 * spot(u, 0, .12, 0, .07, 1) + .2 * spot(u, 0, .3, 0, .1, 1) - .1 * Math.max(0, v - .6)],
    eye: (u, v) => [IRON, .03 + spot(u, v, .35, .3, .12, .12) * 1.1],
    hair: (u, v) => [HAIR, v > .55 ? .95 : .2 + ((u * 32 | 0) % 3 ? .4 : 0)],
    // v .4 より前は頭の下と触角、後ろは腹の節
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return v > .9 ? [ROOT, .6] : [IRON, v > .36 && s < .13 ? .02 : .13 + .16 * s + .05 * wave(u, v)]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, .9, z], [-w * .76, .84 - d * .8, z], [0, .84 - d, z], [w * .76, .84 - d * .8, z], [w, .9, z]];
    put('abdomen', new Part().loft('belly', [under(.75, .72, .4), under(-.05, .94, .4), under(-1.05, .98, .37), under(-1.95, .78, .28), under(-2.62, .28, .08)], { close: false, inner: c => [0, 1.2, c[2]], v: [0, .86] }), k.body);
    put('pronotum', new Part().loft('pro', [[.06, .84, .43], [.26, 1.1, .51], [.76, 1.16, .54], [1.02, 1.1, .51], [1.2, .98, .46]].map(([z, x, t]) => ring(8, z, x, t, t * .76, .92, -Math.PI / 2, .72)), { caps: [true, true] }), k.body);
    const y = 1.44, sc = new Part(), P = [[-.17, y - .06, .06], [.17, y - .06, .06], [0, y - .01, -.22]];
    sc.tri(P, [sc.uv('belly', .1, .1), sc.uv('belly', .6, .1), sc.uv('belly', .3, .3)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 複眼の後ろが角ばる、幅の広い箱
    const face = new Part(HEAD).loft('pro', [[1.12, .86, .42], [1.44, 1.06, .47], [1.88, 1.09, .39], [2.08, .98, .24]].map(([z, x, t]) => ring(8, z, x, t, Math.min(.36, t * 1.1), .9, -Math.PI / 2, .7)), { caps: [false, true], v: [.1, .9] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.98, .9, 1.68], .14, .15);
      face.leaf('hair', [[s * .02, .9, 2.06], [s * .17, .9, 2.06], [s * .07, .88, 2.24]]);

      // 大アゴ: 中心線を6区間に間引く。内歯は4区間の角
      const thin = (L, I) => I.map((i, j, a) => { const p = flip(L[i], s); p[3] = j === a.length - 1 ? 0 : p[3] * 1.08; return p; });
      const jaw = new Part(flip(JAW, s)).limb('horn', thin(JAWLINE, [0, 2, 4, 6, 7, 9]), 5, { v: [.36, 1] }).limb('horn', thin(TOOTH, [0, 2, 4, 6]), 4, { v: [.5, 1] }).limb('horn', [[.84 * s, .96, 2.3, .17], [.44 * s, .93, 2.06, .06]], 3, { v: [.4, .5] });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[1.0 * s, .86, 2.0, .04], [1.66 * s, .96, 2.31, .046]], 3, { v: [.1, .2] }).limb('belly', [[1.66 * s, .96, 2.29, .04], [2.18 * s, 1.04, 2.98, .035]], 3, { v: [.1, .2] });
      for (const t of [.7, .83, .96]) { const x = 1.66 + .52 * t, z = 2.32 + .66 * t; ant.leaf('belly', [[(x + .033) * s, 1.02, z + .042], [(x - .033) * s, 1.02, z - .042], [(x - .12) * s, 1.03, z + .14]], [.1, .3]); }
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.02, .28], tibia: [.4, .85], spike: [.5, .7] });
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = OkuwaPS1;
