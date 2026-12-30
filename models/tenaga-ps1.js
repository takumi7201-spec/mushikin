// ゲストロテナガコガネのローポリ版。
const TenagaPS1 = (() => {
  const node = typeof module !== 'undefined', Kit = node ? require('./kit-ps1.js') : PS1Kit, { wing } = node ? require('./kit.js') : BeetleKit, { spec, CHEST, DOTS } = node ? require('./tenaga3d.js') : Tenaga3D;
  const { Part, spot } = Kit, { HEAD, FEELER } = spec;
  const INK = ['070809', '10170f', '1c2b1f', '3b4c40', '84968a'];
  const TAN = ['6b3a20', 'a8662a', 'dc9c50'];
  const METAL = ['1a120b', '3a2614', '6b3a20', 'a0603a', 'd9a184'];
  const LIMB = ['070809', '1f1a12', '3f2d16', '6e5430'];
  const wave = (u, v) => Math.sin(u * 17 + 2 * Math.sin(v * 8)) * Math.sin(v * 21 + 2 * Math.sin(u * 13)), cuts = [0, .12, .4, .68, .88, .9995];
  const PAINT = {
    // u: 会合線→外縁、v: 付け根→翅端。点の列は精細版と同じ並びで、大きめに打つ
    wing: (u, v) => {
      const i = Math.min(4, v * 5 | 0), z = spec.wing.z0 - spec.wing.len * (cuts[i] + (cuts[i + 1] - cuts[i]) * (v * 5 - i)), a = u * 1.86;
      for (const d of DOTS[0]) if (d.r > .032 && Math.hypot((a - d.a) * 1.22, z - d.z) < d.r * .95 + .008) return [TAN, .62 + .3 * wave(u, v)];
      if (Math.hypot((a - .95) / .15, (z - .1) / .13) < 1) return [TAN, .85];
      return [INK, u < .03 ? 0 : .3 + .62 * spot(u, v, .3, .34, .07, .22) + .06 * wave(u, v) - .3 * Math.max(0, u - .55)];
    },
    // u: 右の縁→背→左の縁、v: 後ろ→前。中央の溝と、つやのある1対
    pro: (u, v) => {
      const f = Math.abs(u - .5) * 2, b = spot(f, v, .26, .36, .1, .16), dot = Math.sin(u * 151 + 4 * Math.sin(v * 37)) * Math.sin(v * 83 + 3 * Math.sin(u * 61)) > .55;
      return v < .03 ? [METAL, 0] : [METAL, f < .035 ? .1 : .42 + .5 * b + (dot && b < .3 ? .34 : 0) - .3 * f - .12 * v];
    },
    horn: (u, v) => [LIMB, .35 + .5 * spot(u, 0, .12, 0, .08, 1) - .25 * spot(u, 0, .62, 0, .16, 1) + .2 * v],
    eye: (u, v) => [INK, .1 + spot(u, v, .35, .3, .12, .12) * 1.1],
    hair: (u, v) => [TAN, .35 + ((u * 32 | 0) % 3 ? .45 : 0) - .2 * v],
    belly: (u, v) => v > .8 ? [INK, .45 + .4 * spot(u, v, .3, .9, .1, .1)] : [LIMB, (v * 7 + 2 * (u - .5) ** 2) % 1 < .14 ? .05 : .45 + .12 * wave(u, v)], // 前の端: 頭
  };

  function build(THREE) {
    const { k, put, eye, elytra, legs } = Kit.studio(THREE, spec, PAINT);
    const under = (z, w, d) => [[-w, 1.08, z], [-w * .74, .96 - d * .8, z], [0, .96 - d, z], [w * .74, .96 - d * .8, z], [w, 1.08, z]];
    put('abdomen', new Part().loft('belly', [under(.85, .8, .5), under(.1, 1.04, .57), under(-.9, 1.16, .56), under(-1.85, .94, .42), under(-2.6, .4, .12)], { close: false, inner: c => [0, 1.4, c[2]], v: [0, .78] }), k.body);
    // 前胸: 背は x を等分した弧、脇から下は別の帯
    const F = [-1, -.72, -.36, 0, .36, .72, 1], Z = [CHEST[1], CHEST[3], CHEST[4], CHEST[6], CHEST[7], CHEST[9]], arc = ([z, c, up, , w]) => F.map(f => [f * w, c + up * Math.sqrt(Math.max(0, 1 - f * f)), z]), pro = new Part().loft('pro', Z.map(arc), { close: false, inner: c => [0, .8, Math.min(1.1, Math.max(.4, c[2]))] });
    for (const s of [1, -1]) {
      pro.loft('pro', Z.slice(0, 5).map(([z, c, , low, w]) => [[s * w, c, z], [s * w * .72, c - low * .7, z]]), { close: false, inner: c => [0, c[1] + .2, c[2]], v: [.8, .99] });
      for (const [z, y, w] of [[.62, 1.12, .96], [.9, 1.06, 1.04], [1.14, 1.0, .9]]) pro.leaf('hair', [[s * (w - .06), y, z + .14], [s * (w - .06), y - .1, z - .14], [s * (w + .2), y - .02, z - .1]], [.05, .9]); // 側縁の毛
    }
    put('pronotum', pro, k.body);
    const collar = new Part().loft('hair', [.44, .26].map((z, i) => [-1.15, -.4, .4, 1.15].map(a => [Math.sin(a) * .82, 1.2 + Math.cos(a) * (.72 - .06 * i), z])), { close: false, inner: () => [0, 1, .35] }); put('collar', collar, k.body); // 前胸と上翅の間にのぞく毛
    const sc = new Part(), P = [[-.17, 2.05, .24], [.17, 2.05, .24], [0, 2.12, -.02]]; sc.tri(P, P.map((_, i) => sc.uv('belly', .1 + .1 * i, .95)), [0, 0, .1]); put('scutellum', sc, k.body);

    // 頭: 小さく、前の両角が反り上がる
    const face = new Part(HEAD).loft('belly', [[1.3, .34, 1.28, .72], [1.58, .3, 1.14, .7], [1.8, .24, .94, .7]].map(([z, w, y, b]) => [[-w * 1.2, (y + b) / 2, z], [-w * .7, y, z], [w * .7, y, z], [w * 1.2, (y + b) / 2, z], [w * .6, b, z], [-w * .6, b, z]]), { caps: [false, true], v: [.86, .98] });
    for (const [s, n] of [[1, 'L'], [-1, 'R']]) {
      eye(face, s, [.33, .97, 1.5], .12, .12); face.leaf('belly', [[s * .1, .93, 1.76], [s * .25, .9, 1.74], [s * .23, .99, 1.9]], [.86, .98]); face.leaf('hair', [[s * .08, .72, 1.68], [s * .2, .7, 1.66], [s * .18, .56, 1.96]], [.8, .99]);
      put('antenna_shell_' + n, new Part([FEELER[0] * s, FEELER[1], FEELER[2]]).limb('horn', [[.28 * s, .89, 1.6, .045], [.72 * s, .94, 1.68, .035]], 3, { v: [.2, .5] }).limb('hair', [[.74 * s, .95, 1.68, .03], [.75 * s, .96, 1.83, .07], [.76 * s, .97, 1.98, .03]], 3, { v: [.7, .99] }), k.antennae[n]);
    }
    put('head_shell', face, k.head); elytra(); legs({ femur: [.05, .4], tibia: [.3, .8], spike: [.7, .9], foot: [.3, .6] });
    for (const L of k.rig) if (L.id !== 'fore') { const f = new Part(); for (const [a, b] of [[.1, .5], [.4, .85]]) f.leaf('hair', [[0, -.05, a * L.l2], [0, -.08, b * L.l2], [0, -.26, (b + .02) * L.l2]], [.1, .9]); put('tibia_fringe_' + L.tag, f, L.t); }
    return k;
  }
  return { build, spec, PAINT };
})();
if (typeof module !== 'undefined') module.exports = TenagaPS1;
