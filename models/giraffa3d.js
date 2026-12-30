// ギラファノコギリクワガタ(Prosopocoilus giraffa)大型オスの3Dモデル。形はすべてコードで生成する。
// 比率は写真(真上・真横)を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約10.5cm)にする
const Giraffa3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { step, ell, cone, chain, blend, both, rbox, smooth, sliced, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。ほぼまっすぐ前へ伸び、いったん下がって先が上を向き、内へ曲がる
  const JAWLINE = [[.44, 1.0, 1.96, .2], [.6, 1.03, 2.26, .17], [.73, 1.0, 2.7, .145], [.79, .94, 3.2, .14], [.81, .88, 3.72, .145], [.92, .85, 4.16, .115], [.98, .88, 4.48, .1], [.86, .95, 4.76, .08], [.56, 1.04, 4.93, .03]];
  // 内歯 [根元, 先, 根元の太さ]。中ほどより先の大きな1本、その前後に並ぶ小さな歯、先端の下の1本(二又に見える)
  const TEETH = [
    [[.78, .89, 3.72], [.3, .9, 3.93], .15], [[.94, .92, 4.62], [.58, .95, 4.64], .075], [[.5, 1.0, 2.16], [.3, .99, 2.3], .085],
    ...[2.86, 3.04, 3.22, 3.4].map((z, i) => [[.7 + i * .012, .97 - i * .02, z], [.6 + i * .008, .97 - i * .02, z + .03], .05]),
    ...[[.82, 4.02], [.88, 4.17], [.9, 4.32]].map(([x, z]) => [[x, .86, z], [x - .16, .87, z + .02], .055]),
  ];
  const spec = {
    id: 'giraffa', name: 'ギラファノコギリクワガタ', size: '大型のオス、全長約10.5cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab, scale: 1.45,
    view: { target: [0, .8, 1.05], dist: 15.5 }, page: { bg: '#d3cbe8', ink: '#1f1836', tab: '#b7abd6', shade: '#2b2148', sky: [.26, .27, .29] }, // 黒い体と細い歯が見やすい藤色
    shadow: [1.45, 3.3],
    HEAD: [0, .95, 1.18], HINGE: [.38, 1.42, .28], FEELER: [.66, .88, 1.86], JAW: [.46, 1.0, 1.98],
    LEGS: [
      { id: 'fore', H: [.42, .6, .82], K: [1.24, 1.04, .82], A: [1.78, .28, 1.86], T: [2.32, .05, 2.42], spikes: [[.3, .045, .04], [.43, .06, .04], [.56, .065, .042], [.7, .075, .045], [.84, .095, .05], [.98, .18, .06]], low: [[.45, .1], [.72, .12], [.97, .22]] },
      { id: 'mid', H: [.5, .5, -.12], K: [1.62, 1.06, -.1], A: [2.5, .28, -.55], T: [3.22, .05, -.92], spikes: [[.58, .11, .045]], crown: true, low: [[.58, .14], [.97, .16]] },
      { id: 'hind', H: [.46, .5, -.78], K: [1.42, 1.02, -1.4], A: [1.98, .28, -2.42], T: [2.36, .05, -3.22], spikes: [[.6, .08, .042]], crown: true, low: [[.6, .11], [.97, .16]] },
    ],
    legSize: .74,
    wing: { w: .965, t: .62, ye: .92, z0: .36, len: 2.68, stria: .001, outline: [.86, .4, 2.9, 2.3] },
    colors: { black: '#070708', deep: '#0d0c0d', red: '#171011', rust: '#241513', hair: '#b07a3a' }, finish: { roughness: .36, clearcoat: .7, clearcoatRoughness: .2 },
    parts: [
      { name: '大アゴ', note: '全長の約4割。先は上を向き、内へ曲がる', on: 'jaw', p: [.82, 1.04, 3.3], n: [.3, 1, 0] },
      { name: '大きな内歯', note: '中ほどより先に1本ずつ', on: 'jaw', p: [.4, .98, 3.9], n: [-.2, 1, 0] },
      { name: '大アゴの先', note: '小さな歯と合わせて二又に見える', on: 'jaw', p: [.6, 1.06, 4.9], n: [0, .6, 1] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [.82, .95, 1.66], n: [1, 0, 0] },
      { name: '触角', note: '10節。途中で「く」の字に折れる', on: 'head', p: [1.32, .97, 2.4], n: [.3, .4, .4] },
      { name: '頭', note: '四角く大きい。前の縁はゆるくくぼむ', on: 'head', p: [.3, 1.24, 1.6], n: [0, 1, .1] },
      { name: '前胸背板', note: '前寄りの左右に小さなとげ', on: 'body', p: [.9, 1.02, .9], n: [1, .4, 0] },
      { name: '上翅', note: '細長く、なめらかで黒いつやがある', on: 'body', p: [.55, 1.4, -1.0], n: [.4, 1, 0] },
      { name: '前脚の脛節', note: '外側に小さな歯が並ぶ', on: 'fore_L.t', p: [0, .1, .75], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .4], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .5, -1.2], n: [0, -1, 0] },
    ],
  };
  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;

    // 胸部下面と腹部
    const under = blend(.22, ell([0, .84, -.12], [.82, .38, .74]), ell([0, .86, -1.06], [.86, .38, 1.2]), ell([0, .6, .05], [.4, .15, .55]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .14 * x * x, s = [-.82, -1.1, -1.38, -1.65, -1.92].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return under(x, y, z) + (y < .92 ? .024 * s : 0);
    }, [-1.2, .2, -2.6], [1.2, 1.56, 1.0], h * 1.15), shell, (x, y, z) => mix(COL.red, COL.deep, step(-.6, .4, z)), body);
    elytra((ax, y) => mix(COL.deep, COL.black, .4 + .6 * Math.exp(-((ax / .035) ** 2)) + .4 * (1 - step(.86, 1.05, y))));
    scutellum({ z: .3, y: 1.4, w: .13, len: .2, over: .012, fine: .4, outline: t => 1 - t ** 1.4, ink: () => COL.black });

    // 前胸: 後ろへ広がる板。前寄りの側縁に小さなとげ
    const plate = blend(.12, sliced([[.12, .95, .3, .24, .7], [.3, .95, .44, .34, .86], [.55, .96, .5, .37, .83], [.85, .97, .47, .36, .78], [1.08, .97, .36, .3, .72], [1.24, .97, .16, .14, .5]]), both(m => cone(m([.7, .98, .92]), m([1.0, 1.0, 1.05]), .1, .012)), both(m => cone(m([.76, .95, .45]), m([.87, .95, .38]), .08, .03)));
    make('pronotum', mesh((x, y, z) => Math.max(plate(x, y, z), -(z - .24 + .03 * x * x), z - 1.18), [-1.14, .4, .08], [1.14, 1.66, 1.36], h), shell, (x, y, z) => mix(COL.deep, COL.black, .3 + .4 * step(.55, .9, Math.abs(x)) + .2 * step(.95, 1.15, z)), body);

    // 頭: 前へ張り出す四角い箱。前縁は広くゆるくくぼみ、左右の角が立つ
    const skull = blend(.12, rbox([0, .96, 1.56], [.72, .28, .5], .2), ell([0, .99, 1.46], [.7, .35, .56]), ell([0, .86, 1.96], [.22, .1, .2]),
      both(m => ell(m([.5, .99, 1.88]), [.29, .23, .25])), both(m => cone(m([.72, 1.05, 1.86]), m([.8, 1.0, 1.5]), .06, .06)), both(m => cone(m([.66, 1.04, 1.88]), m([.8, 1.05, 2.06]), .1, .035)));
    make('head_shell', mesh((x, y, z) => skull(x, y, z) + (y > .9 ? .12 * Math.exp(-((x / .42) ** 2) - ((z - 2.02) / .2) ** 2) : 0) + (y > 1 ? .035 * Math.exp(-((x / .3) ** 2) - ((z - 1.72) / .24) ** 2) : 0), [-1.02, .5, .72], [1.02, 1.5, 2.4], h * .88), shell, (x, y, z) => mix(COL.deep, COL.black, .35 + .4 * step(1.6, 2.0, z)), head, HEAD);

    const left = blend(.045, chain(smooth(JAWLINE), .04), ...TEETH.map(([a, b, r]) => cone(a, b, r, .014)));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.14, .55, 1.66] : [-1.24, .55, 1.66], s > 0 ? [1.24, 1.35, 5.08] : [-.14, 1.35, 5.08], h * .72), shell, (x, y, z) => mix(COL.deep, COL.black, step(2.2, 3.4, z)), k.jaws[n], mirror(JAW, s));
      eye(n, [.77, .95, 1.66], .125);
      // 触角: 長い柄節の先で折れ、先端の節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)];
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m([1.33 + i * .012, .95 + i * .004, 2.14 + i * .055]), [.03, .028, .032]));
      const comb = [0, 1, 2, 3].map(i => ell(m([1.35 + i * .012, .975 + i * .005, 2.46 + i * .085]), [.095, .04, .032]));
      make('antenna_shell_' + n, mesh(blend(.02, chain(smooth([[.66, .88, 1.86, .032], [.98, .91, 1.98, .028], [1.31, .95, 2.08, .044]]).map(m)), ...beads, cone(m([1.4, .97, 2.42]), m([1.44, .985, 2.76]), .026, .026), ...comb), s > 0 ? [.54, .75, 1.74] : [-1.56, .75, 1.74], s > 0 ? [1.56, 1.12, 2.88] : [-.54, 1.12, 2.88], h * .45), shell, () => COL.red, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.18, .74, 1.9, .034], [.29, .68, 2.06, .03], [.31, .64, 2.21, .036], [.25, .63, 2.3, .025]]).map(m)), s > 0 ? [.06, .5, 1.77] : [-.45, .5, 1.77], s > 0 ? [.45, .86, 2.42] : [-.06, .86, 2.42], h * .6), shell, () => COL.red, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 90; i++) { const x = (rnd() - .5) * .28; brush.push([[x, .76 + rnd() * .04, 1.92 + rnd() * .18], [x * .3 + (rnd() - .5) * .06, -.04 - rnd() * .05, .14 + rnd() * .1], .006]); }
    hairs('mouth_brush', brush, head, HEAD);
    const fringe = []; for (let i = 0; i < 130; i++) { const s = i & 1 ? 1 : -1, z = -.5 + rnd() * 1.5; fringe.push([[s * (.54 + rnd() * .16), .62 + rnd() * .06, z], [s * (.04 + rnd() * .05), -.06 - rnd() * .05, (rnd() - .5) * .1], .005]); }
    hairs('body_fringe', fringe, body);
    legs();
    return k;
  }
  return { build, spec, JAWLINE, TEETH };
})();
if (typeof module !== 'undefined') module.exports = Giraffa3D;
