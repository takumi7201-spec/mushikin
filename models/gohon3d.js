// ゴホンヅノカブト(Eupatorus gracilicornis)オスの3Dモデル。形はすべてコードで生成する。
// 比率は、同じ個体を真上、真横、正面から撮った写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(角の先まで約8.6cm)にする
const Gohon3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, blend, both, sliced, tube, mesh, SIDES } = Kit;
  // 胸角(左)の中心線 [x, y, z, 太さ]。上の1対は背から立って前へ、下の1対は前のすみから外へふくらんで前へ伸びる
  const UPPER = [[.43, 1.66, 1.12, .36], [.46, 1.93, 1.4, .23], [.5, 2.1, 1.6, .165], [.545, 2.21, 1.8, .12], [.58, 2.285, 2.0, .083], [.6, 2.305, 2.22, .015]];
  const LOWER = [[.52, 1.17, 1.38, .3], [.67, 1.2, 1.68, .205], [.84, 1.245, 1.88, .138], [.985, 1.29, 2.09, .103], [1.09, 1.32, 2.33, .07], [1.145, 1.315, 2.58, .015]];
  // 頭角 [x, y, z, 縦の半径, 横の半径]。いったん前へ低く伸びてから、大きく弓なりに立ち上がる。横につぶれて、枝も歯もない
  const HEADHORN = [[0, .81, 1.75, .24, .2], [0, .77, 1.97, .195, .155], [0, .73, 2.35, .165, .112], [0, .745, 2.755, .143, .092], [0, .905, 3.14, .133, .083], [0, 1.2, 3.505, .127, .077], [0, 1.545, 3.755, .106, .07], [0, 1.86, 3.89, .076, .057], [0, 2.09, 3.945, .046, .038], [0, 2.285, 3.9, .014, .013]];
  // 前胸の輪切り [z, 中心の高さ, 上の半径, 下の半径, 横の半径]。背は上翅より低く、前は切り立つ
  const CHEST = [[.4, 1.56, .52, .14, .82], [.52, 1.53, .64, .25, .94], [.75, 1.47, .735, .43, 1.01], [1.0, 1.42, .775, .52, 1.03], [1.25, 1.37, .76, .5, .99], [1.45, 1.3, .7, .45, .9], [1.65, 1.21, .56, .38, .78], [1.85, 1.12, .36, .32, .62], [2.05, 1.05, .2, .22, .4]];
  const spec = {
    id: 'gohon', name: 'ゴホンヅノカブト', size: 'オス、角の先から腹端まで約8.6cm', liftName: '5本角で投げる', liftTime: 2.4, scale: 1.28,
    view: { target: [0, 1.25, .7], dist: 13.8 }, shadow: [1.6, 3], ground: 5.4,
    page: { bg: '#f2a9bd', ink: '#3a0c1e', tab: '#e18ba4', shade: '#5a1a30', sky: [.32, .28, .32] }, // 飴色の上翅が映える、合歓の花の桃色
    HEAD: [0, .95, 1.6], HINGE: [.42, 1.95, .24], FEELER: [.24, .68, 2.1],
    LEGS: [
      { id: 'fore', H: [.5, .76, 1.12], K: [1.4, 1.12, 1.3], A: [1.82, .29, 2.25], T: [2.56, .05, 3.2], claw: .27, shin: [.1, .1, .125, .15], spikes: [[.42, .09, .05], [.7, .17, .06], [.93, .2, .062]], low: [[.45, .14], [.7, .18], [.97, .22]] },
      { id: 'mid', H: [.6, .7, .1], K: [1.62, 1.1, .32], A: [2.36, .28, -.16], T: [3.42, .05, -.66], claw: .27, shin: [.085, .09, .11, .145], spikes: [[.45, .09, .045], [.72, .11, .05]], crown: true, low: [[.5, .13], [.97, .2]] },
      { id: 'hind', H: [.55, .7, -.6], K: [1.48, 1.08, -1.02], A: [1.92, .28, -2.0], T: [2.7, .05, -3.12], claw: .27, shin: [.085, .09, .115, .155], spikes: [[.45, .09, .045], [.72, .11, .05]], crown: true, low: [[.5, .13], [.97, .2]] },
    ],
    legSize: .9, wing: { w: 1.25, t: 1.27, ye: 1.06, z0: .33, len: 3.05, stria: .0008, outline: [.89, .45, 2.8, 2.3], crest: [.25, .95], grid: [130, 190] },
    colors: { black: '#0b0a0b', deep: '#171316', wine: '#2f1014', cream: '#cd9048', straw: '#e6b670', amber: '#94501a', umber: '#3c2110', hair: '#8f5a26', membrane: '#4c2c18' },
    finish: { roughness: .24, clearcoat: 1, clearcoatRoughness: .06 },
    parts: [
      { name: '頭角', note: '1本。歯も枝もなく、大きく弓なり', on: 'head', p: [0, 1.75, 3.86], n: [0, 0, 0] },
      { name: '上の胸角', note: '左右1対。背から前へ伸びる', on: 'body', p: [.56, 2.32, 1.9], n: [0, 0, 0] },
      { name: '下の胸角', note: '左右1対。外へふくらんで前へ', on: 'body', p: [1.07, 1.39, 2.28], n: [0, 0, 0] },
      { name: '前胸背板', note: '鏡のような黒。前は切り立つ', on: 'body', p: [.2, 2.2, .85], n: [.1, 1, 0] },
      { name: '上翅', note: 'つやのある飴色。会合線は黒い帯', on: 'body', p: [.75, 2.1, -1.0], n: [.5, 1, 0] },
      { name: '小楯板', note: '丸みのある三角。黒い', on: 'body', p: [0, 2.3, .05], n: [0, 1, 0] },
      { name: '前脚の脛節', note: '外側に3本の大きな歯', on: 'fore_L.t', p: [0, .14, .85], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .8], n: [.7, .5, -.2] },
    ],
  };
  // 頭角を低く差し込み、胸の4本の角との間にはさんで、体ごとはね上げる
  spec.lift = (t, ease) => {
    const open = ease(t / .18) - ease((t - .26) / .08), grip = ease((t - .26) / .08) - ease((t - .52) / .08), up = ease((t - .4) / .1) - ease((t - .62) / .3);
    return { nod: .06 * open - .2 * grip - .16 * up, pitch: .03 * open - .46 * up, y: .3 * up - .02 * open };
  };

  const chest = sliced(CHEST), upper = tube(UPPER), lower = tube(LOWER);
  // 前胸: 前を、下ほど前へ出る斜めの面で切り、4本の角を裾を広げてつなぐ
  const plate = (x, y, z) => {
    const ax = Math.abs(x), hood = -smin(-chest(x, y, z), (1.62 + (1.79 - y) * .4 - z) * .93, .16);
    return smin(smin(hood, upper(ax, y, z), .2), lower(ax, y, z), .16);
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, face, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD } = spec, fine = Math.min(h * .6, .027);
    const wave = (x, z) => Math.sin(x * 5.3 + 2.1 * Math.sin(z * 2.7)) * Math.sin(z * 4.1 + 1.8 * Math.sin(x * 3.9)), grain = (x, y, z) => { const v = Math.sin(x * 1271.3 + y * 3117.7 + z * 747.1) * 43758.5; return v - Math.floor(v); };

    // 胸部下面と腹部。前胸と上翅の間には、毛の生えた褐色の首がのぞく
    const under = blend(.25, ell([0, 1.0, -.05], [1.02, .5, .85]), ell([0, 1.0, -1.35], [1.1, .52, 1.32]), ell([0, .72, .25], [.62, .24, .8])), neck = ell([0, 1.38, .4], [.78, .74, .26]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.98, -1.3, -1.62, -1.93, -2.23].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.05 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.3, .3, -2.85], [1.3, 2.3, 1.2], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.wine, .2 + .2 * wave(x, z)), COL.membrane, step(-.05, .15, z) * step(1.15, 1.4, y)), body);

    // 上翅: 飴色の地に、細かい網目と、縦に流れる淡いすじ。会合線、肩、外縁は黒く、黒との境は赤褐色
    const amber = new THREE.MeshPhysicalMaterial({ name: 'elytra', vertexColors: true, roughness: .3, clearcoat: .85, clearcoatRoughness: .1 });
    elytra((ax, y, z) => {
      const u = clamp((.33 - z) / 3.05), side = Math.atan2(ax / 1.25, Math.max(.001, (y - 1.02) / 1.27)) / 1.57, flow = side + .025 * Math.sin(z * 2.3 + 1) + .012 * Math.sin(z * 7.1);
      let c = mix(COL.cream, COL.straw, .55 * Math.exp(-(((flow - .3) / .05) ** 2)) + .4 * Math.exp(-(((flow - .5) / .035) ** 2)) + .3 * Math.exp(-(((flow - .68) / .03) ** 2)));
      c = mix(c, COL.amber, .16 * grain(ax, y, z) + .3 * step(.62, .95, side) + .3 * step(.72, 1, u) + .16 * step(.1, .7, wave(ax * 1.7, z * .9)));
      c = mix(c, COL.umber, .5 * Math.exp(-(((side - .6 - .05 * Math.sin(z * 5)) / .05) ** 2)) * step(.35, .9, Math.sin(z * 2.1 + 2.4) + .3 * Math.sin(z * 13)));
      const band = .056 - .022 * u, rim = y - (.93 - .1 * u), dark = Math.max(1 - step(band, band + .025, ax), 1 - step(-.02, .015, rim), 1 - step(.02, .07, .33 - z + .05 * step(.35, .9, ax)), 1 - step(-.01, .03, ax - .265 * (1 - clamp((.4 - z) / .6) ** 1.7) ** .9 * step(-.21, -.16, z)));
      return mix(mix(c, COL.umber, Math.max(.8 * (1 - step(band + .01, band + .06, ax)), .6 * (1 - step(.0, .1, rim)), .8 * (1 - step(.05, .14, .33 - z)))), COL.black, dark);
    }, amber);
    scutellum({ z: .4, w: .265, len: .6, over: .024, fine: .36, outline: t => (1 - t ** 1.7) ** .9, ink: () => COL.black });

    // 前胸背板と4本の胸角。角は細かい目で作り、重なる区間の端を相手の内側へ隠す
    const dark = (x, y, z) => mix(COL.black, COL.deep, step(.66, .9, Math.abs(x)) * (1 - step(1.5, 1.8, y)) * grain(x, y, z) ** 2);
    make('pronotum', mesh((x, y, z) => -smin(smin(-plate(x, y, z) - .05 * step(2.03, 2.1, z), z - .43, .06), 2.13 - z, .001), [-1.22, .66, .3], [1.24, 2.46, 2.22], h * .85), shell, dark, body);
    const spike = (name, line, lo, hi, s) => make(name, mesh((x, y, z) => Math.max(plate(x, y, z) + .05 * (1 - step(1.95, 2.02, z)), 1.96 - z), s < 0 ? [-hi[0], lo[1], lo[2]] : lo, s < 0 ? [-lo[0], hi[1], hi[2]] : hi, fine), shell, dark, body);
    for (const [s, n] of SIDES) { spike('pronotal_horn_' + n, UPPER, [.3, 2.0, 1.87], [.8, 2.5, 2.32], s); spike('pronotal_horn_low_' + n, LOWER, [.7, 1.04, 1.87], [1.28, 1.52, 2.68], s); }

    // 頭と頭角
    const skull = blend(.1, ell([0, .79, 1.88], [.38, .28, .44]), ell([0, .65, 2.14], [.24, .13, .2]), both(m => cone(m([.08, .59, 2.27]), m([.13, .56, 2.37]), .06, .025)), cone([0, .84, 1.82], [0, .78, 2.1], .24, .18));
    make('head_shell', mesh(skull, [-.52, .36, 1.3], [.52, 1.26, 2.55], h * .75), shell, () => COL.black, head, HEAD);
    make('cephalic_horn', mesh(tube(HEADHORN), [-.3, .5, 1.45], [.3, 2.4, 4.08], fine), shell, () => COL.black, head, HEAD);
    face(fine, [-.19, .2]);

    // 褐色の毛: 口、前胸と上翅の間、前胸の縁の下、腹端
    const mouth = []; for (let i = 0; i < 260; i++) mouth.push([[(rnd() - .5) * .42, .55 + rnd() * .06, 2.04 + rnd() * .24], [(rnd() - .5) * .1, -.07 - rnd() * .08, .05 + rnd() * .08], .007]);
    hairs('mouth_brush', mouth, head, HEAD);
    const collar = []; for (let i = 0; i < 700; i++) { const a = (rnd() - .5) * 3.1, z = .34 + rnd() * .12, r = Math.sqrt(1 - ((z - .4) / .26) ** 2); collar.push([[Math.sin(a) * .78 * r, 1.38 + Math.cos(a) * .74 * r, z], [Math.sin(a) * .04 + (rnd() - .5) * .06, .012 + Math.cos(a) * .03, -.03 - rnd() * .05], .007]); }
    hairs('collar_hair', collar, body);
    const fringe = []; for (let i = 0; i < 800; i++) {
      const s = i & 1 ? 1 : -1;
      if (i < 460) { const z = .6 + rnd() * .85, y = 1.0 + rnd() * .18; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, chest(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.04 + rnd() * .05), -.08 - rnd() * .08, (rnd() - .5) * .1], .007]); }
      else { const x = (rnd() - .5) * 1.1, y = .8 + rnd() * .3; let z = -3.2; for (let j = 0; j < 60 && z < -1; j++) z += Math.max(.004, under(x, y, z) * .8); fringe.push([[x, y, z], [x * .06, -.03 - rnd() * .05, -.07 - rnd() * .07], .007]); }
    }
    hairs('body_fringe', fringe, body);

    legs({ femur: (y, t) => mix(COL.wine, COL.black, .7 + .3 * step(.3, .9, t)), tibia: (y, t) => mix(COL.wine, COL.black, .8 + .2 * t) });
    return k;
  }
  return { build, spec, UPPER, LOWER, HEADHORN, CHEST };
})();
if (typeof module !== 'undefined') module.exports = Gohon3D;
