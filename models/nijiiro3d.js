// ニジイロクワガタ(Phalacrognathus muelleri)オスの3Dモデル。形はすべてコードで生成する。
// 真上の写真(大型のオス)の1pxを0.00877cmとして測った。高さと反りは、横と斜めの写真から見積もった
const Nijiiro3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, rbox, smooth, tube, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 太さ]。前へまっすぐ伸びながら、先へ向かって大きく反り上がる
  const JAWLINE = [[.36, 1.2, 2.26, .19], [.38, 1.17, 2.48, .172], [.4, 1.165, 2.89, .147], [.44, 1.31, 3.41, .138], [.47, 1.56, 3.74, .134], [.5, 1.76, 3.92, .13]];
  // 先の二又: 外へふくらんでから内へ曲がる長い枝、内側の短い枝
  const FORK = [[[.5, 1.73, 3.89, .13], [.61, 1.92, 4.04, .1], [.57, 2.08, 4.17, .062], [.4, 2.19, 4.27, .018]], [[.46, 1.71, 3.88, .11], [.37, 1.83, 4.05, .068], [.31, 1.88, 4.19, .018]]];
  // 付け根の上の大きな歯 [付け根2点, 先]
  const HORNLET = [[.44, 1.22, 2.34], [.45, 1.22, 2.68], [.67, 1.72, 2.62]];
  // 前胸の輪切り [z, 上の半径, 下の半径, 横の半径]。中心の高さは1.18
  const CHEST = [[.3, .72, .4, .88], [.5, .87, .42, .99], [.61, .97, .43, 1.05], [.8, 1.1, .44, 1.125], [1.13, 1.235, .45, 1.185], [1.48, 1.22, .45, 1.155], [1.68, 1.11, .44, 1.07], [1.82, .98, .42, .96], [1.95, .82, .38, .8], [2.1, .62, .3, .62]];
  const RIM = [[1.0, 1.1, .54], [1.13, 1.05, .78], [1.195, 1.02, 1.13], [1.165, 1.04, 1.46], [1.06, 1.08, 1.68], [.9, 1.12, 1.8]]; // 前胸の横の縁
  const spec = {
    id: 'nijiirokuwagata', name: 'ニジイロクワガタ', size: 'オス、体長約7.0cm(大アゴを含む)', liftName: 'はさんで上げる', lift: Kit.grab,
    view: { target: [0, 1.1, .7], dist: 16.5 }, shadow: [1.5, 2.9], ground: 4.9,
    page: { bg: '#e8d3dc', ink: '#2c1a27', tab: '#d3b4c5', shade: '#3b2433', // 虹色と黒いアゴが見分けやすい薄紅
      sky: [.16, .17, .19], lamps: [[-9, 6, 1, .1, 5, 11, 4], [9, 5, 0, .1, 5, 11, 2.8], [0, 5, 11, 9, 3, .1, 2.4], [0, 6, -11, 9, 3, .1, 2.4], [1.5, 11, 1, 1.4, .1, 4, 5], [0, -6, 0, 20, .1, 20, .45]] },
    HEAD: [0, 1.2, 1.75], HINGE: [.4, 1.8, .36], FEELER: [.47, 1.02, 2.1], JAW: [.38, 1.18, 2.28],
    LEGS: [
      { id: 'fore', H: [.6, .8, 1.3], K: [1.5, 1.15, 1.6], A: [2.05, .3, 2.35], T: [2.55, .05, 3.15], shin: [.1, .105, .135, .165], spikes: [[.3, .08, .05], [.45, .1, .055], [.6, .12, .055], [.76, .14, .06], [.94, .17, .065]], low: [[.45, .13], [.7, .17], [.97, .22]] },
      { id: 'mid', H: [.62, .7, .05], K: [1.6, 1.15, .15], A: [2.35, .3, -.25], T: [3.15, .05, -.85], shin: [.085, .085, .095, .115], spikes: [[.6, .05, .04]], crown: true, low: [[.6, .1], [.97, .16]] },
      { id: 'hind', H: [.55, .7, -.7], K: [1.42, 1.12, -1.1], A: [2.0, .3, -2.25], T: [2.5, .05, -3.2], shin: [.085, .085, .095, .115], spikes: [[.6, .04, .035]], crown: true, low: [[.6, .1], [.97, .16]] },
    ],
    legSize: .9, tarsus: [0, .11, .22, .33, .45, .84], // 最後の節が長い
    wing: { w: 1.14, t: 1.04, ye: 1.0, z0: .45, len: 3.17, stria: 0, outline: [.84, .2, 2.8, 2.0], crest: [.16, .93], grid: [110, 150], cuts: [0, .1, .36, .66, .9, .9995] },
    colors: { black: '#0c0a0c', deep: '#1c1512', wine: '#2e0a16', crimson: '#7d1427', amber: '#a8661a', leaf: '#4a7a1c', jade: '#17683a', bronze: '#573a26', brass: '#8f6338', rose: '#8c3a2a', hair: '#8a6a36' },
    finish: { roughness: .38, clearcoat: .7, clearcoatRoughness: .1 },
    parts: [
      { name: '大アゴ', note: '前へ伸びながら大きく反り上がる', on: 'jaw', p: [.44, 1.31, 3.41], n: [0, 0, 0] },
      { name: '二又の先', note: '長い枝が外へふくらんで内へ曲がる', on: 'jaw', p: [.58, 2.05, 4.13], n: [0, 0, 0] },
      { name: '付け根の歯', note: '大アゴの上に立つ三角の歯', on: 'jaw', p: [.6, 1.56, 2.6], n: [.4, .4, .2] },
      { name: '複眼', note: '頭の左右', on: 'head', p: [.62, 1.17, 1.98], n: [1, 0, 0] },
      { name: '前胸背板', note: '丸く盛り上がり、艶を抑えた青銅色', on: 'body', p: [.35, 2.38, 1.2], n: [.2, 1, 0] },
      { name: '小楯板', note: '左右の上翅にはさまる', on: 'body', p: [0, 2.06, .3], n: [0, 1, 0] },
      { name: '上翅', note: '見る角度で赤紫から赤、緑へ色が変わる', on: 'body', p: [.62, 1.86, -.8], n: [.5, 1, 0] },
      { name: '前脚の脛節', note: '外側に歯が並ぶ', on: 'fore_L.t', p: [0, .12, .75], n: [.5, .5, .3] },
      { name: '腹板', note: '腹側の節', on: 'body', p: [.3, .52, -1.4], n: [0, -1, 0] },
    ],
  };

  const slices = smooth(CHEST, 10), chest = (x, y, z) => { // z で切った、上下で高さの違う楕円
    let i = 0; while (i < slices.length - 2 && slices[i + 1][0] < z) i++;
    const a = slices[i], b = slices[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])), [, up, low, u] = a.map((w, j) => w + (b[j] - w) * t), Y = y - 1.18, v = Y > 0 ? up : low;
    const A = Math.hypot(x / u, Y / v), B = Math.hypot(x / u / u, Y / v / v); return B < 1e-9 ? -Math.min(u, v) : A * (A - 1) / B;
  };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;
    const coat = (name, o) => new THREE.MeshPhysicalMaterial({ name, vertexColors: true, ...o });
    // 上翅の色は薄膜の干渉で出す。正面で赤紫、斜めになるほど赤、橙、緑へずれる
    const mirrorCoat = coat('elytra', { metalness: 1, roughness: .13, iridescence: .65, iridescenceIOR: 1.45, iridescenceThicknessRange: [470, 470], clearcoat: .3, clearcoatRoughness: .05 });
    const satin = coat('bronze', { metalness: .85, roughness: .4, clearcoat: .15, clearcoatRoughness: .3 });
    // 写真の色の並び: 中央の赤紫→赤→橙→緑。q は 0〜1
    const RAMP = [[0, COL.wine], [.42, COL.wine], [.62, COL.crimson], [.78, COL.amber], [.88, COL.leaf], [1, COL.jade]], rainbow = q => { let i = 0; while (i < RAMP.length - 2 && RAMP[i + 1][0] < q) i++; const [a, c] = RAMP[i], [b, d] = RAMP[i + 1]; return mix(c, d, (q - a) / (b - a)); };

    // 胸部下面と腹部
    const under = blend(.24, ell([0, .95, -.05], [.96, .45, 1.0]), ell([0, .97, -1.2], [1.0, .48, 1.42]), ell([0, .74, .4], [.68, .26, .8]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .14 * x * x, s = [-.95, -1.28, -1.6, -1.92, -2.22].reduce((m, c) => m + Math.exp(-(((bow - c) / .033) ** 2)), 0);
      return under(x, y, z) + (y < 1.02 ? .026 * s : 0);
    }, [-1.25, .3, -2.8], [1.25, 1.65, 1.4], h * 1.15), satin, (x, y, z) => mix(COL.deep, COL.leaf, .12 + .08 * Math.sin(x * 9) * Math.sin(z * 7)), body);

    elytra((ax, y, z) => {
      const u = clamp((.45 - z) / 3.17), side = Math.atan2(ax / 1.14, Math.max(.001, (y - 1) / 1.04)) / 1.57, wave = .05 * Math.sin(z * 5.3 + ax * 3) + .03 * Math.sin(z * 13 - ax * 7);
      const q = Math.max(side + wave * side, .55 + .5 * step(.82, .97, u + wave), .84 * (1 - step(0, .05, u)));
      return mix(rainbow(q), COL.jade, 1 - step(.012, .035, ax));
    }, mirrorCoat);
    scutellum({ z: .46, y: 1.76, w: .19, len: .29, rise: .17, bend: .5, fine: .36, outline: t => Math.sqrt(1 - t ** 1.7), mat: satin, ink: (x, t) => mix(COL.bronze, COL.leaf, step(.55, .9, Math.hypot(x / .19, t ** .9))) });

    // 前胸背板: 丸く高い。横の縁は薄く張り出し、後ろ半分に細かいぎざぎざが並ぶ
    const rim = smooth(RIM), beads = Array.from({ length: 13 }, (_, i) => rim[Math.round(1 + i * 1.12)]).map(p => ell(p.map((v, j) => v + (j ? 0 : .035)), [.034, .03, .034]));
    const plate = blend(.09, chest, both(m => chain(rim.map(p => m([...p, .04])), .01))), saw = blend(.02, plate, ...beads, ...beads.map(f => (x, y, z) => f(-x, y, z)));
    make('pronotum', mesh((x, y, z) => -smin(smin(-saw(x, y, z), z - .49 - .03 * Math.cos(x * 3), .05), 2.0 - .25 * x * x - z, .07), [-1.34, .62, .36], [1.34, 2.54, 2.1], h * .85), satin, (x, y, z) => {
      // 青銅色→赤→橙→緑と、縁のきわだけ色が変わる
      const f = 2.0 - .25 * x * x - z, e = Math.min((y - 1.04) / .16, f / .09, (z - .5) / .07) + .25 * Math.sin(x * 8 + z * 11), bronze = mix(COL.brass, COL.bronze, step(.1, .85, Math.hypot(x, z - 1.2)));
      const neck = (1 - step(.76, .88, Math.hypot(x / .74, (y - 1.18) / .75))) * step(1.7, 1.85, z); // 頭の入る穴は暗く
      return y < .98 && Math.abs(x) < 1.02 ? COL.deep : mix( mix(mix(mix(COL.leaf, COL.amber, step(.1, .6, e)), COL.rose, step(.6, 1.1, e)), bronze, step(1.1, 1.8, e)), COL.deep, neck);
    }, body);

    // 頭: 小さく、前胸の下から出る。点刻のある金緑色
    const skull = blend(.1, rbox([0, 1.2, 1.92], [.5, .25, .42], .16), ell([0, 1.3, 1.85], [.42, .3, .4]), both(m => ell(m([.38, 1.18, 2.22]), [.18, .19, .16])));
    make('head_shell', mesh((x, y, z) => -smin(-skull(x, y, z), (Math.hypot(x / .2, (z - 2.48) / .24) - 1) * .2, .05), [-.72, .7, 1.3], [.72, 1.75, 2.5], h * .75), satin, (x, y, z) => mix(mix(mix(COL.rose, COL.amber, step(.05, .3, Math.abs(x))), COL.leaf, step(.25, .5, Math.abs(x)) + step(2.1, 2.3, z)), COL.black, .8 * step(.55, .85, Math.sin(x * 71 + z * 19) * Math.sin(z * 83 - x * 23)) + 1 - step(.95, 1.1, y)), head, HEAD);

    // 大アゴ
    const jaw = blend(.05, tube(JAWLINE), ell([.32, 1.17, 2.38], [.19, .15, .17]), ...FORK.map(p => chain(smooth(p), .01)),
      ...[0, .33, .67, 1].map(t => cone(HORNLET[0].map((v, i) => v + (HORNLET[1][i] - v) * t), HORNLET[2], .12 - .035 * t, .018))), teeth = [[.2, 2.36], [.17, 2.45], [.19, 2.54]].map(([x, z]) => cone([x + .08, 1.15, z], [x - .035, 1.15, z + .015], .045, .016));
    const left = blend(.02, jaw, ...teeth);
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => left(x * s, y, z), s > 0 ? [.04, .85, 1.98] : [-.86, .85, 1.98], s > 0 ? [.86, 2.3, 4.38] : [-.04, 2.3, 4.38], h * .58), shell, () => COL.black, k.jaws[n], mirror(JAW, s));
      eye(n, [.51, 1.17, 1.98], .165);
      // 触角: 長い第1節、5つの数珠、先に張り出す節
      const m = p => [p[0] * s, ...p.slice(1)], on = (t, out = 0) => m([1.02 + .44 * t - .84 * out, 1.1 + .07 * t, 2.32 + .84 * t + .44 * out]);
      const dots = [.05, .105, .16, .215, .27].map(t => ell(on(t), [.033, .031, .033])), comb = [[.33, .05], [.41, .1], [.49, .12], [.57, .11]].map(([t, l]) => cone(on(t, -.01), on(t + .03, l), .029, .028));
      make('antenna_shell_' + n, mesh(blend(.01, chain(smooth([[.47, 1.02, 2.1, .036], [.76, 1.07, 2.24, .031], [1.02, 1.1, 2.31, .045]]).map(m)), ...dots, cone(on(.27), on(.58), .026, .03), ...comb), s > 0 ? [.35, .9, 1.96] : [-1.42, .9, 1.96], s > 0 ? [1.42, 1.28, 2.98] : [-.35, 1.28, 2.98], Math.min(h * .45, .024)), shell, () => COL.black, k.antennae[n], mirror(FEELER, s));
      make('palp_' + n, mesh(chain(smooth([[.18, .95, 2.05, .036], [.27, .88, 2.25, .033], [.27, .85, 2.42, .035], [.2, .84, 2.54, .024]]).map(m)), s > 0 ? [.06, .7, 1.9] : [-.42, .7, 1.9], s > 0 ? [.42, 1.08, 2.66] : [-.06, 1.08, 2.66], Math.min(h * .55, .03)), shell, () => COL.black, head, HEAD);
    }
    const brush = []; for (let i = 0; i < 70; i++) { const x = (rnd() - .5) * .34; brush.push([[x, .95 + rnd() * .06, 2.12 + rnd() * .1], [x * .3 + (rnd() - .5) * .06, -.05 - rnd() * .05, .1 + rnd() * .08], .006]); }
    hairs('mouth_brush', brush, head, HEAD);
    legs({ femur: (y, t, id) => mix(mix(id === 'fore' ? COL.rose : COL.bronze, COL.leaf, .35 + .35 * Math.sin(t * 5 + (id === 'fore' ? 0 : 2))), COL.black, step(.78, .98, t)), tibia: () => COL.black, thigh: satin });
    return k;
  }
  return { build, spec, JAWLINE, FORK, HORNLET };
})();
if (typeof module !== 'undefined') module.exports = Nijiiro3D;
