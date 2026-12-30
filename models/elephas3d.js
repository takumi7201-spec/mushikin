// エレファスゾウカブト(Megasoma elephas)オスの3Dモデル。形はすべてコードで生成する。
// 比率は写真(真上・真横・正面)を測って合わせた。標準の大きさで作り、spec.scale で実寸(全長約10.8cm)にする
const Elephas3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, sliced, tube, mesh } = Kit;
  // 頭角の中心線 [x, y, z, 縦の半径, 横の半径]。いったん前へ低く伸び、大きく上へ反る
  const HORN = [[0, 1.17, 1.9, .27, .22], [0, 1.1, 2.15, .235, .185], [0, 1.045, 2.42, .19, .145], [0, 1.02, 2.72, .165, .122], [0, 1.06, 3.05, .15, .112], [0, 1.17, 3.38, .137, .104], [0, 1.35, 3.68, .122, .096], [0, 1.58, 3.93, .106, .088], [0, 1.86, 4.12, .09, .08], [0, 2.13, 4.225, .068, .072], [0, 2.27, 4.26, .045, .06]];
  // 頭角の付け根の上にある、毛の生えた突起
  const KNOB = [[0, 1.26, 1.9, .27, .25], [0, 1.37, 2.18, .26, .18], [0, 1.47, 2.43, .22, .125], [0, 1.58, 2.63, .15, .09], [0, 1.68, 2.78, .085, .065], [0, 1.735, 2.85, .04, .04]];
  // 前胸の輪切り [z, 中心の高さ, 上の半径, 下の半径, 横の半径]
  const CHEST = [[.3, 1.5, .8, .6, 1.02], [.44, 1.5, .9, .64, 1.14], [.66, 1.49, .97, .66, 1.21], [.92, 1.48, .985, .64, 1.215], [1.16, 1.46, .97, .6, 1.08], [1.38, 1.42, .9, .54, .88], [1.56, 1.38, .76, .48, .7], [1.7, 1.34, .57, .4, .55], [1.8, 1.3, .36, .28, .36], [1.86, 1.28, .16, .14, .18]];
  const SPIKE = [[.66, 1.32, 1.0, .34], [.84, 1.36, 1.26, .27], [1.0, 1.43, 1.46, .185], [1.12, 1.52, 1.62, .11], [1.2, 1.6, 1.74, .055], [1.245, 1.65, 1.82, .014]]; // 前の角(左右)
  const spec = {
    id: 'elephas', name: 'エレファスゾウカブト', size: 'オス、角の先から腹端まで約10.8cm', liftName: '角で突き上げる', liftTime: 2.8, scale: 1.53,
    view: { target: [0, 1.3, .7], dist: 16 }, shadow: [1.75, 3.1], ground: 5.6,
    page: { bg: '#c3c9c7', ink: '#1d2424', tab: '#a5aeab', shade: '#2a3332', sky: [.3, .31, .32] }, // 黄褐色の毛が映える石の灰色
    HEAD: [0, 1.15, 1.65], HINGE: [.44, 2.1, .24], FEELER: [.24, .98, 2.1],
    LEGS: [
      { id: 'fore', H: [.55, .85, 1.0], K: [1.6, 1.25, 1.35], A: [2.4, .3, 2.45], T: [2.72, .05, 3.35], air: [[2.15, .85, 2.7], [2.6, .45, 3.55]], curve: .24, shin: [.105, .105, .12, .15], claw: .27, spikes: [[.6, .1, .06], [.8, .13, .06], [.98, .17, .065]], low: [[.6, .14], [.8, .16], [.97, .2]] },
      { id: 'mid', H: [.68, .68, .05], K: [1.78, 1.12, .25], A: [2.42, .28, -.12], T: [3.42, .05, -.45], shin: [.1, .115, .15, .19], claw: .27, spikes: [[.45, .12, .065], [.74, .14, .065]], crown: true, low: [[.5, .16], [.97, .22]] },
      { id: 'hind', H: [.62, .68, -.7], K: [1.72, 1.08, -1.25], A: [2.2, .28, -2.15], T: [2.72, .05, -3.08], shin: [.1, .115, .16, .2], claw: .27, spikes: [[.45, .12, .065], [.74, .14, .065]], crown: true, low: [[.5, .16], [.97, .22]] },
    ],
    legSize: 1.06, wing: { w: 1.35, t: 1.36, ye: 1.07, z0: .3, len: 3.04, stria: .0008, outline: [.93, .3, 2.7, 2.15], crest: [.2, .92], grid: [140, 190] },
    colors: { black: '#0b0b0c', deep: '#17150f', velvet: '#755a2a', gold: '#97793f', rust: '#74400f', bare: '#241c10', hair: '#a57c3c', wool: '#7d5524' },
    finish: { roughness: .34, clearcoat: .8, clearcoatRoughness: .16 },
    parts: [
      { name: '頭角', note: '長く反り、先は二又に分かれる', on: 'head', p: [0, 1.5, 3.68], n: [0, 0, 0] },
      { name: '角の突起', note: '付け根の上側。毛が生えている', on: 'head', p: [0, 1.7, 2.75], n: [0, 0, 0] },
      { name: '前胸の角', note: '前の両すみが前と外へ張り出す', on: 'body', p: [1.16, 1.6, 1.68], n: [.4, .4, .4] },
      { name: '前胸背板', note: '丸く盛り上がる。中央の前に黒い所がある', on: 'body', p: [.45, 2.36, .95], n: [.2, 1, 0] },
      { name: '上翅', note: '細かい毛がビロードのように覆う', on: 'body', p: [.8, 2.15, -1.0], n: [.5, 1, 0] },
      { name: '小楯板', note: '黒い三角', on: 'body', p: [0, 2.4, .1], n: [0, 1, 0] },
      { name: '前脚の脛節', note: '長く弓なりに曲がり、外側に3本の歯', on: 'fore_L.t', p: [0, .28, .9], n: [.5, .5, .3] },
      { name: '符節と爪', note: '5節の先に2本の大きな爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
      { name: '複眼', note: '赤みのある褐色', on: 'head', p: [.4, 1.1, 1.95], n: [1, .2, .2] },
    ],
  };
  // 頭を下げて角を差し込み、体の重みで踏ん張ってから、ゆっくり大きく突き上げる
  spec.lift = (t, ease) => {
    const low = ease(t / .2) - ease((t - .34) / .1), up = ease((t - .34) / .16) - ease((t - .66) / .3);
    return { nod: .3 * low - .3 * up, pitch: .07 * low - .3 * up, y: .2 * up - .05 * low, air: ease((t - .38) / .12) - ease((t - .68) / .24) };
  };
  const chest = sliced(CHEST), corner = both(m => chain(smooth(SPIKE).map(m), .02)), horn = tube(HORN), knob = tube(KNOB);
  const plate = (x, y, z) => smin(-smin(-chest(x, y, z), 1.88 - z, .1), corner(x, y, z), .16);

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, face, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD } = spec, fine = Math.min(h * .6, .027);
    // ビロードの毛: 光を散らす材質。地の黒が、まだらと細い筋で透ける
    const velvet = new THREE.MeshPhysicalMaterial({ name: 'velvet', vertexColors: true, roughness: .78, sheen: 1, sheenRoughness: .42, sheenColor: new THREE.Color('#8a6d38') });
    const wave = (x, z) => Math.sin(x * 5.1 + 2.2 * Math.sin(z * 2.3)) * Math.sin(z * 4.3 + 1.7 * Math.sin(x * 3.7)), grain = (x, y, z) => { const v = Math.sin(x * 1271.3 + y * 3117.7 + z * 747.1) * 43758.5; return v - Math.floor(v); };

    // 胸部下面と腹部。前胸と上翅の間は毛の生えた首になる
    const under = blend(.25, ell([0, 1.0, -.05], [1.12, .6, .9]), ell([0, 1.0, -1.3], [1.18, .6, 1.34]), ell([0, .7, .25], [.7, .3, .85])), neck = ell([0, 1.35, .34], [.96, .9, .32]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.95, -1.28, -1.6, -1.9, -2.2].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.05 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.36, .25, -2.8], [1.36, 2.4, 1.25], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.deep, .6 * Math.abs(Math.sin(x * 31 + z * 23))), COL.wool, .8 * step(-.05, .15, z) * step(.9, 1.4, y)), body);

    // 上翅: 黄褐色の毛。会合線の脇、肩、付け根は地の黒が出る
    elytra((ax, y, z, s) => {
      const u = clamp((.3 - z) / 3.04), n = wave(ax * 1.4 + (s > 0 ? 0 : 2.4), z), side = step(.55, 1.3, ax);
      const base = mix(mix(COL.velvet, COL.gold, .55 + .35 * n - .5 * (1 - step(0, .2, u))), COL.rust, .2 * side + .25 * step(.82, 1, u));
      const seam = Math.exp(-((ax / (.1 + .12 * Math.max(0, n))) ** 2)) * .75, shoulder = Math.exp(-(((ax - 1.02) / .12) ** 2) - ((u - .09) / .06) ** 2), rim = 1 - step(.03, .09, y - 1.07 + .1 * u);
      return mix(base, COL.bare, seam + shoulder + (1 - step(.004, .035, u)) + .5 * step(.35, 1, grain(ax, y, z)) * (.55 + .45 * n)).lerp(COL.black, clamp(rim + 1 - step(.012, .03, ax)));
    }, velvet);
    scutellum({ z: .34, w: .3, len: .46, over: .02, fine: .4, outline: t => (1 - t) ** 1.15, ink: () => COL.black });

    // 前胸: 丸い山と、前の両すみの角。縁は黒い
    make('pronotum', mesh((x, y, z) => Math.max(plate(x, y, z), .36 - z), [-1.36, .72, .28], [1.36, 2.6, 2.1], h * .9), velvet, (x, y, z) => {
      const ax = Math.abs(x), n = wave(x * 1.3, z * 1.2), spot = Math.exp(-((x / .15) ** 2) - ((z - 1.36) / .13) ** 2) * step(1.9, 2.1, y) * 1.5, tip = step(1.44, 1.66, z) * step(.92, 1.1, ax), edge = 1 - step(1.18, 1.32, y) + (1 - step(.4, .47, z));
      return mix(mix(mix(COL.velvet, COL.gold, .5 + .4 * n), COL.rust, .7 * step(1.0, 1.7, z) + .2 * step(.7, 1.1, ax)), COL.bare, .26 * step(.35, 1, grain(x, y, z)) + .5 * Math.exp(-((x / .06) ** 2)) * step(2, 2.3, y)).lerp(COL.black, clamp(spot + tip + edge));
    }, body);

    // 頭、頭角、突起。突起までは毛が生え、角は黒くつやがある
    const skull = blend(.12, ell([0, 1.12, 1.9], [.4, .34, .42]), ell([0, .97, 2.16], [.26, .15, .2]), both(m => cone(m([.07, .9, 2.27]), m([.09, .87, 2.36]), .06, .025)));
    make('head_shell', mesh(skull, [-.56, .62, 1.35], [.56, 1.6, 2.5], h * .75), shell, (x, y, z) => mix(COL.black, COL.velvet, .75 * step(1.2, 1.36, y)), head, HEAD);
    const fork = both(m => chain(smooth([[.0, 2.17, 4.235, .062], [.07, 2.3, 4.27, .055], [.15, 2.41, 4.28, .036], [.185, 2.455, 4.275, .014]]).map(m), .01));
    make('cephalic_horn', mesh((x, y, z) => smin(smin(horn(x, y, z), fork(x, y, z), .035), knob(x, y, z), .09), [-.44, .7, 1.5], [.44, 2.6, 4.46], fine), shell, (x, y, z) => { // 突起側は毛の色
      const fur = step(-.02, .1, y - 1.2 - .1 * (z - 1.9)) * (1 - step(2.88, 2.96, z)); return mix(COL.black, mix(COL.rust, COL.velvet, .3 + .5 * grain(x, y, z)), fur * (.95 - .6 * step(2.72, 2.85, z)));
    }, head, HEAD);
    face(fine, [.12, .18]);
    for (const n of ['L', 'R']) { const o = head.getObjectByName('eye_' + n); o.material = o.material.clone(); o.material.color.set('#3a1710'); }

    // 毛: 突起、口、首、前胸の縁の下、腹端
    const tuft = []; for (let i = 0; i < 700; i++) { const j = rnd(), a = (rnd() - .5) * 3, q = KNOB[Math.min(4, Math.floor(j * 5))], b = KNOB[Math.min(5, Math.floor(j * 5) + 1)], f = j * 5 % 1, at = q.map((v, i) => v + (b[i] - v) * f); tuft.push([[Math.sin(a) * at[4] * .95, at[1] + Math.cos(a) * at[3] * .8, at[2] - Math.cos(a) * at[3] * .5], [Math.sin(a) * .03, .035 + rnd() * .03, .03 + rnd() * .03], .006]); }
    hairs('horn_hair', tuft, head, HEAD);
    const mouth = []; for (let i = 0; i < 260; i++) mouth.push([[(rnd() - .5) * .44, .86 + rnd() * .06, 2.03 + rnd() * .24], [(rnd() - .5) * .1, -.07 - rnd() * .08, .05 + rnd() * .08], .007]);
    hairs('mouth_brush', mouth, head, HEAD);
    const collar = []; for (let i = 0; i < 1100; i++) { const a = (rnd() - .5) * 3.2, z = .34 + rnd() * .12, r = Math.sqrt(1 - ((z - .34) / .32) ** 2); collar.push([[Math.sin(a) * .96 * r, 1.35 + Math.cos(a) * .9 * r, z], [Math.sin(a) * .05 + (rnd() - .5) * .06, .02 + Math.cos(a) * .04, -.05 - rnd() * .08], .009]); }
    hairs('collar_hair', collar, body);
    const fringe = []; for (let i = 0; i < 1000; i++) {
      const s = i & 1 ? 1 : -1;
      if (i < 620) { const z = .5 + rnd() * 1.1, y = 1.0 + rnd() * .16; let x = 1.5; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, chest(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.04 + rnd() * .05), -.1 - rnd() * .1, (rnd() - .5) * .1], .008]); }
      else { const x = (rnd() - .5) * 1.2, y = .75 + rnd() * .3; let z = -3.2; for (let j = 0; j < 60 && z < -1; j++) z += Math.max(.004, under(x, y, z) * .8); fringe.push([[x, y, z], [x * .06, -.03 - rnd() * .05, -.07 - rnd() * .07], .008]); }
    }
    hairs('body_fringe', fringe, body);

    legs({ femur: () => COL.black, tibia: () => COL.black });
    return k;
  }
  return { build, spec, HORN, KNOB, CHEST, SPIKE };
})();
if (typeof module !== 'undefined') module.exports = Elephas3D;
