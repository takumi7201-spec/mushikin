// パラワンオオヒラタクワガタ(Dorcus titanus palawanicus)オスの3Dモデル。形はすべてコードで生成する。
// 真上から見た比率は、パラワン島の生体の写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約8.7cm)にする
const Palawan3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。太く、付け根からまっすぐ前へ出て、先だけ内へ曲がる。横から見るとゆるい弓なり
  const JAWLINE = [[.86, .97, 2.6, .25], [.88, .99, 2.85, .245], [1.0, 1.03, 3.08, .225], [1.08, 1.06, 3.38, .22], [1.12, 1.06, 3.68, .203], [1.155, 1.03, 3.95, .178], [1.165, .98, 4.2, .125], [1.09, .93, 4.43, .082], [.92, .88, 4.61, .048], [.7, .83, 4.765, .014]];
  // 内歯 [根元, 先, 根元の太さ]。付け根寄りの大きな1本と、先へ向かって並ぶ7本の小さな歯
  const TEETH = [[[.9, 1.03, 3.3], [.59, 1.05, 3.27], .17], ...[[3.5, .776], [3.62, .81], [3.74, .845], [3.86, .88], [3.98, .912], [4.105, .935], [4.24, .955]].map(([z, x], i) => [[x + .15, 1.05 - .012 * i, z - .03], [x + .012, 1.05 - .012 * i, z + .012], i === 6 ? .1 : .085])];
  // 前胸 [z, 横の半径, 上の半径, 下の半径]。四角く、後ろの両すみは丸い
  const CHEST = [[-.02, .72, .4, .3], [.1, .9, .44, .34], [.26, 1.07, .48, .37], [.42, 1.14, .5, .39], [.65, 1.19, .52, .4], [.98, 1.235, .52, .4], [1.31, 1.235, .49, .38], [1.48, 1.19, .45, .36], [1.62, 1.12, .4, .33]];
  const FRONT = [[0, 1.385], [.3, 1.35], [.6, 1.325], [.9, 1.39], [1.03, 1.5], [1.12, 1.62]]; // 前胸の前の縁 [|x|, z]。中央が少し前へ出て、両すみが頭を抱える
  // 頭 [z, 横の半径, 上の半径, 下の半径]。前胸とほぼ同じ幅の大きな箱
  const SKULL = [[1.1, .92, .4, .3], [1.35, 1.03, .45, .35], [1.65, 1.09, .47, .37], [1.95, 1.115, .45, .36], [2.25, 1.1, .39, .34], [2.5, 1.07, .31, .3], [2.7, 1.01, .22, .24], [2.8, .95, .16, .2]];
  const spec = {
    id: 'palawan', name: 'パラワンオオヒラタクワガタ', size: '大型のオス、全長約8.7cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab, scale: 1.27,
    view: { target: [0, .8, 1.1], dist: 15.5 }, page: { bg: '#62cbc3', ink: '#06282a', tab: '#41aea6', shade: '#0c3f42', sky: [.3, .34, .34] }, // 黒い体が映える、南の海の青緑
    shadow: [1.65, 3.2], ground: 5.2,
    HEAD: [0, .92, 1.35], HINGE: [.42, 1.36, .02], FEELER: [1.06, .84, 2.52], JAW: [.86, .97, 2.6],
    LEGS: [
      { id: 'fore', H: [.62, .62, 1.0], K: [1.6, 1.0, 1.36], A: [2.2, .28, 2.42], T: [2.86, .05, 3.2], claw: .26, shin: [.105, .115, .15, .175], spikes: [[.2, .03, .04], [.31, .04, .042], [.42, .05, .044], [.53, .055, .046], [.64, .065, .048], [.75, .075, .05], [.86, .09, .055], [1.0, .17, .07]], low: [[.4, .11], [.68, .13], [.97, .22]] },
      { id: 'mid', H: [.66, .55, .05], K: [1.74, 1.02, .1], A: [2.52, .28, -.48], T: [3.5, .05, -1.05], claw: .26, spikes: [[.62, .1, .05]], crown: true, low: [[.62, .14], [.97, .16]] },
      { id: 'hind', H: [.55, .55, -.75], K: [1.55, .98, -1.22], A: [2.18, .28, -2.24], T: [2.76, .05, -3.3], claw: .26, spikes: [[.64, .05, .04]], crown: true, low: [[.62, .11], [.97, .16]] },
    ],
    legSize: .9,
    wing: { w: 1.165, t: .54, ye: .88, z0: .06, len: 2.12, stria: .0006, outline: [.955, .2, 2.6, 2.5], crest: [.3, .88], grid: [90, 200] },
    colors: { black: '#0b0a0c', coal: '#0e0d11', ink: '#131319', steel: '#2b2d37', wine: '#2e0d08', amber: '#8a4a18', hair: '#94591f' }, finish: { roughness: .4, clearcoat: .6, clearcoatRoughness: .24 },
    parts: [
      { name: '大アゴ', note: '太く長い。先だけ内へ曲がる', on: 'jaw', p: [1.12, 1.24, 3.8], n: [.4, 1, 0] },
      { name: '大きな内歯', note: '付け根寄りに1本', on: 'jaw', p: [.64, 1.1, 3.27], n: [-.3, 1, 0] },
      { name: '小さな内歯', note: 'のこぎりの刃のように並ぶ', on: 'jaw', p: [.92, 1.08, 4.0], n: [-.4, 1, .1] },
      { name: '頭', note: '四角く大きい。細かいつぶで、つやが弱い', on: 'head', p: [-.3, 1.35, 2.1], n: [0, 1, .1] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [1.17, .9, 2.24], n: [1, 0, 0] },
      { name: '触角', note: '10節。折れた先に4枚の櫛', on: 'head', p: [2.44, 1.04, 3.44], n: [.3, .4, .4] },
      { name: '前胸背板', note: '頭と同じくらい幅が広い', on: 'body', p: [.5, 1.4, .7], n: [.1, 1, 0] },
      { name: '上翅', note: 'ほぼなめらかで黒い', on: 'body', p: [.6, 1.34, -.9], n: [.4, 1, 0] },
      { name: '前脚の脛節', note: '外側に小さな歯が並ぶ', on: 'fore_L.t', p: [0, .2, .8], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .5, -1.1], n: [0, -1, 0] },
    ],
  };
  const row = (T, z) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < z) i++; const a = T[i], b = T[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])); return a.map((v, j) => v + (b[j] - v) * t); };
  // z で切った角の丸い四角を前後につなぐ。平たい体の、上も下も平らで脇が立つ断面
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
    const satin = new THREE.MeshPhysicalMaterial({ name: 'satin', vertexColors: true, roughness: .46, clearcoat: .42, clearcoatRoughness: .3 }); // 前胸と上翅
    const matte = new THREE.MeshPhysicalMaterial({ name: 'matte', vertexColors: true, roughness: .56, clearcoat: .22, clearcoatRoughness: .42 }); // 頭: 細かいつぶでつやが弱い
    const wave = (x, z) => Math.sin(x * 5.3 + 2.1 * Math.sin(z * 2.7)) * Math.sin(z * 4.1 + 1.8 * Math.sin(x * 3.9)), grain = (x, y, z) => { const v = Math.sin(x * 1271.3 + y * 3117.7 + z * 747.1) * 43758.5; return v - Math.floor(v); };

    // 胸部下面と腹部。上翅と前胸の間には、細い首がのぞく
    const under = blend(.2, ell([0, .82, .25], [.98, .36, .95]), ell([0, .82, -.85], [1.03, .36, 1.14]), ell([0, .56, .35], [.5, .16, .7]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .1 * x * x, s = [-.62, -.88, -1.13, -1.38, -1.6].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return under(x, y, z) + (y < .86 ? .022 * s : 0);
    }, [-1.28, .2, -2.2], [1.28, 1.4, 1.4], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.ink, .5 + .4 * wave(x, z)), COL.wine, .35 * step(.86, .6, y) * step(-.2, .5, z)), body);

    elytra((ax, y, z) => {
      const u = clamp((.06 - z) / 2.12);
      return mix(mix(COL.coal, COL.steel, .1 + .07 * wave(ax, z) + .12 * step(.1, 0, u)), COL.black, .85 * Math.exp(-((ax / .03) ** 2)) + 1 - step(.02, .08, y - .88 + .1 * u));
    }, satin);
    scutellum({ z: .05, w: .19, len: .24, over: .012, fine: .42, outline: t => (1 - t) ** .75, ink: () => mix(COL.coal, COL.steel, .2), mat: satin });

    // 前胸: 側縁に細い縁取り
    const chest = slab(CHEST, .92, 2.5), rim = both(m => chain(smooth([[.93, .9, .13, .03], [1.1, .9, .34, .036], [1.2, .9, .68, .038], [1.24, .9, 1.02, .038], [1.235, .9, 1.32, .036], [1.17, .9, 1.52, .032]]).map(m), .02)), pro = blend(.04, chest, rim);
    make('pronotum', mesh((x, y, z) => { const ax = Math.abs(x); return -smin(smin(-pro(x, y, z), .8 * (front(ax) - z), .05), .9 * (z + .02 - .1 * x * x), .05); }, [-1.44, .42, -.12], [1.44, 1.54, 1.74], h * .95), satin, (x, y, z) => {
      const ax = Math.abs(x), edge = step(.05, .015, front(ax) - z), g = grain(x, y, z);
      return mix(mix(mix(COL.coal, COL.steel, .1 + .06 * wave(x, z) + .2 * step(.85, 1.1, ax) * g ** 3), COL.amber, .55 * edge * step(.95, 1.1, y) * step(1.0, .8, ax)), COL.black, .5 * step(.9, .7, y));
    }, body);

    // 頭: 箱の前に、2つのこぶを持つ板
    const box = slab(SKULL, .9, 2.7), plate = blend(.05, both(m => chain([[0, .97, 2.72, .1], [.24, .98, 2.76, .1], [.285, 1.0, 2.9, .045]].map(m), .03)), cone([-.2, .95, 2.62], [.2, .95, 2.62], .16, .16)), cheek = both(m => chain([[1.0, .95, 2.52, .1], [1.1, .93, 2.36, .07], [1.13, .92, 2.2, .045]].map(m), .03));
    const socket = both(m => ell(m([.84, .98, 2.86]), [.2, .16, .2])); // 大アゴの付け根のくぼみ
    make('head_shell', mesh((x, y, z) => { const b = blend(.06, (X, Y, Z) => -smin(smin(-box(X, Y, Z), 2.7 - Z + .05 * X * X, .1), Z - 1.08, .06), cheek)(x, y, z); return smin(-smin(-b, socket(x, y, z), .06), plate(x, y, z), .05) + (y > 1 ? .018 * Math.exp(-(((Math.abs(x) - .5) / .26) ** 2) - ((z - 2.42) / .16) ** 2) : 0); }, [-1.34, .42, 1.0], [1.34, 1.5, 3.02], h * .85), matte, (x, y, z) => {
      const g = grain(x, y, z), dull = step(1.7, 2.1, z + .35 * Math.abs(x));
      return mix(mix(COL.coal, COL.steel, .08 + dull * (.1 + .3 * g ** 6)), COL.wine, .6 * Math.exp(-((Math.hypot(Math.abs(x) - .72, z - 2.74) / .16) ** 2)) + .5 * step(.8, .55, y) * step(2.2, 2.6, z));
    }, head, HEAD);

    const flat = .76, press = f => (x, y, z) => f(x, 1 + (y - 1) / flat, z) * flat, up = p => [p[0], 1 + (p[1] - 1) / flat, ...p.slice(2)]; // 大アゴの断面は、縦より横に広い
    const left = press(blend(.04, chain(smooth(JAWLINE.map(up)), .04), chain([[.96, .98, 2.96, .2], [.76, .96, 2.8, .18], [.56, .95, 2.71, .13], [.4, .94, 2.67, .07]].map(up), .04), ...TEETH.map(([a, b, r]) => cone(up(a), up(b), r, r > .12 ? .016 : .028))));
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.26, .56, 2.27] : [-1.5, .56, 2.27], s > 0 ? [1.5, 1.42, 4.86] : [-.26, 1.42, 4.86], h * .7), shell, (x, y, z) => mix(mix(COL.coal, COL.steel, .06 + (1 - step(3.0, 3.6, z)) * (.08 + .3 * grain(x, y, z) ** 6)), COL.wine, .8 * (1 - step(.5, .72, x * s + .4 * (z - 2.7)))), k.jaws[n], mirror(JAW, s));
      eye(n, [1.07, .88, 2.2], .13);
      // 触角: 長い柄節の先で折れ、先端の4節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)], at = t => [1.86 + .6 * t, .96 + .1 * t, 2.82 + .74 * t]; // 折れた先
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m(at(.05 + i * .1)), [.032, .032, .036])), comb = [0, 1, 2, 3].map(i => { const [x, y, z] = at(.7 + i * .1); return cone(m([x, y, z]), m([x - .13 + i * .012, y + .01, z + .13]), .032, .026); });
      make('antenna_shell_' + n, mesh(blend(.018, chain(smooth([[1.06, .84, 2.52, .036], [1.44, .88, 2.66, .03], [1.85, .95, 2.8, .05]]).map(m)), ...beads, cone(m(at(0)), m(at(1)), .02, .028), ...comb), s > 0 ? [.92, .7, 2.38] : [-2.62, .7, 2.38], s > 0 ? [2.62, 1.22, 3.82] : [-.92, 1.22, 3.82], h * .48), shell, () => COL.coal, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.2, .72, 2.46, .036], [.29, .64, 2.6, .032], [.28, .6, 2.74, .038], [.2, .59, 2.84, .027]]).map(m)), s > 0 ? [.08, .46, 2.32] : [-.44, .46, 2.32], s > 0 ? [.44, .86, 2.96] : [-.08, .86, 2.96], h * .6), shell, () => COL.coal, head, HEAD);
    }

    // 毛: 口の橙色の房、頭と前胸の境目の短い毛、体の下側
    const brush = []; for (let i = 0; i < 150; i++) { const x = (rnd() - .5) * .34; brush.push([[x, .9 + rnd() * .07, 2.7 + rnd() * .12], [x * .3 + (rnd() - .5) * .06, -.02 - rnd() * .05, .1 + rnd() * .1], .008]); }
    hairs('mouth_brush', brush, head, HEAD);
    const ruff = []; for (let i = 0; i < 420; i++) { const x = (rnd() - .5) * 1.9, ax = Math.abs(x), top = .92 + .45 * (1 - (ax / 1.2) ** 2.5) ** .4; ruff.push([[x, top - .015, front(ax) - .02], [(rnd() - .5) * .03, .004, .045 + rnd() * .035], .006]); }
    hairs('collar_hair', ruff, body);
    const fringe = []; for (let i = 0; i < 420; i++) { const s = i & 1 ? 1 : -1, z = -.4 + rnd() * 1.4, y = .56 + rnd() * .16; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.03 + rnd() * .04), -.04 - rnd() * .05, (rnd() - .5) * .08], .006]); }
    hairs('body_fringe', fringe, body);
    legs({ femur: (y, t) => mix(COL.coal, COL.wine, .3 * (1 - step(.1, .3, t))), tibia: (y, t) => mix(COL.coal, COL.black, .3 + .6 * step(.8, 1, t)) });
    return k;
  }
  return { build, spec, JAWLINE, TEETH, CHEST, SKULL, FRONT };
})();
if (typeof module !== 'undefined') module.exports = Palawan3D;
