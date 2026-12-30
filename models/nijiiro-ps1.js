// ニジイロクワガタのローポリ版。虹色は塗り分けで表す。
const NijiiroPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, FORK, HORNLET } = node ? require('./nijiiro3d.js') : Nijiiro3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const RAINBOW = ['0d0a0c', '3d0d20', '7d1832', 'c4403c', 'e2a43e', '66b03e', '1f703c']; // 明るさではなく色の順
  const BRONZE = ['0d0a0c', '2c1d17', '583a2a', '8b603e', 'c89c63', 'f3deb2'];
  const DARK = ['0d0a0c', '1d1b20', '3b3a43', '777780', 'cacad1'];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => {
      const w = .03 * Math.sin(v * 19) + .02 * Math.sin(v * 47), e = u + w, streak = spot(u, v, .44 + .05 * Math.sin(v * 6), .3, .05, .2);
      return [RAINBOW, u < .02 ? .84 : Math.max(e < .52 ? .165 - .1 * spot(e, v, .24, .5, .1, .4) : .165 + 2.3 * (e - .52), .165 + 4.6 * Math.max(0, v + w - .8), .165 + 9 * Math.max(0, .06 - v), .165 + .5 * streak)];
    },
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return e > .56 || v < .05 ? [RAINBOW, e > .7 ? .05 : .5 + 3 * (e - .56)] : [BRONZE, .42 + .55 * spot(u, v, .4, .5, .08, .2) - .22 * e + .1 * spot(u, v, .6, .4, .1, .3)]; },
    horn: (u, v) => [DARK, .2 + .7 * spot(u, 0, .12, 0, .06, 1) * (1 - .3 * v) + .22 * spot(u, 0, .6, 0, .05, 1)],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [BRONZE, .4 + .4 * v],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [BRONZE, v > .36 && s < .13 ? .02 : .16 + .18 * s]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.06, z], [-w * .74, .96 - d * .8, z], [0, .96 - d, z], [w * .74, .96 - d * .8, z], [w, 1.06, z]];
    put('abdomen', new Part().loft('belly', [under(.55, .86, .46), under(-.3, 1.04, .5), under(-1.3, 1.02, .48), under(-2.1, .78, .34), under(-2.6, .3, .1)], { close: false, inner: c => [0, 1.4, c[2]] }), k.body);

    put('pronotum', new Part().loft('pro', [[.36, .92, .78, .4], [.8, 1.16, 1.12, .45], [1.2, 1.24, 1.26, .46], [1.62, 1.08, 1.13, .45], [1.95, .74, .74, .38]].map(([z, x, t, b]) => ring(8, z, x, t, b, 1.17, -Math.PI / 2)), { caps: [true, true] }), k.body);
    const y = 2.03, sc = new Part(), P = [[-.2, y - .06, .5], [.2, y - .06, .5], [0, y + .03, .14]];
    sc.tri(P, [sc.uv('pro', .4, .5), sc.uv('pro', .45, .3), sc.uv('wing', .5, .97)], [0, 0, .3]); put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('pro', [[1.55, .42, .36, .28], [1.95, .54, .34, .3], [2.25, .5, .22, .22], [2.38, .34, .1, .1]].map(([z, x, t, b]) => ring(6, z, x, t, b, 1.18, -Math.PI / 2)), { caps: [false, true], v: [.1, .9] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.46, 1.17, 1.97], .17, .18);
      const jaw = new Part(flip(JAW, s)).limb('horn', [0, 2, 3, 5].map(i => { const p = flip(JAWLINE[i], s); p[3] *= 1.18; return p; }), 4, { v: [0, .55] });
      for (const [p, r] of [[FORK[0], .14], [FORK[1], .12]]) { const a = flip(p[0], s), c = flip(p[1], s), b = flip(p.at(-1), s); jaw.limb('horn', p.length > 3 ? [[a[0], a[1], a[2] - .04, r], [c[0], c[1], c[2], .11], [b[0], b[1], b[2], 0]] : [[a[0], a[1], a[2] - .04, r], [b[0], b[1], b[2], 0]], 3, { v: [.5, 1] }); }
      const [a, b, c] = HORNLET.map(p => flip(p, s)); jaw.limb('horn', [[(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, .2], [...c, 0]], 3, { v: [.5, 1] });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const at = (t, out = 0) => [(1.02 + .44 * t - .84 * out) * s, 1.1 + .07 * t, 2.32 + .84 * t + .44 * out];
      const ant = new Part(flip(FEELER, s)).limb('horn', [[.47 * s, 1.02, 2.1, .045], [1.02 * s, 1.1, 2.31, .05]], 3, { v: [.8, .9] }).limb('horn', [[...at(-.02), .04], [...at(.6), .05]], 3, { v: [.8, .9] });
      for (const t of [.3, .4, .5]) ant.leaf('horn', [at(t), at(t + .1), at(t + .09, .17)], [.8, 1]);
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = NijiiroPS1;
