// ゲストロテナガコガネ(Cheirotonus gestroi)オスの3Dモデル。形はすべてコードで生成する。
// 比率は、真上から撮った2匹(1匹は定規つき)と、真横から撮った1匹の写真を測って合わせた。標準の大きさで作り、spec.scale で実寸(体長約5.8cm)にする
const Tenaga3D = (() => {
  const Kit = typeof module !== 'undefined' ? require('./kit.js') : BeetleKit;
  const { clamp, step, smin, ell, cone, chain, blend, both, smooth, sliced, mesh, mirror, SIDES } = Kit;
  // 前胸の輪切り [z, 中心の高さ, 上の半径, 下の半径, 横の半径]。横に張り出し、前は丸く落ちこむ
  const CHEST = [[.16, 1.2, .62, .5, .7], [.36, 1.2, .7, .55, .8], [.55, 1.17, .74, .57, .95], [.75, 1.13, .74, .57, 1.05], [.92, 1.09, .72, .56, 1.07], [1.08, 1.06, .67, .53, 1.0], [1.22, 1.03, .59, .48, .85], [1.36, 1.0, .48, .41, .64], [1.48, .98, .35, .32, .43], [1.57, .97, .2, .2, .25]];
  // 脛節の内側 [y, z, 太さ]: 中ほどの歯と、先から内へ伸びる親指のような長い棘
  const TOOTH = [[-.02, 1.5, .07], [-.2, 1.545, .05], [-.4, 1.6, .014]], THUMB = [[-.01, 2.62, .09], [-.16, 2.86, .078], [-.36, 3.0, .062], [-.54, 3.05, .046], [-.72, 3.03, .016]];
  // 上翅の点の列 [会合線からの角度, 点の数, 大きさ]
  const ROWS = [[.3, 8, .034], [.47, 9, .046], [.64, 8, .05], [.81, 9, .045], [.98, 8, .05], [1.15, 9, .043], [1.31, 8, .038], [1.45, 11, .026]];
  const spec = {
    id: 'tenaga', name: 'ゲストロテナガコガネ', size: 'オス、体長約5.8cm。前脚は約8cm', liftName: '長い腕で投げる', liftTime: 2.3, scale: 1.25,
    view: { target: [0, 1.0, 1.35], dist: 17 }, shadow: [1.6, 2.9], ground: 6,
    page: { bg: '#e9c46a', ink: '#2b1a05', tab: '#d3a945', shade: '#4a2f08' }, // 上翅の点と同じ、熟した木の実の黄
    arms: [0, .25, 3.3], // 前脚で抱える所。頭の付け根から
    HEAD: [0, .98, 1.34], HINGE: [.44, 1.95, .24], FEELER: [.3, .9, 1.62],
    LEGS: [
      // 前脚は体より長い。脛節は外へ弓なりに反る
      { id: 'fore', H: [.5, .78, 1.02], K: [1.84, 1.12, 1.3], A: [1.24, .6, 3.98], T: [.9, .05, 5.88], claw: .3, curve: .44, shin: [.115, .1, .1, .115], spikes: [[.2, .045, .026], [.31, .06, .028], [.42, .05, .026], [.66, .045, .024], [.86, .06, .028]], inner: [TOOTH, THUMB], low: [[.38, .1]], tarsus: [0, .17, .32, .47, .63, .88], bow: .16, arch: .12 },
      { id: 'mid', H: [.66, .62, .02], K: [1.56, 1.1, .1], A: [2.22, .28, -.42], T: [2.72, .05, -1.62], claw: .28, shin: [.078, .082, .095, .118], spikes: [[.4, .06, .04], [.68, .07, .042]], crown: true, low: [[.6, .12], [.97, .18]] },
      { id: 'hind', H: [.6, .62, -.8], K: [1.4, 1.08, -1.3], A: [1.72, .28, -2.34], T: [2.02, .05, -3.6], claw: .3, shin: [.082, .09, .108, .138], spikes: [[.38, .06, .04], [.66, .07, .045]], crown: true, low: [[.6, .12], [.97, .2]] },
    ],
    legSize: .92, wing: { w: 1.3, t: 1.14, ye: 1.02, z0: .32, len: 3.04, stria: .003, outline: [.74, .52, 2.7, 2.5], crest: [.22, .9], grid: [160, 150] },
    colors: { black: '#090809', deep: '#15120f', ink: '#08090a', green: '#142c1d', bronze: '#3f2d16', copper: '#87492a', rose: '#d0957c', spot: '#a8662a', straw: '#cf9250', rust: '#4a170a', hair: '#c47a2c', wool: '#5a3a18' },
    finish: { roughness: .3, clearcoat: .7, clearcoatRoughness: .16 },
    parts: [
      { name: '前脚の脛節', note: '弓なりに反る。オスだけが、ここまで長い', on: 'fore_L.t', p: [0, .5, 1.3], n: [.6, .7, 0] },
      { name: '先の長い棘', note: '親指のように内へ曲がる', on: 'fore_L.t', p: [0, -.45, 3.02], n: [-.5, .4, .4] },
      { name: '内側の歯', note: '脛節の中ほどに1本', on: 'fore_L.t', p: [0, .1, 1.58], n: [-.6, .5, 0] },
      { name: '前胸背板', note: '青銅色。粗い点が並び、中央に溝', on: 'body', p: [.5, 1.78, .8], n: [.3, 1, 0] },
      { name: '側縁', note: 'のこぎり状。橙色の毛が縁どる', on: 'body', p: [1.08, 1.05, .85], n: [1, .1, 0] },
      { name: '小楯板', note: '丸みのある三角', on: 'body', p: [0, 2.08, .12], n: [0, 1, 0] },
      { name: '上翅', note: '黒地に、黄色い点の列', on: 'body', p: [.75, 1.9, -1.2], n: [.5, 1, 0] },
      { name: '触角', note: '先は3枚に開く。赤茶色', on: 'head', p: [.74, .96, 1.86], n: [.6, .3, .4] },
      { name: '腹側の毛', note: '麦わら色の長い毛', on: 'body', p: [.7, .6, -.8], n: [.5, -1, 0] },
    ],
  };
  // 両腕を広げて構え、抱えこんでから、上へ放り投げる
  spec.lift = (t, ease) => {
    const low = ease(t / .22) - ease((t - .5) / .1), up = ease((t - .5) / .12) - ease((t - .74) / .24);
    return { nod: .1 * low - .2 * up, pitch: .05 * low - .3 * up, y: .24 * up - .04 * low };
  };
  spec.reach = (t, ease) => {
    const open = ease(t / .18) - ease((t - .28) / .12), hug = ease((t - .28) / .14) - ease((t - .5) / .1), toss = ease((t - .5) / .1) - ease((t - .74) / .24);
    return [.75 * open - .35 * hug + .2 * toss, .35 * open + .3 * hug + 1.7 * toss, -.2 * open - .5 * hug - .75 * toss];
  };
  const chest = sliced(CHEST), hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  // 前胸の粗い点。空間を格子に区切り、1つずつ少しずらして置く。返り値は、点の中心で1
  const pit = (x, y, z, n) => { x *= n; y *= n; z *= n; const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let best = 9; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const p = i + a + 31 * (k + c), q = j + b + 17 * (k + c), d = (x - i - a - .5 - .6 * (hash(p, q) - .5)) ** 2 + (y - j - b - .5 - .6 * (hash(q, p) - .5)) ** 2 + (z - k - c - .5 - .6 * (hash(p + 5, q + 3) - .5)) ** 2; if (d < best) best = d; } return 1 - step(.2, .46, Math.sqrt(best)); };
  const boss = (ax, z) => Math.exp(-(((ax - .27) / .13) ** 2) - ((z - .72) / .2) ** 2); // 中央の溝をはさむ、つやのある1対の盛り上がり
  // 上翅の点: 列ごとに間隔をあけ、少しずつずらす。形は点ごとに変える
  const DOTS = [1, -1].map((s, k) => ROWS.flatMap(([a, n, r], i) => Array.from({ length: n }, (_, j) => { const q = m => hash(i * 7 + m + k * 53, j * 3 + m * 5 + 1); return { a: a + (q(1) - .5) * .09, z: .06 - (j + .5 + (q(2) - .5) * .75) / n * 2.72, r: r * (.62 + .75 * q(3)), e: .75 + q(4) * .8, w: q(5) * 6.28, on: q(6) > .1 }; }).filter(d => d.on)));

  function build(THREE, { detail = 1 } = {}) {
    const { k, h, COL, shell, mix, make, hairs, rnd, eye, elytra, scutellum, legs } = Kit.studio(THREE, spec, detail), { body, head } = k, { HEAD, FEELER } = spec;
    const metal = new THREE.MeshPhysicalMaterial({ name: 'metal', vertexColors: true, roughness: .34, metalness: .62, clearcoat: .5, clearcoatRoughness: .22 }); // 前胸と頭: 青銅のつや
    const wave = (x, z) => Math.sin(x * 5.3 + 2.1 * Math.sin(z * 2.7)) * Math.sin(z * 4.1 + 1.8 * Math.sin(x * 3.9));

    // 胸部下面と腹部。前胸と上翅の間は、くびれて毛がのぞく
    const under = blend(.22, ell([0, 1.0, -.1], [1.04, .6, .8]), ell([0, 1.0, -1.25], [1.16, .6, 1.38]), ell([0, .72, .3], [.6, .3, .8])), neck = ell([0, 1.2, .34], [.74, .7, .3]);
    make('abdomen', mesh((x, y, z) => {
      const bow = z + .16 * x * x, s = [-.9, -1.22, -1.54, -1.85, -2.14].reduce((m, c) => m + Math.exp(-(((bow - c) / .035) ** 2)), 0);
      return smin(under(x, y, z) + (y < 1.0 ? .026 * s : 0), neck(x, y, z), .08);
    }, [-1.32, .26, -2.82], [1.32, 2.05, 1.3], h * 1.15), shell, (x, y, z) => mix(mix(COL.black, COL.bronze, .35 + .3 * wave(x, z)), COL.wool, step(.04, .2, z) * step(.6, .9, y)), body);

    // 上翅: 黒地に黄色い点の列。会合線の脇は細い線、肩に大きな斑
    elytra((ax, y, z, s) => {
      const u = clamp((.32 - z) / 3.04), a = Math.atan2(ax / (1.3 * (u < .52 ? .74 + .26 * Math.sin(u / .52 * Math.PI / 2) : (1 - ((u - .52) / .48) ** 2.7) ** .4) + .001), Math.max(0, y - 1.02 + .1 * u) / 1.14 / Math.max(.2, u < .22 ? 1 : (1 - ((u - .22) / .78) ** 2.5) ** .476));
      let v = 0; for (const d of DOTS[s > 0 ? 0 : 1]) { const A = (a - d.a) * 1.22, B = z - d.z; if (Math.abs(A) > .16 || Math.abs(B) > .2) continue; const t = Math.atan2(A, B), R = d.r * (1 + .22 * Math.sin(3 * t + d.w) + .13 * Math.sin(5 * t + d.w * 2)); v = Math.max(v, 1 - step(R - .012, R + .012, Math.hypot(A * d.e, B / d.e))); }
      const shoulder = 1 - step(.9, 1.08, Math.hypot((a - .95) / .13, (z - .1) / .12) + .12 * Math.sin(a * 21 + z * 17)), line = (1 - step(.012, .02, Math.abs(ax - .1 - .008 * Math.sin(z * 9)))) * step(-.1, .25, Math.sin(z * 13 + 2 * Math.sin(z * 5 + s))) * step(.12, .2, u) * (1 - step(.88, .95, u));
      const edge = 1 - step(.02, .06, y - 1.02 + .1 * u), glow = mix(COL.ink, COL.green, .12 + .12 * wave(ax + s, z));
      return mix(mix(glow, mix(COL.spot, COL.straw, .4 + .5 * wave(ax * 2 + s, z * 2)), Math.max(v, shoulder * .95, line * .8)), COL.black, .9 * edge);
    });
    scutellum({ z: .4, w: .17, len: .42, over: .02, fine: .34, outline: t => Math.sqrt(Math.max(0, 1 - t ** 1.7)), ink: () => COL.ink });

    // 前胸背板: 粗い点を実際にへこませ、縁に点の光を置く。側縁は細かいのこぎり状
    const saw = (x, y, z) => .035 * Math.max(0, Math.sin(z * 41)) * Math.exp(-(((y - row(z)) / .09) ** 2)) * step(.8, .95, Math.abs(x)), row = z => 1.13 - .16 * (z - .75);
    const groove = (ax, z) => .06 * Math.exp(-((ax / .075) ** 2)) * step(.4, .55, z) * (1 - step(1.15, 1.35, z));
    const top = (x, y, z) => { const ax = Math.abs(x); return Math.max(chest(x, y, z), z - 1.6) - saw(x, y, z) + (y > 1.1 ? groove(ax, z) - .05 * boss(ax, z) + .012 * pit(x, y, z, 11) * (1 - step(.2, .5, boss(ax, z))) : 0); };
    make('pronotum', mesh((x, y, z) => -smin(-top(x, y, z), z - .3, .06), [-1.24, .44, .16], [1.24, 2.08, 1.72], Math.min(h * .55, .034)), metal, (x, y, z) => {
      const ax = Math.abs(x), b = boss(ax, z), p = y > .95 ? pit(x, y, z, 11) * (1 - step(.2, .5, b)) : 0, side = step(.45, .95, ax) + .8 * step(1.05, 1.35, z), low = 1 - step(-.12, -.02, y - row(z));
      return mix(mix(mix(mix(COL.copper, COL.bronze, .35 + .6 * step(.15, .55, ax) + .25 * wave(x * 1.6, z * 1.7)), COL.green, clamp(.75 * side)), COL.rose, clamp(.62 * p * (1 - .35 * side) + .3 * b)), COL.black, clamp(low + .5 * Math.exp(-((ax / .05) ** 2)) * (1 - b) + .7 * (1 - step(.33, .38, z))));
    }, body);

    // 頭: 小さく、下を向く。頭楯は四角く、前の両角が反り上がる
    const skull = blend(.06, chain(smooth([[0, 1.0, 1.24, .3], [0, .98, 1.44, .3], [0, .9, 1.62, .24], [0, .82, 1.76, .19]]), .03), ell([0, .93, 1.52], [.37, .2, .2]), ell([0, .84, 1.76], [.27, .1, .13]), both(m => cone(m([.17, .88, 1.8]), m([.225, .97, 1.87]), .055, .03)), both(m => cone(m([.27, .93, 1.6]), m([.37, .95, 1.66]), .06, .03)));
    make('head_shell', mesh(skull, [-.54, .44, .8], [.54, 1.42, 2.04], h * .6), metal, (x, y, z) => mix(mix(COL.green, COL.bronze, .3 + .3 * wave(x * 3, z * 3) + .4 * pit(x, z + y * .4, 12)), COL.black, .8 * (1 - step(.78, .88, y)) + .5 * step(1.78, 1.86, z)), head, HEAD);
    for (const [s, n] of SIDES) {
      eye(n, [.33, .95, 1.49], .12);
      // 触角: 赤茶色で、先に3枚の片状部。口ひげも同じ色
      const P = mirror(FEELER, s), m = p => [p[0] * s, ...p.slice(1)];
      const beads = [0, 1, 2, 3, 4].map(i => ell(m([.51 + i * .042, .9 + i * .007, 1.66 + i * .004]), [.03, .034, .034])), lam = [-1, 0, 1].map(i => ell(m([.74 + i * .03, .955 + i * .028, 1.83]), [.022, .045, .15]));
      make('antenna_shell_' + n, mesh(blend(.018, chain([[.27, .89, 1.6, .035], [.37, .89, 1.64, .055], [.47, .9, 1.655, .042]].map(m)), ...beads, cone(m([.68, .93, 1.68]), m([.74, .945, 1.72]), .034, .032), ...lam), s > 0 ? [.18, .78, 1.5] : [-.88, .78, 1.5], s > 0 ? [.88, 1.08, 2.04] : [-.18, 1.08, 2.04], Math.min(h * .45, .024)), shell, (x) => mix(COL.black, COL.rust, step(.4, .66, Math.abs(x))), k.antennae[n], P);
      make('palp_' + n, mesh(chain(smooth([[.12, .7, 1.66, .034], [.2, .6, 1.78, .032], [.22, .56, 1.9, .034], [.18, .56, 1.98, .024]]).map(m)), s > 0 ? [.02, .44, 1.56] : [-.34, .44, 1.56], s > 0 ? [.34, .8, 2.1] : [-.02, .8, 2.1], h * .6), shell, () => COL.rust, head, HEAD);
    }

    // 毛: 前胸の側縁の下と後ろの橙色の縁どり、腹側と翅端の麦わら色の毛
    const ruff = []; for (let i = 0; i < 2200; i++) { const s = i & 1 ? 1 : -1, z = .42 + rnd() * .82, y = row(z) + .01 - rnd() * .2; let x = 1.3; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, chest(x, y, z) * .8); ruff.push([[s * (x - .02), y, z], [s * (.15 + rnd() * .14), .03 - rnd() * .12, -.1 + rnd() * .16], .0085]); }
    for (let i = 0; i < 700; i++) { const a = (rnd() - .5) * 2.7, r = .97; ruff.push([[Math.sin(a) * .72 * r, 1.2 + Math.cos(a) * .68 * r, .33 + rnd() * .06], [Math.sin(a) * .1, .02 + Math.cos(a) * .1, -.05 - rnd() * .07], .0085]); }
    hairs('ruff_hair', ruff, body);
    const wool = []; for (let i = 0; i < 1900; i++) { const s = i & 1 ? 1 : -1, z = -2.45 + rnd() * 3.1, y = .56 + rnd() * .42; let x = 1.5; for (let j = 0; j < 40 && x > .1; j++) x -= Math.max(.004, under(x, y, z) * .8); if (x > .15) wool.push([[s * (x - .01), y, z], [s * (.04 + rnd() * .08), -.1 - rnd() * .12, -.03 - rnd() * .1], .0075]); }
    for (let i = 0; i < 260; i++) { const x = (rnd() - .5) * 1.1; wool.push([[x, .86 + rnd() * .12, -2.56 + .3 * x * x], [x * .15, -.05 - rnd() * .06, -.14 - rnd() * .12], .008]); }
    hairs('belly_hair', wool, body);
    legs({ femur: (y, t, id) => mix(COL.black, COL.green, id === 'fore' ? .2 : .35 * (1 - t)), tibia: (y, t, id) => mix(COL.black, COL.bronze, id === 'fore' ? .45 : .2) });
    for (const L of k.rig) if (L.id !== 'fore') { const comb = []; for (let i = 0; i < 260; i++) { const t = .08 + .8 * rnd(); comb.push([[(rnd() - .5) * .08, -.05 - rnd() * .02, t * L.l2], [(rnd() - .5) * .07, -.1 - .13 * rnd(), .05 + rnd() * .08], .0075]); } hairs('tibia_fringe_' + L.tag, comb, L.t); }
    return k;
  }
  return { build, spec, CHEST, THUMB, TOOTH, DOTS, boss, pit };
})();
if (typeof module !== 'undefined') module.exports = Tenaga3D;
