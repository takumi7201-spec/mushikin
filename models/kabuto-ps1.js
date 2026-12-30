// カブトムシのローポリ版。
const KabutoPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec } = node ? require('./kabuto3d.js') : Kabuto3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const RED = ['120705', '2f140d', '431c10', '5a2613', '743319', '8f4322', 'b05c33', 'd08a57', 'f0c79a'];
  const DARK = ['120705', '1f0d09', '2f140d', '3a2620', '574038', '80665a', 'd9c3ae'];
  const HAIR = ['431c10', '743319', 'c07a34', 'e8a850'];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => {
      let l = .46 + .5 * spot(u, v, .38, .3, .16, .24) + .16 * spot(u, v, .5, .75, .2, .2) - .42 * Math.max(0, u - .68) / .32 - .22 * v * v;
      for (const c of [.2, .36, .52, .66]) if (Math.abs(u - c) < .012 && v > .08 && v < .86) l -= .13;
      return [RED, u < .035 ? .02 : v < .05 ? .1 : l];
    },
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => [DARK, .54 + .5 * spot(u, v, .36, .4, .1, .16) + .24 * spot(u, v, .66, .45, .14, .25) - .34 * Math.abs(u - .5) * 2 - .16 * v + (v < .06 ? -.3 : 0)],
    horn: (u, v) => [DARK, .46 + .36 * spot(u, 0, .12, 0, .07, 1) * (1 - .4 * v) - .22 * spot(u, 0, .62, 0, .16, 1) - .1 * v],
    eye: (u, v) => [DARK, .06 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .25 + .6 * v + ((u * 32 | 0) % 3 ? .15 : -.3)],
    belly: (u, v) => { const s = (v * 7 + .5 * (u - .5) ** 2 * 4) % 1; return u < .1 || u > .9 ? [HAIR, .2 + ((v * 64 | 0) % 3) * .28] : [RED, v > .36 && s < .13 ? .02 : .2 + .2 * s + .1 * v]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    // 腹側。上は上翅に隠れるので作らない
    const under = (z, w, d) => [[-w, 1.3, z], [-w * .72, 1.18 - d * .75, z], [0, 1.18 - d, z], [w * .72, 1.18 - d * .75, z], [w, 1.3, z]];
    put('abdomen', new Part().loft('belly', [under(.55, .95, .55), under(-.3, 1.15, .64), under(-1.3, 1.22, .58), under(-2.1, .95, .42), under(-2.6, .3, .1)], { close: false, inner: c => [0, 1.6, c[2]] }), k.body);

    // 前胸と胸角
    const chest = new Part().loft('pro', [[.42, .98, .86, .7, 1.28], [1.0, 1.16, .94, .78, 1.3], [1.6, .92, .66, .62, 1.24], [2.0, .5, .3, .34, 1.12]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2)), { caps: [true, true] });
    chest.limb('horn', [[0, 1.9, 1.15, .36], [0, 2.38, 1.92, .18], [0, 2.6, 2.42, .15]]);
    for (const s of [1, -1]) chest.limb('horn', [[0, 2.6, 2.36, .14], [s * .34, 2.66, 2.8, 0]], 3, { v: [.6, 1] });
    put('pronotum', chest, k.body);
    const y = 2.27, sc = new Part(), P = [[-.32, y - .1, .5], [.32, y - .1, .5], [0, y + .03, .02]];
    sc.tri(P, [sc.uv('horn', .1, .1), sc.uv('horn', .6, .1), sc.uv('horn', .3, .7)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭と、二度分かれる頭角
    const face = new Part(HEAD).loft('horn', [[1.6, .36, .3, .3, 1.12], [2.12, .5, .34, .34, 1.1], [2.55, .36, .2, .2, 1.0], [2.88, .27, .07, .07, .96]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    face.limb('horn', [[0, 1.2, 2.2, .33], [0, 1.5, 3.05, .2], [0, 2.1, 3.92, .165], [0, 2.86, 4.34, .2]]);
    for (const s of [1, -1]) {
      face.limb('horn', [[0, 2.76, 4.3, .17], [s * .44, 3.17, 4.5, .13]], 4, { v: [.5, .8] });
      face.limb('horn', [[s * .4, 3.13, 4.48, .125], [s * .84, 3.21, 4.76, 0]], 3, { v: [.7, 1] }); face.limb('horn', [[s * .4, 3.13, 4.48, .125], [s * .58, 3.58, 4.46, 0]], 3, { v: [.7, 1] });
      eye(face, s, [.42, 1.06, 2.16], .18, .26);
      face.leaf('hair', [[s * .02, .9, 2.6], [s * .24, .9, 2.55], [s * .13, .74, 2.96]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('belly', [[.36 * s, .92, 2.42, .05], [.95 * s, 1.0, 2.8, .05]], 3, { v: [.5, .6] }).limb('belly', [[.93 * s, 1.0, 2.76, .05], [1.02 * s, 1.02, 2.95, .13], [1.06 * s, 1.03, 3.1, 0]], 4, { v: [.5, .7] });
      put('antenna_shell_' + n, ant, k.antennae[n]);

    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = KabutoPS1;
