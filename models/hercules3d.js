// ヘラクレスオオカブト(Dynastes hercules)オスの3Dモデル。形はすべてコードで生成する。
// 寸法は標本画像(真上・真横)を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約13.5cm)にする
const Hercules3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, tube, mesh, SIDES } = Kit;
  // 角の中心線 [x, y, z, 縦の半径, 横の半径]
  const BACKHORN = [[0, 2.05, 2.1, .228, .245], [0, 2.09, 2.3, .222, .2], [0, 2.2, 2.5, .182, .165], [0, 2.31, 2.755, .152, .145], [0, 2.425, 3.16, .122, .13], [0, 2.49, 3.57, .104, .12], [0, 2.49, 3.97, .093, .113], [0, 2.455, 4.38, .084, .104], [0, 2.4, 4.785, .073, .089], [0, 2.32, 5.09, .057, .07], [0, 2.2, 5.29, .043, .052], [0, 2.09, 5.41, .029, .032], [0, 2.04, 5.455, .014, .015]];
  const HEADHORN = [[0, 1.1, 1.72, .19, .18], [0, 1.15, 1.94, .185, .16], [0, 1.18, 2.106, .158, .13], [0, 1.2, 2.35, .134, .108], [0, 1.239, 2.654, .122, .1], [0, 1.273, 2.96, .115, .095], [0, 1.308, 3.263, .109, .09], [0, 1.355, 3.466, .103, .085], [0, 1.456, 3.67, .096, .08], [0, 1.578, 3.85, .088, .074], [0, 1.71, 4.055, .078, .066], [0, 1.81, 4.16, .064, .054], [0, 1.95, 4.235, .045, .04], [0, 2.06, 4.26, .018, .018]];
  // 頭角の上側の歯 [付け根, 先, 太さ]
  const TEETH = [[[0, 1.37, 2.55], [0, 1.49, 2.55], .085], [[0, 1.4, 2.92], [0, 1.535, 2.895], .078], [[0, 1.8, 3.96], [0, 1.94, 3.965], .06]];
  // 前胸背板の輪切り [z, 中心の高さ, 縦の半径, 横の半径]。前へすぼまり、そのまま胸角になる
  const CHEST = [[.2, 1.55, .66, .88], [.48, 1.57, .72, .955], [.72, 1.575, .745, 1.0], [.91, 1.58, .75, .95], [1.11, 1.595, .735, .86], [1.31, 1.62, .705, .72], [1.5, 1.69, .625, .57], [1.7, 1.83, .47, .42], [1.9, 1.97, .315, .32], [2.1, 2.05, .23, .248], [2.3, 2.09, .224, .202], [2.5, 2.2, .19, .17]];
  const spec = {
    id: 'hercules', name: 'ヘラクレスオオカブト', size: 'オス、角の先から腹端まで約13.5cm', liftName: '角ではさみ上げる', liftTime: 3, scale: 1.7,
    view: { target: [0, 1.85, 1.4], dist: 19.5 }, shadow: [1.6, 3], ground: 6.2,
    page: { bg: '#bcd5d8', ink: '#13282d', tab: '#9bbec4', shade: '#19373d', sky: [.2, .27, .36], lamps: [[-4, 9, 3, 7, .1, 5, 9], [9, 4, -3, .1, 5, 6, 4], [0, 3, 10, 8, 3, .1, 2], [0, -6, 0, 20, .1, 20, .6]] }, // 霧の深い雲霧林
    HEAD: [0, 1.05, 1.5], HINGE: [.42, 2.0, .28], FEELER: [.24, .86, 1.92],
    LEGS: [
      { id: 'fore', H: [.48, .9, 1.1], K: [1.3, 1.2, 1.65], A: [1.95, .28, 2.35], T: [2.85, .05, 3.2], air: [[1.75, .8, 2.85], [2.5, .4, 3.8]], shin: [.1, .1, .14, .17], spikes: [[.45, .13, .06], [.72, .17, .065], [.96, .2, .07]], low: [[.45, .15], [.72, .2], [.96, .24]] },
      { id: 'mid', H: [.6, .7, 0], K: [1.65, 1.1, .25], A: [2.5, .28, 0], T: [3.7, .05, -.45], air: [[2.55, .95, .6], [3.65, .55, 1.1]], shin: [.09, .1, .13, .18], spikes: [[.45, .1, .06], [.72, .12, .06]], crown: true, low: [[.5, .14], [.97, .22]] },
      { id: 'hind', H: [.55, .7, -.65], K: [1.55, 1.1, -1.15], A: [2.2, .28, -2.1], T: [2.75, .05, -3.3], shin: [.09, .1, .135, .19], spikes: [[.45, .1, .06], [.72, .12, .06]], crown: true, low: [[.5, .14], [.97, .22]] },
    ],
    legSize: .95, wing: { w: 1.25, t: 1.33, ye: 1.05, z0: .36, len: 2.86, stria: .0006, outline: [.8, .4, 2.3, 2.0], grid: [120, 170] },
    colors: { black: '#0c0d0d', deep: '#1a1a19', olive: '#68592a', pale: '#80724a', dusk: '#483a16', hair: '#a4602a', wool: '#4a2a12' },
    finish: { roughness: .4, clearcoat: .7, clearcoatRoughness: .24 },
    parts: [
      { name: '胸角', note: '前胸からそのまま伸び、先が下へ曲がる', on: 'body', p: [0, 2.55, 4.0], n: [0, 0, 0] },
      { name: '胸角の毛', note: '下側に密生し、はさむ時の滑り止めになるとされる', on: 'body', p: [0, 2.33, 4.5], n: [0, -.1, 0] },
      { name: '胸角の歯', note: '付け根寄りの下側に左右1対', on: 'body', p: [.24, 1.8, 2.51], n: [.6, -.3, .3] },
      { name: '頭角', note: '上へ反り、上側の歯で相手をはさむ', on: 'head', p: [0, 1.31, 3.26], n: [0, 0, 0] },
      { name: '前胸背板', note: '黒く、前へすぼまって胸角になる', on: 'body', p: [.7, 2.05, .85], n: [.4, 1, 0] },
      { name: '上翅', note: 'オリーブ色に黒い斑。湿ると黒くなる', on: 'body', p: [.75, 2.15, -1.0], n: [.5, 1, 0] },
      { name: '小楯板', note: '黒い三角', on: 'body', p: [0, 2.3, .2], n: [0, 1, 0] },
      { name: '前脚の脛節', note: '外側に3本の歯', on: 'fore_L.t', p: [0, .12, .8], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
    ],
  };
  // 観察記録(Beebe 1947)の戦い方: 角を開いて差し込み、はさむ。後脚と腹端で立つほど体を起こして支え、たたきつける
  const REAR = .85;
  spec.lift = (t, ease) => {
    const open = ease(t / .12) - ease((t - .17) / .08), grip = ease((t - .17) / .08) - ease((t - .74) / .06), up = ease((t - .3) / .2) - ease((t - .68) / .12), a = REAR * up;
    return { nod: .27 * open - .07 * grip, pitch: .05 * open - a, y: .57 * up * up - .03 * open, air: ease((t - .31) / .15) - ease((t - .69) / .1) };
  };

  // z で切った楕円
  const slices = smooth(CHEST, 10), chest = (x, y, z) => {
    let i = 0; while (i < slices.length - 2 && slices[i + 1][0] < z) i++;
    const a = slices[i], b = slices[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])), [, c, v, u] = a.map((w, j) => w + (b[j] - w) * t), Y = y - c;
    const A = Math.hypot(x / u, Y / v), B = Math.hypot(x / u / u, Y / v / v); return B < 1e-9 ? -Math.min(u, v) : A * (A - 1) / B;
  };
  const backTube = tube(BACKHORN), fangs = both(m => cone(m([.09, 2.0, 2.45]), m([.245, 1.79, 2.515]), .1, .03));
  const thorax = (x, y, z) => { // 前胸は輪切り、角は管。重なる区間でなめらかに乗り換える
    const w = step(2.12, 2.42, z), d = (w < 1 ? chest(x, y, z) * (1 - w) : 0) + (w > 0 ? backTube(x, y, z) * w : 0);
    return z > 1.9 && z < 3 ? smin(d, fangs(x, y, z), .06) : d;
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER } = spec, fine = Math.min(h * .6, .027);

    // 胸部下面と腹部。前胸と上翅の間は毛の生えた首になる
    const under = blend(.25, ell([0, 1.0, -.05], [1.02, .5, .85]), ell([0, 1.0, -1.2], [1.1, .52, 1.26]), ell([0, .72, .15], [.62, .24, .75])), neck = ell([0, 1.3, .36], [.82, .84, .3]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.85, -1.16, -1.47, -1.77, -2.06].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.05 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.3, .3, -2.65], [1.3, 2.3, 1.1], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.deep, .6 * Math.abs(Math.sin(x * 31 + z * 23))), COL.wool, step(-.05, .15, z) * step(1.2, 1.5, y)), body);

    // 上翅: オリーブ色に大小の黒斑(左右で違う)。合わせ目と縁は黒い
    const blots = Object.fromEntries(SIDES.map(([s]) => [s, Array.from({ length: 84 }, () => { const big = rnd() < .16; return [.16 + rnd() * 1.95, .12 - rnd() * 2.5, (big ? .042 : .02) + rnd() * .02, 1 + rnd() * (big ? 1.4 : .5), rnd() * 3.14]; })]));
    const blot = (x, z, s) => blots[s].reduce((m, [a, b, r, l, q]) => { const X = x - a, Z = z - b; if (Math.abs(X) > .16 || Math.abs(Z) > .16) return m; const c = Math.cos(q), i = Math.sin(q), d = Math.hypot((X * c + Z * i) / l, Z * c - X * i) / r; return Math.max(m, 1 - step(.7, 1.15, d)); }, 0);
    elytra((ax, y, z, s) => {
      const arc = 1.45 * Math.atan2(ax / 1.25, Math.max(.001, (y - 1) / 1.33)); // 会合線から曲面に沿って測った距離
      const u = clamp((.36 - z) / 2.86), band = .055 + .05 * (1 - step(0, .22, u));
      const base = mix(mix(COL.olive, COL.pale, .7 * Math.exp(-(((ax - .6) / .35) ** 2)) * step(-2.3, -.3, z)), COL.dusk, .45 * step(.8, 1, u) + .35 * (1 - step(0, .09, u)));
      return mix(base, COL.black, blot(arc, z, s) + 1 - step(band, band + .045, ax) + 1 - step(.02, .06, y - 1.05 + .1 * u));
    });
    scutellum({ z: .36, y: 1.99, w: .22, len: .4, rise: .28, bend: .5, fine: .45, outline: t => (1 - t) ** 1.25, ink: () => COL.black });

    // 前胸背板と胸角。同じ形を、角だけ細かい目で作る。両方が重なる区間を残し、端は相手の内側へ隠す
    const dark = (x, y, z) => mix(COL.black, COL.deep, .7 * step(.35, .85, Math.abs(x)) * (.5 + .5 * Math.sin(x * 47) * Math.sin(z * 53 + y * 41)));
    make('pronotum', mesh((x, y, z) => -smin(smin(-thorax(x, y, z) - .03 * step(2.78, 2.84, z), z - .5, .05), 2.87 - z, .001), [-1.12, .7, .4], [1.12, 2.62, 2.97], h * .9), shell, dark, body);
    make('pronotal_horn', mesh((x, y, z) => Math.max(thorax(x, y, z) + .03 * (1 - step(2.65, 2.7, z)), 2.66 - z), [-.3, 1.65, 2.58], [.3, 2.72, 5.56], fine), shell, () => COL.black, body);
    // 胸角の下側の毛
    const q = smooth(BACKHORN, 12), fur = [];
    for (let i = 0; i < 1500; i++) {
      const j = Math.floor(12 * (3 + 7.3 * rnd())), [, y, z, v, u] = q[j], b = q[j + 1], l = Math.hypot(b[1] - y, b[2] - z), n = [-(b[2] - z) / l, (b[1] - y) / l], a = (rnd() - .5) * 2.1, c = Math.cos(a) * .92, e = .05 + rnd() * .05;
      fur.push([[Math.sin(a) * u * .92, y + n[0] * v * c, z + n[1] * v * c], [Math.sin(a) * .04, n[0] * e, n[1] * e + (rnd() - .5) * .05], .008]);
    }
    hairs('horn_hair', fur, body);

    // 頭と頭角
    const skull = blend(.1, ell([0, .98, 1.7], [.36, .27, .4]), ell([0, .84, 1.95], [.23, .13, .2]), both(m => cone(m([.07, .78, 2.08]), m([.09, .75, 2.17]), .06, .025)), cone([0, 1.05, 1.7], [0, 1.16, 2.0], .2, .17));
    make('head_shell', mesh(skull, [-.52, .55, 1.15], [.52, 1.45, 2.35], h * .75), shell, () => COL.black, head, HEAD);
    make('cephalic_horn', mesh(blend(.05, tube(HEADHORN), ...TEETH.map(([a, b, r]) => cone(a, b, r, .024))), [-.3, .85, 1.42], [.3, 2.16, 4.4], fine), shell, () => COL.black, head, HEAD);
    for (const [s, n] of SIDES) {
      const m = p => [p[0] * s, ...p.slice(1)];
      eye(n, [.33, .96, 1.72], .125);
      make('canthus_' + n, mesh(chain([[.24, .98, 1.98, .05], [.38, .985, 1.88, .042], [.455, .975, 1.78, .025]].map(m), .02), s > 0 ? [.1, .86, 1.66] : [-.56, .86, 1.66], s > 0 ? [.56, 1.1, 2.1] : [-.1, 1.1, 2.1], fine), shell, () => COL.deep, head, HEAD); // 複眼の途中まで横切る棒
      const beads = [0, 1, 2, 3, 4].map(i => ell(m([.44 + i * .04, .87 + i * .006, 1.98 + i * .006]), [.032, .032, .032])), lam = [0, 1, 2].map(i => ell(m([.62 + i * .046, .92 + i * .008, 2.07 + i * .008]), [.027, .055, .13]));
      make('antenna_shell_' + n, mesh(blend(.015, chain([[.24, .86, 1.92, .036], [.34, .86, 1.97, .032], [.43, .87, 1.98, .042]].map(m)), ...beads, cone(m([.58, .9, 1.99]), m([.72, .92, 2.0]), .03, .028), ...lam), s > 0 ? [.1, .74, 1.8] : [-.84, .74, 1.8], s > 0 ? [.84, 1.08, 2.3] : [-.1, 1.08, 2.3], Math.min(h * .45, .024)), shell, () => COL.black, k.antennae[n], Kit.mirror(FEELER, s));
      make('palp_' + n, mesh(chain(smooth([[.14, .74, 1.9, .036], [.23, .66, 2.02, .034], [.25, .61, 2.14, .036], [.22, .6, 2.22, .026]]).map(m)), s > 0 ? [.02, .47, 1.76] : [-.38, .47, 1.76], s > 0 ? [.38, .88, 2.34] : [-.02, .88, 2.34], Math.min(h * .6, .03)), shell, () => COL.deep, head, HEAD);
    }

    // 毛: 口、前胸と上翅の間、前胸の縁の下、脚の付け根、腹端
    const mouth = []; for (let i = 0; i < 260; i++) mouth.push([[(rnd() - .5) * .4, .74 + rnd() * .06, 1.85 + rnd() * .24], [(rnd() - .5) * .1, -.07 - rnd() * .08, .05 + rnd() * .08], .007]);
    hairs('mouth_brush', mouth, head, HEAD);
    const collar = []; for (let i = 0; i < 900; i++) { const a = (rnd() - .5) * 3.2, z = .36 + rnd() * .14, r = Math.sqrt(1 - ((z - .36) / .3) ** 2); collar.push([[Math.sin(a) * .82 * r, 1.3 + Math.cos(a) * .84 * r, z], [Math.sin(a) * .04 + (rnd() - .5) * .06, .015 + Math.cos(a) * .03, -.04 - rnd() * .07], .009]); }
    hairs('collar_hair', collar, body);
    const fringe = []; for (let i = 0; i < 900; i++) {
      const s = i & 1 ? 1 : -1;
      if (i < 520) { const z = .55 + rnd() * .95, y = 1.02 + rnd() * .3 - .22 * (z - .5); let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, chest(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.04 + rnd() * .05), -.1 - rnd() * .1, (rnd() - .5) * .1], .008]); }
      else { const x = (rnd() - .5) * 1.1, y = .8 + rnd() * .3; let z = -3; for (let j = 0; j < 60 && z < -1; j++) z += Math.max(.004, under(x, y, z) * .8); fringe.push([[x, y, z], [x * .06, -.03 - rnd() * .05, -.07 - rnd() * .07], .008]); }
    }
    hairs('body_fringe', fringe, body);

    legs({ femur: () => COL.black, tibia: () => COL.black });
    return k;
  }
  return { build, spec, BACKHORN, HEADHORN, TEETH, CHEST };
})();
if (typeof module !== 'undefined') module.exports = Hercules3D;
