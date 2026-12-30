// カブトムシ(Trypoxylus dichotomus)オスの3Dモデル。形はすべてコードで生成する。
const Kabuto3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { step, smin, ell, cone, chain, blend, both, hornShaft, smooth, mesh, SIDES } = Kit;
  const LEG = [[.42, .13], [.72, .16]], LOW = [[.5, .17], [.97, .24]];
  const spec = {
    id: 'kabutomushi', name: 'カブトムシ', size: 'オス、体長約5cm(角を除く)', liftName: 'はね上げる',
    view: { target: [0, 1.25, .75], dist: 13.5 }, shadow: [1.7, 2.9],
    HEAD: [0, 1.12, 1.9], HINGE: [.45, 1.95, .45], FEELER: [.36, .92, 2.42],
    LEGS: [
      { id: 'fore', H: [.5, .72, 1.3], K: [1.42, 1.2, 2.0], A: [2.12, .3, 2.95], T: [2.72, .05, 3.45], spikes: [[.4, .19], [.68, .25], [.97, .3]], low: [[.4, .19], [.68, .25], [.97, .3]] },
      { id: 'mid', H: [.62, .62, .0], K: [1.78, 1.2, .32], A: [2.72, .3, .12], T: [3.42, .05, -.18], spikes: LEG, crown: true, low: LOW },
      { id: 'hind', H: [.55, .62, -.7], K: [1.62, 1.12, -1.28], A: [2.3, .3, -2.35], T: [2.72, .05, -3.0], spikes: LEG, crown: true, low: LOW },
    ],
    wing: { w: 1.29, t: 1.08, ye: 1.24, z0: .52, len: 3.08 },
    colors: { black: '#1a0907', deep: '#30110b', red: '#451c10', rust: '#6a3219', hair: '#c07a34' },
    parts: [
      { name: '頭角', note: '先が二度分かれ、4つの突起になる', on: 'head', p: [0, 1.95, 3.7], n: [0, 0, 0] },
      { name: '胸角', note: '短く、先は一度だけ分かれる', on: 'body', p: [0, 2.6, 2.3], n: [0, 1, 0] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [.58, 1.08, 2.16], n: [1, 0, 0] },
      { name: '触角', note: '先端の3枚が開閉する', on: 'head', p: [1.0, 1.02, 2.95], n: [.6, 0, .6] },
      { name: '前胸背板', note: '胸の背をおおう板', on: 'body', p: [.6, 1.98, 1.15], n: [.3, 1, 0] },
      { name: '小楯板', note: '左右の上翅にはさまる三角', on: 'body', p: [0, 2.25, .35], n: [0, 1, 0] },
      { name: '上翅', note: '硬い前ばね。飛ぶ時に開く', on: 'body', p: [.75, 2.05, -1.2], n: [.6, 1, 0] },
      { name: '前脚の脛節', note: '外側に3本の歯', on: 'fore_L.t', p: [0, .12, .8], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .4], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .6, -1.45], n: [0, -1, 0] },
    ],
  };
  // 角を差し込み、はね上げて戻す
  spec.lift = (t, ease) => {
    const down = ease(t / .28) - ease((t - .34) / .1), up = ease((t - .34) / .1) - ease((t - .6) / .36);
    return { nod: .22 * down - .42 * up, pitch: .1 * down - .2 * up, y: .12 * up };
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER } = spec;

    // 胸部下面と腹部。腹板の節を溝で表す
    const under = blend(.25, ell([0, 1.12, -.15], [1.06, .56, .95]), ell([0, 1.14, -1.28], [1.12, .58, 1.31]), ell([0, .78, .05], [.5, .25, .7]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.95, -1.28, -1.6, -1.92, -2.24].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return under(x, y, z) + (y < 1.25 ? .028 * s : 0);
    }, [-1.3, .35, -2.85], [1.3, 1.95, .95], h * 1.15), shell, (x, y, z) => mix(COL.red, COL.deep, step(-.6, .4, z) * .8 + step(.7, 1.1, Math.abs(x)) * .3), body);

    elytra((ax, y, z) => mix(mix(COL.red, COL.rust, .55 * Math.exp(-(((ax - .55) / .4) ** 2)) * step(-2.4, -.6, z)), COL.black, .75 * Math.exp(-((ax / .05) ** 2)) + .55 * (1 - step(1.15, 1.45, y)) + .45 * step(.1, .5, z)));
    scutellum({ z: .5, y: 2.15, w: .3, len: .46 });

    // 前胸背板と、先が一度だけ分かれる胸角
    const thHorn = smooth([[1.86, 1.15, .36], [2.12, 1.55, .25], [2.36, 1.9, .165], [2.54, 2.22, .135], [2.62, 2.46, .14]]);
    const thorax = blend(.16,
      blend(.3, ell([0, 1.34, .98], [1.15, .92, .9]), ell([0, 1.22, 1.5], [.86, .66, .6])),
      both(m => chain(smooth([[1.0, 1.2, .5, .045], [1.1, 1.17, .95, .045], [.98, 1.12, 1.42, .045], [.74, 1.08, 1.76, .04]]).map(m), .02)),
      hornShaft(thHorn, .1), both(m => chain(smooth([[0, 2.61, 2.42, .125], [.15, 2.65, 2.6, .1], [.33, 2.66, 2.78, .028]]).map(m), .02)));
    make('pronotum', mesh((x, y, z) => { const d = thorax(x, y, z), c = .4 - z + .1 * x * x; return -smin(-d, -c, .08); }, [-1.35, .3, .25], [1.35, 2.95, 3.0], h),
      shell, (x, y, z) => mix(mix(COL.deep, COL.red, .35 * step(.5, 1, Math.abs(x))), COL.black, .8 * step(1.4, 2.5, z) + .3 * step(2.1, 2.5, y)), body);

    // 頭部: 頭楯、複眼、二度分かれる頭角、触角、口の毛
    const spine = smooth([[1.2, 2.2, .34], [1.36, 2.62, .25], [1.5, 3.05, .19], [1.75, 3.52, .16], [2.14, 3.95, .15], [2.6, 4.24, .16], [2.88, 4.35, .19]]);
    const fork = m => blend(.09,
      chain([[0, 2.84, 4.33, .17], [.24, 3.04, 4.42, .13], [.44, 3.17, 4.5, .105]].map(m), .06),
      chain(smooth([[.42, 3.16, 4.49, .1], [.62, 3.22, 4.6, .075], [.82, 3.21, 4.74, .024]]).map(m), .02),
      chain(smooth([[.42, 3.16, 4.49, .1], [.53, 3.33, 4.5, .078], [.58, 3.54, 4.46, .024]]).map(m), .02));
    const skull = blend(.12, ell([0, 1.1, 2.12], [.52, .36, .46]), ell([0, .98, 2.5], [.34, .16, .34]),
      both(m => ell(m([.17, .97, 2.78]), [.15, .07, .11])), both(m => chain([[.36, 1.08, 2.42, .07], [.52, 1.1, 2.3, .05], [.6, 1.11, 2.16, .03]].map(m))),
      hornShaft(spine, .13), both(fork));
    make('head_shell', mesh(skull, [-.98, .6, 1.55], [.98, 3.7, 4.9], h * .88), shell, (x, y, z) => mix(COL.deep, COL.black, .3 + .7 * step(2.9, 4.2, z)), head, HEAD);
    for (const [s, n] of SIDES) {
      eye(n, [.5, 1.06, 2.16], .17);
      // 触角: 柄節 + 中間節 + 先端3枚の片状部
      const P = [FEELER[0] * s, FEELER[1], FEELER[2]], ant = k.antennae[n], m = p => [p[0] * s, ...p.slice(1)];
      const beads = []; for (let i = 0; i < 6; i++) beads.push(ell(m([.68 + i * .045, .95 + i * .008, 2.62 + i * .035]), [.036, .034, .036]));
      const lam = [0, 1, 2].map(i => ell(m([.97 + i * .05, 1.0 + i * .015, 2.92 + i * .015]), [.026, .07, .16]));
      make('antenna_shell_' + n, mesh(blend(.02, chain([[.36, .92, 2.42, .04], [.5, .92, 2.5, .035], [.66, .95, 2.6, .055]].map(m)), ...beads, cone(m([.92, .99, 2.8]), m([1.04, 1.02, 2.8]), .03, .03), ...lam), [s > 0 ? .25 : -1.2, .8, 2.3], [s > 0 ? 1.2 : -.25, 1.2, 3.2], h * .45), shell, () => COL.red, ant, P);
      make('palp_' + n, mesh(chain(smooth([[.2, .84, 2.5, .04], [.3, .74, 2.68, .035], [.32, .68, 2.86, .045], [.28, .67, 2.98, .03]]).map(m)), [s > 0 ? .08 : -.45, .55, 2.35], [s > 0 ? .45 : -.08, .95, 3.12], h * .6), shell, () => COL.red, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 150; i++) { const x = (rnd() - .5) * .42; brush.push([[x, .85 + rnd() * .04, 2.5 + rnd() * .24], [x * .3 + (rnd() - .5) * .08, -.1 - rnd() * .1, .14 + rnd() * .1], .007]); }
    hairs('mouth_brush', brush, head, HEAD);
    const fringe = []; for (let i = 0; i < 520; i++) { const s = i & 1 ? 1 : -1, z = -.6 + rnd() * 2.4, w = (z > .55 ? .98 - (z - 1) ** 2 * .3 : .86) * (.8 + rnd() * .2); fringe.push([[s * w, (z > .55 ? .92 : .78) + rnd() * .1, z], [s * (.08 + rnd() * .1), -.13 - rnd() * .1, (rnd() - .5) * .16], .006]); }
    hairs('body_fringe', fringe, body);

    legs();
    return k;
  }
  return { build, spec };
})();
if (typeof module !== 'undefined') module.exports = Kabuto3D;
