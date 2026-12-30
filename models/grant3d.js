// グラントシロカブト(Dynastes grantii)オスの3Dモデル。形はすべてコードで生成する。
// 寸法は標本(真上、目盛つき)と生体(真横)の写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約7cm)にする
const Grant3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, blend, both, smooth, sliced, tube, mesh, SIDES } = Kit;
  // 角の中心線 [x, y, z, 縦の半径, 横の半径]。胸角は細く、前へまっすぐ伸びて、先の3分の1で下へ曲がる
  const BACKHORN = [[0, 1.84, 1.6, .29, .29], [0, 1.9, 1.84, .2, .205], [0, 1.94, 2.08, .15, .158], [0, 1.975, 2.35, .123, .132], [0, 1.985, 2.65, .104, .118], [0, 1.955, 2.95, .093, .11], [0, 1.88, 3.22, .083, .102], [0, 1.765, 3.46, .07, .092], [0, 1.63, 3.65, .055, .082], [0, 1.52, 3.76, .038, .07], [0, 1.46, 3.81, .018, .03]];
  const HEADHORN = [[0, .98, 1.36, .15, .15], [0, .94, 1.6, .145, .135], [0, .915, 1.85, .12, .115], [0, .915, 2.1, .105, .1], [0, .95, 2.35, .098, .092], [0, 1.03, 2.58, .09, .085], [0, 1.16, 2.78, .08, .076], [0, 1.33, 2.93, .062, .062], [0, 1.5, 3.02, .042, .042], [0, 1.62, 3.05, .015, .015]];
  const TOOTH = [[0, 1.2, 2.8], [0, 1.44, 2.76], .062];                                   // 頭角の先の近くの、上向きの歯 [付け根, 先, 太さ]
  const FANG = [[.17, 1.66, 1.62], [.29, 1.57, 1.77], .075], FORK = [[.03, 1.55, 3.71], [.125, 1.43, 3.87], .046]; // 胸角の付け根の1対の突起と、先の二又
  // 前胸背板の輪切り [z, 中心の高さ, 縦の半径, 横の半径, 下側の縦の半径]。前へすぼまり、そのまま胸角になる
  const CHEST = [[.2, 1.47, .57, .87, .62], [.42, 1.465, .625, .935, .7], [.62, 1.46, .645, .9, .75], [.87, 1.465, .64, .745, .78], [1.1, 1.5, .605, .565, .77], [1.3, 1.585, .515, .43, .74], [1.48, 1.71, .385, .34, .5], [1.66, 1.83, .27, .265, .28], [1.84, 1.9, .2, .205], [2.08, 1.94, .15, .158], [2.35, 1.975, .123, .132]];
  const spec = {
    id: 'grant', name: 'グラントシロカブト', size: 'オス、角の先から腹端まで約7cm', liftName: '角ではさみ上げる', liftTime: 2.6, scale: 1.06,
    view: { target: [0, 1.5, .6], dist: 16 }, shadow: [1.5, 2.5], ground: 5.6,
    page: { bg: '#e0a184', ink: '#32130a', tab: '#cb8262', shade: '#4a1c10', sky: [.42, .3, .24], lamps: [[-4, 9, 3, 7, .1, 5, 8], [9, 4, -3, .1, 5, 6, 4], [0, 3, 10, 8, 3, .1, 2], [0, -6, 0, 20, .1, 20, .8]] }, // 赤い岩の高原
    HEAD: [0, .98, 1.2], HINGE: [.42, 2.0, .28], FEELER: [.23, .78, 1.6],
    LEGS: [
      { id: 'fore', H: [.46, .82, .85], K: [1.14, 1.06, 1.05], A: [1.62, .28, 1.45], T: [2.28, .05, 2.2], air: [[1.55, .8, 1.9], [2.15, .4, 2.75]], shin: [.085, .09, .125, .15], spikes: [[.45, .13, .055], [.72, .17, .06], [.96, .2, .065]], low: [[.45, .14], [.72, .18], [.96, .22]] },
      { id: 'mid', H: [.6, .7, -.08], K: [1.5, 1.05, -.12], A: [2.18, .28, -.55], T: [3.08, .05, -1.15], air: [[2.3, .95, .1], [3.2, .55, .5]], shin: [.08, .09, .115, .16], spikes: [[.45, .1, .055], [.72, .12, .055]], crown: true, low: [[.5, .13], [.97, .2]] },
      { id: 'hind', H: [.55, .7, -.72], K: [1.45, 1.02, -1.35], A: [2.05, .28, -2.32], T: [2.8, .05, -3.35], shin: [.08, .09, .12, .165], spikes: [[.45, .1, .055], [.72, .12, .055]], crown: true, low: [[.5, .13], [.97, .2]] },
    ],
    legSize: .86, wing: { w: 1.25, t: 1.3, ye: 1.04, z0: .36, len: 3.1, stria: .0004, outline: [.82, .5, 3, 2.25], grid: [140, 220] },
    colors: { black: '#0d0b0b', deep: '#1d1715', white: '#d6d5c2', milk: '#e6e5d8', stone: '#a3a28c', moss: '#b9beaa', brown: '#351409', ring: '#a87c46', gap: '#8a6a34', hair: '#d8c294', wool: '#7a5a34', gold: '#e08a24', straw: '#c79a56' },
    finish: { roughness: .34, clearcoat: .75, clearcoatRoughness: .2 },
    parts: [
      { name: '胸角', note: '細く長く、先が下へ曲がって小さく二又になる', on: 'body', p: [0, 2.05, 2.9], n: [0, 0, 0] },
      { name: '胸角の毛', note: '下側に、だいだい色の毛が並ぶ', on: 'body', p: [0, 1.8, 3.1], n: [0, -.1, 0] },
      { name: '付け根の突起', note: '左右に1対。近い種より短い', on: 'body', p: [.27, 1.6, 1.75], n: [.6, -.3, .3] },
      { name: '頭角', note: '上へ反り、先の近くに歯が1つ', on: 'head', p: [0, .92, 2.2], n: [0, 0, 0] },
      { name: '前胸背板', note: '白く、前の縁から黒くなる', on: 'body', p: [.6, 1.9, .7], n: [.4, 1, 0] },
      { name: '上翅', note: '灰色がかった白に、不ぞろいな黒い斑点', on: 'body', p: [.75, 2.1, -1.1], n: [.5, 1, 0] },
      { name: '小楯板', note: '黒い三角', on: 'body', p: [0, 2.28, .2], n: [0, 1, 0] },
      { name: '前脚の脛節', note: '黒く光り、外側に3本の歯', on: 'fore_L.t', p: [0, .1, .5], n: [.5, .5, .3] },
      { name: '腹の毛', note: '上翅の縁の下から、淡い色の毛がはみ出す', on: 'body', p: [.75, .98, -2.15], n: [.4, 0, -.6] },
    ],
  };
  // 角を開いて差し込み、はさんで素早くはね上げる。ヘラクレスほど立ち上がらず、前脚だけが浮く
  spec.lift = (t, ease) => {
    const open = ease(t / .13) - ease((t - .19) / .07), grip = ease((t - .19) / .07) - ease((t - .76) / .06), up = ease((t - .32) / .13) - ease((t - .7) / .14), bob = Math.sin(Math.min(1, Math.max(0, (t - .45) / .22)) * Math.PI * 3) * .035;
    return { nod: .26 * open - .1 * grip, pitch: .05 * open - (.5 + bob) * up, y: .42 * up * up - .03 * open, air: ease((t - .33) / .12) - ease((t - .71) / .12) };
  };

  const chest = sliced(CHEST.map(([z, c, v, u, low = v]) => [z, c, v, low, u]));
  const backTube = tube(BACKHORN), fangs = both(m => cone(m(FANG[0]), m(FANG[1]), FANG[2], .02)), fork = both(m => cone(m(FORK[0]), m(FORK[1]), FORK[2], .016));
  const corner = both(m => cone(m([.4, 1.08, .95]), m([.33, .96, 1.2]), .17, .09)); // 前胸の前のかど。目のすぐ後ろまで回り込む
  const thorax = (x, y, z) => { // 前胸は輪切り、角は管。重なる区間でなめらかに乗り換える
    const w = step(1.72, 2.1, z), d = (w < 1 ? chest(x, y, z) * (1 - w) : 0) + (w > 0 ? backTube(x, y, z) * w : 0);
    return z > 3.3 ? smin(d, fork(x, y, z), .035) : z > 1.4 && z < 2.1 ? smin(d, fangs(x, y, z), .05) : z < 1.4 && y < 1.5 ? smin(d, corner(x, y, z), .08) : d;
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, face, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD } = spec, fine = Math.min(h * .6, .025);

    // 胸部下面と腹部。前胸と上翅の間は、黄褐色の毛が生えた首になる
    const under = blend(.25, ell([0, 1.0, -.05], [1.0, .5, .85]), ell([0, 1.0, -1.32], [1.08, .52, 1.38]), ell([0, .72, .1], [.6, .24, .75])), neck = ell([0, 1.26, .36], [.8, .78, .3]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.9, -1.24, -1.58, -1.92, -2.24].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.05 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.3, .3, -2.9], [1.3, 2.3, 1.1], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.deep, .6 * Math.abs(Math.sin(x * 31 + z * 23))), COL.gap, step(-.05, .15, z) * step(1.2, 1.5, y)), body);

    // 上翅: 灰色がかった白。大小の斑点は左右で違い、いくつかは輪の形になる。合わせ目と縁は黒い
    const blots = Object.fromEntries(SIDES.map(([s]) => {
      const hub = Array.from({ length: 11 }, () => [.3 + rnd() * 1.55, .05 - rnd() * 2.7]); // 斑点は、いくつかの集まりに寄る
      return [s, Array.from({ length: 74 }, (_, i) => { const big = rnd() < .24, c = hub[i % hub.length], near = i % 5 < 3; return [Math.max(.17, near ? c[0] + (rnd() - .5) * .5 : .18 + rnd() * 1.8), near ? c[1] + (rnd() - .5) * .42 : .1 - rnd() * 2.8, big ? .058 + rnd() * .042 : .022 + rnd() * .022, 1 + rnd() * .35, rnd() * 3.14, big && rnd() < .28]; })];
    }));
    const blot = (x, z, s) => blots[s].reduce((m, [a, b, r, l, q, ring]) => { // [黒の濃さ, 輪の茶色の濃さ]
      const X = x - a, Z = z - b; if (Math.abs(X) > .18 || Math.abs(Z) > .18) return m; const c = Math.cos(q), i = Math.sin(q), u = X * c + Z * i, v = Z * c - X * i, d = Math.hypot(u / l, v) / r * (1 + .1 * Math.sin(5 * Math.atan2(v, u) + q * 9)), on = 1 - step(.84, 1.06, d);
      return ring ? [Math.max(m[0], on * step(.5, .68, d), 1 - step(.12, .28, d)), Math.max(m[1], on)] : [Math.max(m[0], on), Math.max(m[1], .8 * (1 - step(1.0, 1.34, d)))];
    }, [0, 0]);
    elytra((ax, y, z, s) => {
      const arc = 1.45 * Math.atan2(ax / 1.25, Math.max(.001, (y - 1) / 1.3)), u = clamp((.36 - z) / 3.1); // 会合線から曲面に沿って測った距離
      const mottled = .5 + .5 * Math.sin(ax * 7.3 + 2.1 * Math.sin(z * 3.1 + s)) * Math.sin(z * 4.7 + 1.7 * Math.sin(ax * 5.2)), line = .03 + .022 * (1 - step(0, .3, u));
      const base = mix(mix(mix(COL.white, COL.milk, .55 * mottled), COL.moss, .3 * step(.5, 1.2, ax)), COL.stone, .5 * step(.86, 1, u) + .4 * (1 - step(0, .05, u))), [dark, warm] = blot(arc, z, s), front = 1 - step(.006, .014, u);
      return mix(mix(base, COL.ring, .7 * warm), dark > .01 ? mix(COL.brown, COL.black, .35) : COL.black, clamp(dark + front + 1 - step(line, line + .03, ax) + 1 - step(.015, .05, y - 1.04 + .1 * u)));
    });
    scutellum({ z: .36, over: .02, w: .22, len: .42, fine: .4, outline: t => (1 - t) ** 1.25, ink: () => COL.black });

    // 前胸背板と胸角。白い殻が、角の付け根と前の縁で黒くなる。背のまん中は黒が後ろへとがって入る
    const veil = (x, y, z) => { const ax = Math.abs(x), top = step(1.5, 1.95, y), edge = 1.42 - .16 * (1 - step(1.0, 1.3, y)) + .5 * top - .5 * ax * top + .28 * Math.exp(-((ax / .05) ** 2)) * -top; return step(edge - .16, edge + .12, z + .03 * Math.sin(x * 23 + y * 17) + .02 * Math.sin(y * 41)); };
    const paint = (x, y, z) => {
      const ax = Math.abs(x), smudge = step(.25, .95, Math.sin(x * 5.3 + 2.1 * Math.sin(z * 7.1)) * Math.sin(z * 6.7 + 1.9 * Math.sin(y * 5 + x * 4))), rear = 1 - step(.385, .43, z), low = 1 - step(.84, 1.0, y);
      return mix(mix(mix(COL.white, COL.milk, .5 + .4 * Math.sin(x * 4 + z * 3)), COL.moss, .5 * step(.5, 1, ax) + .25 * step(.9, 1.4, z)), COL.black, clamp(veil(x, y, z) + .26 * smudge + .85 * rear + .9 * low));
    };
    make('pronotum', mesh((x, y, z) => -smin(smin(-thorax(x, y, z) - .03 * step(2.2, 2.26, z), z - .2, .05), 2.3 - z, .001), [-1.08, .6, .1], [1.08, 2.3, 2.4], h * .75), shell, paint, body);
    make('pronotal_horn', mesh((x, y, z) => Math.max(thorax(x, y, z) + .03 * (1 - step(2.12, 2.17, z)), 2.13 - z), [-.26, 1.3, 2.05], [.26, 2.24, 3.98], fine), shell, () => COL.black, body);
    // 胸角の下側の、だいだい色の毛
    const q = smooth(BACKHORN, 12), fur = [];
    for (let i = 0; i < 1500; i++) {
      const j = Math.floor(12 * (1.4 + 7.2 * rnd())), [, y, z, v, u] = q[j], b = q[j + 1], l = Math.hypot(b[1] - y, b[2] - z), n = [-(b[2] - z) / l, (b[1] - y) / l], a = (rnd() - .5) * 1.7, c = Math.cos(a) * .92, e = .06 + rnd() * .06;
      fur.push([[Math.sin(a) * u * .92, y + n[0] * v * c, z + n[1] * v * c], [Math.sin(a) * .03, n[0] * e, n[1] * e + (rnd() - .5) * .04], .008]);
    }
    hairs('horn_hair', fur, body, undefined, COL.gold);

    // 頭と頭角
    const skull = blend(.1, ell([0, .9, 1.34], [.34, .26, .38]), ell([0, .76, 1.6], [.22, .13, .2]), both(m => cone(m([.07, .7, 1.73]), m([.09, .67, 1.82]), .056, .023)), cone([0, .96, 1.35], [0, .95, 1.65], .18, .15));
    make('head_shell', mesh(skull, [-.5, .45, .85], [.5, 1.32, 2.0], h * .7), shell, () => COL.black, head, HEAD);
    make('cephalic_horn', mesh(blend(.04, tube(HEADHORN), cone(...TOOTH, .02)), [-.28, .66, 1.1], [.28, 1.72, 3.2], fine), shell, () => COL.black, head, HEAD);
    face(fine, [-.08, -.36]);

    // 毛: 口、前胸と上翅の間、前胸の縁の下、腹の縁(淡い色で、上翅の下からはみ出す)
    const mouth = []; for (let i = 0; i < 260; i++) mouth.push([[(rnd() - .5) * .38, .66 + rnd() * .06, 1.52 + rnd() * .22], [(rnd() - .5) * .1, -.06 - rnd() * .07, .05 + rnd() * .08], .007]);
    hairs('mouth_brush', mouth, head, HEAD);
    // 頭と前胸のすき間を埋める、淡い金色の毛の束。前胸の前の面から生えて、頭の上へかぶさる
    const ruff = []; for (let i = 0; i < 1100; i++) { const a = (rnd() - .5) * 2.7, e = rnd(), x = Math.sin(a) * (.3 + .05 * e), y = .93 + Math.cos(a) * (.25 + .14 * e); let z = 1.9; for (let j = 0, d = 1; j < 80 && z > 1.05 && (d = thorax(x, y, z)) > .004; j++) z -= Math.max(.004, d * .6); const l = .09 + rnd() * .08; ruff.push([[x, y, z - .02], [Math.sin(a) * .25 * l + (rnd() - .5) * .05, -.5 * l + (rnd() - .5) * .05, l], .008]); }
    hairs('head_ruff', ruff, body, undefined, COL.straw);
    const collar = []; for (let i = 0; i < 700; i++) { const a = (rnd() - .5) * 3.2, z = .36 + rnd() * .12, r = Math.sqrt(1 - ((z - .36) / .3) ** 2); collar.push([[Math.sin(a) * .8 * r, 1.26 + Math.cos(a) * .78 * r, z], [Math.sin(a) * .04 + (rnd() - .5) * .05, .01 + Math.cos(a) * .02, -.04 - rnd() * .06], .009]); }
    hairs('collar_hair', collar, body);
    const fringe = []; for (let i = 0; i < 2300; i++) {
      const s = i & 1 ? 1 : -1;
      if (i < 420) { const z = .3 + rnd() * .85, y = .95 + rnd() * .22 - .12 * z; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, chest(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.03 + rnd() * .04), -.1 - rnd() * .1, (rnd() - .5) * .1], .008]); }
      else { const a = 1.35 * (rnd() * 2 - 1), y = .78 + rnd() * .3, dx = Math.sin(a), dz = -Math.cos(a) * .9; let r = 3; for (let j = 0; j < 70 && r > .1; j++) r -= Math.max(.004, under(dx * r, y, -1.1 + dz * r) * .8); const e = .2 + rnd() * .2 + .14 * Math.max(0, Math.cos(a)) ** 6; fringe.push([[dx * r, y, -1.1 + dz * r], [dx * e, -.04 - rnd() * .1, dz * e], .011]); }
    }
    hairs('body_fringe', fringe, body);

    legs({ femur: () => COL.black, tibia: () => COL.black });
    return k;
  }
  return { build, spec, BACKHORN, HEADHORN, TOOTH, FANG, FORK, CHEST };
})();
if (typeof module !== 'undefined') module.exports = Grant3D;
