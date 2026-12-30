// ゴライアスオオツノハナムグリ(Goliathus goliatus)オスの3Dモデル。形はすべてコードで生成する。
// 真上の輪郭と縞は、標本写真(CC0)を測って数値にした。横顔と頭は生体の写真に合わせた。標準の大きさで作り、spec.scale で実寸(全長約9.4cm)にする
const Goliath3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, sliced, mesh, mirror, SIDES } = Kit;
  // 前胸の縞 [z, 中央の白の半幅, 黒1の外, 白2の外, 黒2の外]。左右の平均
  const STRIPES = [[1.67, .057, .2, .285, .3], [1.59, .036, .224, .288, .395], [1.52, .032, .249, .281, .544], [1.44, .03, .288, .33, .614], [1.37, .035, .316, .35, .688], [1.29, .04, .36, .4, .728], [1.22, .046, .385, .45, .747], [1.14, .059, .4, .466, .786], [1.07, .067, .427, .498, .82], [.99, .065, .458, .55, .84], [.92, .063, .49, .594, .853], [.84, .055, .515, .611, .867], [.77, .045, .5, .625, .91], [.69, .04, .482, .65, .928], [.62, .04, .473, .657, .923], [.54, .045, .46, .626, .915], [.46, .045, .455, .605, .885], [.39, .046, .438, .565, .84], [.31, .043, .403, .508, .778], [.24, .042, .352, .475, .75], [.16, .04, .324, .473, .62], [.09, .05, .255, .44, .495], [.04, .06, .16, .42, .43]];
  const SLIVER = [[1.6, .47, .53], [1.52, .555, .72], [1.44, .635, .81], [1.37, .71, .87], [1.29, .775, .905], [1.22, .84, .925], [1.15, .895, .92]]; // 前の外寄りの短い黒 [z, 内, 外]
  const BACK = [[0, -.1], [.15, -.095], [.27, -.073], [.44, .034], [.585, .14], [.747, .24], [.88, .3], [1.05, .37], [1.4, .46]]; // 前胸の後ろの縁 [|x|, z]
  // 前胸の輪切り [z, 中心の高さ, 上の半径, 下の半径, 横の半径]
  const CHEST = [[-.25, 1.36, .77, .5, 1.0], [0, 1.37, .8, .55, 1.05], [.3, 1.36, .83, .6, 1.07], [.54, 1.35, .83, .62, 1.085], [.77, 1.33, .81, .62, 1.135], [.92, 1.31, .78, .6, 1.15], [1.14, 1.27, .71, .56, 1.12], [1.29, 1.23, .64, .52, 1.0], [1.44, 1.19, .56, .47, .87], [1.59, 1.14, .47, .41, .66], [1.7, 1.11, .41, .35, .5], [1.82, 1.08, .32, .28, .37]];
  // 頭の角(左) [x, y, z, 太さ]。前へ出てから上へ反り、先は切り落としたように太い
  const HORN = [[.13, .88, 2.16, .085], [.185, .85, 2.34, .1], [.265, .88, 2.52, .088], [.335, .98, 2.66, .084], [.39, 1.11, 2.735, .092], [.435, 1.23, 2.77, .108]];
  const HEM = [[.3, -.1], [.36, -.06], [.5, .02], [.7, .1], [.9, .165], [1.25, .19], [1.5, .2]]; // 上翅の付け根の白い帯の下端 [|x|, z]
  const row = (T, z) => { let i = 0; const up = T[0][0] < T.at(-1)[0]; while (i < T.length - 2 && (up ? T[i + 1][0] < z : T[i + 1][0] > z)) i++; const a = T[i], b = T[i + 1], t = clamp((z - a[0]) / (b[0] - a[0])); return a.map((v, j) => v + (b[j] - v) * t); };
  const rag = (x, z) => .005 * Math.sin(z * 23 + x * 17 + 2 * Math.sin(x * 11)) + .004 * Math.sin(z * 61 - x * 37 + 3 * Math.sin(z * 19)) + .0025 * Math.sin(z * 149 + x * 83); // 縞の縁の細かいぎざぎざ
  // 前胸の白さ(0〜1)。ax は中心線からの距離
  const white = (ax, z, soft = .012) => {
    const e = rag(ax, z), at = (a, b) => step(-soft, soft, b - a), front = step(1.655, 1.7, z + .5 * Math.max(0, ax - .16)), [, c, b1, b2, b3] = row(STRIPES, z), [, s0, s1] = row(SLIVER, z), q = ax + e;
    const black1 = at(c, q) * at(q, b1) * step(.02, .045, z) * (1 - step(1.66, 1.72, z + 2.2 * (ax - .1) ** 2)), black2 = at(b2, q) * at(q, b3) * (1 - front) * step(.05, .1, z), black3 = z > 1.15 && z < 1.6 ? at(s0, q) * at(q, s1) : 0;
    return 1 - Math.max(black1, black2, black3);
  };
  const spec = {
    id: 'goliath', name: 'ゴライアスオオツノハナムグリ', size: 'オス、全長約9.4cm(角を含む)', liftName: 'こじ上げる', liftTime: 2, scale: 1.71, closed: true, // closed: 上翅を閉じたまま飛ぶ
    view: { target: [0, 1.1, .3], dist: 14.5 }, shadow: [1.75, 2.9], ground: 5.4,
    page: { bg: '#8fb3d9', ink: '#10233a', tab: '#6f98c4', shade: '#16304d', sky: [.32, .33, .34] }, // 白黒の縞と赤茶が映える、昼の空の青
    HEAD: [0, 1.06, 1.72], HINGE: [.44, 2.0, .24], FEELER: [.35, .96, 1.99],
    LEGS: [
      { id: 'fore', H: [.55, .8, .95], K: [1.38, 1.22, 1.24], A: [2.04, .3, 2.04], T: [2.72, .05, 3.6], claw: .34, shin: [.115, .165, .18, .165], spikes: [[.96, .05, .07]], low: [[.5, .12], [.97, .16]] },
      { id: 'mid', H: [.7, .65, .0], K: [1.74, 1.16, .16], A: [2.44, .28, -.1], T: [3.42, .05, -.92], claw: .28, shin: [.105, .115, .125, .15], spikes: [[.6, .045, .06]], crown: true, low: [[.6, .12], [.97, .18]] },
      { id: 'hind', H: [.65, .65, -.75], K: [1.66, 1.14, -1.24], A: [2.12, .28, -2.24], T: [2.74, .05, -3.26], claw: .28, shin: [.105, .115, .13, .155], spikes: [[.55, .045, .06]], crown: true, low: [[.6, .12], [.97, .18]] },
    ],
    legSize: 1.02, wing: { w: 1.335, t: 1.12, ye: 1.06, z0: .34, len: 2.94, stria: .0004, outline: [.95, .1, 2.2, 2.8], crest: [.16, .94], grid: [150, 130], rows: i => i < .3 ? i * .5 : 1 - .85 * (1 - (i - .3) / .7) ** 1.7 },
    colors: { black: '#100b0b', deep: '#0f1710', green: '#16281a', white: '#e4dfcf', wine: '#3c0d09', rust: '#58190c', plum: '#180b0c', cream: '#cbb685', amber: '#a8631a', hair: '#b4752c' },
    finish: { roughness: .36, clearcoat: .55, clearcoatRoughness: .22 },
    parts: [
      { name: '頭の角', note: 'オスだけにあるY字の角。こじ開けるように使う', on: 'head', p: [.36, 1.12, 2.74], n: [0, 0, 0] },
      { name: '触角', note: '先は3枚に開く', on: 'head', p: [.84, 1.04, 2.2], n: [.6, .3, .4] },
      { name: '複眼', note: '頭の後ろ寄りの左右', on: 'head', p: [.45, 1.02, 1.86], n: [1, 0, 0] },
      { name: '前胸背板', note: '白と黒の縦縞', on: 'body', p: [.3, 2.16, .7], n: [.1, 1, 0] },
      { name: '小楯板', note: '細長い三角。中央が白い', on: 'body', p: [0, 2.2, -.3], n: [0, 1, 0] },
      { name: '上翅', note: '赤茶色。閉じたまま、脇から後ろばねを出して飛ぶ', on: 'body', p: [.75, 2.0, -1.3], n: [.5, 1, 0] },
      { name: '前脚の脛節', note: '平たく幅が広い。オスは外側の歯が目立たない', on: 'fore_L.t', p: [0, .16, .7], n: [.5, .5, .3] },
      { name: '脛節の毛', note: '中脚と後脚の内側に、橙色の毛が並ぶ', on: 'hind_L.t', p: [0, -.24, .8], n: [0, -.4, -1] },
      { name: '符節と爪', note: '5節の先に2本の大きな爪', on: 'hind_L.r', p: [0, .05, .6], n: [.7, .5, -.2] },
    ],
  };
  // 低く差し込み、角をてこにして左右へこじってから、一気に持ち上げる
  spec.lift = (t, ease) => {
    const low = ease(t / .2) - ease((t - .5) / .1), up = ease((t - .5) / .12) - ease((t - .76) / .22), pry = Math.sin(clamp((t - .2) / .32) * Math.PI * 3) * step(.2, .28, t) * (1 - step(.44, .54, t));
    return { nod: .22 * low - .34 * up, pitch: .09 * low - .24 * up, roll: .1 * pry, y: .16 * up - .05 * low };
  };
  const chest = sliced(CHEST), back = ax => row(BACK, ax)[1];
  const plate = (x, y, z) => -smin(-Math.max(chest(x, y, z), z - 1.8), (z - back(Math.abs(x))) * .8, .05);

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER } = spec;
    const velvet = new THREE.MeshPhysicalMaterial({ name: 'velvet', vertexColors: true, roughness: .58, sheen: .08, sheenRoughness: .5, sheenColor: new THREE.Color('#5a4a40') }); // 前胸と頭: つやの少ない白と黒
    const satin = new THREE.MeshPhysicalMaterial({ name: 'satin', vertexColors: true, roughness: .4, clearcoat: .35, clearcoatRoughness: .3, sheen: .22, sheenRoughness: .45, sheenColor: new THREE.Color('#6a2a1c') }); // 上翅: しっとりした赤茶
    const wave = (x, z) => Math.sin(x * 5.3 + 2.1 * Math.sin(z * 2.7)) * Math.sin(z * 4.1 + 1.8 * Math.sin(x * 3.9));

    // 胸部下面と腹部。緑がかった黒で、つやがある
    const under = blend(.25, ell([0, 1.0, .1], [1.1, .6, .85]), ell([0, 1.02, -1.15], [1.2, .62, 1.3]), ell([0, .68, .25], [.62, .28, .8]));
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.8, -1.12, -1.44, -1.74, -2.02].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return under(x, y, z) + (y < 1.05 ? .026 * s : 0);
    }, [-1.36, .25, -2.6], [1.36, 1.85, 1.25], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.green, .5 + .4 * wave(x, z)), COL.amber, .3 * step(.9, 1.15, Math.abs(x))), body);

    // 上翅: 付け根に白い帯、会合線の前に白いV、脇に白い点
    const DOTS = [[-.38, .05], [-.52, .035], [-.63, .04], [-.76, .03], [-1.5, .035], [-1.72, .045]];
    elytra((ax, y, z, s) => {
      const hem = row(HEM, ax)[1] + .035 * Math.sin(ax * 23 + s) * Math.sin(ax * 57 + 2 * s) + rag(ax, ax * 1.7) * 2, t = clamp((-.1 - z) / .52), vee = .285 * (1 - t) - .004, side = y - 1.06;
      const band = step(-.01, .01, z - hem) * step(.27, .3, ax) * (1 - step(1.24, 1.27, ax + .3 * rag(z, ax) * 5)), v = z > -.62 ? 1 - step(-.012, .012, ax - vee) : 0, dot = DOTS.reduce((m, [c, r]) => Math.max(m, 1 - step(r * .55, r * 1.35, Math.hypot(z - c, (side - .36) * .8))), 0), streak = 1 - step(.8, 1, Math.hypot((z + .02) / .2, (side - .3 + .25 * z) / .075));
      const base = mix(mix(COL.wine, COL.rust, .55 * Math.exp(-(((ax - .62) / .42) ** 2)) * step(-2.6, -.5, z) + .16 * wave(ax + (s > 0 ? 0 : 1.3), z)), COL.plum, .85 * step(.98, 1.26, ax) * step(-1.9, -.3, z) + .55 * (1 - step(.2, .5, side)) + .5 * step(-.05, .2, z) + .9 * Math.exp(-((ax / .035) ** 2)) + .45 * (1 - step(0, .06, Math.abs(ax - vee - .03))) * step(-.62, -.55, z));
      return mix(mix(base, COL.white, Math.max(band, v * .92, dot, streak) * step(.03, .06, side)), COL.black, .8 * (1 - step(.02, .07, side)));
    }, satin);
    scutellum({ z: .02, w: .185, len: .64, over: .016, fine: .3, outline: t => (1 - t) ** .85, ink: (x, t) => mix(COL.plum, COL.white, 1 - step(-.01, .01, Math.abs(x) - .098 * (1 - t / .93) - rag(x, t) * .5)), mat: velvet });

    // 前胸背板: 細かい網目で縞を描く。側縁と後ろの縁は黒い線
    make('pronotum', mesh(plate, [-1.26, .5, -.22], [1.26, 2.36, 1.94], Math.min(h * .58, .038)), velvet, (x, y, z) => {
      const ax = Math.abs(x), [, c] = row(CHEST, z), rim = Math.exp(-(((y - c + .02) / .028) ** 2)) * step(.3, .5, ax), hem = 1 - step(.012, .03, z - back(ax)), low = 1 - step(-.1, 0, y - c);
      return mix(mix(COL.black, mix(COL.white, COL.cream, .3 * step(.75, 1.05, ax) + .1 * wave(x * 1.7, z)), Math.max(white(ax, z), low * .85)), COL.black, Math.max(rim * .92, hem * .9, .55 * (1 - step(.75, .95, y)) * low));
    }, body);

    // 頭: 白い板。後ろは首へ細く、前の両脇に黒い小さな張り出し、先にY字の角
    const mid = [[0, 1.12, 1.62, .29], [0, 1.07, 1.84, .285], [0, .98, 2.06, .24], [0, .9, 2.24, .18], [0, .84, 2.36, .13]];
    const skull = blend(.06, chain(smooth(mid), .03), ell([0, .95, 1.86], [.42, .23, .24]), ell([0, .82, 2.1], [.26, .2, .28]), both(m => chain([[.33, .97, 1.92, .085], [.365, .95, 2.08, .07], [.375, .94, 2.24, .055]].map(m), .02))), shaft = both(m => chain(smooth(HORN).map(m), .02)), horns = (x, y, z) => -smin(-shaft(x, y, z) + .007 * Math.sin(x * 61 + z * 37) * Math.sin(y * 67 + z * 29), 1.235 - .35 * (Math.abs(x) - .43) - y, .035), face = (x, y, z) => smin(skull(x, y, z), horns(x, y, z), .06);
    make('head_shell', mesh((x, y, z) => face(x, y, z) + (y > .95 ? .02 * Math.exp(-(((Math.abs(x) - .13) / .05) ** 2) - ((z - 1.98) / .16) ** 2) : 0), [-.66, .52, 1.24], [.66, 1.48, 2.92], h * .6), velvet, (x, y, z) => {
      const ax = Math.abs(x) + rag(x, z) * 1.4, top = 1.12 - .54 * (z - 1.62), up = step(-.16, -.1, y - top), wide = z < 2.02 ? .31 - .02 * step(1.75, 1.95, z) : .29 - .62 * (z - 2.02) + .55 * step(2.28, 2.44, z) * .16;
      const spot = Math.max(1 - step(.6, 1, Math.hypot(x / .035, (z - 1.86) / .1)), 1 - step(.6, 1, Math.hypot(x / .02, (z - 2.12) / .05)));
      return mix(COL.black, COL.white, up * (1 - step(-.012, .012, ax - wide)) * (1 - step(2.42, 2.5, z)) * (1 - spot));
    }, head, HEAD);
    for (const [s, n] of SIDES) {
      eye(n, [.41, .97, 1.85], .125);
      // 触角: 太い柄節、数珠の中間節、前を向く3枚の片状部
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)];
      const beads = [0, 1, 2, 3, 4].map(i => ell(m([.6 + i * .043, .955 + i * .008, 1.985 - i * .003]), [.032, .036, .036])), lam = [-1, 0, 1].map(i => ell(m([.84 + i * .03, 1.01 + i * .028, 2.13]), [.022, .045, .155]));
      make('antenna_shell_' + n, mesh(blend(.018, chain([[.34, .95, 1.99, .035], [.44, .95, 2.0, .062], [.55, .955, 1.99, .045]].map(m)), ...beads, cone(m([.78, .985, 1.975]), m([.84, 1.0, 2.02]), .036, .034), ...lam), s > 0 ? [.24, .84, 1.86] : [-.96, .84, 1.86], s > 0 ? [.96, 1.14, 2.34] : [-.24, 1.14, 2.34], Math.min(h * .45, .024)), shell, () => COL.black, k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.14, .74, 2.02, .034], [.22, .64, 2.14, .032], [.24, .6, 2.27, .034], [.2, .6, 2.35, .024]]).map(m)), s > 0 ? [.04, .48, 1.92] : [-.36, .48, 1.92], s > 0 ? [.36, .84, 2.46] : [-.04, .84, 2.46], h * .6), shell, () => COL.black, head, HEAD);
    }

    // 毛: 口の橙色の房、上翅の脇からのぞくクリーム色の毛、中脚と後脚の内側の縁取り
    const brush = []; for (let i = 0; i < 140; i++) { const x = (rnd() - .5) * .3; brush.push([[x, .7 + rnd() * .05, 2.16 + rnd() * .2], [x * .3 + (rnd() - .5) * .07, -.06 - rnd() * .07, .09 + rnd() * .1], .008]); }
    hairs('mouth_brush', brush, head, HEAD);
    const fringe = []; for (let i = 0; i < 1100; i++) { const s = i & 1 ? 1 : -1, z = -1.7 + rnd() * 2.5, y = .78 + rnd() * .24; let x = 1.5; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, z) * .8); fringe.push([[s * x, y, z], [s * (.09 + rnd() * .09), -.03 - rnd() * .07, -.03 - rnd() * .08], .008]); }
    hairs('body_fringe', fringe, body);
    legs({ femur: (y, t) => mix(COL.green, COL.black, .25 + .6 * step(.8, 1, t)), tibia: (y, t, id) => mix(COL.black, COL.green, id === 'fore' ? .5 : .25) });
    for (const L of k.rig) if (L.id !== 'fore') {
      const comb = []; for (let i = 0; i < 520; i++) { const t = .1 + .84 * rnd(), l = (.13 + .12 * rnd()) * (.55 + .6 * step(0, .5, t)); comb.push([[(rnd() - .5) * .1, -.055 - rnd() * .03, t * L.l2], [(rnd() - .5) * .07, -l, .05 + rnd() * .08], .0095]); }
      hairs('tibia_fringe_' + L.tag, comb, L.t);
    }
    return k;
  }
  return { build, spec, CHEST, HORN, HEM, row, white, back };
})();
if (typeof module !== 'undefined') module.exports = Goliath3D;
