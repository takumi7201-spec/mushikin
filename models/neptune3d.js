// ネプチューンオオカブト(Dynastes neptunus)オスの3Dモデル。形はすべてコードで生成する。
// 寸法は標本画像(真上・真横)と生体の写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約13.5cm)にする
const Neptune3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, blend, both, smooth, sliced, tube, mesh, SIDES } = Kit;
  // 角の中心線 [x, y, z, 縦の半径, 横の半径]。胸角は弓なりに高く上がって先が下がり、頭角は水平に出てから上へ反る。2本で輪を描く
  const BACKHORN = [[0, 1.86, .85, .42, .34], [0, 2.08, 1.12, .36, .29], [0, 2.27, 1.38, .285, .228], [0, 2.44, 1.65, .218, .188], [0, 2.59, 1.95, .17, .163], [0, 2.715, 2.3, .137, .148], [0, 2.8, 2.7, .117, .138], [0, 2.83, 3.1, .104, .13], [0, 2.81, 3.5, .095, .123], [0, 2.76, 3.92, .09, .116], [0, 2.67, 4.35, .082, .106], [0, 2.555, 4.74, .071, .091], [0, 2.42, 5.07, .057, .071], [0, 2.27, 5.34, .041, .051], [0, 2.14, 5.52, .024, .03], [0, 2.07, 5.6, .01, .012]];
  const HEADHORN = [[0, 1.08, 1.66, .19, .18], [0, 1.02, 1.95, .172, .15], [0, .945, 2.25, .15, .127], [0, .865, 2.65, .135, .114], [0, .81, 3.05, .126, .105], [0, .8, 3.4, .118, .099], [0, .85, 3.75, .109, .093], [0, .965, 4.08, .099, .085], [0, 1.135, 4.37, .088, .077], [0, 1.345, 4.62, .076, .067], [0, 1.59, 4.84, .061, .054], [0, 1.83, 5.0, .043, .039], [0, 2.02, 5.09, .018, .018]];
  // 前胸の両脇の角
  const SIDEHORN = [[.52, 1.38, 1.1, .21], [.485, 1.41, 1.38, .155], [.445, 1.45, 1.66, .118], [.41, 1.485, 1.92, .09], [.375, 1.505, 2.15, .064], [.342, 1.495, 2.34, .038], [.32, 1.465, 2.46, .013]];
  // 頭角の内側の歯。[曲線の上の位置(点の番号), 高さ, 太さ]。根元寄りの1本が大きく、先へ小さな歯が続く
  const TEETH = [[5.05, .2, .062], [5.75, .075, .04], [6.15, .07, .038], [6.55, .06, .036], [7.3, .04, .032], [7.85, .04, .03], [8.4, .038, .028], [8.95, .034, .026], [9.5, .03, .023]];
  // 前胸背板の輪切り [z, 中心の高さ, 上の半径, 横の半径, 下の半径]
  const CHEST = [[.18, 1.5, .58, .88, .6], [.42, 1.5, .65, .945, .67], [.68, 1.49, .68, .915, .71], [.92, 1.475, .68, .82, .72], [1.14, 1.45, .63, .7, .7], [1.36, 1.42, .53, .575, .62], [1.56, 1.38, .4, .47, .48]];
  const spec = {
    id: 'neptune', name: 'ネプチューンオオカブト', size: 'オス、角の先から腹端まで約13.5cm', liftName: '角ではさんで振り回す', liftTime: 3, scale: 1.6,
    view: { target: [0, 1.75, 1.3], dist: 19.5 }, shadow: [1.6, 3], ground: 6.2,
    page: { bg: '#b9c56e', ink: '#1c2408', tab: '#9caa50', shade: '#2b3610', sky: [.3, .36, .3], lamps: [[-4, 9, 3, 7, .1, 5, 9], [9, 4, -3, .1, 5, 6, 4], [0, 3, 10, 8, 3, .1, 2], [0, -6, 0, 20, .1, 20, .7]] }, // アンデスの山の苔
    HEAD: [0, 1.05, 1.5], HINGE: [.42, 2.0, .28], FEELER: [.24, .86, 1.92],
    LEGS: [
      { id: 'fore', H: [.48, .9, 1.05], K: [1.28, 1.2, 1.5], A: [1.95, .28, 2.05], T: [2.62, .05, 2.75], air: [[1.75, .8, 2.7], [2.35, .4, 3.45]], shin: [.095, .1, .13, .16], spikes: [[.5, .13, .06], [.74, .18, .062], [.97, .23, .07]], low: [[.5, .15], [.74, .2], [.97, .25]], tarsus: [0, .145, .29, .435, .58, .8], club: 1.6 },
      { id: 'mid', H: [.6, .7, 0], K: [1.62, 1.08, .15], A: [2.42, .28, -.2], T: [3.28, .05, -.7], air: [[2.5, .95, .5], [3.4, .55, .95]], shin: [.09, .1, .125, .17], spikes: [[.45, .1, .06], [.72, .12, .06]], crown: true, low: [[.5, .14], [.97, .22]] },
      { id: 'hind', H: [.55, .7, -.65], K: [1.52, 1.08, -1.2], A: [2.2, .28, -2.15], T: [2.78, .05, -3.12], shin: [.09, .1, .13, .18], spikes: [[.45, .1, .06], [.72, .12, .06]], crown: true, low: [[.5, .14], [.97, .22]] },
    ],
    legSize: .93, wing: { w: 1.25, t: 1.34, ye: 1.04, z0: .36, len: 3.18, stria: .0004, outline: [.84, .47, 2.6, 2.1], grid: [120, 170] },
    colors: { black: '#0b0a0b', deep: '#1f1a1b', wine: '#2c0a10', plum: '#12080a', hair: '#a8763a', brush: '#a9511c', gap: '#7a4a18' },
    finish: { roughness: .3, clearcoat: 1, clearcoatRoughness: .12 },
    parts: [
      { name: '胸角', note: '細長く、弓なりに前へ伸びて先が下がる', on: 'body', p: [0, 2.9, 3.4], n: [0, 0, 0] },
      { name: '胸角の毛', note: '下側に、だいだい色の毛がブラシのように並ぶ', on: 'body', p: [0, 2.66, 3.9], n: [0, -.1, 0] },
      { name: '両脇の角', note: '前胸から前へ1対。ヘラクレスにはない', on: 'body', p: [.42, 1.56, 1.95], n: [.6, .2, .2] },
      { name: '頭角', note: '体に対してとても長い。上へ反り、内側に歯が並ぶ', on: 'head', p: [0, .72, 3.4], n: [0, 0, 0] },
      { name: '頭角の歯', note: '大きな1本の先に、小さな歯が続く', on: 'head', p: [0, 1.08, 3.38], n: [0, .3, 0] },
      { name: '前胸背板', note: '黒くつややか。両脇に細かな点', on: 'body', p: [.62, 2.0, .7], n: [.4, 1, 0] },
      { name: '上翅', note: 'なめらかで黒い。強い光では赤みがさす', on: 'body', p: [.75, 2.15, -1.1], n: [.5, 1, 0] },
      { name: '符節', note: '近い種より短く、前脚の先の節は太い', on: 'fore_L.r', p: [0, .06, .6], n: [.5, .6, .2] },
      { name: '腹の毛', note: '上翅の縁の下から、黄褐色の毛がはみ出す', on: 'body', p: [.75, .95, -2.2], n: [.4, 0, -.6] },
    ],
  };
  // 角を開いて差し込み、2本ではさんで体を起こし、左右に2回振ってから下ろす
  spec.lift = (t, ease) => {
    const open = ease(t / .12) - ease((t - .18) / .08), grip = ease((t - .18) / .08) - ease((t - .8) / .05), up = ease((t - .3) / .16) - ease((t - .74) / .1), q = clamp((t - .44) / .3), sway = Math.sin(q * Math.PI * 4) * Math.sin(q * Math.PI);
    return { nod: .2 * open - .03 * grip, pitch: -.1 * open - .62 * up, y: .62 * up * up, roll: .26 * sway * up, air: ease((t - .31) / .13) - ease((t - .745) / .09) };
  };

  const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const dots = (x, z, n, r) => { x *= n; z *= n; const i = Math.floor(x), k = Math.floor(z); let best = 9; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) best = Math.min(best, (x - i - a - .5 - .7 * (hash(i + a, k + c) - .5)) ** 2 + (z - k - c - .5 - .7 * (hash(k + c, i + a) - .5)) ** 2); return 1 - step(r * .4, r, Math.sqrt(best)); };
  const slab = sliced(CHEST.map(([z, c, up, u, low]) => [z, c, up, low, u])), backTube = tube(BACKHORN), sides = both(m => tube(SIDEHORN.map(m)));
  const corner = both(m => cone(m([.42, 1.1, 1.05]), m([.36, .99, 1.42]), .2, .1)); // 前胸の前のかど。目のすぐ後ろまで回り込む
  // 前胸の前の面は切り立ち、少しえぐれる。その上に胸角、両脇に短い角が立つ
  const chest = (x, y, z) => -smin(-slab(x, y, z), 1.46 - .12 * Math.exp(-((x / .3) ** 2)) - z, .16);
  const thorax = (x, y, z) => {
    let d = z < 2 ? smin(chest(x, y, z), backTube(x, y, z), .22) : backTube(x, y, z);
    if (z < 2.8 && y < 1.95) d = smin(d, sides(x, y, z), .1); if (z < 1.7 && y < 1.5) d = smin(d, corner(x, y, z), .1);
    return d;
  };
  // 頭角の歯: 曲線の上の点から、上側(輪の内側)へ立てる
  const fangs = TEETH.map(([at, high, r]) => {
    const i = Math.floor(at), t = at - i, a = HEADHORN[i], b = HEADHORN[i + 1], p = a.map((v, j) => v + (b[j] - v) * t), l = Math.hypot(b[1] - a[1], b[2] - a[2]), n = [0, (b[2] - a[2]) / l, -(b[1] - a[1]) / l];
    return [[0, p[1] + n[1] * p[3] * .5, p[2] + n[2] * p[3] * .5], [0, p[1] + n[1] * (p[3] + high), p[2] + n[2] * (p[3] + high)], r];
  });

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, face, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD } = spec, fine = Math.min(h * .6, .027);

    // 胸部下面と腹部。前胸と上翅の間は毛の生えた首になる
    const under = blend(.25, ell([0, 1.0, -.05], [1.02, .5, .85]), ell([0, 1.0, -1.36], [1.1, .52, 1.44]), ell([0, .72, .15], [.62, .24, .75])), neck = ell([0, 1.28, .36], [.82, .82, .3]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.88, -1.21, -1.54, -1.86, -2.17].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.05 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.3, .3, -3.0], [1.3, 2.3, 1.1], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.deep, .6 * Math.abs(Math.sin(x * 31 + z * 23))), COL.gap, step(-.05, .15, z) * step(1.2, 1.5, y)), body);

    // 上翅: なめらかな黒。まん中に、光が透けたような深い赤がさす
    elytra((ax, y, z) => { const u = clamp((.36 - z) / 3.18), glow = step(.12, .5, ax) * (1 - step(.85, 1.2, ax)) * step(.04, .25, u) * (1 - step(.72, .97, u)); return mix(mix(COL.black, COL.plum, .8), COL.wine, .62 * glow); });
    scutellum({ z: .36, over: .02, w: .22, len: .42, fine: .4, outline: t => (1 - t) ** 1.25, ink: () => COL.black });

    // 前胸背板と角。胸角の先の方だけ細かい目で作り、重なる区間を内側に隠す
    const pits = (x, y, z) => dots(z, y * .9 + Math.abs(x) * .5, 17, .34) * step(.62, .8, Math.abs(x)) * step(.95, 1.1, y) * (1 - step(1.55, 1.85, y));
    make('pronotum', mesh((x, y, z) => -smin(-thorax(x, y, z) - .03 * step(2.62, 2.68, z) - .0035 * pits(x, y, z), Math.min(z - .16, 2.76 - z), .02), [-1.12, .55, .04], [1.12, 3.05, 2.88], h * .72), shell, (x, y, z) => mix(COL.black, COL.deep, .9 * pits(x, y, z) + .3 * step(.5, .9, Math.abs(x))), body);
    make('pronotal_horn', mesh((x, y, z) => Math.max(backTube(x, y, z) + .03 * (1 - step(2.5, 2.55, z)), 2.52 - z), [-.28, 1.9, 2.42], [.28, 3.06, 5.74], fine), shell, () => COL.black, body);
    // 胸角の下側の、だいだい色のブラシ
    const q = smooth(BACKHORN, 12), fur = [];
    for (let i = 0; i < 3000; i++) {
      const j = Math.floor(12 * (3.1 + 9.2 * rnd())), [, y, z, v, u] = q[j], b = q[j + 1], l = Math.hypot(b[1] - y, b[2] - z), n = [-(b[2] - z) / l, (b[1] - y) / l], a = (rnd() - .5) * 1.5, c = Math.cos(a) * .92, e = (.075 + rnd() * .07) * (1 - .35 * step(9, 12.3, j / 12));
      fur.push([[Math.sin(a) * u * .92, y + n[0] * v * c, z + n[1] * v * c], [Math.sin(a) * .03, n[0] * e, n[1] * e + (rnd() - .5) * .04], .008]);
    }
    hairs('horn_hair', fur, body, undefined, COL.brush);

    // 頭と頭角
    const skull = blend(.1, ell([0, .98, 1.7], [.36, .27, .4]), ell([0, .84, 1.95], [.23, .13, .2]), both(m => cone(m([.07, .78, 2.08]), m([.09, .75, 2.17]), .06, .025)), cone([0, 1.05, 1.7], [0, 1.02, 2.0], .2, .17));
    make('head_shell', mesh(skull, [-.52, .55, 1.15], [.52, 1.45, 2.35], h * .75), shell, () => COL.black, head, HEAD);
    make('cephalic_horn', mesh(blend(.04, tube(HEADHORN), ...fangs.map(([a, b, r]) => cone(a, b, r, .014))), [-.28, .58, 1.4], [.28, 2.06, 5.16], fine), shell, () => COL.black, head, HEAD);
    face(fine);

    // 毛: 口、頭と前胸のすき間、前胸と上翅の間、前胸の縁の下、腹の縁
    const mouth = []; for (let i = 0; i < 260; i++) mouth.push([[(rnd() - .5) * .4, .74 + rnd() * .06, 1.85 + rnd() * .24], [(rnd() - .5) * .1, -.07 - rnd() * .08, .05 + rnd() * .08], .007]);
    hairs('mouth_brush', mouth, head, HEAD);
    const onFront = (x, y, from, to) => { let z = from; for (let j = 0, d = 1; j < 90 && z > to && (d = thorax(x, y, z)) > .004; j++) z -= Math.max(.004, d * .6); return z - .02; };
    const ruff = []; for (let i = 0; i < 1300; i++) { const a = (rnd() - .5) * 2.9, e = rnd(), x = Math.sin(a) * (.3 + .1 * e), y = 1.05 + Math.cos(a) * (.22 + .24 * e), l = .12 + rnd() * .13; ruff.push([[x, y, onFront(x, y, 2.3, 1.1)], [Math.sin(a) * .3 * l + (rnd() - .5) * .1, (.1 - .5 * e) * l + (rnd() - .5) * .09, l], .008]); }
    hairs('head_ruff', ruff.slice(0, 750), body); hairs('head_ruff_dark', ruff.slice(750), body, undefined, COL.gap);
    const collar = []; for (let i = 0; i < 1000; i++) { const a = (rnd() - .5) * 3.2, z = .33 + rnd() * .14, r = Math.sqrt(1 - ((z - .36) / .3) ** 2); collar.push([[Math.sin(a) * .82 * r, 1.28 + Math.cos(a) * .82 * r, z], [Math.sin(a) * .05 + (rnd() - .5) * .06, .02 + Math.cos(a) * .035, -.04 - rnd() * .07], .009]); }
    hairs('collar_hair', collar, body);
    const fringe = []; for (let i = 0; i < 2700; i++) {
      const s = i & 1 ? 1 : -1;
      if (i < 900) { const z = .3 + rnd() * 1.1, y = 1.0 + rnd() * .25 - .16 * z; let x = 1.35; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, slab(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.04 + rnd() * .06), -.13 - rnd() * .14, (rnd() - .5) * .1], .009]); }
      else { const a = 1.5 * (rnd() * 2 - 1), y = .76 + rnd() * .32, dx = Math.sin(a), dz = -Math.cos(a) * .9; let r = 3; for (let j = 0; j < 70 && r > .1; j++) r -= Math.max(.004, under(dx * r, y, -1.1 + dz * r) * .8); const e = .17 + rnd() * .2 + .12 * Math.max(0, Math.cos(a)) ** 6; fringe.push([[dx * r, y, -1.1 + dz * r], [dx * e, -.06 - rnd() * .1, dz * e], .011]); }
    }
    hairs('body_fringe', fringe, body);

    legs({ femur: () => COL.black, tibia: () => COL.black });
    return k;
  }
  return { build, spec, BACKHORN, HEADHORN, SIDEHORN, TEETH: fangs, CHEST };
})();
if (typeof module !== 'undefined') module.exports = Neptune3D;
