// ノコギリクワガタ(Prosopocoilus inclinatus)大型オスの3Dモデル。形はすべてコードで生成する。
const Nokogiri3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { step, smin, ell, cone, chain, blend, both, rbox, smooth, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。外へ張り出し、下へ曲がりながら内に戻る
  const JAWLINE = [[.5, 1.0, 1.98, .2], [.7, 1.07, 2.35, .165], [.92, 1.08, 2.76, .145], [.98, .98, 3.16, .125], [.86, .79, 3.51, .105], [.62, .58, 3.78, .085], [.36, .43, 3.93, .04]];
  // 内歯 [根元, 先, 根元の太さ]。大きな1本と、先へ並ぶ小さな歯
  const TEETH = [
    [[.6, 1.05, 2.27], [.4, 1.02, 2.38], .08], [[.88, 1.05, 2.8], [.44, .98, 3.02], .125],
    [[.95, .95, 3.22], [.72, .88, 3.3], .08], [[.88, .82, 3.45], [.66, .75, 3.48], .075], [[.76, .69, 3.64], [.56, .62, 3.61], .066], [[.6, .57, 3.79], [.44, .52, 3.71], .055],
  ];
  const spec = {
    id: 'nokogirikuwagata', name: 'ノコギリクワガタ', size: '大型のオス、体長約6.2cm(大アゴを含む)', liftName: 'はさんで上げる',
    view: { target: [0, .8, .55], dist: 14.6 }, shadow: [1.45, 2.7],
    HEAD: [0, .95, 1.3], HINGE: [.4, 1.42, .3], FEELER: [.7, .88, 1.96], JAW: [.5, 1.0, 2.0],
    LEGS: [
      { id: 'fore', H: [.45, .6, .95], K: [1.38, 1.02, 1.5], A: [2.1, .28, 2.35], T: [2.75, .05, 2.8], spikes: [[.34, .05, .045], [.5, .07, .045], [.66, .08, .05], [.82, .1, .055], [.98, .19, .065]], low: [[.5, .1], [.75, .12], [.97, .22]] },
      { id: 'mid', H: [.55, .5, -.05], K: [1.7, 1.04, .1], A: [2.68, .28, -.12], T: [3.42, .05, -.42], spikes: [[.58, .1, .05]], crown: true, low: [[.58, .13], [.97, .16]] },
      { id: 'hind', H: [.5, .5, -.7], K: [1.55, 1.0, -1.25], A: [2.22, .28, -2.25], T: [2.66, .05, -2.98], spikes: [[.6, .07, .045]], crown: true, low: [[.6, .1], [.97, .16]] },
    ],
    legSize: .82,
    wing: { w: 1.07, t: .7, ye: .92, z0: .38, len: 2.62, stria: .0015 },
    colors: { black: '#1c0908', deep: '#3a130e', red: '#45190f', rust: '#5c2616', hair: '#b8853e' }, finish: { roughness: .46, clearcoat: .45, clearcoatRoughness: .3 },
    parts: [
      { name: '大アゴ', note: '外へ張り出し、下へ大きく曲がる', on: 'jaw', p: [.97, 1.08, 3.05], n: [0, 0, 0] },
      { name: '内歯', note: '大アゴの内側に並ぶ歯', on: 'jaw', p: [.5, .99, 3.0], n: [0, 0, 0] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [.92, .95, 1.78], n: [1, 0, 0] },
      { name: '触角', note: '10節。途中で「く」の字に折れる', on: 'head', p: [1.36, .97, 2.5], n: [.3, .4, .4] },
      { name: '前胸背板', note: '平たく幅が広い', on: 'body', p: [.45, 1.46, .8], n: [.1, 1, 0] },
      { name: '小楯板', note: '左右の上翅にはさまる三角', on: 'body', p: [0, 1.56, .2], n: [0, 1, 0] },
      { name: '上翅', note: '条溝が目立たず、なめらか', on: 'body', p: [.6, 1.46, -1.0], n: [.4, 1, 0] },
      { name: '前脚の脛節', note: '外側に小さな歯が並ぶ', on: 'fore_L.t', p: [0, .1, .75], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .4], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .48, -1.15], n: [0, -1, 0] },
    ],
  };
  // アゴを開いて差し込み、はさんで持ち上げる
  spec.lift = (t, ease) => {
    const open = ease(t / .2) - ease((t - .3) / .07), grip = ease((t - .3) / .07) - ease((t - .78) / .2), up = ease((t - .4) / .13) - ease((t - .68) / .3), down = ease(t / .22) - ease((t - .4) / .1);
    return { jaw: .3 * open - .13 * grip, nod: .08 * down - .3 * up, pitch: .03 * down - .15 * up, y: .1 * up };
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;

    // 胸部下面と腹部
    const under = blend(.22, ell([0, .84, -.1], [.9, .4, .75]), ell([0, .86, -1.02], [.95, .4, 1.16]), ell([0, .58, .05], [.42, .16, .55]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .14 * x * x, s = [-.78, -1.05, -1.32, -1.58, -1.84].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return under(x, y, z) + (y < .92 ? .024 * s : 0);
    }, [-1.15, .3, -2.4], [1.15, 1.45, .85], h * 1.15), shell, (x, y, z) => mix(COL.red, COL.deep, step(-.6, .4, z) * .8 + step(.6, .95, Math.abs(x)) * .3), body);
    elytra((ax, y, z) => mix(mix(COL.red, COL.rust, .7 * Math.exp(-(((ax - .45) / .4) ** 2)) * step(-2.1, -.5, z)), COL.black, .75 * Math.exp(-((ax / .035) ** 2)) + .5 * (1 - step(.88, 1.08, y)) + .4 * step(.05, .4, z)));
    scutellum({ z: .33, y: 1.465, w: .2, len: .3 });

    // 前胸: 平たく角ばった板。側縁の中ほどが張り出す
    const plate = blend(.14, rbox([0, .98, .8], [.93, .3, .5], .24), ell([0, 1.0, .7], [1.0, .52, .73]), both(m => chain(smooth([[.88, .98, .36, .05], [1.0, .97, .8, .06], [.9, .97, 1.2, .05]]).map(m), .02)));
    make('pronotum', mesh((x, y, z) => -smin(-plate(x, y, z), -(.27 - z + .06 * x * x), .06), [-1.2, .4, .12], [1.2, 1.7, 1.55], h), shell, (x, y, z) => mix(COL.deep, COL.black, .25 + .35 * step(.6, 1, Math.abs(x)) + .2 * step(1.0, 1.3, z)), body);

    // 頭: 前へ広がる横長の箱。前縁の中央はくぼむ
    const skull = blend(.13, rbox([0, .95, 1.66], [.78, .27, .38], .2), ell([0, 1.0, 1.55], [.72, .34, .5]), ell([0, .86, 2.02], [.24, .11, .2]),
      both(m => ell(m([.52, .98, 1.94]), [.27, .22, .2])), both(m => cone(m([.8, 1.02, 1.95]), m([.9, 1.0, 1.66]), .06, .05)));
    make('head_shell', mesh((x, y, z) => skull(x, y, z) + (y > .95 ? .07 * Math.exp(-((x / .34) ** 2) - ((z - 2.0) / .22) ** 2) : 0), [-1.1, .5, .95], [1.1, 1.5, 2.4], h * .88), shell, (x, y, z) => mix(COL.deep, COL.black, .3 + .4 * step(1.7, 2.1, z)), head, HEAD);

    const left = blend(.05, chain(smooth(JAWLINE), .04), ...TEETH.map(([a, b, r]) => cone(a, b, r, .016)));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.18, .25, 1.7] : [-1.25, .25, 1.7], s > 0 ? [1.25, 1.35, 4.1] : [-.18, 1.35, 4.1], h * .72), shell, (x, y, z) => mix(COL.deep, COL.black, step(2.2, 3.6, z)), k.jaws[n], mirror(JAW, s));
      eye(n, [.86, .95, 1.78], .13);
      // 触角: 長い柄節の先で折れ、先端の節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)];
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m([1.34 + i * .006, .95 + i * .004, 2.24 + i * .055]), [.034, .032, .034]));
      const comb = [0, 1, 2].map(i => ell(m([1.31, .975 + i * .005, 2.6 + i * .085]), [.1, .042, .034]));
      make('antenna_shell_' + n, mesh(blend(.02, chain(smooth([[.7, .88, 1.96, .035], [1.0, .91, 2.1, .032], [1.32, .95, 2.19, .048]]).map(m)), ...beads, cone(m([1.37, .97, 2.54]), m([1.38, .985, 2.79]), .03, .03), ...comb), s > 0 ? [.58, .75, 1.84] : [-1.52, .75, 1.84], s > 0 ? [1.52, 1.12, 2.92] : [-.58, 1.12, 2.92], h * .45), shell, () => COL.red, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.2, .74, 1.95, .035], [.32, .68, 2.12, .032], [.34, .64, 2.28, .038], [.28, .63, 2.38, .026]]).map(m)), s > 0 ? [.08, .5, 1.82] : [-.48, .5, 1.82], s > 0 ? [.48, .86, 2.5] : [-.08, .86, 2.5], h * .6), shell, () => COL.red, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 90; i++) { const x = (rnd() - .5) * .3; brush.push([[x, .74 + rnd() * .04, 1.98 + rnd() * .18], [x * .3 + (rnd() - .5) * .06, -.06 - rnd() * .06, .13 + rnd() * .1], .006]); }
    hairs('mouth_brush', brush, head, HEAD);
    const fringe = []; for (let i = 0; i < 160; i++) { const s = i & 1 ? 1 : -1, z = -.5 + rnd() * 1.6; fringe.push([[s * (.62 + rnd() * .16), .62 + rnd() * .06, z], [s * (.05 + rnd() * .06), -.07 - rnd() * .06, (rnd() - .5) * .12], .005]); }
    hairs('body_fringe', fringe, body);
    legs();
    return k;
  }
  return { build, spec, JAWLINE, TEETH };
})();
if (typeof module !== 'undefined') module.exports = Nokogiri3D;
