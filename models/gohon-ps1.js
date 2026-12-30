// ゴホンヅノカブトのローポリ版。
const GohonPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, UPPER, LOWER, HEADHORN } = node ? require('./gohon3d.js') : Gohon3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const HONEY = ['1a0e08', '5a3414', '96601f', 'c48a3a', 'e0b060', 'f4d694', 'fff4d2'];
  const DARK = ['0a0a0c', '1c1a20', '34323c', '5a5966', '9290a0', 'e2e2ea'];
  const HAIR = ['3a2010', '7a4a20', 'b88444'];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端。黒い会合線と縁、縦の淡いすじ
    wing: (u, v) => [HONEY, u < .05 || v < .035 ? .02 : u < .075 || v < .06 ? .2 : .52 + .38 * spot(u, v, .34, .3, .07, .26) + .12 * spot(u, v, .5, .55, .03, .5) + .1 * spot(u, v, .2, .6, .025, .4) - .16 * Math.max(0, u - .55) - .14 * v * v - (Math.abs(u - .62 - .03 * Math.sin(v * 16)) < .03 && v > .16 && v < .5 ? .2 : 0)],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [DARK, v < .06 ? .04 : .16 + .8 * spot(u, v, .42, .42, .05, .16) + .3 * spot(u, v, .6, .55, .04, .14) + .12 * spot(u, v, .5, .5, .24, .4) - .1 * e]; },
    horn: (u, v) => [DARK, .16 + .74 * spot(u, 0, .12, 0, .06, 1) * (1 - .2 * v) + .2 * spot(u, 0, .6, 0, .05, 1)],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .85 - .5 * v + ((u * 32 | 0) % 3 ? .12 : -.3)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [DARK, v > .36 && s < .13 ? .02 : .1 + .2 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.12, z], [-w * .74, 1.0 - d * .78, z], [0, 1.0 - d, z], [w * .74, 1.0 - d * .78, z], [w, 1.12, z]];
    const trunk = new Part().loft('belly', [under(.8, .8, .46), under(-.3, 1.06, .5), under(-1.3, 1.13, .5), under(-2.1, .86, .36), under(-2.6, .3, .08)], { close: false, inner: c => [0, 1.5, c[2]] });
    const collar = z => [[-.8, 1.35, z], [-.6, 1.88, z], [0, 2.1, z], [.6, 1.88, z], [.8, 1.35, z]]; // 前胸と上翅の間の、毛の生えた首
    trunk.loft('hair', [collar(.6), collar(.14)], { close: false, inner: c => [0, 1.1, c[2]], v: [.1, .6] });
    put('abdomen', trunk, k.body);

    put('pronotum', new Part().loft('pro', [[.44, .88, .62, .18, 1.52], [.8, 1.04, .78, .44, 1.46], [1.25, 1.0, .8, .5, 1.38], [1.6, .8, .56, .4, 1.22], [1.94, .5, .16, .24, 1.0]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2, .84)), { caps: [true, true] }), k.body);
    const rod = (part, line, at, n, grow = 1.12, s = 1) => part.limb('horn', at.map((i, j) => { const [x, y, z, r] = line[i]; return [x * s, y, z, j === at.length - 1 ? 0 : r * grow]; }), n);
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) { put('pronotal_horn_' + n, rod(new Part(), UPPER, [0, 2, 3, 5], 4, 1.16, s), k.body); put('pronotal_horn_low_' + n, rod(new Part(), LOWER, [0, 2, 3, 5], 4, 1.16, s), k.body); }
    const y = 2.27, sc = new Part(), P = [[-.27, y - .12, .4], [.27, y - .12, .4], [0, y + .03, -.18]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[1.46, .3, .24, .24, .88], [1.88, .4, .28, .28, .79], [2.16, .28, .16, .16, .69], [2.37, .16, .05, .06, .59]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    put('cephalic_horn', rod(new Part(HEAD), HEADHORN, [0, 2, 3, 4, 5, 6, 7, 9], 5, 1.0), k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.31, .78, 1.93], .14, .17);
      face.leaf('hair', [[s * .02, .61, 2.1], [s * .2, .61, 2.06], [s * .11, .42, 2.3]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('horn', [[.24 * s, .67, 2.12, .045], [.64 * s, .71, 2.19, .04]], 3, { v: [.7, .8] }).limb('horn', [[.64 * s, .72, 2.13, .05], [.66 * s, .73, 2.27, .1], [.66 * s, .74, 2.41, 0]], 3, { v: [.3, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = GohonPS1;
