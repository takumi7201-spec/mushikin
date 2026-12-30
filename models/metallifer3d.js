// メタリフェルホソアカクワガタ(Cyclommatus metallifer)オスの3Dモデル。形はすべてコードで生成する。
// 比率は標本写真(真上)を測って合わせた。写真の110pxを1とし、spec.scale で実寸(全長約8cm)にする
const Metallifer3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, sliced, mesh, mirror, SIDES } = Kit;
  // 大アゴ(左)の中心線 [x, y, z, 横の太さ]。付け根から太いまま前へ伸び、大きな内歯の先で外へふくらみ、先は内へ、下へ曲がる
  const JAWLINE = [[.6, .94, 1.4, .27], [.655, .95, 1.78, .265], [.695, .98, 2.15, .235], [.735, 1.0, 2.51, .215], [.785, 1.0, 3.0, .195], [.835, .985, 3.42, .19], [.985, .95, 3.87, .15], [1.115, .89, 4.33, .122], [1.095, .8, 4.78, .116], [.94, .7, 5.24, .122], [.7, .61, 5.6, .095], [.48, .55, 5.87, .06], [.2, .5, 6.07, .016]];
  // 内歯 [根元, 先, 根元の太さ]。まん中の長い1本、付け根側の小さな3本、先の近くの1本。ここから先は、のこぎりのような細かい歯が並ぶ
  const TEETH = [[[.74, .985, 3.5], [.3, .985, 3.66], .11], [[.86, .7, 5.12], [.625, .695, 5.13], .07], [[.67, .995, 3.1], [.515, .995, 3.14], .05], [[.6, .99, 2.68], [.435, .99, 2.74], .07], [[.53, .97, 2.12], [.39, .97, 2.17], .05]];
  const SAW = 10, saw = i => { // 先の縁の細かい歯 [根元, 先]。中心線から内側へ向ける
    const L = JAWLINE.slice(9), n = (i + .75) / (SAW + .6) * 2.85, j = Math.min(2, Math.floor(n)), t = n - j, a = L[j], b = L[j + 1], p = a.map((v, k) => v + (b[k] - v) * t), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), at = d => [p[0] - dz / l * d, p[1], p[2] + dx / l * d];
    return [at(p[3] * .7), at(p[3] + .062 - .002 * i)];
  };
  const FRONT = [[0, .785], [.2, .745], [.41, .675], [.6, .65], [.72, .69], [.8, .74]]; // 前胸の前の縁 [|x|, z]。中央が山形に前へ出る
  // 前胸 [z, 中心の高さ, 上の半径, 下の半径, 横の半径]。前が広く、まん中がくびれる
  const CHEST = [[-.1, .93, .44, .3, .57], [.05, .93, .48, .32, .615], [.25, .93, .5, .33, .66], [.42, .93, .5, .33, .69], [.56, .93, .49, .33, .75], [.68, .93, .47, .32, .75], [.9, .93, .42, .28, .62]];
  // 頭: 前へ向かって広がり、複眼のあたりがいちばん広い
  const SKULL = [[.42, .93, .42, .3, .66], [.75, .93, .46, .33, .73], [1.0, .93, .47, .34, .785], [1.2, .92, .46, .34, .85], [1.4, .91, .43, .33, .895], [1.6, .9, .39, .3, .88], [1.8, .9, .34, .26, .78]];
  const spec = {
    id: 'metallifer', name: 'メタリフェルホソアカクワガタ', size: '大型のオス、全長約8cm(大アゴを含む)', liftName: 'はさんで上げる', lift: (t, ease) => { const m = Kit.grab(t, ease); m.nod -= .055 * (ease(t / .22) - ease((t - .4) / .1)); return m; }, scale: .936,
    view: { target: [0, .8, 1.4], dist: 16 }, page: { bg: '#8fc7d6', ink: '#0a2630', tab: '#6cacbe', shade: '#113642', sky: [.36, .37, .36] }, // 銅と金のつやが映える、熱帯の空の青
    shadow: [1.2, 3.4], ground: 6.2,
    HEAD: [0, .93, .72], HINGE: [.3, 1.36, -.02], FEELER: [.9, .84, 1.5], JAW: [.66, .95, 1.62],
    LEGS: [
      { id: 'fore', H: [.36, .6, .42], K: [1.14, 1.12, .8], A: [1.66, .25, 1.45], T: [2.2, .05, 2.26], claw: .2, shin: [.085, .095, .125, .16], spikes: [[.3, .02, .03], [.45, .03, .03], [.6, .035, .032], [.76, .045, .035], [.97, .11, .05]], low: [[.6, .06], [.97, .14]] },
      { id: 'mid', H: [.42, .54, -.2], K: [1.32, 1.08, -.26], A: [2.0, .25, -.6], T: [2.76, .05, -1.0], claw: .2, shin: [.085, .09, .11, .13], spikes: [[.62, .03, .03]], crown: true, low: [[.97, .1]] },
      { id: 'hind', H: [.4, .54, -.86], K: [1.18, 1.04, -1.42], A: [1.7, .25, -2.22], T: [2.16, .05, -3.1], claw: .2, shin: [.085, .09, .11, .13], spikes: [], crown: true, low: [[.97, .1]] },
    ],
    legSize: .56, toeSize: .66, // 脚は体に比べて細く長い
    wing: { w: .768, t: .5, ye: .92, drop: .14, z0: .02, len: 2.54, stria: .0006, outline: [.88, .3, 2.7, 2.25], crest: [.3, .92], grid: [90, 160] },
    colors: { black: '#080708', deep: '#160f0d', plum: '#2a1216', wine: '#4a1712', bronze: '#6b4022', copper: '#8b4a27', rust: '#a84d1a', brass: '#8a6d38', gold: '#b99f60', pale: '#a5a67c', amber: '#d07a22', hair: '#c8812e' }, finish: { roughness: .3, clearcoat: .8, clearcoatRoughness: .14 },
    parts: [
      { name: '大アゴ', note: '全長の半分をこえることもある', on: 'jaw', p: [1.12, 1.0, 4.3], n: [.5, 1, 0] },
      { name: '長い内歯', note: '左右から向き合う', on: 'jaw', p: [.45, 1.0, 3.62], n: [-.3, 1, 0] },
      { name: '細かい歯', note: '先の縁に、のこぎりのように並ぶ', on: 'jaw', p: [.62, .66, 5.55], n: [-.3, 1, .3] },
      { name: '頭', note: '前へ広がり、左右の角がとがる', on: 'head', p: [-.35, 1.36, 1.15], n: [0, 1, .1] },
      { name: '複眼', note: '頭の角のすぐ後ろ', on: 'head', p: [.98, .9, 1.36], n: [1, 0, 0] },
      { name: '触角', note: '長く細い。折れた先に4枚の櫛', on: 'head', p: [1.95, 1.05, 2.3], n: [.3, .5, .3] },
      { name: '前胸背板', note: '前が広く、まん中がくびれる', on: 'body', p: [.3, 1.4, .35], n: [.1, 1, 0] },
      { name: '上翅', note: '銅と金の金属のつや', on: 'body', p: [.42, 1.32, -1.1], n: [.4, 1, 0] },
      { name: '前脚の脛節', note: '細く、外側に小さなとげ', on: 'fore_L.t', p: [0, .1, .7], n: [.5, .5, .3] },
      { name: '腿節', note: '付け根の側がだいだい色', on: 'mid_L.f', p: [0, .12, .4], n: [.2, 1, 0] },
      { name: '符節と爪', note: '5節の先に2本の爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
    ],
  };
  const EDGE = smooth(FRONT, 6), front = ax => { let i = 0; while (i < EDGE.length - 2 && EDGE[i + 1][0] < ax) i++; const [a, p] = EDGE[i], [b, q] = EDGE[i + 1]; return p + (q - p) * clamp((ax - a) / (b - a)); };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER, JAW } = spec;
    const coat = (name, o) => new THREE.MeshPhysicalMaterial({ name, vertexColors: true, ...o });
    const metal = coat('metal', { metalness: .92, roughness: .34, clearcoat: .35, clearcoatRoughness: .25 }), polish = coat('polish', { metalness: .92, roughness: .24, clearcoat: .6, clearcoatRoughness: .1 });
    const wave = (x, z) => Math.sin(x * 6.1 + 2.1 * Math.sin(z * 3.1)) * Math.sin(z * 4.7 + 1.8 * Math.sin(x * 4.3));

    // 胸部下面と腹部
    const under = blend(.18, ell([0, .86, .0], [.62, .34, .62]), ell([0, .84, -1.15], [.67, .33, 1.24]), ell([0, .62, .25], [.36, .13, .5]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.98, -1.24, -1.5, -1.74, -1.96].reduce((m, c) => m + Math.exp(-(((bow - c) / .026) ** 2)), 0);
      return under(x, y, z) + (y < .84 ? .018 * s : 0);
    }, [-.95, .3, -2.52], [.95, 1.32, .92], h), shell, (x, y, z) => mix(mix(COL.wine, COL.plum, .5 + .4 * wave(x, z)), COL.deep, step(-.9, .2, z)), body);

    // 上翅: 会合線の脇が金、外へ向かって銅から暗い赤銅。翅端と外の縁はだいだいに透ける
    elytra((ax, y, z) => {
      const u = clamp((.02 - z) / 2.54), low = y - (.92 - .14 * u), q = ax / .77 + .06 * wave(ax * 2, z);
      return mix(mix(mix(mix(COL.brass, COL.copper, step(.02, .62, q + .1 * wave(ax * 4, z * 1.6))), COL.plum, .8 * step(.5, .98, q)), COL.rust, .75 * step(.8, .97, u) + .6 * (1 - step(.02, .14, low))), COL.deep, .9 * Math.exp(-((ax / .016) ** 2)) + .55 * (1 - step(0, .05, u)));
    }, polish);
    scutellum({ z: -.03, w: .13, len: .2, over: .01, fine: .4, outline: t => (1 - t ** 1.5) ** .8, mat: metal, ink: () => COL.brass });

    // 前胸: 前の縁と後ろの縁に細い縁取り
    const chest = sliced(CHEST), rear = ax => .085 - .1 * clamp(ax / .62) ** 2;
    make('pronotum', mesh((x, y, z) => {
      const ax = Math.abs(x), f = front(ax) - z, r = z - rear(ax), lip = .018 * (step(.075, .035, f) + step(.075, .035, r));
      return -smin(smin(-(chest(x, y, z) * .92 - lip), .9 * f, .02), .9 * r, .02);
    }, [-.86, .48, -.12], [.86, 1.52, .9], h * .66), metal, (x, y, z) => {
      const ax = Math.abs(x), f = front(ax) - z, r = z - rear(ax);
      return mix(mix(mix(COL.brass, COL.plum, .8 * step(.05, .5, ax + .06 * wave(x * 2, z * 2))), COL.brass, .8 * Math.max(step(.05, .02, f), step(.05, .02, r))), COL.deep, .75 * step(1.0, .78, y));
    }, body);

    // 頭: 前の縁は大きくくぼみ、左右の角が前へ、上へ立つ。角から後ろへ太い稜が走り、その間がくぼむ
    const skull = sliced(SKULL), ridge = both(m => blend(.06, cone(m([.42, 1.12, .95]), m([.74, 1.2, 1.5]), .14, .115), cone(m([.74, 1.2, 1.5]), m([.83, 1.23, 1.62]), .115, .06))), horn = both(m => cone(m([.82, 1.0, 1.44]), m([1.0, 1.04, 1.66]), .13, .014));
    const brow = x => 1.47 + .2 * clamp(Math.abs(x) / .85) ** 2, saddle = ell([0, 1.62, 1.5], [.5, .36, .62]), socket = both(m => ell(m([.64, .93, 1.72]), [.27, .19, .16]));
    const plate = blend(.13, skull, ridge);
    make('head_shell', mesh((x, y, z) => {
      const cut = smin(smin(-plate(x, y, z), .9 * (brow(x) - z + .22 * (y - 1.05)), .06), .95 * (z - .5), .03), dent = smin(cut, saddle(x, y, z), .2);
      return smin(-smin(dent, socket(x, y, z), .05), horn(x, y, z), .05);
    }, [-1.08, .5, .42], [1.08, 1.5, 1.84], h * .7), metal, (x, y, z) => {
      const ax = Math.abs(x), side = step(.42, .8, ax - .35 * (z - .7)), lip = step(.05, .015, brow(x) - z + .22 * (y - 1.05));
      return mix(mix(mix(COL.gold, COL.pale, .5 + .4 * wave(x * 1.6, z * 1.8)), COL.plum, .75 * side), COL.deep, Math.max(.75 * lip, .8 * step(1.0, .8, y)));
    }, head, HEAD);

    const line = chain(smooth(JAWLINE, 10), .06), axis = smooth(JAWLINE.map(([, y, z]) => [z, y]), 8), mid = z => { let i = 0; while (i < axis.length - 2 && axis[i + 1][0] < z) i++; const [a, p] = axis[i], [b, q] = axis[i + 1]; return p + (q - p) * clamp((z - a) / (b - a)); };
    const bar = (x, y, z) => { const c = mid(z); return line(x, c + (y - c) * 1.18, z) * .86; }; // 断面は、縦より横に少し広い
    const left = blend(.05, bar, ...TEETH.map(([a, b, r]) => cone(a, b, r, .012))), rasp = Array.from({ length: SAW }, (_, i) => { const [a, b] = saw(i); return cone(a, b, .032, .008); });
    for (const [s, n] of SIDES) {
      make('mandible_shell_' + n, mesh((x, y, z) => { const d = left(x * s, y, z); return z < 5.1 || d > .2 ? d : rasp.reduce((m, f) => smin(m, f(x * s, y, z), .012), d); }, s > 0 ? [.12, .36, .98] : [-1.32, .36, .98], s > 0 ? [1.32, 1.34, 6.18] : [-.12, 1.34, 6.18], h * .5), polish, (x, y, z) => {
        const t = step(2.2, 4.6, z), inner = step(.02, -.12, Math.abs(x) - .78); // 付け根は赤銅、先へ向かって黒に近い赤
        return mix(mix(mix(COL.copper, COL.bronze, .5 + .4 * wave(x * 3, z)), COL.wine, t), COL.black, .72 * step(4.3, 5.5, z) + .5 * inner * step(3.6, 3.2, z));
      }, k.jaws[n], mirror(JAW, s));
      eye(n, [.91, .9, 1.33], .125);
      // 触角: 長い柄節の先で折れ、先端の4節は内側へ櫛のように張り出す
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)], at = t => [1.72 + .3 * t, 1.0 + .08 * t, 1.78 + .92 * t]; // 折れた先
      const beads = [0, 1, 2, 3, 4, 5].map(i => ell(m(at(.05 + i * .11)), [.024, .024, .034])), comb = [0, 1, 2, 3].map(i => { const [x, y, z] = at(.72 + i * .092); return cone(m([x, y, z]), m([x - .1 + i * .008, y + .01, z + .07]), .025, .021); });
      make('antenna_shell_' + n, mesh(blend(.015, chain(smooth([[.9, .84, 1.5, .03], [1.16, .9, 1.68, .023], [1.46, .96, 1.76, .023], [1.71, 1.0, 1.76, .038]]).map(m)), ...beads, cone(m(at(0)), m(at(1)), .015, .022), ...comb), s > 0 ? [.8, .74, 1.38] : [-2.14, .74, 1.38], s > 0 ? [2.14, 1.18, 2.84] : [-.8, 1.18, 2.84], h * .42), shell, () => COL.deep, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.16, .74, 1.42, .03], [.27, .68, 1.62, .027], [.27, .66, 1.82, .028], [.2, .66, 1.94, .02]]).map(m)), s > 0 ? [.05, .54, 1.3] : [-.4, .54, 1.3], s > 0 ? [.4, .86, 2.04] : [-.05, .86, 2.04], h * .52), shell, () => COL.deep, head, HEAD);
    }

    // 毛: 口の房、前胸の前後の縁、体の下側、符節の裏
    const brush = []; for (let i = 0; i < 170; i++) { const x = (rnd() - .5) * .42; brush.push([[x, .76 + rnd() * .1, 1.42 + rnd() * .06], [x * .25 + (rnd() - .5) * .05, -.03 - rnd() * .04, .1 + rnd() * .1], .006]); }
    hairs('mouth_brush', brush, head, HEAD);
    const top = (ax, z) => { let y = 1.6; for (let j = 0; j < 40 && y > .9; j++) y -= Math.max(.004, chest(ax, y, z) * .8); return y; };
    const ruff = []; for (let i = 0; i < 520; i++) { const x = (rnd() - .5) * 1.3, ax = Math.abs(x), f = i & 1, z = f ? front(ax) - .02 : rear(ax) + .02; ruff.push([[x, top(ax, z) - .02, z], [(rnd() - .5) * .02, -.006, (f ? 1 : -1) * (.018 + rnd() * .014)], .003]); }
    hairs('collar_hair', ruff, body);
    const fringe = []; for (let i = 0; i < 300; i++) { const s = i & 1 ? 1 : -1, z = -.5 + rnd() * 1.1, y = .58 + rnd() * .12; let x = .95; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.02 + rnd() * .03), -.03 - rnd() * .04, (rnd() - .5) * .06], .005]); }
    hairs('body_fringe', fringe, body);
    legs({ femur: (y, t) => mix(COL.amber, COL.deep, step(.62, .88, t) + .35 * step(.02, .1, y)), tibia: (y, t) => mix(COL.bronze, COL.deep, .25 + .7 * step(.75, 1, t)) });
    for (const l of k.rig) {
      const pad = []; for (let i = 0; i < 70; i++) { const z = l.l3 * (.14 + .144 * (i % 4)) + (rnd() - .5) * .05; pad.push([[(rnd() - .5) * .04, -.016, z], [(rnd() - .5) * .03, -.018 - rnd() * .012, .025 + rnd() * .02], .003]); }
      hairs('sole_hair_' + l.tag, pad, l.r);
    }
    return k;
  }
  return { build, spec, JAWLINE, TEETH, CHEST, SKULL, FRONT };
})();
if (typeof module !== 'undefined') module.exports = Metallifer3D;
