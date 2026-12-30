// コーカサスオオカブト(Chalcosoma chiron)オスの3Dモデル。形はすべてコードで生成する。
// 比率は写真(真上・真横)を測って合わせた。標準の大きさで作り、spec.scale で実寸(角を除く体長7.5cm)にする
const Caucasus3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { step, smin, ell, cone, blend, both, sliced, tube, mesh, SIDES } = Kit;
  // 胸角(左)の中心線 [x, y, z, 太さ]。外へふくらんでから内へ曲がり、先が少し下を向く
  const SIDEHORN = [[.66, 1.84, 1.1, .3], [.78, 1.98, 1.45, .275], [.93, 2.08, 1.85, .21], [1.07, 2.21, 2.24, .168], [1.17, 2.37, 2.62, .138], [1.215, 2.54, 2.99, .118], [1.2, 2.7, 3.36, .102], [1.11, 2.83, 3.73, .084], [.93, 2.9, 4.01, .054], [.72, 2.88, 4.15, .014]];
  // 中央の短い胸角と、頭角 [x, y, z, 縦の半径, 横の半径]
  const MIDHORN = [[0, 1.84, 1.5, .27, .33], [0, 1.77, 1.82, .19, .2], [0, 1.745, 2.1, .135, .135], [0, 1.735, 2.32, .098, .095], [0, 1.71, 2.5, .062, .06], [0, 1.65, 2.63, .016, .016]];
  const HEADHORN = [[0, 1.13, 1.88, .23, .2], [0, 1.07, 2.2, .2, .16], [0, 1.06, 2.55, .172, .125], [0, 1.11, 2.9, .155, .11], [0, 1.25, 3.23, .15, .1], [0, 1.48, 3.53, .152, .096], [0, 1.78, 3.77, .138, .088], [0, 2.1, 3.94, .106, .072], [0, 2.4, 4.03, .076, .055], [0, 2.65, 4.04, .046, .036], [0, 2.82, 3.99, .014, .012]];
  // 頭角の内側の歯 [付け根, 先, 太さ]。先の1本は幅の広い部分の角ばり
  const TEETH = [[[0, 1.2, 2.93], [0, 1.47, 2.9], .085], [[0, 1.58, 3.5], [0, 1.77, 3.5], .1]];
  // 前胸の輪切り [z, 中心の高さ, 上の半径, 下の半径, 横の半径]。四角く幅広く、背が高い
  const CHEST = [[.3, 1.45, .74, .5, .86], [.46, 1.45, .88, .52, .92], [.7, 1.45, 1.01, .52, .945], [.92, 1.45, 1.05, .52, .955], [1.2, 1.45, 1.0, .52, .96], [1.42, 1.43, .84, .5, .95], [1.6, 1.4, .58, .47, .92], [1.78, 1.36, .4, .42, .8], [1.95, 1.32, .3, .36, .6], [2.1, 1.3, .2, .26, .35]];
  const spec = {
    id: 'caucasus', name: 'コーカサスオオカブト', size: 'オス、角の先から腹端まで約10.8cm', liftName: '3本角で投げる', liftTime: 2.4, scale: 1.56,
    view: { target: [0, 1.55, .8], dist: 18.5 }, shadow: [1.6, 3], ground: 5.7,
    page: { bg: '#efb384', ink: '#2b160c', tab: '#df9a66', shade: '#4a2614', sky: [.24, .28, .34], lamps: [[-4, 9, 3, 7, .1, 5, 8], [9, 4, -3, .1, 5, 6, 4], [0, 3, 10, 8, 3, .1, 2], [0, -6, 0, 20, .1, 20, .6]] }, // 夕焼けの橙
    HEAD: [0, 1.08, 1.7], HINGE: [.42, 1.95, .24], FEELER: [.24, .9, 2.1],
    LEGS: [
      { id: 'fore', H: [.5, .9, 1.15], K: [1.4, 1.22, 1.35], A: [2.0, .3, 2.45], T: [2.9, .05, 3.8], air: [[1.75, 1.0, 2.6], [2.5, .75, 3.95]], shin: [.1, .1, .12, .145], spikes: [[.3, .05, .045], [.62, .15, .055], [.84, .2, .055], [1, .17, .06]], low: [[.45, .14], [.7, .18], [.97, .22]] },
      { id: 'mid', H: [.6, .75, .1], K: [1.6, 1.15, .4], A: [2.42, .28, -.05], T: [3.95, .05, -.5], shin: [.085, .09, .105, .14], spikes: [[.45, .08, .045], [.72, .1, .05]], crown: true, low: [[.5, .13], [.97, .2]] },
      { id: 'hind', H: [.55, .75, -.6], K: [1.45, 1.12, -1.0], A: [1.9, .28, -2.0], T: [3.05, .05, -3.15], shin: [.085, .09, .11, .15], spikes: [[.45, .08, .045], [.72, .1, .05]], crown: true, low: [[.5, .13], [.97, .2]] },
    ],
    legSize: .9, wing: { w: 1.25, t: 1.27, ye: 1.06, z0: .33, len: 3.05, stria: .0005, outline: [.89, .55, 2.5, 2.0], crest: [.2, .93], grid: [120, 170] },
    colors: { black: '#0c0b0c', deep: '#1c181a', wine: '#2f1216', moss: '#28332a', bronze: '#6a5228', plum: '#5c2a3c', hair: '#943e19', membrane: '#6e2412' },
    finish: { roughness: .34, clearcoat: .85, clearcoatRoughness: .14 },
    parts: [
      { name: '胸角', note: '左右1対。外へふくらみ、先が内へ曲がる', on: 'body', p: [1.215, 2.6, 2.99], n: [0, 0, 0] },
      { name: '中央の胸角', note: '短く、まっすぐ前を向く', on: 'body', p: [0, 1.8, 2.4], n: [0, 0, 0] },
      { name: '頭角', note: '上へ大きく反る', on: 'head', p: [0, 2.3, 4.0], n: [0, 0, 0] },
      { name: '頭角の歯', note: 'アトラスの頭角にはない、コーカサスの目印', on: 'head', p: [0, 1.45, 2.9], n: [0, 0, 0] },
      { name: '前胸背板', note: '四角く幅広い。両脇に粗い点刻', on: 'body', p: [.35, 2.45, .95], n: [.2, 1, 0] },
      { name: '上翅', note: '黒に緑や青銅色の光沢', on: 'body', p: [.75, 2.1, -1.0], n: [.5, 1, 0] },
      { name: '小楯板', note: '左右の上翅にはさまる三角の板', on: 'body', p: [0, 2.25, .15], n: [0, 1, 0] },
      { name: '前脚の脛節', note: '外側に鋭い歯が並ぶ', on: 'fore_L.t', p: [0, .12, .9], n: [.5, .5, .3] },
      { name: '符節と爪', note: '脛節より長い5節と、2本の爪', on: 'hind_L.r', p: [0, .05, .8], n: [.7, .5, -.2] },
    ],
  };
  // 頭角を下げて差し込み、胸角との間にはさんで、体ごと一気にはね上げる
  spec.lift = (t, ease) => {
    const open = ease(t / .18) - ease((t - .26) / .08), grip = ease((t - .26) / .08) - ease((t - .52) / .08), up = ease((t - .4) / .1) - ease((t - .62) / .3);
    return { nod: .26 * open - .1 * grip - .06 * up, pitch: .06 * open - .5 * up, y: .3 * up - .04 * open, air: up };
  };

  const chest = sliced(CHEST), sideHorn = tube(SIDEHORN), midHorn = tube(MIDHORN);
  const plate = (x, y, z) => { // 前胸: 斜めに切った前の縁(下ほど後ろ)から頭が出る。3本の角は裾を広げてつなぐ
    const hood = -smin(-chest(x, y, z), 1.86 + (y - 1.55) * .65 - z, .06);
    return smin(smin(hood, sideHorn(Math.abs(x), y, z), .22), midHorn(x, y, z), .14);
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, face, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD } = spec, fine = Math.min(h * .6, .027);

    // 胸部下面と腹部。前胸と上翅の間には赤橙の膜が見える
    const under = blend(.25, ell([0, 1.0, -.05], [1.02, .5, .85]), ell([0, 1.0, -1.35], [1.1, .52, 1.32]), ell([0, .72, .25], [.62, .24, .8])), neck = ell([0, 1.35, .36], [.8, .84, .28]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.98, -1.3, -1.62, -1.93, -2.23].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.05 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.3, .3, -2.85], [1.3, 2.35, 1.2], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.wine, .5 + .3 * Math.sin(x * 31 + z * 23)), COL.membrane, step(-.05, .15, z) * step(1.15, 1.4, y)), body);

    // 上翅: 上は緑がかった黒、横は青銅色から赤紫へ。薄い干渉の光沢を重ねる
    const sheen = new THREE.MeshPhysicalMaterial({ name: 'elytra', vertexColors: true, metalness: .75, roughness: .26, clearcoat: .7, clearcoatRoughness: .1, iridescence: .35, iridescenceIOR: 1.5, iridescenceThicknessRange: [390, 390] });
    elytra((ax, y, z) => {
      const side = Math.atan2(ax / 1.25, Math.max(.001, (y - 1.02) / 1.27)) / 1.57, wave = side + .04 * Math.sin(z * 4.1) + .02 * Math.sin(z * 11 + ax * 6);
      return mix(mix(mix(COL.moss, COL.bronze, step(.4, .72, wave)), COL.plum, step(.72, .92, wave)), COL.black, 1 - step(.015, .04, ax) + step(.94, 1, side) + .7 * (1 - step(.1, .26, .33 - z)));
    }, sheen);
    scutellum({ z: .4, w: .28, len: .42, over: .022, fine: .36, outline: t => (1 - t) ** .9, ink: () => COL.black });

    // 前胸背板と3本の胸角。角は細かい目で作り、重なる区間の端を相手の内側へ隠す。脇には粗い点刻がある
    const dark = (x, y, z) => mix(COL.black, COL.deep, step(.6, .85, Math.abs(x)) * (1 - step(1.9, 2.2, y)) * step(.1, .5, Math.sin(x * 61 + y * 37) * Math.sin(z * 67 - y * 29)));
    make('pronotum', mesh((x, y, z) => -smin(smin(-plate(x, y, z) - .05 * step(2.24, 2.31, z), z - .42, .05), 2.34 - z, .001), [-1.34, .8, .3], [1.34, 2.66, 2.44], h * .9), shell, dark, body);
    const spike = (n, lo, hi, s) => make('pronotal_horn_' + n, mesh((x, y, z) => Math.max(plate(x, y, z) + .05 * (1 - step(2.14, 2.21, z)), 2.15 - z), s < 0 ? [-hi[0], lo[1], lo[2]] : lo, s < 0 ? [-lo[0], hi[1], hi[2]] : hi, fine), shell, dark, body);
    for (const [s, n] of SIDES) spike(n, [.6, 1.9, 2.06], [1.44, 3.04, 4.24], s);
    spike('M', [-.24, 1.5, 2.06], [.24, 1.98, 2.72], 1);

    // 頭と頭角
    const skull = blend(.1, ell([0, 1.01, 1.9], [.37, .28, .42]), ell([0, .87, 2.15], [.23, .13, .2]), both(m => cone(m([.08, .81, 2.28]), m([.13, .78, 2.38]), .06, .025)), cone([0, 1.08, 1.85], [0, 1.1, 2.2], .23, .17));
    make('head_shell', mesh(skull, [-.52, .58, 1.35], [.52, 1.48, 2.55], h * .75), shell, () => COL.black, head, HEAD);
    make('cephalic_horn', mesh(blend(.05, tube(HEADHORN), ...TEETH.map(([a, b, r]) => cone(a, b, r, .022))), [-.3, .8, 1.58], [.3, 2.92, 4.2], fine), shell, () => COL.black, head, HEAD);
    face(fine, [.03, .2]);

    // 赤橙の毛: 口、前胸と上翅の間、前胸の縁の下、腹端
    const mouth = []; for (let i = 0; i < 260; i++) mouth.push([[(rnd() - .5) * .4, .77 + rnd() * .06, 2.05 + rnd() * .24], [(rnd() - .5) * .1, -.07 - rnd() * .08, .05 + rnd() * .08], .007]);
    hairs('mouth_brush', mouth, head, HEAD);
    const collar = []; for (let i = 0; i < 900; i++) { const a = (rnd() - .5) * 3.2, z = .32 + rnd() * .14, r = Math.sqrt(1 - ((z - .36) / .28) ** 2); collar.push([[Math.sin(a) * .8 * r, 1.35 + Math.cos(a) * .84 * r, z], [Math.sin(a) * .04 + (rnd() - .5) * .06, .015 + Math.cos(a) * .03, -.02 - rnd() * .04], .008]); }
    hairs('collar_hair', collar, body);
    const fringe = []; for (let i = 0; i < 900; i++) {
      const s = i & 1 ? 1 : -1;
      if (i < 520) { const z = .55 + rnd() * .95, y = 1.02 + rnd() * .2; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, chest(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.04 + rnd() * .05), -.08 - rnd() * .08, (rnd() - .5) * .1], .008]); }
      else { const x = (rnd() - .5) * 1.1, y = .8 + rnd() * .3; let z = -3.2; for (let j = 0; j < 60 && z < -1; j++) z += Math.max(.004, under(x, y, z) * .8); fringe.push([[x, y, z], [x * .06, -.03 - rnd() * .05, -.07 - rnd() * .07], .008]); }
    }
    hairs('body_fringe', fringe, body);

    legs({ femur: (y, t) => mix(COL.wine, COL.black, step(.6, 1, t)), tibia: (y, t) => mix(COL.wine, COL.black, .5 + .5 * t) }); // 腿節は赤みのある黒
    return k;
  }
  return { build, spec, SIDEHORN, MIDHORN, HEADHORN, TEETH, CHEST };
})();
if (typeof module !== 'undefined') module.exports = Caucasus3D;
