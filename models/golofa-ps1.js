// ゴロファ・ポルテリのローポリ版。
const GolofaPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { spec, HEADHORN, along } = node ? require('./golofa3d.js') : Golofa3D;
  const { Part, ring, spot } = Kit, { HEAD, FEELER } = spec;
  const BROWN = ['110e0a', '351505', '532208', '6f330a', '88490e', 'a4651d', 'c88c38', 'f0d092'];
  const DARK = ['110e0a', '1e1a15', '312c25', '4d463c', '7b7264', 'cfc6b4'];
  const HAIR = ['5e4212', '8f6d22', 'c09a3e'];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端。合わせ目の黒い帯は後ろほど広い
    wing: (u, v) => [BROWN, u < .055 + .04 * v || u > .93 || v < .03 ? .02 : .56 + .42 * spot(u, v, .38, .3, .1, .2) + .1 * spot(u, v, .5, .7, .2, .2) - .2 * Math.max(0, u - .68) / .32 - .16 * v * v + (Math.sin(u * 37 + v * 11) * Math.sin(v * 41 - u * 9) > .8 ? -.12 : 0)],
    // u: 右の縁→背→左の縁、v: 後ろ→前
    pro: (u, v) => { const e = Math.abs(u - .5) * 2; return [BROWN, v < .07 || e > .57 ? .02 : .4 + .46 * spot(u, v, .38, .4, .07, .16) + .12 * spot(e, 0, .42, 0, .1, 1) - .34 * spot(e, v, 0, .72, .12, .2)]; },
    horn: (u, v) => [DARK, .22 + .5 * spot(u, 0, .12, 0, .08, 1) * (1 - .4 * v) - .1 * v],
    eye: (u, v) => [DARK, .05 + spot(u, v, .35, .3, .14, .14) * 1.1],
    hair: (u, v) => [HAIR, .85 - .5 * v + ((u * 32 | 0) % 3 ? .12 : -.3)],
    belly: (u, v) => (u * 40 + (v * 31 | 0) * 1.7) % 3 < 1.1 ? [HAIR, .25 + .4 * ((v * 53 | 0) % 2)] : [BROWN, .1],
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.26, z], [-w * .74, 1.12 - d * .78, z], [0, 1.12 - d, z], [w * .74, 1.12 - d * .78, z], [w, 1.26, z]];
    const pelt = new Part().loft('belly', [under(.5, .85, .55), under(-.3, 1.06, .6), under(-1.2, 1.13, .56), under(-1.95, .86, .4), under(-2.42, .3, .1)], { close: false, inner: c => [0, 1.6, c[2]] });
    for (const s of [1, -1]) for (const z of [.7, .1, -.6, -1.3]) pelt.leaf('hair', [[s * .5, .68, z + .26], [s * .55, .68, z - .26], [s * .55, .36, z - .06]]);
    const collar = z => [[-.86, 1.35, z], [-.6, 1.78, z], [0, 1.97, z], [.6, 1.78, z], [.86, 1.35, z]]; // 前胸と上翅の間の毛
    pelt.loft('hair', [collar(.62), collar(.2)], { close: false, inner: c => [0, 1.1, c[2]], v: [.1, .6] });
    put('abdomen', pelt, k.body);

    put('pronotum', new Part().loft('pro', [[.52, .8, .76, .52, 1.3], [.92, .93, .87, .62, 1.3], [1.34, .7, .82, .6, 1.3], [1.64, .32, .36, .34, 1.2]].map(([z, x, t, b, y]) => ring(8, z, x, t, b, y, -Math.PI / 2)), { caps: [true, true] }), k.body);
    const thorn = new Part().limb('horn', [[0, 1.95, 1.32, .24], [0, 2.45, 1.53, .1], [0, 3.2, 1.92, .08], [0, 3.76, 2.38, .065], [0, 3.8, 2.68, 0]]);
    for (const [a, b] of [[[2.95, 1.86], [3.3, 2.06]], [[3.3, 2.06], [3.62, 2.32]], [[3.55, 2.26], [3.76, 2.5]]]) thorn.leaf('hair', [[0, ...a], [0, ...b], [0, (a[0] + b[0]) / 2 - .12, (a[1] + b[1]) / 2 + .14]]);
    put('pronotal_horn', thorn, k.body);
    const y = 2.15, sc = new Part(), P = [[-.21, y - .1, .34], [.21, y - .1, .34], [0, y + .04, -.02]], c = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i] / 3, 0) + (i === 1 ? .02 : 0));
    for (let i = 0; i < 3; i++) sc.tri([c, P[i], P[(i + 1) % 3]], [sc.uv('wing', .38, .3), sc.uv('wing', .01, .5), sc.uv('wing', .01, .6)], [0, 0, .17]);
    put('scutellum', sc, k.body);

    const face = new Part(HEAD).loft('horn', [[1.45, .26, .24, .28, 1.02], [1.8, .34, .28, .3, .96], [2.05, .25, .16, .16, .8], [2.22, .14, .05, .06, .68]].map(([z, x, t, b, y]) => ring(6, z, x, t, b, y)), { caps: [false, true], v: [.2, .5] });
    const saw = new Part(HEAD).limb('horn', [[0, .84, 1.92, .15], [0, 1.16, 2.6, .105], [0, 1.83, 3.28, .095], [0, 2.55, 3.6, .08], [0, 2.89, 3.55, 0]]);
    for (let i = 0; i < 9; i++) { const { p, n, d } = along(HEADHORN, .26 + .6 * i / 8), q = (f, u) => [0, p[1] + n[1] * u + d[1] * f, p[2] + n[2] * u + d[2] * f]; saw.leaf('horn', [q(-.07, p[3] * .6), q(.07, p[3] * .6), q(.05, p[3] + .11)], [.6, 1]); }
    put('cephalic_horn', saw, k.head);
    for (const s of [1, -1]) {
      eye(face, s, [.25, .95, 1.8], .13, .16);
      face.leaf('hair', [[s * .1, 1.2, 1.66], [s * .3, 1.02, 1.7], [s * .26, 1.24, 1.98]]);
      const n = s > 0 ? 'L' : 'R', ant = new Part([FEELER[0] * s, FEELER[1], FEELER[2]]);
      ant.limb('horn', [[.22 * s, .84, 2.0, .045], [.62 * s, .88, 2.06, .04]], 3, { v: [.7, .8] }).limb('horn', [[.62 * s, .89, 2.0, .05], [.64 * s, .9, 2.14, .1], [.64 * s, .91, 2.28, 0]], 3, { v: [.3, .5] });
      put('antenna_shell_' + n, ant, k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs();
    for (const L of k.rig.filter(l => l.id === 'fore')) { const pad = new Part(), b = L.tag.at(-1) === 'L' ? 1 : -1; pad.leaf('hair', [[.29 * b, .24, L.l3 * .7], [.15 * b, .12, L.l3 * .87], [.22 * b, .02, L.l3 * .8]]); put('tarsus_hair_' + L.tag, pad, L.r); }
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = GolofaPS1;
