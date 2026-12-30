// オウゴンオニクワガタ(Allotopus rosenbergi)オスの3Dモデル。形はすべてコードで生成する。
const Ougon3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { step, smin, ell, cone, chain, blend, both, rbox, smooth, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。太く、先へ向かってわずかに反り上がる
  const JAWLINE = [[.55, 1.12, 2.12, .28], [.79, 1.15, 2.55, .235], [.92, 1.2, 2.95, .2], [.88, 1.28, 3.3, .175], [.72, 1.36, 3.6, .15]];
  // 突起 [中心線の点...]。大きな内歯、付け根の小歯、二又の先(内側の上、外側の下)
  const PRONGS = [
    [[.86, 1.2, 2.86, .17], [.52, 1.33, 3.04, .1], [.31, 1.4, 3.13, .022]],
    [[.62, 1.12, 2.4, .13], [.4, 1.13, 2.52, .03]],
    [[.72, 1.37, 3.58, .145], [.56, 1.45, 3.76, .09], [.4, 1.52, 3.86, .02]],
    [[.73, 1.35, 3.58, .14], [.74, 1.31, 3.8, .085], [.67, 1.29, 4.0, .02]],
  ];
  const spec = {
    id: 'ougononikuwagata', name: 'オウゴンオニクワガタ', size: 'オス、体長約6.6cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab,
    view: { target: [0, .95, .6], dist: 15.6 }, shadow: [1.8, 2.9],
    page: { bg: '#1f4d40', ink: '#fff1c9', tab: '#34695a', shade: '#06201a' }, // 金色が映える深緑の地
    HEAD: [0, 1.08, 1.45], HINGE: [.45, 1.75, .35], FEELER: [.9, .98, 2.06], JAW: [.55, 1.12, 2.15],
    LEGS: [
      { id: 'fore', H: [.55, .7, 1.05], K: [1.56, 1.2, 1.65], A: [2.26, .3, 2.55], T: [2.88, .05, 3.02], spikes: [[.3, .08, .055], [.46, .1, .06], [.62, .13, .065], [.79, .16, .07], [.97, .26, .075]], low: [[.45, .14], [.72, .19], [.97, .27]] },
      { id: 'mid', H: [.65, .6, -.05], K: [1.92, 1.2, .15], A: [2.84, .3, -.05], T: [3.5, .05, -.35], spikes: [[.42, .1, .06], [.64, .14, .065]], crown: true, low: [[.6, .18], [.97, .2]] },
      { id: 'hind', H: [.6, .6, -.8], K: [1.72, 1.14, -1.4], A: [2.38, .3, -2.42], T: [2.78, .05, -3.12], spikes: [[.5, .09, .055], [.7, .11, .06]], crown: true, low: [[.6, .15], [.97, .2]] },
    ],
    legSize: .95,
    wing: { w: 1.34, t: .95, ye: 1.1, z0: .42, len: 3.04, stria: .001 },
    colors: { black: '#140d06', deep: '#4a3410', red: '#9a7020', rust: '#c4932c', gold: '#d9aa3e', hair: '#8f6c30' },
    finish: { metalness: .6, roughness: .4, clearcoat: .35, clearcoatRoughness: .3 },
    parts: [
      { name: '大アゴ', note: '太く、先が二又に分かれる', on: 'jaw', p: [.9, 1.4, 3.1], n: [0, 0, 0] },
      { name: '内歯', note: '中ほどから内へ伸びる大きな歯', on: 'jaw', p: [.42, 1.38, 3.09], n: [0, 0, 0] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [1.1, 1.06, 1.86], n: [1, 0, 0] },
      { name: '触角', note: '10節。途中で「く」の字に折れる', on: 'head', p: [1.6, 1.06, 2.5], n: [.3, .4, .4] },
      { name: '前胸背板', note: '厚みがあり、縁が黒い', on: 'body', p: [.55, 1.8, .85], n: [.2, 1, 0] },
      { name: '小楯板', note: '左右の上翅にはさまる三角', on: 'body', p: [0, 1.98, .22], n: [0, 1, 0] },
      { name: '上翅', note: '金属のような黄金色', on: 'body', p: [.75, 1.85, -1.1], n: [.5, 1, 0] },
      { name: '前脚の脛節', note: '外側に鋭い歯が並ぶ', on: 'fore_L.t', p: [0, .12, .75], n: [.5, .5, .3] },
      { name: '後脚の脛節', note: '外側に2本の小さな棘', on: 'hind_L.t', p: [0, .16, .82], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.35, .55, -1.3], n: [0, -1, 0] },
    ],
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;

    // 胸部下面と腹部
    const under = blend(.24, ell([0, 1.0, .02], [1.12, .48, .92]), ell([0, 1.02, -1.16], [1.2, .5, 1.34]), ell([0, .74, .2], [.84, .24, .68]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .14 * x * x, s = [-.9, -1.21, -1.52, -1.83, -2.13].reduce((m, c) => m + Math.exp(-(((bow - c) / .033) ** 2)), 0);
      return under(x, y, z) + (y < 1.08 ? .026 * s : 0);
    }, [-1.42, .35, -2.75], [1.42, 1.75, 1.12], h * 1.15), shell, (x, y, z) => mix(COL.red, COL.deep, .45 + step(-.6, .4, z) * .4), body);
    elytra((ax, y, z) => mix(mix(COL.rust, COL.gold, step(-2.4, -.6, z)), COL.black, .9 * Math.exp(-((ax / .03) ** 2)) + .85 * (1 - step(1.03, 1.12, y)) + .5 * step(.2, .44, z)));
    scutellum({ z: .37, y: 1.845, w: .24, len: .36 });

    // 前胸: 厚く幅広い板。後ろの角は小さくとがる
    const plate = blend(.14, rbox([0, 1.1, .9], [1.14, .38, .56], .3), ell([0, 1.25, .78], [1.24, .63, .8]),
      both(m => chain(smooth([[1.1, 1.1, .38, .055], [1.27, 1.08, .86, .065], [1.12, 1.08, 1.36, .055]]).map(m), .02)), both(m => cone(m([1.18, 1.08, .56]), m([1.36, 1.07, .47]), .07, .022)));
    make('pronotum', mesh((x, y, z) => -smin(-plate(x, y, z), -(.31 - z + .06 * x * x), .06), [-1.5, .45, .15], [1.5, 2.05, 1.72], h), shell,
      (x, y, z) => mix(mix(COL.gold, COL.rust, step(.3, 1.1, Math.abs(x))), COL.black, .9 * step(1.12, 1.24, Math.abs(x)) + .85 * step(1.33, 1.46, z) + .85 * (1 - step(.32, .42, z)) + .5 * (1 - step(.8, 1.0, y))), body);

    // 頭: 幅広く、大アゴの付け根の外側が前へ張り出す
    const skull = blend(.13, rbox([0, 1.08, 1.83], [.92, .32, .42], .22), ell([0, 1.14, 1.72], [.86, .44, .54]), ell([0, 1.0, 2.24], [.26, .12, .2]),
      both(m => ell(m([.57, 1.1, 2.08]), [.33, .28, .22])), both(m => cone(m([.86, 1.17, 2.0]), m([1.1, 1.26, 2.22]), .13, .045)));
    make('head_shell', mesh((x, y, z) => skull(x, y, z) + (y > 1.05 ? .09 * Math.exp(-((x / .4) ** 2) - ((z - 2.14) / .24) ** 2) : 0), [-1.32, .55, 1.08], [1.32, 1.8, 2.62], h * .88), shell,
      (x, y, z) => mix(mix(COL.gold, COL.rust, step(.3, .9, Math.abs(x))), COL.black, .8 * step(2.05, 2.25, z) + .5 * (1 - step(.85, 1.02, y))), head, HEAD);

    const left = blend(.07, chain(smooth(JAWLINE), .05), ...PRONGS.map(p => chain(p.length > 2 ? smooth(p) : p, .03)));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.14, .7, 1.75] : [-1.3, .7, 1.75], s > 0 ? [1.3, 1.75, 4.2] : [-.14, 1.75, 4.2], h * .76), shell, (x, y, z) => mix(mix(COL.rust, COL.deep, step(2.2, 3.1, z)), COL.black, step(2.8, 3.6, z)), k.jaws[n], mirror(JAW, s));
      eye(n, [1.0, 1.06, 1.86], .15);
      // 触角
      const m = p => [p[0] * s, ...p.slice(1)];
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m([1.58 + i * .006, 1.05 + i * .004, 2.3 + i * .055]), [.036, .034, .036]));
      const comb = [0, 1, 2].map(i => ell(m([1.55, 1.075 + i * .005, 2.66 + i * .085]), [.1, .044, .035]));
      make('antenna_shell_' + n, mesh(blend(.02, chain(smooth([[.9, .98, 2.06, .038], [1.22, 1.01, 2.17, .034], [1.56, 1.05, 2.25, .05]]).map(m)), ...beads, cone(m([1.61, 1.07, 2.6]), m([1.62, 1.085, 2.85]), .032, .032), ...comb), s > 0 ? [.78, .85, 1.92] : [-1.76, .85, 1.92], s > 0 ? [1.76, 1.22, 2.98] : [-.78, 1.22, 2.98], h * .45), shell, () => COL.black, k.antennae[n], mirror(FEELER, s));
      make('palp_' + n, mesh(chain(smooth([[.22, .86, 2.16, .037], [.34, .79, 2.34, .034], [.36, .75, 2.5, .04], [.3, .74, 2.6, .028]]).map(m)), s > 0 ? [.1, .6, 2.02] : [-.5, .6, 2.02], s > 0 ? [.5, .98, 2.72] : [-.1, .98, 2.72], h * .6), shell, () => COL.black, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 90; i++) { const x = (rnd() - .5) * .34; brush.push([[x, .86 + rnd() * .04, 2.2 + rnd() * .18], [x * .3 + (rnd() - .5) * .06, -.07 - rnd() * .06, .14 + rnd() * .1], .006]); }
    hairs('mouth_brush', brush, head, HEAD);
    // 脚: 腿節は金色、先へ行くほど黒い
    legs({ femur: (y, t) => mix(COL.rust, COL.black, step(.72, 1, t)), tibia: (y, t) => mix(COL.red, COL.black, step(.25, .85, t) + step(.12, .24, y)) });
    return k;
  }
  return { build, spec, JAWLINE, PRONGS };
})();
if (typeof module !== 'undefined') module.exports = Ougon3D;
