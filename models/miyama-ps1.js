// ミヤマクワガタのローポリ版。
const MiyamaPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, JAWLINE, TEETH } = node ? require('./miyama3d.js') : Miyama3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER, JAW } = spec, flip = (p, s) => [p[0] * s, ...p.slice(1)];
  const FUR = ['0d0908', '241712', '3d281b', '5a4023', '7b5c2e', 'a3824a', 'd2b882'];
  const JAWS = ['0d0908', '2c100d', '481a15', '6b2a21', '9c5243', 'd2b882'];
  const PATCH = ['0d0908', '6b3512', 'b8641c'];
  const HAIR = ['5a4023', 'a3824a', 'b8641c'];
  const wave = (u, v) => Math.sin(u * 19 + 2 * Math.sin(v * 9)) * Math.sin(v * 25 + 2 * Math.sin(u * 11));
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端
    wing: (u, v) => [FUR, u < .03 ? .02 : .3 + .3 * spot(u, v, .4, .34, .1, .26) + .06 * wave(u, v) + .2 * Math.max(0, u - .55) + .16 * Math.exp(-v * 12) - .06 * v],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [FUR, v > .94 ? .04 : .36 + .26 * spot(u, v, .42, .45, .07, .2) + .07 * wave(u, v) + .1 * e - (e < .03 ? .2 : 0)]; },
    // v が .3 までは腿節。黒地に橙色の長い紋
    horn: (u, v) => v < .3 ? (v > .1 && v < .24 && Math.abs(u % .5 - .25) < .17 ? [PATCH, .95] : [JAWS, .12]) : [JAWS, .4 + .42 * spot(u, 0, .12, 0, .07, 1) * (1 - .4 * v) - .3 * spot(u, 0, .62, 0, .16, 1) - .42 * Math.max(0, v - .45)],
    eye: (u, v) => [JAWS, .03 + spot(u, v, .35, .3, .12, .12) * 1.1],
    hair: (u, v) => [HAIR, v > .55 ? .95 : .2 + ((u * 32 | 0) % 3 ? .3 : 0)],
    belly: (u, v) => { const s = (v * 7 + 2 * (u - .5) ** 2) % 1; return [FUR, v > .36 && s < .13 ? .02 : .2 + .18 * s + .05 * wave(u, v)]; },
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, .97, z], [-w * .74, .88 - d * .8, z], [0, .88 - d, z], [w * .74, .88 - d * .8, z], [w, .97, z]];
    put('abdomen', new Part().loft('belly', [under(.4, .76, .4), under(-.3, .9, .42), under(-1.05, .92, .38), under(-1.75, .72, .28), under(-2.18, .24, .08)], { close: false, inner: c => [0, 1.2, c[2]] }), k.body);
    put('pronotum', new Part().loft('pro', [[.26, .74, .5], [.55, .82, .57], [.9, .84, .54], [1.14, .72, .34]].map(([z, x, t]) => ring(8, z, x, t, t * .74, .96, -Math.PI / 2, .74)), { caps: [true, true] }), k.body);
    const y = 1.54, sc = new Part(), P = [[-.18, y - .06, .34], [.18, y - .06, .34], [0, y + .03, .06]];
    sc.tri(P, [sc.uv('hair', .1, .1), sc.uv('hair', .6, .1), sc.uv('hair', .3, .4)], [0, 0, 0]); put('scutellum', sc, k.body);

    // 頭: 低い箱に、後ろの両すみが立ち上がる板を乗せる
    const face = new Part(HEAD).loft('belly', [[1.02, .56, .26], [1.4, .74, .28], [1.86, .84, .26], [2.14, .6, .1]].map(([z, x, t]) => ring(6, z, x, t, t, .95)), { caps: [false, true], v: [.3, .6] });
    const row = (z, w, mid, ear) => [[-w, ear - .04, z], [-w * .62, ear - .02, z], [0, mid, z], [w * .62, ear - .02, z], [w, ear - .04, z]];
    const ear = [[-.76, 1.46, 1.08], [-.5, 1.52, 1.02], [0, 1.2, 1.32], [.5, 1.52, 1.02], [.76, 1.46, 1.08]]; // 両すみだけ後ろへ張り出す
    face.loft('pro', [ear, row(1.36, .91, 1.2, 1.5), row(1.7, .92, 1.2, 1.34), row(2.05, .84, 1.16, 1.18)], { close: false, inner: c => [0, .6, c[2]], v: [.2, .9] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.8, .95, 1.86], .14, .18);
      face.leaf('hair', [[s * .02, .84, 2.12], [s * .15, .84, 2.1], [s * .06, .8, 2.46]]);

      // 大アゴ: 中心線を6区間に間引く。二又と付け根の歯は三角錐、ほかは薄い三角
      const jaw = new Part(flip(JAW, s)), line = [0, 1, 3, 5, 7, 8, 10].map((i, j, a) => { const p = flip(JAWLINE[i], s); p[3] *= 1.12; if (j === a.length - 1) p[3] = 0; return p; });
      jaw.limb('horn', line, 5, { v: [.36, 1] });
      TEETH.forEach(([a, b, r], i) => {
        if (i === 0 || i === 4) return jaw.limb('horn', [[...flip(a, s), r * 1.1], [...flip(b, s), 0]], 3, { v: [.6, 1] });
        const p = flip(a, s), q = flip(b, s), d = r * 1.4; jaw.leaf('horn', [[p[0], p[1] + d * .3, p[2] - d], [p[0], p[1] - d * .5, p[2] + d], q]);
      });
      put('mandible_shell_' + n, jaw, k.jaws[n]);

      const ant = new Part(flip(FEELER, s)).limb('belly', [[.76 * s, .9, 2.02, .04], [1.5 * s, .99, 2.46, .046]], 3, { v: [.5, .6] }).limb('belly', [[1.5 * s, .99, 2.42, .04], [1.74 * s, 1.06, 3.2, .035]], 3, { v: [.5, .6] });
      for (const z of [2.86, 3.0, 3.14]) { const x = 1.5 + (z - 2.46) / 3; ant.leaf('belly', [[x * s, 1.04, z - .06], [x * s, 1.04, z + .06], [(x - .2) * s, 1.05, z + .08]]); }
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.02, .28], tibia: [.4, .85], spike: [.7, .9] });
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = MiyamaPS1;
