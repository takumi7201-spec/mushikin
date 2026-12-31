// オオクワガタ(Dorcus hopei binodulosus)大型のオスの3Dモデル。形はすべてコードで生成する。
// 真上から見た比率は、大型の標本の写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約7.3cm)にする
const Okuwa3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。弓なりに張り出して、先が内へ寄る
  const JAWLINE = [[.79, .93, 2.0, .2], [.86, .95, 2.2, .2], [.95, .97, 2.45, .18], [1.01, .975, 2.7, .17], [1.025, .965, 2.92, .16], [1.005, .945, 3.12, .145], [.945, .92, 3.31, .12], [.85, .895, 3.47, .088], [.69, .87, 3.63, .052], [.49, .85, 3.75, .012]];
  // 内歯: 大アゴの上に重なって立ち上がり、斜め前を向く。小さく育ったオスでは、後ろへ下がって横を向く
  const TOOTH = [[.93, 1.0, 2.2, .12], [.985, 1.09, 2.5, .135], [1.0, 1.16, 2.7, .12], [.985, 1.205, 2.9, .092], [.93, 1.235, 3.08, .066], [.84, 1.245, 3.2, .043], [.72, 1.24, 3.29, .014]];
  // 前胸 [z, 横の半径, 上の半径, 下の半径]
  const CHEST = [[.03, .72, .4, .3], [.11, .92, .46, .34], [.22, 1.085, .5, .37], [.36, 1.115, .52, .39], [.6, 1.13, .535, .4], [.78, 1.12, .54, .4], [.9, 1.09, .53, .4], [1.03, 1.1, .51, .39], [1.13, 1.06, .48, .37], [1.22, .98, .465, .35], [1.42, .88, .455, .33]];
  const FRONT = [[0, 1.405], [.12, 1.395], [.3, 1.33], [.52, 1.235], [.8, 1.2], [1.0, 1.18], [1.12, 1.1]]; // 前胸の前の縁 [|x|, z]。中央が前へ張り出す
  // 頭 [z, 横の半径, 上の半径, 下の半径]。複眼の後ろが角ばって出る
  const SKULL = [[1.08, .84, .42, .3], [1.24, .89, .46, .34], [1.35, .96, .47, .36], [1.45, 1.045, .47, .37], [1.55, 1.05, .46, .37], [1.75, 1.075, .43, .35], [1.92, 1.07, .37, .32], [2.04, 1.0, .29, .27], [2.14, .94, .21, .21]];
  const spec = {
    id: 'okuwa', name: 'オオクワガタ', size: '大型のオス、全長約7.3cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab, scale: 1.12,
    view: { target: [0, .8, .45], dist: 14.6 }, page: { bg: '#e0705a', ink: '#2c0905', tab: '#c95a45', shade: '#4d150c', sky: [.36, .34, .34] }, // 黒が締まって見える、漆器の朱
    shadow: [1.5, 3.1], ground: 5,
    HEAD: [0, .92, 1.2], HINGE: [.42, 1.38, .02], FEELER: [1.0, .84, 2.02], JAW: [.84, .95, 2.08],
    LEGS: [
      { id: 'fore', H: [.6, .62, .72], K: [1.52, 1.0, 1.02], A: [2.06, .28, 1.82], T: [2.62, .05, 2.42], claw: .24, shin: [.1, .11, .145, .165], spikes: [[.2, .03, .04], [.32, .045, .042], [.44, .055, .045], [.56, .065, .048], [.68, .08, .052], [.82, .1, .056], [1.0, .17, .07]], low: [[.4, .11], [.68, .13], [.97, .22]] },
      { id: 'mid', H: [.62, .55, -.15], K: [1.64, 1.02, -.14], A: [2.32, .28, -.76], T: [3.12, .05, -1.32], claw: .24, spikes: [[.62, .1, .05]], crown: true, low: [[.62, .14], [.97, .16]] },
      { id: 'hind', H: [.52, .55, -1.08], K: [1.46, .98, -1.52], A: [2.04, .28, -2.58], T: [2.56, .05, -3.5], claw: .24, spikes: [[.64, .03, .035]], crown: true, low: [[.62, .1], [.97, .16]] },
    ],
    legSize: .84,
    wing: { w: 1.055, t: .57, ye: .88, z0: .06, len: 2.83, stria: .0016, outline: [.955, .24, 2.35, 2.35], crest: [.3, .88], grid: [96, 230] },
    colors: { black: '#09090c', coal: '#0d0d11', ink: '#101118', steel: '#232634', wine: '#260b07', amber: '#8f5a20', hair: '#a86a24' }, finish: { roughness: .42, clearcoat: .55, clearcoatRoughness: .26 },
    parts: [
      { name: '大アゴ', note: '太い弓なり。はさむ力が強い', on: 'jaw', p: [1.12, 1.08, 2.95], n: [.6, 1, 0] },
      { name: '内歯', note: '斜め前を向いて、大アゴに重なる', on: 'jaw', p: [.86, 1.3, 3.18], n: [-.2, 1, .1] },
      { name: '頭', note: '幅が広く、前が浅くへこむ。つやは弱い', on: 'head', p: [-.3, 1.38, 1.6], n: [0, 1, .1] },
      { name: '複眼', note: '後ろの頭のふちが角ばる', on: 'head', p: [1.13, .88, 1.68], n: [1, 0, 0] },
      { name: '触角', note: '10節。折れた先に4枚の櫛', on: 'head', p: [2.18, 1.04, 2.9], n: [.3, .4, .4] },
      { name: '前胸背板', note: '脇の中ほどが小さくとがる', on: 'body', p: [.6, 1.42, .72], n: [.1, 1, 0] },
      { name: '上翅', note: '大きなオスほど、すじが消えてなめらか', on: 'body', p: [.55, 1.36, -1.2], n: [.4, 1, 0] },
      { name: '前脚の脛節', note: '外側に小さな歯が並ぶ', on: 'fore_L.t', p: [0, .2, .7], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .5, -1.4], n: [0, -1, 0] },
    ],
  };
  const row = (T, z) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const a = T[i], b = T[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])); return a.map((v, j) => v + (b[j] - v) * t); };
  // z で切った角の丸い四角を前後につなぐ。上も下も平らで脇が立つ断面
  const slab = (rows, cy, n) => {
    const q = smooth(rows, 8);
    return (x, y, z) => {
      const [, u, up, low] = row(q, z), v = y > cy ? up : low, X = Math.abs(x) / u, Y = Math.abs(y - cy) / v, A = (X ** n + Y ** n) ** (1 / n);
      if (A < .05) return -Math.min(u, v); return Math.max(-Math.min(u, v), (A - 1) * A ** (n - 1) / Math.hypot(X ** (n - 1) / u, Y ** (n - 1) / v));
    };
  };
  const front = ax => row(FRONT, ax)[1];

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;
    const satin = new THREE.MeshPhysicalMaterial({ name: 'satin', vertexColors: true, roughness: .47, clearcoat: .42, clearcoatRoughness: .3 }); // 前胸と上翅
    const matte = new THREE.MeshPhysicalMaterial({ name: 'matte', vertexColors: true, roughness: .56, clearcoat: .24, clearcoatRoughness: .42 }); // 頭
    const wave = (x, z) => Math.sin(x * 5.1 + 2.1 * Math.sin(z * 2.6)) * Math.sin(z * 4.3 + 1.8 * Math.sin(x * 3.7)), grain = (x, y, z) => { const v = Math.sin(x * 1271.3 + y * 3117.7 + z * 747.1) * 43758.5; return v - Math.floor(v); };

    // 胸部下面と腹部
    const under = blend(.2, ell([0, .82, .1], [.92, .36, .98]), ell([0, .82, -1.12], [.95, .36, 1.52]), ell([0, .56, .1], [.48, .16, .85]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .1 * x * x, s = [-.98, -1.28, -1.58, -1.88, -2.14].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return under(x, y, z) + (y < .86 ? .022 * s : 0);
    }, [-1.2, .2, -2.84], [1.2, 1.4, 1.28], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.ink, .5 + .4 * wave(x, z)), COL.wine, .35 * step(.86, .6, y) * step(-.4, .3, z)), body);

    elytra((ax, y, z) => {
      const u = clamp((.06 - z) / 2.83);
      return mix(mix(COL.coal, COL.steel, .08 + .06 * wave(ax, z) + .16 * step(.1, 0, u) + .12 * step(.75, 1, u)), COL.black, .85 * Math.exp(-((ax / .028) ** 2)) + 1 - step(.02, .08, y - .88 + .1 * u));
    }, satin);
    scutellum({ z: .04, w: .16, len: .26, over: .012, fine: .42, outline: t => (1 - t) ** .75, ink: () => mix(COL.coal, COL.steel, .2), mat: satin });

    // 前胸: 側縁に細い縁取り。中ほどに小さなとがり
    const chest = slab(CHEST, .92, 2.5), rim = both(m => blend(.03, chain(smooth([[.92, .9, .12, .03], [1.09, .9, .25, .034], [1.125, .9, .5, .034], [1.135, .9, .7, .034], [1.095, .9, .9, .032], [1.1, .9, 1.04, .032], [1.04, .9, 1.15, .03]]).map(m), .02), cone(m([1.05, .9, .73]), m([1.19, .905, .775]), .085, .02)));
    const pro = blend(.035, chest, rim);
    make('pronotum', mesh((x, y, z) => { const ax = Math.abs(x); return -smin(smin(-pro(x, y, z), .8 * (front(ax) - z), .035), .9 * (z - .05 - .06 * x * x), .05); }, [-1.34, .42, -.08], [1.34, 1.58, 1.52], h * .92), satin, (x, y, z) => {
      const ax = Math.abs(x), edge = step(.05, .015, front(ax) - z), g = grain(x, y, z);
      return mix(mix(mix(COL.coal, COL.steel, .09 + .05 * wave(x, z) + .2 * step(.8, 1.05, ax) * g ** 3), COL.amber, .6 * edge * step(.95, 1.1, y) * step(.95, .8, ax)), COL.black, .5 * step(.9, .7, y));
    }, body);

    // 頭: 前の中央が浅くへこみ、前の縁に低い三角の突起が2つ
    const box = slab(SKULL, .9, 2.6), plate = blend(.05, both(m => chain([[0, .97, 1.99, .08], [.2, .98, 2.03, .08], [.25, .99, 2.12, .032]].map(m), .03)), cone([-.36, .95, 1.96], [.36, .95, 1.96], .13, .13)), cheek = both(m => chain([[.97, .93, 1.98, .085], [1.05, .93, 1.85, .055], [1.07, .92, 1.72, .036]].map(m), .03));
    const socket = both(m => ell(m([.83, .98, 2.24]), [.2, .16, .19])); // 大アゴの付け根のくぼみ
    make('head_shell', mesh((x, y, z) => {
      const b = blend(.06, (X, Y, Z) => -smin(smin(-box(X, Y, Z), 2.09 - Z + .05 * X * X, .1), Z - 1.06, .06), cheek)(x, y, z);
      return smin(-smin(-b, socket(x, y, z), .06), plate(x, y, z), .05) + (y > 1 ? .05 * Math.exp(-((x / .52) ** 2) - ((z - 1.98 + .2 * x * x) / .15) ** 2) : 0);
    }, [-1.28, .42, .98], [1.28, 1.5, 2.34], h * .82), matte, (x, y, z) => {
      const g = grain(x, y, z);
      return mix(mix(COL.coal, COL.steel, .08 + .12 * Math.exp(-((x / .6) ** 2) - ((z - 1.95) / .16) ** 2) + .24 * g ** 6), COL.wine, .5 * Math.exp(-((Math.hypot(Math.abs(x) - .68, z - 2.1) / .14) ** 2)) + .5 * step(.8, .55, y) * step(1.6, 2.0, z));
    }, head, HEAD);

    const flat = .82, press = f => (x, y, z) => f(x, 1 + (y - 1) / flat, z) * flat, up = p => [p[0], 1 + (p[1] - 1) / flat, ...p.slice(2)]; // 大アゴの断面は、縦より横に広い
    const left = press(blend(.035, chain(smooth(JAWLINE.map(up)), .04), chain([[.88, .97, 2.32, .17], [.7, .94, 2.17, .14], [.52, .93, 2.09, .085], [.4, .93, 2.05, .055]].map(up), .04), chain(smooth(TOOTH.map(up)), .03), cone(up([.92, .93, 2.6]), up([.9, .93, 2.96]), .1, .05), cone(up([.9, .92, 3.36]), up([.79, .93, 3.385]), .05, .018)));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.28, .56, 1.72] : [-1.32, .56, 1.72], s > 0 ? [1.32, 1.42, 3.86] : [-.28, 1.42, 3.86], h * .66), shell, (x, y, z) => mix(mix(COL.coal, COL.steel, .07 + (1 - step(2.2, 2.7, z)) * (.06 + .2 * grain(x, y, z) ** 6)), COL.wine, .8 * (1 - step(.44, .64, x * s + .4 * (z - 2.1)))), k.jaws[n], mirror(JAW, s));
      eye(n, [1.02, .88, 1.66], .122);
      // 触角: 長い柄節の先で折れ、先端の4節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)], at = t => [1.66 + .52 * t, .96 + .08 * t, 2.32 + .66 * t]; // 折れた先
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m(at(.05 + i * .1)), [.03, .03, .034])), comb = [0, 1, 2, 3].map(i => { const [x, y, z] = at(.7 + i * .1); return cone(m([x, y, z]), m([x - .115 + i * .01, y + .01, z + .11]), .03, .024); });
      make('antenna_shell_' + n, mesh(blend(.018, chain(smooth([[1.0, .84, 2.0, .034], [1.32, .88, 2.16, .028], [1.65, .95, 2.31, .046]]).map(m)), ...beads, cone(m(at(0)), m(at(1)), .019, .026), ...comb), s > 0 ? [.86, .7, 1.86] : [-2.34, .7, 1.86], s > 0 ? [2.34, 1.2, 3.2] : [-.86, 1.2, 3.2], h * .48), shell, () => COL.coal, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.18, .72, 1.86, .034], [.27, .64, 1.99, .03], [.26, .6, 2.12, .036], [.19, .59, 2.22, .025]]).map(m)), s > 0 ? [.06, .46, 1.72] : [-.42, .46, 1.72], s > 0 ? [.42, .86, 2.34] : [-.06, .86, 2.34], h * .6), shell, () => COL.coal, head, HEAD);
    }

    // 毛: 口の橙色の房、頭と前胸の境目の短い毛、体の下側
    const brush = []; for (let i = 0; i < 170; i++) { const x = (rnd() - .5) * .3; brush.push([[x, .88 + rnd() * .07, 2.02 + rnd() * .08], [x * .4 + (rnd() - .5) * .06, -.01 - rnd() * .05, .07 + rnd() * .09], .008]); }
    hairs('mouth_brush', brush, head, HEAD);
    const ruff = []; for (let i = 0; i < 400; i++) { const x = (rnd() - .5) * 1.7, ax = Math.abs(x), top = .92 + .43 * (1 - (ax / 1.1) ** 2.5) ** .4; ruff.push([[x, top - .015, front(ax) - .02], [(rnd() - .5) * .03, .004, .04 + rnd() * .03], .006]); }
    hairs('collar_hair', ruff, body);
    const fringe = []; for (let i = 0; i < 420; i++) { const s = i & 1 ? 1 : -1, z = -.6 + rnd() * 1.4, y = .56 + rnd() * .16; let x = 1.25; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.03 + rnd() * .04), -.04 - rnd() * .05, (rnd() - .5) * .08], .006]); }
    hairs('body_fringe', fringe, body);
    legs({ femur: (y, t) => mix(COL.coal, COL.wine, .3 * (1 - step(.1, .3, t))), tibia: (y, t) => mix(COL.coal, COL.black, .3 + .6 * step(.8, 1, t)) });
    return k;
  }
  return { build, spec, JAWLINE, TOOTH, CHEST, SKULL, FRONT };
})();
if (typeof module !== 'undefined') module.exports = Okuwa3D;
