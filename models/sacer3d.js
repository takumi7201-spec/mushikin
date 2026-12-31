// ヒジリタマオシコガネ(Scarabaeus sacer、スカラベ)の3Dモデル。形はすべてコードで生成する。
// 比率は、真上と真横と顔の写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(体長約3.3cm)にする
const Sacer3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, sliced, mesh, mirror, SIDES } = Kit;
  // 前胸の輪切り [z, 中心の高さ, 上の半径, 下の半径, 横の半径]。背は強く丸い
  const CHEST = [[.1, 1.16, .93, .5, 1.12], [.32, 1.14, .985, .55, 1.23], [.58, 1.11, 1.0, .56, 1.285], [.84, 1.08, .96, .55, 1.28], [1.08, 1.05, .87, .51, 1.21], [1.3, 1.03, .73, .46, 1.07], [1.48, 1.01, .56, .4, .87], [1.62, 1.0, .38, .32, .62], [1.72, .99, .2, .2, .36]];
  // 頭のシャベルの輪郭(右半分)[横, 前後]。前の縁に4つ、頬の前の角に1つずつ、合わせて6つの突起が並ぶ
  const SHOVEL = [[0, 2.365], [.05, 2.4], [.125, 2.6], [.18, 2.615], [.24, 2.47], [.31, 2.36], [.39, 2.48], [.455, 2.47], [.495, 2.31], [.525, 2.17], [.58, 2.18], [.665, 2.31], [.72, 2.25], [.78, 2.07], [.79, 1.9], [.735, 1.76], [.6, 1.69], [.53, 1.6], [.5, 1.2], [0, 1.2]];
  const lid = (x, z) => { const u = z - 1.4; return 1.33 - .36 * u - .2 * u * Math.abs(u) - .24 * x * x + .1 * step(2.25, 2.65, z); }; // 頭の上面の高さ。前へ下がり、突起の先だけ反り上がる
  const spec = {
    id: 'sacer', name: 'ヒジリタマオシコガネ', size: '体長約3.3cm。スカラベ、フンコロガシとも呼ぶ', liftName: 'すくって放り投げる', liftTime: 2.1, scale: .7,
    view: { target: [0, .75, .3], dist: 11 }, shadow: [1.5, 2.3], ground: 5,
    page: { bg: '#f0e2b6', ink: '#2a1d08', tab: '#dccb95', shade: '#4a3a18' }, // パピルスの色
    arms: [0, .2, 2.3], // 頭のシャベルと前脚で、相手をすくう所。頭の付け根から
    HEAD: [0, 1.02, 1.35], HINGE: [.44, 1.98, .24], FEELER: [.46, .78, 2.06],
    LEGS: [
      // 前脚の脛節は熊手。外側に歯が4本あり、先に符節がない
      { id: 'fore', H: [.56, .74, 1.02], K: [1.6, .9, 1.42], A: [1.56, .2, 2.56], T: [1.44, .05, 2.8], spur: .055, curve: .07, shin: [.1, .115, .15, .18], spikes: [[.34, .12, .085], [.53, .24, .1], [.73, .31, .105], [.95, .34, .11]], low: [[.36, .16], [.56, .28], [.76, .35], [.96, .38]] },
      { id: 'mid', H: [.74, .64, .1], K: [1.52, 1.02, .34], A: [2.08, .28, -.14], T: [2.52, .05, -.72], shin: [.075, .08, .105, .14], spikes: [[.35, .07, .045], [.6, .08, .045], [.84, .09, .045]], crown: true, low: [[.6, .13], [.97, .18]] },
      // 後脚の脛節は細長く、弓なり。玉を両脇からはさむ
      { id: 'hind', H: [.62, .64, -.72], K: [1.56, 1.08, -.98], A: [1.78, .3, -2.26], T: [1.56, .05, -3.14], curve: .1, shin: [.075, .075, .085, .11], spikes: [[.4, .04, .03], [.62, .045, .03], [.82, .05, .03]], low: [[.5, .1], [.97, .16]] },
    ],
    legSize: .9, wing: { w: 1.32, t: 1.0, ye: 1.06, z0: .3, len: 2.24, stria: .005, drop: .12, lines: [.2, .4, .6, .8, 1, 1.2, 1.4], outline: [.9, .34, 2.9, 2.5], crest: [.2, .93], grid: [130, 210] },
    colors: { black: '#08090b', deep: '#121318', ink: '#0d0f14', steel: '#262b36', dust: '#4a4436', brown: '#2a1710', rust: '#5e2a14', hair: '#2e1c14', comb: '#6b3420' },
    finish: { roughness: .36, clearcoat: .55, clearcoatRoughness: .3 },
    parts: [
      { name: '頭の突起', note: '熊手のように6つ並ぶ', on: 'head', p: [.16, .72, 2.56], n: [.1, .5, .8] },
      { name: '頬', note: '平たく張り出し、前の角がとがる', on: 'head', p: [.7, .95, 2.0], n: [.7, .6, 0] },
      { name: '前脚の脛節', note: '外側に歯が4本', on: 'fore_L.t', p: [0, .3, 1.0], n: [.4, .8, 0] },
      { name: '前脚の先', note: '符節がなく、とげが1本だけ', on: 'fore_L.r', p: [0, 0, .2], n: [.2, .2, .9] },
      { name: '前胸背板', note: '強く丸い。縁は細かいのこぎり状', on: 'body', p: [.5, 1.98, .7], n: [.3, 1, 0] },
      { name: '上翅', note: '浅いすじが並び、つやは弱い', on: 'body', p: [.7, 1.9, -.9], n: [.5, 1, 0] },
      { name: '後脚の脛節', note: '細長く、弓なり。玉をはさんで転がす', on: 'hind_L.t', p: [0, .15, .7], n: [.5, .8, 0] },
      { name: '触角', note: '先は3枚に開く', on: 'head', p: [.86, .76, 2.42], n: [.6, .2, .6] },
    ],
  };
  // 頭を低く差し込み、シャベルのようにはね上げる。前脚もいっしょに振り上げる
  spec.lift = (t, ease) => {
    const low = ease(t / .2) - ease((t - .42) / .1), up = ease((t - .42) / .11) - ease((t - .7) / .26);
    return { nod: .2 * low - .46 * up, pitch: .09 * low - .36 * up, y: .3 * up - .02 * low };
  };
  spec.reach = (t, ease) => {
    const open = ease(t / .18) - ease((t - .28) / .12), dig = ease((t - .24) / .12) - ease((t - .42) / .1), toss = ease((t - .42) / .1) - ease((t - .7) / .24);
    return [.4 * open - .3 * dig - .1 * toss, .3 * open + 1.25 * toss, .1 * open + .12 * dig - .1 * toss];
  };
  // 多角形までの距離(中は負)
  const poly = pts => (x, z) => {
    let d = 1e9, s = 1; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[j], ex = bx - ax, ez = bz - az, wx = x - ax, wz = z - az, t = clamp((wx * ex + wz * ez) / (ex * ex + ez * ez)); d = Math.min(d, (wx - ex * t) ** 2 + (wz - ez * t) ** 2);
      if ((z >= az) !== (z >= bz) && (wx * ez < ex * wz) !== (ez < 0)) s = -s;
    } return s * Math.sqrt(d);
  };
  const outline = poly([...SHOVEL, ...SHOVEL.slice(1, -1).reverse().map(([x, z]) => [-x, z])]), chest = sliced(CHEST);
  const seam = (ax, z) => Math.min(Math.abs(z - 1.96 - .1 * ax) + .4 * step(.32, .42, ax), Math.abs(ax - .5 + .32 * (2.18 - z)) + .4 * (1 - step(1.78, 1.84, z)) + .4 * step(2.16, 2.22, z)); // 頭楯・前頭・頬の境の細い溝
  // 細かい点。平面を格子に区切り、1つずつずらして置く。返り値は、点の中心で1
  const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const dots = (x, z, n, r) => { x *= n; z *= n; const i = Math.floor(x), k = Math.floor(z); let best = 9; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) best = Math.min(best, (x - i - a - .5 - .7 * (hash(i + a, k + c) - .5)) ** 2 + (z - k - c - .5 - .7 * (hash(k + c, i + a) - .5)) ** 2); return 1 - step(r * .4, r, Math.sqrt(best)); };

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER } = spec;
    const wave = (x, z) => Math.sin(x * 5.3 + 2.1 * Math.sin(z * 2.7)) * Math.sin(z * 4.1 + 1.8 * Math.sin(x * 3.9));

    // 胸部下面と腹部。翅端から尾の板がのぞく
    const under = blend(.2, ell([0, .98, -.05], [1.1, .54, .9]), ell([0, .98, -.98], [1.16, .56, .98]), ell([0, .74, .45], [.72, .34, .8])), neck = ell([0, 1.16, .3], [.92, .84, .32]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .2 * x * x, s = [-.72, -.96, -1.2, -1.42, -1.62].reduce((m, c) => m + Math.exp(-(((bow - c) / .03) ** 2)), 0);
      return smin(under(x, y, z) + (y < .98 ? .022 * s : 0), neck(x, y, z), .08);
    }, [-1.34, .18, -2.1], [1.34, 2.1, 1.46], h * 1.1), shell, (x, y, z) => mix(mix(COL.black, COL.deep, .5 + .4 * wave(x, z)), COL.brown, .7 * step(.02, .16, z) * step(1.0, 1.3, y)), body);

    // 上翅: 黒い繻子のようなつや。7本の浅いすじ
    elytra((ax, y, z) => {
      const a = Math.atan2(ax / 1.32, Math.max(0, y - 1.0) / 1.0), u = clamp((.3 - z) / 2.24), fade = step(.02, .12, u) * (1 - step(.86, .97, u));
      let line = 0; for (let i = 1; i < 8; i++) line = Math.max(line, Math.exp(-(((a - i * .2) / .014) ** 2)));
      return mix(mix(COL.ink, COL.steel, .3 + .16 * wave(ax * 1.4, z * 1.2)), COL.black, clamp(.85 * line * fade + 1 - step(.012, .03, ax)));
    });

    // 前胸背板: 強く丸く、細かい点をちりばめる。側縁は細かいのこぎり状。前は頭を抱えるようにくぼむ
    const saw = (x, y, z) => .03 * Math.max(0, Math.sin(z * 44)) * Math.exp(-(((y - 1.1 + .1 * z) / .08) ** 2)) * step(.75, .95, Math.abs(x));
    const back = x => .17 + .2 * (x / 1.2) ** 2, front = x => 1.56 + .1 * step(.4, .8, Math.abs(x)); // 後ろの縁は中央が後ろへ張り、前の縁は両脇が前へ出る
    const bump = (x, y, z) => .0028 * dots(x, z, 11, .28) * step(1.45, 1.75, y); // 小さなくぼみ
    make('pronotum', mesh((x, y, z) => -smin(smin(-chest(x, y, z) + saw(x, y, z) - bump(x, y, z), z - back(x), .07), front(x) - z, .05), [-1.42, .42, .06], [1.42, 2.22, 1.86], Math.min(h * .6, .036)), shell, (x, y, z) => mix(mix(COL.ink, COL.steel, .32 + .2 * wave(x, z)), COL.black, clamp(.8 * (1 - step(.9, 1.06, y)) + .7 * (1 - step(0, .05, z - back(x))) + .7 * (1 - step(.01, .05, front(x) - z)))), body);

    // 頭: 平たいシャベル。上面はざらつき、まん中に小さなこぶが2つ
    const plate = (x, y, z) => { const ax = Math.abs(x), d = outline(x, z) - .012, t = Math.abs(y - lid(x, z) + .05) - .05 - .03 * (1 - step(1.5, 2.3, z)); return -smin(-d, -t * .85, .05); };
    const under2 = blend(.12, ell([0, 1.0, 1.5], [.56, .3, .42]), ell([0, .78, 1.96], [.4, .17, .3])), knobs = both(m => ell(m([.12, lid(.12, 1.99) + .005, 1.99]), [.05, .06, .05]));
    const skull = (x, y, z) => { const ax = Math.abs(x), top = y > lid(x, z) - .06 ? 1 : 0; return smin(smin(plate(x, y, z), under2(x, y, z), .06), knobs(x, y, z), .05) + top * (.016 * Math.exp(-((seam(ax, z) / .026) ** 2)) - .0055 * dots(x, z, 16, .55) * step(1.75, 1.95, z + .25 * ax)); };
    make('head_shell', mesh(skull, [-.9, .4, 1.0], [.9, 1.5, 2.76], h * .5), shell, (x, y, z) => mix(mix(COL.ink, COL.steel, .36 + .3 * dots(x, z, 16, .55)), COL.black, clamp(.8 * (1 - step(lid(x, z) - .12, lid(x, z) - .04, y)) + .8 * Math.exp(-((seam(Math.abs(x), z) / .03) ** 2)))), head, HEAD);
    for (const [s, n] of SIDES) {
      const m = p => [p[0] * s, ...p.slice(1)], box = (lo, hi) => [[s > 0 ? lo[0] : -hi[0], lo[1], lo[2]], [s > 0 ? hi[0] : -lo[0], hi[1], hi[2]]];
      eye(n, [.53, lid(.53, 1.66) - .03, 1.66], .11);
      // 触角: 頬の下から前へ伸び、先に3枚の片状部。口ひげは短い
      const beads = [0, 1, 2, 3].map(i => ell(m([.63 + i * .045, .75 + i * .004, 2.26 + i * .035]), [.028, .03, .03])), lam = [-1, 0, 1].map(i => ell(m([.845 + i * .018, .77 + i * .03, 2.46 + i * .012]), [.085, .02, .075]));
      make('antenna_shell_' + n, mesh(blend(.016, chain([[.44, .78, 2.04, .036], [.52, .76, 2.14, .05], [.6, .75, 2.23, .034]].map(m)), ...beads, cone(m([.78, .765, 2.37]), m([.83, .77, 2.44]), .032, .03), ...lam), ...box([.36, .66, 1.94], [.98, .88, 2.6]), Math.min(h * .45, .022)), shell, x => mix(COL.black, COL.rust, .8 * step(.7, .84, Math.abs(x))), k.antennae[n], mirror(FEELER, s));
      make('palp_' + n, mesh(chain(smooth([[.14, .68, 1.98, .032], [.2, .61, 2.05, .028], [.22, .585, 2.13, .03], [.19, .585, 2.19, .02]].map(m))), ...box([.04, .38, 1.9], [.36, .78, 2.4]), h * .55), shell, () => COL.brown, head, HEAD);
    }

    // 毛: 前胸の側縁と頭の縁の下、口もと、中脚・後脚の脛節に並ぶ赤茶色の毛
    const fringe = []; for (let i = 0; i < 900; i++) { const s = i & 1 ? 1 : -1, z = .36 + rnd() * 1.2, y = 1.08 - .1 * z - rnd() * .1; let x = 1.45; for (let j = 0, d = 1; j < 50 && x > .1 && (d = chest(x, y, z)) > .004; j++) x -= Math.max(.004, d * .8); fringe.push([[s * (x - .02), y, z], [s * (.05 + rnd() * .08), -.02 - rnd() * .08, (rnd() - .4) * .1], .0055]); }
    for (let i = 0; i < 500; i++) { const a = (rnd() - .5) * 2.8; fringe.push([[Math.sin(a) * .9, 1.16 + Math.cos(a) * .82, .3 + rnd() * .05], [Math.sin(a) * .06, .02 + Math.cos(a) * .05, -.05 - rnd() * .05], .0075]); }
    hairs('body_fringe', fringe, body);
    const lip = []; for (let i = 0; i < 420; i++) { const j = 1 + Math.floor(rnd() * 14), t = rnd(), a = SHOVEL[j], b = SHOVEL[j + 1], s = i & 1 ? 1 : -1, x = (a[0] + (b[0] - a[0]) * t) * .95, z = 1.7 + (a[1] + (b[1] - a[1]) * t - 1.7) * .95; lip.push([[s * x, lid(x, z) - .1, z], [s * (.02 + .1 * x * rnd()), -.05 - rnd() * .04, .02 + rnd() * .05], .005]); }
    hairs('head_fringe', lip, head, HEAD);
    legs({ femur: (y, t) => mix(COL.black, COL.steel, .3 * (1 - t)), tibia: (y, t) => mix(COL.ink, COL.steel, .2) });
    for (const L of k.rig) { // 脛節の毛。後脚は内と外の2列で、長い
      const comb = [], hind = L.id === 'hind', bend = spec.LEGS.find(l => l.id === L.id).curve || 0, curve = t => bend * Math.sin(Math.PI * t);
      for (let i = 0; i < (hind ? 560 : 240); i++) { const t = .1 + .84 * rnd(), out = hind && i % 2 ? 1 : -1; comb.push([[(rnd() - .5) * .07, curve(t) + out * (.05 + rnd() * .02), t * L.l2], [(rnd() - .5) * .08, out * ((hind ? .07 : .04) + .09 * rnd()), .06 + rnd() * .09], .006]); }
      hairs('tibia_fringe_' + L.tag, comb, L.t, undefined, hind ? COL.comb : null);
    }
    return k;
  }
  return { build, spec, CHEST, SHOVEL, lid };
})();
if (typeof module !== 'undefined') module.exports = Sacer3D;
