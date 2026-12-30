// オウゴンオニクワガタ(Allotopus rosenbergi)オスの3Dモデル。形はすべてコードで生成する。
const Ougon3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { step, smin, ell, cone, chain, blend, both, rbox, smooth, mesh, mirror, SIDES } = Kit;
  // 体の比率と大アゴの線は、オスの標本写真(真上から)を測って合わせた。写真の1pxを0.0134cmとする
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。ほぼまっすぐで、中ほどが少し内へ寄り、先へ向かって反り上がる
  const JAWLINE = [[.62, 1.12, 2.38, .22], [.57, 1.13, 2.73, .165], [.53, 1.16, 3.0, .13], [.57, 1.22, 3.26, .11], [.63, 1.3, 3.53, .1], [.67, 1.37, 3.74, .1]];
  // 突起 [中心線の点...]。二又の先(内を向く本体、内側の短い枝)、先の手前に並ぶ細かい歯
  const PRONGS = [
    [[.68, 1.37, 3.72, .1], [.69, 1.42, 3.87, .062], [.61, 1.47, 4.03, .018]],
    [[.64, 1.37, 3.72, .075], [.48, 1.37, 3.9, .02]],
    ...[[.6, 1.3, 3.45], [.62, 1.32, 3.54], [.63, 1.34, 3.63]].map(([x, y, z]) => [[x, y, z, .05], [x - .165, y, z + .035, .018]]),
  ];
  const spec = {
    id: 'ougononikuwagata', name: 'オウゴンオニクワガタ', size: 'オス、体長約7.0cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab,
    view: { target: [0, .95, .5], dist: 16 }, shadow: [1.65, 3.05], ground: 5,
    page: { bg: '#1f4d40', ink: '#fff1c9', tab: '#34695a', shade: '#06201a' }, // 金色が映える深緑の地
    HEAD: [0, 1.08, 1.53], HINGE: [.4, 1.68, .35], FEELER: [.8, .98, 2.14], JAW: [.62, 1.12, 2.38],
    LEGS: [
      { id: 'fore', H: [.5, .7, 1.08], K: [1.3, 1.08, 1.62], A: [1.68, .26, 2.05], T: [2.3, .05, 2.93], shin: [.09, .1, .125, .15], spikes: [[.2, .06, .045], [.47, .11, .055], [.7, .12, .055], [.9, .17, .06], [1, .21, .07]], low: [[.47, .14], [.7, .16], [.97, .24]] },
      { id: 'mid', H: [.57, .6, -.15], K: [1.45, 1.05, -.05], A: [2.21, .26, -.15], T: [3.35, .05, -.84], shin: [.085, .09, .105, .125], spikes: [[.22, .05, .04], [.36, .06, .04], [.5, .07, .045], [.66, .12, .055]], crown: true, low: [[.62, .14], [.97, .17]] },
      { id: 'hind', H: [.53, .6, -.95], K: [1.35, 1.02, -1.64], A: [1.85, .26, -2.57], T: [2.65, .05, -3.63], shin: [.085, .09, .1, .12], spikes: [[.37, .03, .035], [.5, .035, .035], [.63, .1, .05]], crown: true, low: [[.6, .13], [.97, .17]] },
    ],
    legSize: .95, tarsus: [0, .105, .21, .315, .42, .82], // 最後の節が長い
    wing: { w: 1.175, t: .86, ye: 1.1, z0: .42, len: 3.4, stria: .001, outline: [.93, .3, 2.5, 2.1], cuts: [0, .12, .4, .7, .92, .9995] },
    colors: { black: '#140d06', deep: '#4a3410', red: '#9a7020', rust: '#c4932c', gold: '#d9aa3e', hair: '#8f6c30' },
    finish: { metalness: .6, roughness: .4, clearcoat: .35, clearcoatRoughness: .3 },
    parts: [
      { name: '大アゴ', note: 'ほぼまっすぐ伸び、二又の先が内を向く', on: 'jaw', p: [.55, 1.31, 3.02], n: [0, 0, 0] },
      { name: '内歯', note: '先の手前に並ぶ細かい歯', on: 'jaw', p: [.5, 1.34, 3.58], n: [0, 0, 0] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [.98, 1.06, 1.94], n: [1, 0, 0] },
      { name: '触角', note: '10節。途中で「く」の字に折れる', on: 'head', p: [1.46, 1.06, 2.58], n: [.3, .4, .4] },
      { name: '前胸背板', note: '厚みがあり、縁が黒い', on: 'body', p: [.5, 1.74, .9], n: [.2, 1, 0] },
      { name: '小楯板', note: '左右の上翅にはさまる、丸く小さな板', on: 'body', p: [0, 1.87, .2], n: [0, 1, 0] },
      { name: '上翅', note: '金属のような黄金色', on: 'body', p: [.66, 1.78, -1.15], n: [.5, 1, 0] },
      { name: '前脚の脛節', note: '外側に鋭い歯が並ぶ', on: 'fore_L.t', p: [0, .12, .56], n: [.5, .5, .3] },
      { name: '後脚の脛節', note: '外側に目立つ棘が1本、その上に小さな棘が2本', on: 'hind_L.t', p: [0, .16, .84], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .55, -1.5], n: [0, -1, 0] },
    ],
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;

    // 胸部下面と腹部
    const under = blend(.24, ell([0, 1.0, .02], [.98, .48, .96]), ell([0, 1.02, -1.3], [1.04, .48, 1.5]), ell([0, .74, .2], [.74, .24, .72]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .14 * x * x, s = [-1.02, -1.37, -1.72, -2.07, -2.4].reduce((m, c) => m + Math.exp(-(((bow - c) / .033) ** 2)), 0);
      return under(x, y, z) + (y < 1.08 ? .026 * s : 0);
    }, [-1.3, .35, -3.05], [1.3, 1.75, 1.2], h * 1.15), shell, (x, y, z) => mix(COL.red, COL.deep, .45 + step(-.6, .4, z) * .4), body);
    elytra((ax, y, z) => mix(mix(COL.rust, COL.gold, step(-2.7, -.7, z)), COL.black, .9 * Math.exp(-((ax / .03) ** 2)) + .85 * (1 - step(1.03, 1.12, y)) + .5 * step(.2, .44, z)));
    scutellum({ z: .37, y: 1.75, w: .185, len: .28, rise: .08, outline: t => Math.sqrt(1 - t ** 2.4), ink: (x, t) => mix(COL.gold, COL.black, step(.78, 1, Math.hypot(x / .185, t ** 1.2))) });

    // 前胸: 厚く幅広い板。後ろの角は小さくとがる
    const plate = blend(.14, rbox([0, 1.1, .94], [.98, .37, .62], .3), ell([0, 1.22, .84], [1.06, .6, .88]),
      both(m => chain(smooth([[.94, 1.1, .4, .05], [1.08, 1.08, .92, .06], [.95, 1.08, 1.42, .05]]).map(m), .02)), both(m => cone(m([1.02, 1.08, .68]), m([1.17, 1.07, .58]), .06, .02)));
    make('pronotum', mesh((x, y, z) => -smin(-plate(x, y, z), -(.31 - z + .06 * x * x), .06), [-1.32, .45, .15], [1.32, 2.0, 1.86], h), shell,
      (x, y, z) => mix(mix(COL.gold, COL.rust, step(.3, 1.0, Math.abs(x))), COL.black, .9 * step(1.0, 1.1, Math.abs(x)) + .85 * step(1.48, 1.6, z + .1 * x * x) + .85 * (1 - step(.32, .42, z)) + .5 * (1 - step(.8, 1.0, y))), body);

    // 頭: 幅広く、大アゴの付け根の外側が前へ張り出す
    const skull = blend(.13, rbox([0, 1.08, 1.9], [.88, .32, .42], .22), ell([0, 1.14, 1.8], [.8, .44, .56]), ell([0, 1.0, 2.26], [.24, .12, .16]),
      both(m => ell(m([.62, 1.1, 2.22]), [.29, .27, .29])), both(m => cone(m([.76, 1.15, 2.06]), m([.93, 1.2, 2.26]), .12, .045)));
    make('head_shell', mesh((x, y, z) => skull(x, y, z) + (y > 1.05 ? .1 * Math.exp(-((x / .34) ** 2) - ((z - 2.24) / .24) ** 2) : 0), [-1.2, .55, 1.15], [1.2, 1.8, 2.68], h * .88), shell,
      (x, y, z) => mix(mix(COL.gold, COL.rust, step(.3, .9, Math.abs(x))), COL.black, .45 * step(2.3, 2.45, z) + .5 * (1 - step(.85, 1.02, y))), head, HEAD);

    const left = blend(.03, chain(smooth(JAWLINE), .05), ...PRONGS.map(p => chain(p.length > 2 ? smooth(p) : p, .03)));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.2, .75, 2.05] : [-1.05, .75, 2.05], s > 0 ? [1.05, 1.65, 4.15] : [-.2, 1.65, 4.15], h * .62), shell, (x, y, z) => mix(mix(COL.gold, COL.rust, step(2.5, 3.3, z)), COL.black, step(3.35, 3.72, z) + .5 * step(.08, .16, JAWLINE[2][0] - Math.abs(x))), k.jaws[n], mirror(JAW, s));
      eye(n, [.88, 1.06, 1.94], .14);
      // 触角
      const m = p => [p[0] * s, ...p.slice(1)];
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m([1.44 + i * .006, 1.05 + i * .004, 2.38 + i * .055]), [.036, .034, .036]));
      const comb = [0, 1, 2].map(i => ell(m([1.41, 1.075 + i * .005, 2.74 + i * .085]), [.1, .044, .035]));
      make('antenna_shell_' + n, mesh(blend(.02, chain(smooth([[.8, .98, 2.14, .038], [1.09, 1.01, 2.25, .034], [1.42, 1.05, 2.33, .05]]).map(m)), ...beads, cone(m([1.47, 1.07, 2.68]), m([1.48, 1.085, 2.93]), .032, .032), ...comb), s > 0 ? [.68, .85, 2.0] : [-1.62, .85, 2.0], s > 0 ? [1.62, 1.22, 3.06] : [-.68, 1.22, 3.06], h * .45), shell, () => COL.black, k.antennae[n], mirror(FEELER, s));
      make('palp_' + n, mesh(chain(smooth([[.2, .86, 2.2, .037], [.3, .79, 2.38, .034], [.32, .75, 2.54, .04], [.27, .74, 2.64, .028]]).map(m)), s > 0 ? [.08, .6, 2.06] : [-.46, .6, 2.06], s > 0 ? [.46, .98, 2.76] : [-.08, .98, 2.76], h * .6), shell, () => COL.black, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 90; i++) { const x = (rnd() - .5) * .34; brush.push([[x, .86 + rnd() * .04, 2.22 + rnd() * .16], [x * .3 + (rnd() - .5) * .06, -.07 - rnd() * .06, .14 + rnd() * .1], .006]); }
    hairs('mouth_brush', brush, head, HEAD);
    // 脚: 腿節と脛節は金色で、関節のきわ、棘、脛節の先端、符節が黒い
    const edge = { fore: .165, mid: .14, hind: .135 };
    legs({ femur: (y, t) => mix(COL.gold, COL.black, .8 * step(.97, 1.04, t)), tibia: (y, t, id) => mix(mix(COL.gold, COL.rust, t), COL.black, .7 * (1 - step(.0, .06, t)) + step(id === 'fore' ? 1 : .92, id === 'fore' ? 1.1 : 1, t) + step(edge[id], edge[id] + .035, y)) });
    return k;
  }
  return { build, spec, JAWLINE, PRONGS };
})();
if (typeof module !== 'undefined') module.exports = Ougon3D;
