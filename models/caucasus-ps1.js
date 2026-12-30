// コーカサスオオカブトのローポリ版。
const CaucasusPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, SIDEHORN, MIDHORN, HEADHORN, TEETH } = node ? require('./caucasus3d.js') : Caucasus3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const SHEEN = ['0c0b0d', '1b201d', '2b332d', '48503f', '736a49', 'a88c5e', 'e2d4b2'];
  const DARK = ['0c0b0d', '1e1a20', '35303a', '5a5663', '908d9b', 'd8d7e0'];
  const HAIR = ['4a1a0e', '7e3217', 'ae5826'];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [SHEEN, u < .025 || u > .95 || v < .025 ? .02 : .17 + .5 * spot(u, v, .36, .3, .08, .28) + .45 * spot(u, v, .72 + .03 * Math.sin(v * 9), .5, .09, .4) - .12 * v * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2, grain = e > .45 && e < .8 && Math.sin(u * 190) * Math.sin(v * 120) > .35 ? .16 : 0; return [DARK, v < .06 ? .04 : .2 + .62 * spot(u, v, .42, .45, .06, .22) + .14 * spot(u, v, .62, .6, .08, .2) - .12 * e + grain]; },
    horn: (u, v) => [DARK, .2 + .62 * spot(u, 0, .12, 0, .07, 1) * (1 - .3 * v) + .16 * spot(u, 0, .6, 0, .05, 1)],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .85 - .5 * v + ((u * 32 | 0) % 3 ? .12 : -.3)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [DARK, v > .36 && s < .13 ? .02 : .12 + .2 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.12, z], [-w * .74, 1.0 - d * .78, z], [0, 1.0 - d, z], [w * .74, 1.0 - d * .78, z], [w, 1.12, z]];
    const trunk = new Part().loft('belly', [under(.6, .85, .5), under(-.3, 1.06, .52), under(-1.3, 1.13, .5), under(-2.1, .86, .36), under(-2.6, .3, .08)], { close: false, inner: c => [0, 1.5, c[2]] });
    const collar = z => [[-.84, 1.35, z], [-.62, 1.94, z], [0, 2.18, z], [.62, 1.94, z], [.84, 1.35, z]]; // 前胸と上翅の間の赤橙の膜
    trunk.loft('hair', [collar(.6), collar(.14)], { close: false, inner: c => [0, 1.1, c[2]], v: [.1, .6] });
    put('abdomen', trunk, k.body);

    put('pronotum', new Part().loft('pro', [[.44, .9, .88, .52, 1.45], [.85, .98, 1.08, .54, 1.45], [1.35, .99, .94, .52, 1.44], [1.66, .88, .56, .44, 1.38], [1.9, .54, .4, .18, 1.38]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2, .8)), { caps: [true, true] }), k.body);
    const rod = (part, line, at, n, grow = 1.12, s = 1) => part.limb('horn', at.map((i, j) => { const [x, y, z, r] = line[i]; return [x * s, y, z, j === at.length - 1 ? 0 : r * grow]; }), n);
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) put('pronotal_horn_' + n, rod(new Part(), SIDEHORN, [1, 3, 5, 7, 9], 5, 1.15, s), k.body);
    put('pronotal_horn_M', rod(new Part(), MIDHORN, [0, 2, 5], 4), k.body);
    const y = 2.27, sc = new Part(), P = [[-.28, y - .12, .4], [.28, y - .12, .4], [0, y + .02, -.08]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[1.5, .28, .24, .24, 1.08], [1.9, .39, .29, .29, 1.01], [2.18, .27, .17, .17, .91], [2.38, .16, .05, .06, .81]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    const saw = rod(new Part(HEAD), HEADHORN, [0, 2, 4, 6, 8, 10], 5, 1.05);
    for (const [a, b, r] of TEETH) saw.limb('horn', [[a[0], a[1], a[2], r * 1.2], [b[0], b[1] + .03, b[2] - .01, 0]], 3, { v: [.6, 1] });
    put('cephalic_horn', saw, k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.29, .99, 1.92], .14, .17);
      face.leaf('hair', [[s * .02, .83, 2.1], [s * .2, .83, 2.06], [s * .11, .63, 2.3]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('horn', [[.24 * s, .89, 2.12, .045], [.64 * s, .93, 2.19, .04]], 3, { v: [.7, .8] }).limb('horn', [[.64 * s, .94, 2.13, .05], [.66 * s, .95, 2.27, .1], [.66 * s, .96, 2.41, 0]], 3, { v: [.3, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = CaucasusPS1;
