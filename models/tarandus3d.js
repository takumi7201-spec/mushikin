// タランドゥスツヤクワガタ(Mesotopus tarandus)オスの3Dモデル。形はすべてコードで生成する。
// 比率は標本写真(真上、腹側、真横)を測って合わせた。写真の100pxを1とし、spec.scale で実寸(全長約8.5cm)にする
const Tarandus3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, rbox, smooth, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 横の太さ]。付け根から外へ張り出し、中ほどでC字に折れて、先は内へ、下へ向かう
  const JAWLINE = [[.5, .93, 2.3, .2], [.62, .94, 2.52, .185], [.78, .96, 2.76, .165], [.885, .95, 3.02, .145], [.88, .89, 3.24, .15], [.805, .79, 3.44, .155], [.685, .67, 3.62, .125], [.56, .56, 3.78, .078], [.45, .48, 3.9, .045], [.36, .43, 3.985, .014]];
  // 内歯 [根元, 先, 根元の太さ]。先の近くに大小2本が並び、アゴの先と合わせて三つ又になる。付け根の上には、内へ向く幅の広い1本
  const TEETH = [[[.7, .68, 3.55], [.43, .64, 3.63], .115], [[.6, .59, 3.72], [.47, .55, 3.755], .07], [[.77, 1.14, 2.76], [.545, 1.26, 2.84], .13]];
  // 前胸 [z, 横の半径, 上の半径, 下の半径]。後ろ寄りがいちばん広く、後ろのすみは斜めに切れる
  const CHEST = [[.0, .86, .6, .3], [.1, .98, .68, .32], [.25, 1.09, .75, .34], [.42, 1.19, .8, .36], [.57, 1.24, .825, .37], [.76, 1.235, .83, .37], [.98, 1.18, .81, .36], [1.16, 1.08, .77, .35], [1.32, .97, .72, .33], [1.5, .86, .66, .3]];
  const FRONT = [[0, 1.42], [.3, 1.4], [.55, 1.33], [.72, 1.275], [.82, 1.33], [.88, 1.41], [.98, 1.36], [1.2, 1.3]]; // 前胸の前の縁 [|x|, z]。中央が丸く前へ出て、左右の角もとがる
  // 頭 [z, 横の半径, 上の半径, 下の半径]。前胸とあまり変わらない幅で、前へ低くなる
  const SKULL = [[1.05, .82, .66, .32], [1.4, .87, .67, .34], [1.62, .925, .615, .35], [1.85, .965, .54, .35], [2.08, .985, .48, .34], [2.28, .965, .42, .31], [2.42, .89, .37, .28], [2.54, .78, .32, .25]];
  const spec = {
    id: 'tarandus', name: 'タランドゥスツヤクワガタ', size: '大型のオス、全長約8.5cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab, scale: 1.26,
    view: { target: [0, .9, .6], dist: 15.5 }, page: { bg: '#86cfa0', ink: '#08281a', tab: '#63b583', shade: '#103a26', sky: [.34, .37, .36] }, // 黒い光沢が映える、森の緑
    shadow: [1.6, 3.3], ground: 5.1,
    HEAD: [0, .97, 1.3], HINGE: [.42, 1.55, .02], FEELER: [.9, .84, 2.36], JAW: [.62, .94, 2.46],
    LEGS: [
      { id: 'fore', H: [.6, .62, .86], K: [1.62, 1.02, 1.18], A: [2.2, .28, 2.2], T: [2.82, .05, 2.98], claw: .26, shin: [.1, .105, .135, .165], spikes: [[.26, .045, .045], [.39, .09, .055], [.62, .1, .06], [.82, .12, .065], [1.0, .19, .08]], low: [[.4, .11], [.68, .13], [.97, .22]] },
      { id: 'mid', H: [.64, .55, -.12], K: [1.72, 1.06, -.1], A: [2.44, .28, -.62], T: [3.36, .05, -1.16], claw: .26, spikes: [[.46, .09, .05], [.72, .11, .055]], crown: true, low: [[.62, .12], [.97, .16]] },
      { id: 'hind', H: [.55, .55, -1.05], K: [1.58, 1.02, -1.5], A: [2.18, .28, -2.44], T: [2.72, .05, -3.46], claw: .26, spikes: [[.6, .09, .05]], crown: true, low: [[.62, .1], [.97, .16]] },
    ],
    legSize: .96,
    wing: { w: 1.18, t: .84, ye: 1.0, drop: .42, z0: .06, len: 2.82, stria: .0004, outline: [.94, .2, 2.4, 2.35], crest: [.26, .9], grid: [90, 220] },
    colors: { black: '#060607', coal: '#09090b', ink: '#0e0f13', steel: '#262a33', wine: '#2a0b08', amber: '#a8641c', hair: '#9c5d1a' }, finish: { roughness: .2, clearcoat: 1, clearcoatRoughness: .05 },
    parts: [
      { name: '大アゴ', note: 'C字に折れ、先は下へ向かう', on: 'jaw', p: [.9, 1.14, 3.06], n: [.5, 1, 0] },
      { name: '三つ又の先', note: 'アゴの先と2本の内歯', on: 'jaw', p: [.5, .66, 3.68], n: [-.3, 1, .3] },
      { name: '付け根の内歯', note: '幅が広く、内へ向く', on: 'jaw', p: [.6, 1.32, 2.82], n: [-.4, 1, 0] },
      { name: 'Y字の隆起', note: '頭の前の縁。先が二またに分かれる', on: 'head', p: [.34, 1.46, 2.6], n: [0, 1, .5] },
      { name: '頭', note: '複眼の前と後ろに、とがった角', on: 'head', p: [-.3, 1.5, 1.9], n: [0, 1, .1] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [1.06, .92, 1.98], n: [1, 0, 0] },
      { name: '触角', note: '折れた先に4枚の櫛', on: 'head', p: [1.72, 1.06, 3.2], n: [.3, .5, .3] },
      { name: '前胸背板', note: '前の縁を頭とこすり「ギュー」と鳴く', on: 'body', p: [.5, 1.74, .75], n: [.1, 1, 0] },
      { name: '上翅', note: 'エナメルのような黒いつや', on: 'body', p: [.6, 1.62, -1.0], n: [.4, 1, 0] },
      { name: '前脚の脛節', note: '外側に5本のとげ', on: 'fore_L.t', p: [0, .2, .8], n: [.5, .5, .3] },
      { name: '腿節の毛', note: '前脚と中脚に、こがね色の毛の束', on: 'mid_L.f', p: [0, -.24, .45], n: [0, -1, 0] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
    ],
  };
  const row = (T, z) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const a = T[i], b = T[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])); return a.map((v, j) => v + (b[j] - v) * t); };
  // z で切った角の丸い断面を前後につなぐ。n が大きいほど四角い
  const slab = (rows, cy, n) => {
    const q = smooth(rows, 8);
    return (x, y, z) => {
      const [, u, up, low] = row(q, z), v = y > cy ? up : low, X = Math.abs(x) / u, Y = Math.abs(y - cy) / v, A = (X ** n + Y ** n) ** (1 / n);
      if (A < .05) return -Math.min(u, v); return Math.max(-Math.min(u, v), (A - 1) * A ** (n - 1) / Math.hypot(X ** (n - 1) / u, Y ** (n - 1) / v));
    };
  };
  const EDGE = smooth(FRONT, 6), front = ax => row(EDGE, ax)[1];

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;
    const wave = (x, z) => Math.sin(x * 5.3 + 2.1 * Math.sin(z * 2.7)) * Math.sin(z * 4.1 + 1.8 * Math.sin(x * 3.9));

    // 胸部下面と腹部。厚みがあり、後ろへ向かって上翅と一緒に下がる
    const under = blend(.2, ell([0, .92, .2], [1.0, .5, .95]), ell([0, .84, -1.0], [1.05, .48, 1.2]), ell([0, .74, -1.6], [.84, .38, 1.0]), ell([0, .52, .1], [.5, .17, .8]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .1 * x * x, s = [-1.0, -1.32, -1.62, -1.92, -2.2].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return under(x, y, z) + (y < .84 ? .022 * s : 0);
    }, [-1.3, .2, -2.76], [1.3, 1.62, 1.4], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.ink, .5 + .4 * wave(x, z)), COL.wine, .25 * step(.8, .55, y) * step(-.2, .5, z)), body);

    elytra((ax, y, z) => {
      const u = clamp((.06 - z) / 2.82), low = y - (1.0 - .42 * u);
      return mix(mix(COL.coal, COL.wine, .5 * step(.45, .95, u) * (.7 + .3 * wave(ax, z))), COL.black, .85 * Math.exp(-((ax / .025) ** 2)) + .8 * Math.exp(-(((low - .1) / .02) ** 2)) + 1 - step(-.02, .05, low));
    });
    scutellum({ z: -.02, w: .21, len: .34, over: .012, fine: .42, outline: t => (1 - t ** 1.6) ** .8, ink: (x, t) => mix(COL.coal, COL.steel, .16 + .1 * t) });

    // 前胸: 側縁に縁取りがあり、小さな刻みが並ぶ
    const chest = slab(CHEST, .95, 2.35), rim = both(m => blend(.02, chain(smooth([[.9, .93, .1, .03], [1.08, .93, .24, .035], [1.2, .93, .42, .04], [1.255, .93, .58, .042], [1.25, .93, .78, .042], [1.19, .94, 1.0, .04], [1.08, .95, 1.17, .036], [.96, .97, 1.32, .032], [.89, .99, 1.42, .02]]).map(m), .02), ...[[1.262, .5], [1.285, .59], [1.29, .68], [1.285, .77], [1.265, .86], [1.24, .95]].map(([x, z]) => ell(m([x, .92, z]), [.035, .04, .03])))), pro = blend(.04, chest, rim);
    make('pronotum', mesh((x, y, z) => { const ax = Math.abs(x); return -smin(smin(-pro(x, y, z), .8 * (front(ax) - z), .04), .9 * (z - .02 - .06 * Math.sin(clamp(ax / .9) * Math.PI)), .05); }, [-1.46, .44, -.12], [1.46, 1.9, 1.6], h * .95), shell, (x, y, z) => {
      const ax = Math.abs(x), edge = step(.045, .015, front(ax) - z);
      return mix(mix(mix(COL.coal, COL.steel, .05 + .04 * wave(x, z)), COL.amber, .28 * edge * step(1.0, 1.2, y) * step(.84, .74, ax)), COL.black, .6 * step(.94, .8, y));
    }, body);

    // 頭: 前の縁の中央から、先が二またに分かれた隆起が立つ。その両わきに小さなこぶ
    const box = slab(SKULL, .97, 2.5);
    const crest = blend(.07, both(m => chain(smooth([[.02, 1.24, 2.4, .1], [.15, 1.29, 2.47, .1], [.28, 1.35, 2.545, .085], [.385, 1.41, 2.62, .042]]).map(m), .04)), rbox([0, 1.2, 2.38], [.34, .1, .235], .08), cone([0, 1.0, 2.5], [0, 1.2, 2.52], .06, .09));
    const knob = both(m => cone(m([.47, 1.12, 2.44]), m([.475, 1.24, 2.6]), .075, .04)), horns = both(m => blend(.05, cone(m([.8, .99, 2.24]), m([1.075, .99, 2.3]), .21, .018), cone(m([.82, .99, 1.82]), m([1.085, .99, 1.69]), .2, .018))); // 複眼の前と後ろの角
    const socket = both(m => ell(m([.6, .92, 2.62]), [.24, .2, .2])), dent = both(m => ell(m([.56, 1.62, 2.16]), [.3, .16, .4])); // 大アゴの付け根のくぼみと、頭の上の浅いくぼみ
    make('head_shell', mesh((x, y, z) => { const b = blend(.05, (X, Y, Z) => -smin(smin(-box(X, Y, Z), 2.52 - Z - .05 * X * X, .08), Z - 1.04, .06), horns)(x, y, z); return blend(.05, (X, Y, Z) => -smin(smin(-b, socket(X, Y, Z), .06), dent(X, Y, Z), .22), knob, crest)(x, y, z); }, [-1.3, .5, .94], [1.3, 1.76, 2.86], h * .8), shell, (x, y, z) => mix(mix(COL.coal, COL.steel, .06 + .05 * wave(x * 1.4, z * 1.3)), COL.wine, .4 * step(.85, .65, y) * step(2.0, 2.4, z)), head, HEAD);

    const tall = z => 1.5 - .6 * step(3.2, 3.75, z), axis = z => row(JAWLINE.map(([, y, zz]) => [zz, y]), z)[1]; // 大アゴの断面は、横より縦に長い
    const blade = (x, y, z) => { const c = axis(z); return chainJaw(x, c + (y - c) / tall(z), z) * .82; }, chainJaw = chain(smooth(JAWLINE), .04);
    const left = blend(.05, blade, ell([.78, 1.1, 2.72], [.15, .17, .25]), ...TEETH.map(([a, b, r]) => (x, y, z) => cone(a, b, r, .016)(x, y, z)));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.24, .28, 2.02] : [-1.2, .28, 2.02], s > 0 ? [1.2, 1.38, 4.08] : [-.24, 1.38, 4.08], h * .62), shell, (x, y, z) => mix(mix(COL.coal, COL.steel, .07 * step(3.4, 2.8, z)), COL.wine, .55 * step(.62, .5, x * s + .3 * (z - 2.6)) * step(3.0, 2.7, z)), k.jaws[n], mirror(JAW, s));
      eye(n, [.965, .96, 1.98], .14);
      // 触角: 長い柄節の先で折れ、先端の4節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)], at = t => [1.36 + .42 * t, .97 + .1 * t, 2.6 + .74 * t]; // 折れた先
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m(at(.05 + i * .1)), [.03, .03, .035])), comb = [0, 1, 2, 3].map(i => { const [x, y, z] = at(.68 + i * .106); return cone(m([x, y, z]), m([x - .12 + i * .008, y + .01, z + .085]), .03, .026); });
      make('antenna_shell_' + n, mesh(blend(.018, chain(smooth([[.9, .84, 2.36, .036], [1.12, .89, 2.5, .03], [1.35, .96, 2.59, .048]]).map(m)), ...beads, cone(m(at(0)), m(at(1)), .02, .028), ...comb), s > 0 ? [.78, .7, 2.22] : [-1.94, .7, 2.22], s > 0 ? [1.94, 1.22, 3.52] : [-.78, 1.22, 3.52], h * .46), shell, () => COL.coal, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.17, .74, 2.32, .036], [.26, .66, 2.48, .032], [.25, .62, 2.64, .036], [.17, .61, 2.74, .026]]).map(m)), s > 0 ? [.05, .48, 2.18] : [-.42, .48, 2.18], s > 0 ? [.42, .88, 2.86] : [-.05, .88, 2.86], h * .6), shell, () => COL.coal, head, HEAD);
      // 大アゴの内側の下の縁に並ぶ毛
      const lash = []; for (let i = 0; i < 170; i++) { const t = rnd(), z = 2.4 + .46 * t; lash.push([[s * (.46 + .2 * t + (rnd() - .5) * .05), .76 + rnd() * .06, z], [-s * (.03 + rnd() * .04), -.03 - rnd() * .03, .02 + rnd() * .04], .006]); }
      hairs('jaw_hair_' + n, lash, k.jaws[n], mirror(JAW, s));
    }

    // 毛: 口の房、頭と前胸の境目、前胸と上翅の境目、体の下側、前脚と中脚の腿節
    const brush = []; for (let i = 0; i < 90; i++) { const x = (rnd() - .5) * .24; brush.push([[x, .8 + rnd() * .06, 2.48 + rnd() * .08], [x * .3 + (rnd() - .5) * .05, -.03 - rnd() * .04, .06 + rnd() * .07], .007]); }
    hairs('mouth_brush', brush, head, HEAD);
    const top = (ax, z) => { let y = 1.9; for (let j = 0; j < 40 && y > .9; j++) y -= Math.max(.004, chest(ax, y, z) * .8); return y; };
    const ruff = []; for (let i = 0; i < 420; i++) { const x = (rnd() - .5) * 1.7, z = front(Math.abs(x)) - .03; ruff.push([[x, top(Math.abs(x), z) - .025, z], [(rnd() - .5) * .03, -.008, .035 + rnd() * .02], .005]); }
    for (let i = 0; i < 360; i++) { const x = (rnd() - .5) * 1.6; ruff.push([[x, top(Math.abs(x), .06) - .1, .08], [(rnd() - .5) * .03, -.02, -.06 - rnd() * .04], .007]); }
    hairs('collar_hair', ruff, body);
    const fringe = []; for (let i = 0; i < 420; i++) { const s = i & 1 ? 1 : -1, z = -.6 + rnd() * 1.5, y = .56 + rnd() * .16; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.03 + rnd() * .04), -.04 - rnd() * .05, (rnd() - .5) * .08], .006]); }
    hairs('body_fringe', fringe, body);
    legs({ femur: () => COL.coal, tibia: (y, t) => mix(COL.coal, COL.black, .3 + .6 * step(.8, 1, t)) });
    for (const l of k.rig) if (l.id !== 'hind') {
      const tuft = []; for (let i = 0; i < 230; i++) { const z = .16 + rnd() * .52; tuft.push([[(rnd() - .5) * .12, -.13 - rnd() * .04, z], [(rnd() - .5) * .05, -.09 - rnd() * .06, .02 + rnd() * .03], .009]); }
      hairs('thigh_hair_' + l.tag, tuft, l.f);
    }
    return k;
  }
  return { build, spec, JAWLINE, TEETH, CHEST, SKULL, FRONT };
})();
if (typeof module !== 'undefined') module.exports = Tarandus3D;
