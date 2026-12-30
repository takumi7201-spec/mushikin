// ミヤマクワガタ(Lucanus maculifemoratus)大型オスの3Dモデル。形はすべてコードで生成する。
// 比率は写真(真上・頭部・斜め・腹側)を測って合わせた
const Miyama3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, sliced, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。外へ大きく張り出し、ゆるく下へ反る
  const JAWLINE = [[.4, .98, 2.2, .24], [.62, .99, 2.36, .21], [.78, .98, 2.56, .185], [.98, .95, 2.81, .165], [1.13, .91, 3.09, .15], [1.27, .87, 3.38, .133], [1.35, .83, 3.68, .112], [1.35, .8, 3.93, .1], [1.31, .79, 4.15, .082], [1.25, .8, 4.36, .055], [1.16, .82, 4.52, .016]];
  // 内歯 [根元, 先, 根元の太さ]。先の二又、間の小さな3本、付け根寄りの1本
  const TEETH = [[[1.29, .8, 4.08], [.87, .82, 4.16], .1], [[1.27, .82, 3.84], [1.13, .82, 3.8], .05], [[1.24, .86, 3.52], [1.0, .86, 3.62], .078], [[1.12, .9, 3.24], [.93, .9, 3.32], .072], [[.8, .97, 2.78], [.63, .97, 2.94], .1]];
  const spec = {
    id: 'miyama', name: 'ミヤマクワガタ', size: '大型のオス、全長約6.8cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab,
    view: { target: [0, .85, .85], dist: 15 }, page: { bg: '#c4ddd2', ink: '#16271f', tab: '#a3c4b6', shade: '#1f3b30', sky: [.3, .32, .3] }, // 深い山の朝もや
    shadow: [1.5, 3.1],
    HEAD: [0, .95, 1.2], HINGE: [.38, 1.46, .28], FEELER: [.76, .9, 2.02], JAW: [.5, .98, 2.16],
    LEGS: [
      { id: 'fore', H: [.42, .6, .82], K: [1.32, 1.05, 1.08], A: [2.05, .28, 2.02], T: [2.86, .05, 2.96], claw: .25, spikes: [[.36, .05, .042], [.5, .06, .042], [.64, .075, .045], [.8, .09, .05], [.98, .18, .062]], low: [[.45, .1], [.72, .12], [.97, .22]] },
      { id: 'mid', H: [.5, .5, -.1], K: [1.56, 1.06, -.04], A: [2.46, .28, -.44], T: [3.6, .05, -.92], claw: .25, spikes: [[.45, .07, .04], [.68, .1, .045]], crown: true, low: [[.58, .14], [.97, .16]] },
      { id: 'hind', H: [.46, .5, -.78], K: [1.4, 1.02, -1.34], A: [2.0, .28, -2.4], T: [2.56, .05, -3.6], claw: .25, spikes: [[.45, .06, .04], [.68, .09, .045]], crown: true, low: [[.6, .11], [.97, .16]] },
    ],
    legSize: .76,
    wing: { w: .99, t: .7, ye: .92, z0: .36, len: 2.6, stria: .0008, outline: [.92, .4, 2.7, 2.2], grid: [110, 160] },
    colors: { black: '#0d0808', deep: '#1d0f0c', brown: '#20120f', rust: '#3c1711', gold: '#7a5f2f', amber: '#c9701a', hair: '#a87c38' }, finish: { roughness: .42, clearcoat: .5, clearcoatRoughness: .28 },
    parts: [
      { name: '大アゴ', note: '外へ張り出す。先は二又', on: 'jaw', p: [1.3, 1.0, 3.4], n: [.4, 1, 0] },
      { name: '内歯', note: '根元の1本と、先寄りに並ぶ小さな歯', on: 'jaw', p: [1.02, .92, 3.6], n: [-.2, 1, 0] },
      { name: '耳状突起', note: '頭の後ろの両すみ。大きなオスほど目立つ', on: 'head', p: [.68, 1.47, 1.3], n: [.2, 1, -.2] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [.93, .93, 1.88], n: [1, 0, 0] },
      { name: '触角', note: '10節。折れた先に4枚の櫛', on: 'head', p: [1.75, 1.06, 3.0], n: [.3, .4, .4] },
      { name: '前胸背板', note: '頭より狭い。金色の毛が生える', on: 'body', p: [.4, 1.5, .8], n: [.1, 1, 0] },
      { name: '上翅', note: '金色の細かい毛。ぬれると黒っぽく見える', on: 'body', p: [.6, 1.46, -1.0], n: [.4, 1, 0] },
      { name: '腿節', note: '橙色の長い紋。学名の由来', on: 'mid_L.f', p: [-.13, 0, .55], n: [-1, .3, 0] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
      { name: '腹板', note: '腹側の節。ここにも毛が多い', on: 'body', p: [.3, .5, -1.2], n: [0, -1, 0] },
    ],
  };
  // 頭の上の板: 後ろの両すみが耳のように張り出し、縁が立ち上がる
  const flat = (x, z, hx, hz, r) => { const a = Math.abs(x) - hx + r, b = Math.abs(z) - hz + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
  const rimOf = (x, z) => smin(flat(x, z - 1.7, .9, .36, .16), Math.hypot(x - .6, (z - 1.36) * .95) - .315, .08); // 真上から見た輪郭。負が内側
  const crownY = (ax, z, rim) => 1.2 + .24 * step(.34, .82, ax) * (1 - step(1.3, 1.95, z)) + .1 * Math.exp(-((rim / .1) ** 2)) * step(.35, .62, ax) * (1 - step(1.8, 2.04, z));

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;
    // 毛の生えた面: つやの上に、金色の光を薄く散らす
    const furry = new THREE.MeshPhysicalMaterial({ name: 'furry', vertexColors: true, roughness: .52, clearcoat: .3, clearcoatRoughness: .36, sheen: .3, sheenRoughness: .4, sheenColor: new THREE.Color('#8a6c34') });
    const wave = (x, z) => Math.sin(x * 6.3 + 2.4 * Math.sin(z * 2.9)) * Math.sin(z * 5.1 + 1.9 * Math.sin(x * 4.7)), grain = (x, y, z) => { const v = Math.sin(x * 1271.3 + y * 3117.7 + z * 747.1) * 43758.5; return v - Math.floor(v); };
    const fur = (base, x, y, z, much) => mix(base, COL.gold, clamp(much + .16 * wave(x, z)) * (.15 + .85 * grain(x, y, z)));

    // 胸部下面と腹部
    const under = blend(.22, ell([0, .84, -.1], [.84, .4, .75]), ell([0, .86, -1.02], [.88, .4, 1.18]), ell([0, .59, .05], [.42, .16, .55]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .14 * x * x, s = [-.78, -1.06, -1.34, -1.6, -1.86].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return under(x, y, z) + (y < .92 ? .024 * s : 0);
    }, [-1.22, .16, -2.55], [1.22, 1.58, 1.0], h * 1.15), furry, (x, y, z) => fur(COL.deep, x, y, z, .55 * step(-.9, .2, z) + .2), body);

    // 上翅: 毛は付け根と縁に多い。会合線は黒い
    elytra((ax, y, z, s) => {
      const u = clamp((.36 - z) / 2.6), edge = step(.55, .95, ax) + (1 - step(0, .2, u)) + .6 * step(.8, 1, u);
      return mix(fur(mix(COL.brown, COL.rust, .35 * step(.2, .6, ax)), ax + (s > 0 ? 0 : 1.7), y, z, .16 + .5 * edge), COL.black, Math.exp(-((ax / .04) ** 2)) * .8 + 1 - step(.02, .08, y - .92 + .1 * u));
    }, furry);
    scutellum({ z: .34, w: .17, len: .26, over: .014, fine: .42, outline: t => (1 - t) ** .8, ink: () => mix(COL.gold, COL.brown, .45) });

    // 前胸: 頭より狭い四角い板。側縁はゆるく波打つ
    const plate = sliced([[.16, .95, .34, .28, .64], [.32, .95, .5, .36, .78], [.58, .96, .56, .39, .8], [.86, .97, .54, .38, .82], [1.04, .97, .44, .32, .78], [1.2, .97, .2, .18, .56]]), lip = both(m => chain(smooth([[.72, .95, .34, .05], [.79, .95, .6, .055], [.83, .95, .88, .06], [.74, .95, 1.1, .05]]).map(m), .02)), pro = blend(.08, plate, lip);
    make('pronotum', mesh((x, y, z) => Math.max(pro(x, y, z) + .016 * Math.exp(-((x / .05) ** 2)) * step(1.3, 1.4, y), .26 - .03 * x * x - z, z - 1.14), [-1.04, .4, .1], [1.04, 1.68, 1.3], h * .95), furry, (x, y, z) => mix(fur(COL.brown, x, y, z, .42 + .4 * step(.4, .8, Math.abs(x)) + .3 * (1 - step(.3, .45, z))), COL.black, .6 * Math.exp(-((x / .05) ** 2)) + .7 * step(1.08, 1.14, z)), body);

    // 頭: 低い箱の上に、耳のように張り出す板が乗る
    const base = blend(.14, ell([0, .96, 1.62], [.8, .3, .62]), ell([0, .98, 1.22], [.62, .33, .3]), both(m => ell(m([.56, .96, 1.98]), [.3, .22, .24])), ell([0, .86, 2.1], [.3, .12, .22])), snout = blend(.03, cone([0, .97, 2.16], [0, .93, 2.36], .15, .07), both(m => cone(m([.7, .98, 2.0]), m([.86, .98, 1.9]), .1, .05)));
    const skull = (x, y, z) => {
      const ax = Math.abs(x), rim = rimOf(ax, z), top = crownY(ax, z, rim), d = Math.max(rim, Math.abs(y - top + .05) - .05) * .75; // 板
      return smin(smin(base(x, y, z) + (y > 1 ? .05 * Math.exp(-((x / .4) ** 2) - ((z - 2.1) / .2) ** 2) : 0), d, .09), snout(x, y, z), .05);
    };
    make('head_shell', mesh(skull, [-1.1, .5, .78], [1.1, 1.72, 2.56], h * .82), furry, (x, y, z) => {
      const ax = Math.abs(x), rim = rimOf(ax, z), on = step(-.1, 0, y - crownY(ax, z, rim) + .02), edge = Math.exp(-(((rim + .01) / .05) ** 2));
      return mix(mix(COL.black, fur(mix(COL.brown, COL.rust, .55), x, y, z, .22 + .16 * step(1.7, 1.95, z)), on), COL.black, on * edge * .85 + .7 * step(2.02, 2.12, z) * (1 - step(2.14, 2.24, z)));
    }, head, HEAD);

    const left = blend(.045, chain(smooth(JAWLINE), .04), ...TEETH.map(([a, b, r]) => cone(a, b, r, .016)));
    const inner = (x, z) => { let m = 9; for (const [a, b] of TEETH) m = Math.min(m, Math.hypot(x - (a[0] * .3 + b[0] * .7), z - (a[2] * .3 + b[2] * .7))); return m; };
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.08, .55, 1.86] : [-1.6, .55, 1.86], s > 0 ? [1.6, 1.36, 4.68] : [-.08, 1.36, 4.68], h * .72), shell, (x, y, z) => mix(mix(COL.rust, COL.brown, .3 + .3 * wave(x * s, z)), COL.black, clamp(step(4.0, 4.4, z) + 1 - step(.14, .24, inner(x * s, z)))), k.jaws[n], mirror(JAW, s));
      eye(n, [.88, .94, 1.88], .125);
      // 触角: 長い柄節の先で折れ、先端の4節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)], at = t => [1.5 + .24 * t, .99 + .07 * t, 2.46 + .72 * t]; // 折れた先
      const beads = [0, 1, 2, 3, 4].map(i => ell(m(at(.06 + i * .1)), [.03, .028, .036])), comb = [0, 1, 2, 3].map(i => { const [x, y, z] = at(.62 + i * .125); return cone(m([x, y, z]), m([x - .17 + i * .01, y + .01, z + .07]), .032, .024); });
      make('antenna_shell_' + n, mesh(blend(.018, chain(smooth([[.76, .9, 2.02, .032], [1.1, .93, 2.2, .027], [1.49, .985, 2.44, .046]]).map(m)), ...beads, cone(m(at(.5)), m(at(1)), .024, .026), ...comb), s > 0 ? [.62, .76, 1.88] : [-1.9, .76, 1.88], s > 0 ? [1.9, 1.2, 3.36] : [-.62, 1.2, 3.36], h * .45), shell, () => COL.deep, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.18, .76, 2.06, .034], [.28, .7, 2.24, .03], [.27, .67, 2.42, .036], [.18, .67, 2.52, .025]]).map(m)), s > 0 ? [.06, .52, 1.92] : [-.44, .52, 1.92], s > 0 ? [.44, .88, 2.64] : [-.06, .88, 2.64], h * .6), shell, () => COL.deep, head, HEAD);
    }

    // 毛: 口の房(橙色)、頭と前胸の後ろの縁、体の下側
    const brush = []; for (let i = 0; i < 90; i++) { const x = (rnd() - .5) * .22; brush.push([[x, .84 + rnd() * .06, 2.2 + rnd() * .16], [x * .4 + (rnd() - .5) * .06, -.03 - rnd() * .05, .08 + rnd() * .08], .007]); }
    hairs('mouth_brush', brush, head, HEAD);
    const ruff = []; for (let i = 0; i < 420; i++) { const a = (rnd() - .5) * 2.5, f = i % 2 ? .27 : 1.1, w = f < 1 ? .74 : .7, t = f < 1 ? .5 : .4; ruff.push([[Math.sin(a) * w, .96 + Math.cos(a) * t, f + rnd() * .05], [Math.sin(a) * .03 + (rnd() - .5) * .04, .012 + Math.cos(a) * .02, (f < 1 ? -1 : 1) * (.05 + rnd() * .06)], .007]); }
    hairs('collar_hair', ruff, body);
    const fringe = []; for (let i = 0; i < 700; i++) { const s = i & 1 ? 1 : -1, z = -.9 + rnd() * 2, y = .6 + rnd() * .22; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, Math.min(z, .7)) * .8); fringe.push([[s * x, y, z], [s * (.04 + rnd() * .05), -.05 - rnd() * .06, (rnd() - .5) * .1], .006]); }
    hairs('body_fringe', fringe, body);

    // 腿節の橙色の紋: 根元と膝を残して、側面に長く入る
    legs({ femur: (y, t) => mix(COL.black, COL.amber, (1 - step(.055, .1, Math.abs(y - .01))) * step(.12, .24, t) * (1 - step(.74, .84, t))), tibia: (y, t) => mix(COL.rust, COL.black, .25 + .7 * step(.82, 1, t) + 1.6 * clamp(y - .1)) });
    return k;
  }
  return { build, spec, JAWLINE, TEETH };
})();
if (typeof module !== 'undefined') module.exports = Miyama3D;
