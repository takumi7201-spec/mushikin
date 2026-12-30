// ゴロファ・ポルテリ(Golofa porteri、ノコギリタテヅノカブト)オスの3Dモデル。形はすべてコードで生成する。
// 寸法は標本画像(真上・斜め・真横)を測って合わせた。角の先から腹端までを約6.5cmとする
const Golofa3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, mesh, SIDES } = Kit;
  // 角の中心線 [x, y, z, 太さ]。頭角は前へ伸びて後ろへ反り返り、胸角はほぼ垂直に立って先が前へ曲がる
  const HEADHORN = [[0, .84, 1.92, .125], [0, .9, 2.1, .105], [0, 1.16, 2.6, .086], [0, 1.49, 2.97, .076], [0, 1.83, 3.27, .076], [0, 2.19, 3.48, .073], [0, 2.58, 3.6, .06], [0, 2.77, 3.61, .044], [0, 2.89, 3.56, .018]];
  const BACKHORN = [[0, 1.95, 1.34, .16], [0, 2.18, 1.43, .125], [0, 2.43, 1.525, .09], [0, 2.84, 1.71, .068], [0, 3.21, 1.92, .062], [0, 3.52, 2.15, .057], [0, 3.77, 2.39, .05], [0, 3.84, 2.52, .038], [0, 3.8, 2.65, .016]];
  // 中心線の上の点と、後ろ上向きの法線。t は 0(付け根)〜1(先)
  const along = (line, t) => { const i = Math.min(line.length - 2, Math.floor(t * (line.length - 1))), f = t * (line.length - 1) - i, a = line[i], b = line[i + 1], d = [b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d); return { p: a.map((v, k) => v + (b[k] - v) * f), n: [0, d[1] / l, -d[0] / l], d: [0, d[0] / l, d[1] / l] }; };
  // 中心線に沿う丸い管。折れ目が見えないよう細かく取り、粗く探してから近くだけを調べる
  const tube = line => {
    const q = smooth(line, 48), n = q.length, d2 = (i, x, y, z) => (x - q[i][0]) ** 2 + (y - q[i][1]) ** 2 + (z - q[i][2]) ** 2;
    return (x, y, z) => {
      let b = 0, m = 1e9; for (let i = 0; i < n; i += 12) { const d = d2(i, x, y, z); if (d < m) { m = d; b = i; } }
      const from = Math.max(0, b - 12), to = Math.min(n - 1, b + 12); for (let i = from; i <= to; i++) { const d = d2(i, x, y, z); if (d < m) { m = d; b = i; } }
      let best = 1e9; for (const i of [b - 1, b]) if (i >= 0 && i < n - 1) {
        const a = q[i], c = q[i + 1], e = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], t = clamp(((x - a[0]) * e[0] + (y - a[1]) * e[1] + (z - a[2]) * e[2]) / (e[0] ** 2 + e[1] ** 2 + e[2] ** 2));
        best = Math.min(best, Math.hypot(x - a[0] - e[0] * t, y - a[1] - e[1] * t, z - a[2] - e[2] * t) - a[3] - (c[3] - a[3]) * t);
      }
      return best;
    };
  };
  const spec = {
    id: 'golofa', name: 'ゴロファ・ポルテリ', size: 'オス、角の先から腹端まで約6.5cm', liftName: '払ってはね上げる',
    view: { target: [0, 1.45, 1.15], dist: 18 }, shadow: [1.6, 2.9], ground: 6,
    page: { bg: '#cddba9', ink: '#1f2a16', tab: '#b0c284', shade: '#2c3d17' }, // 竹の茎で暮らす虫なので、若葉色の地
    HEAD: [0, 1.05, 1.62], HINGE: [.42, 1.95, .28], FEELER: [.22, .84, 2.0],
    LEGS: [
      // 前脚は脛節と符節が極端に長い。符節は弓なりに内へ曲がる
      { id: 'fore', H: [.45, .72, 1.05], K: [1.5, 1.5, 1.0], A: [2.35, .32, 2.1], T: [1.8, .05, 5.03], shin: [.1, .1, .115, .14], spikes: [[.62, .13, .045], [.84, .15, .05], [.97, .16, .05]], low: [[.62, .16], [.84, .18], [.97, .18]], tarsus: [0, .27, .4, .525, .65, .89], arch: .3, bow: .36, claw: .34 },
      { id: 'mid', H: [.6, .65, 0], K: [1.5, 1.2, .15], A: [2.2, .3, 0], T: [3.2, .05, -.7], shin: [.085, .09, .11, .15], spikes: [[.58, .08, .05]], crown: true, low: [[.58, .12], [.97, .2]] },
      { id: 'hind', H: [.55, .65, -.7], K: [1.4, 1.2, -1.25], A: [1.85, .3, -1.99], T: [2.45, .05, -3.02], shin: [.085, .09, .115, .16], spikes: [[.55, .08, .05]], crown: true, low: [[.55, .12], [.97, .2]] },
    ],
    legSize: .85, wing: { w: 1.25, t: 1.02, ye: 1.2, z0: .36, len: 3.0, stria: .0008, outline: [.82, .46, 2.5, 2.15] },
    colors: { black: '#110e0a', deep: '#231a10', red: '#581f08', rust: '#64310a', amber: '#7b440d', hair: '#b48c34', wool: '#4d3712' },
    finish: { roughness: .42, clearcoat: .55, clearcoatRoughness: .28 },
    parts: [
      { name: '頭角', note: '細長く反り返り、縁にのこぎり状の歯が並ぶ', on: 'head', p: [0, 1.83, 3.2], n: [0, 0, 0] },
      { name: '胸角', note: 'ほぼ垂直に立ち、前面に金色の毛が密生する', on: 'body', p: [0, 3.21, 1.92], n: [0, 0, 0] },
      { name: '前脚の符節', note: '体長の半分を超える長さ。先の節に金色の毛', on: 'fore_L.r', p: [.36, .32, 1.4], n: [.3, .8, 0] },
      { name: '前脚の脛節', note: '長く、外側の先寄りに3本の棘', on: 'fore_L.t', p: [0, .1, 1.0], n: [.5, .6, 0] },
      { name: '触角', note: '先端の3枚が開閉する', on: 'head', p: [.62, .92, 2.16], n: [.5, .2, .5] },
      { name: '前胸背板', note: '赤みの強い褐色', on: 'body', p: [.55, 1.95, .95], n: [.3, 1, 0] },
      { name: '小楯板', note: '黒く縁取られた三角', on: 'body', p: [0, 2.13, .2], n: [0, 1, 0] },
      { name: '上翅', note: '黄褐色で、合わせ目に黒い帯が通る', on: 'body', p: [.7, 2.02, -1.0], n: [.5, 1, 0] },
      { name: '腹側の毛', note: '金色の毛が密生する', on: 'body', p: [.4, .55, -.9], n: [0, -1, 0] },
    ],
  };
  // 論文(Eberhard 1977)の戦い方: 頭角を下げて前脚を広げ、前脚で相手の脚をかき外した直後に頭をはね上げる
  spec.lift = (t, ease) => {
    const down = ease(t / .2) - ease((t - .43) / .05), up = ease((t - .43) / .06) - ease((t - .66) / .3);
    return { nod: .24 * down - .4 * up, pitch: -.05 * down - .1 * up, y: .06 * down + .1 * up };
  };
  spec.reach = (t, ease) => {
    const open = ease(t / .16) - ease((t - .24) / .12), rake = ease((t - .37) / .07) - ease((t - .62) / .3), out = ease((t - .2) / .12) - ease((t - .37) / .07);
    return [.35 * open - .25 * rake, .55 * open + .3 * out + .12 * rake, .1 * open + .35 * out - .75 * rake];
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER } = spec;

    // 胸部下面と腹部
    const under = blend(.25, ell([0, 1.1, -.05], [1.0, .55, .85]), ell([0, 1.12, -1.25], [1.1, .57, 1.3]), ell([0, .8, .1], [.6, .27, .7]));
    const neck = ell([0, 1.2, .36], [.8, .78, .32]); // 前胸と上翅の間に見える、毛の生えた部分
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.85, -1.16, -1.47, -1.77, -2.06].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.15 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.3, .3, -2.8], [1.3, 2.15, 1.05], h * 1.15), shell, (x, y, z) => mix(COL.wool, COL.deep, .5 * step(.75, 1.05, y) * (1 - step(0, .15, z)) + .35 * Math.abs(Math.sin(x * 41 + z * 23) * Math.sin(z * 37 - x * 19))), body);

    // 上翅: 合わせ目に黒い帯、外縁に黒い縁取り、ごく薄いしみ
    const blots = Array.from({ length: 34 }, () => [.15 + rnd() * .95, .1 - rnd() * 2.6, .05 + rnd() * .1, .25 + rnd() * .6]), blot = (x, z) => blots.reduce((m, [a, b, r, d]) => Math.max(m, d * Math.exp(-(((x - a) / r) ** 2) - ((z - b) / r / 1.4) ** 2)), 0);
    elytra((ax, y, z) => {
      const u = clamp((.36 - z) / 3), band = .06 + .045 * u;
      return mix(mix(mix(COL.rust, COL.amber, .75 - .5 * step(.75, 1.15, ax)), COL.red, .7 * blot(ax, z) + .35 * step(.7, 1, u)), COL.black, 1 - step(band, band + .03, ax) + 1 - step(.03, .075, y - 1.2 + .1 * u));
    });
    scutellum({ z: .35, y: 1.97, w: .19, len: .29, rise: .105, fine: .4, ink: (x, t) => mix(COL.amber, COL.black, step(.55, .75, Math.max(Math.abs(x) / (.19 * (1 - t) + .02), t * 1.1))) });

    // 前胸背板: 丸く盛り上がり、前は急に落ちる。頂から胸角が立つ
    const dome = blend(.2, ell([0, 1.3, .85], [.92, .87, .8]), ell([0, 1.45, 1.1], [.56, .72, .55]), ell([0, .95, .95], [.62, .42, .55]));
    const thorax = blend(.18, dome, cone([0, 1.95, 1.3], [0, 2.4, 1.51], .24, .07));
    const rim = z => 1.7 - .65 * (z - .5); // 前胸背板の下の縁。前ほど低い
    make('pronotum', mesh((x, y, z) => -smin(-thorax(x, y, z) - .02 * Math.exp(-(((Math.abs(x) - .8) / .07) ** 2) - ((z - 1.0) / .08) ** 2) * step(1.4, 1.55, y), -(.5 - z), .05), [-1.12, .22, .22], [1.12, 2.6, 1.9], h * .9), shell, (x, y, z) => {
      const e = y - rim(z), ax = Math.abs(x), under = ax > .45 || y < 1.05 ? 1 - step(-.02, .05, e) : 0;
      return mix(mix(mix(mix(COL.red, COL.rust, step(.08, .45, ax)), COL.amber, .75 * step(.3, .8, ax)), COL.deep, .4 * Math.exp(-((x / .13) ** 2)) * step(.7, 1.3, z)), under > .5 && e < -.07 ? COL.wool : COL.black, under + .95 * (1 - step(.53, .58, z)) + .85 * Math.exp(-(((ax - .82) / .045) ** 2) - ((z - 1.0) / .06) ** 2) + step(2.2, 2.5, y));
    }, body);
    const back = smooth(BACKHORN), front = smooth(HEADHORN), fine = Math.min(h * .55, .024);
    make('pronotal_horn', mesh(tube(BACKHORN), [-.24, 1.72, 1.1], [.24, 3.98, 2.76], fine), shell, (x, y) => mix(COL.red, COL.black, step(2.1, 2.55, y)), body);
    // 胸角の前面の毛
    const mat = []; for (let i = 0; i < 620; i++) { const { p, n } = along(back, .42 + .55 * rnd()), a = (rnd() - .5) * 2.2, r = p[3] * .9; mat.push([[Math.sin(a) * r, p[1] - n[1] * Math.cos(a) * r, p[2] - n[2] * Math.cos(a) * r], [Math.sin(a) * .05, -n[1] * .09 - .04 - rnd() * .04, -n[2] * .09 + rnd() * .03], .0065]); }
    hairs('horn_hair', mat, body);

    // 頭: 小さく、前へ下がる。頭楯の先は二つに割れる
    const skull = blend(.1, ell([0, .97, 1.78], [.33, .3, .36]), ell([0, .76, 2.02], [.24, .15, .2]), both(m => cone(m([.09, .68, 2.12]), m([.12, .64, 2.23]), .07, .03)), both(m => cone(m([.26, .95, 1.98]), m([.35, .96, 1.86]), .06, .04)), cone([0, .86, 1.95], [0, .98, 2.25], .13, .08));
    make('head_shell', mesh(skull, [-.55, .42, 1.25], [.55, 1.45, 2.45], h * .75), shell, (x, y) => mix(COL.black, COL.deep, step(1.0, 1.3, y)), head, HEAD);
    // 頭角: 後ろ側の両縁に、のこぎり状の歯が互い違いに並ぶ
    const teeth = []; for (let i = 0; i < 24; i++) { const { p, n, d } = along(front, .2 + .72 * i / 23), s = i & 1 ? 1 : -1, r = p[3]; teeth.push(cone([s * r * .45, p[1] + n[1] * r * .6, p[2] + n[2] * r * .6], [s * r * .62, p[1] + n[1] * (r + .055) + d[1] * .025, p[2] + n[2] * (r + .055) + d[2] * .025], .036, .014)); }
    make('cephalic_horn', mesh(blend(.012, tube(HEADHORN), ...teeth), [-.24, .6, 1.7], [.24, 3.02, 3.78], fine), shell, () => COL.black, head, HEAD);
    for (const [s, n] of SIDES) {
      eye(n, [.29, .95, 1.8], .115);
      const m = p => [p[0] * s, ...p.slice(1)], beads = [0, 1, 2, 3, 4].map(i => ell(m([.42 + i * .04, .85 + i * .006, 2.05 + i * .004]), [.032, .032, .032])), lam = [0, 1, 2].map(i => ell(m([.6 + i * .046, .9 + i * .008, 2.13 + i * .008]), [.027, .055, .12]));
      make('antenna_shell_' + n, mesh(blend(.015, chain([[.22, .84, 2.0, .036], [.32, .84, 2.05, .032], [.41, .85, 2.05, .042]].map(m)), ...beads, cone(m([.56, .88, 2.06]), m([.7, .9, 2.07]), .03, .028), ...lam), s > 0 ? [.1, .72, 1.88] : [-.82, .72, 1.88], s > 0 ? [.82, 1.06, 2.34] : [-.1, 1.06, 2.34], Math.min(h * .45, .024)), shell, () => COL.black, k.antennae[n], Kit.mirror(FEELER, s));
      make('palp_' + n, mesh(chain(smooth([[.14, .68, 1.98, .036], [.22, .6, 2.1, .034], [.24, .56, 2.22, .036], [.21, .55, 2.3, .026]]).map(m)), s > 0 ? [.02, .42, 1.84] : [-.36, .42, 1.84], s > 0 ? [.36, .82, 2.42] : [-.02, .82, 2.42], Math.min(h * .6, .03)), shell, () => COL.deep, head, HEAD);
    }

    // 金色の毛: 腹側一面、前胸の縁の下、前胸と上翅の間、頭のまわり
    const belly = (x, y, z) => Math.min(under(x, y, z), z > .42 ? dome(x, y, z) : 9), wool = [];
    for (let i = 0; i < 3200; i++) {
      const z = -2.3 + 3.75 * rnd(), x = (rnd() * 2 - 1) * (z > .42 ? .75 : 1.02) * Math.sqrt(Math.max(.05, 1 - ((z + .4) / 2.2) ** 4)); let y = .2;
      for (let j = 0; j < 40 && y < 1.5; j++) y += Math.max(.004, belly(x, y, z) * .8);
      if (y < 1.45) wool.push([[x, y, z], [x * .12 + (rnd() - .5) * .1, -.1 - rnd() * .15, (rnd() - .5) * .18 - .04], .011]);
    }
    for (let i = 0; i < 1500; i++) { const s = i & 1 ? 1 : -1, z = .55 + rnd() * 1.0; let x = 1.3; const y = rim(z) - .06 - rnd() * .62; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, dome(x, y, z) * .8); wool.push([[s * x, y, z], [s * (.06 + rnd() * .06), -.1 - rnd() * .17, (rnd() - .5) * .12], .01]); }
    hairs('body_fringe', wool, body);
    const collar = []; for (let i = 0; i < 900; i++) { const a = (rnd() - .5) * 3.4, z = .36 + rnd() * .16, r = Math.sqrt(1 - ((z - .36) / .32) ** 2); collar.push([[Math.sin(a) * .8 * r, 1.2 + Math.cos(a) * .78 * r, z], [Math.sin(a) * .05 + (rnd() - .5) * .06, .02 + Math.cos(a) * .04, -.05 - rnd() * .08], .009]); }
    hairs('collar_hair', collar, body);
    const ruff = []; for (let i = 0; i < 620; i++) { const a = (rnd() - .5) * 4.8, z = 1.66 + rnd() * .38, r = .3 - (z - 1.72) * .3; ruff.push([[Math.sin(a) * r, .95 + Math.cos(a) * r * .9, z], [Math.sin(a) * .1, Math.cos(a) * .09, .06 + rnd() * .08], .006]); }
    hairs('mouth_brush', ruff, head, HEAD);

    legs({ femur: () => COL.black, tibia: () => COL.black });
    for (const L of k.rig.filter(l => l.id === 'fore')) { // 前脚の最後の節の下面に生える毛
      const pad = []; for (let i = 0; i < 150; i++) { const z = L.l3 * (.68 + .2 * rnd()); pad.push([[(rnd() - .5) * .07 + (L.tag.at(-1) === 'L' ? .36 : -.36) * Math.sin(Math.PI * z / L.l3), .3 * Math.sin(Math.PI * z / L.l3) - .025, z], [(rnd() - .5) * .05, -.07 - rnd() * .05, .02 + rnd() * .03], .0065]); }
      hairs('tarsus_hair_' + L.tag, pad, L.r);
    }
    return k;
  }
  return { build, spec, HEADHORN, BACKHORN, along };
})();
if (typeof module !== 'undefined') module.exports = Golofa3D;
