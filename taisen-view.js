// 対戦の見せ方: ルール(taisen.js)の状態から、2匹の姿勢・位置・カメラを決めて舞台(waza-stage.js)に描く
const TaisenView = (THREE, stage) => {
  const P = Math.PI, NEAR = 6.4, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  const ZERO = { x: 0, y: 1, z: 0, yaw: 0, pitch: 0, roll: 0, lift: 0, walk: 0, air: 0, curl: 0, wings: 0, vis: 1 }, START = Waza.START;
  let clips = {}, bugs = [], eye = null, t = 0, shake = 0, last = null, cur = null, tall = 0;

  // 試合の前に、使う動きをすべて用意しておく(試合中に引っかからないように)。next() を呼ぶごとに1つ進み、残りの割合を返す
  // me, foe: [虫カードの id, 技カードの id]
  function prepare(builders, me, foe) {
    for (const k in clips) stage.drop(clips[k]); clips = {}; stage.clear(); const jobs = [() => stage.ready(builders, me[0]), () => stage.ready(builders, foe[0])];
    for (const [who, a, d] of [['me', me, foe], ['foe', foe, me]]) for (const w of [...Waza.BASE.filter(w => who === 'me' || w.id !== 'aiko'), Taisen.waza(a[1])]) jobs.push(() => { clips[who + w.id] = stage.make(builders, w, d[0], a[0]); });
    jobs.push(() => { bugs = [[me[0], -1], [foe[0], 1]].map(([id, side]) => ({ id, side, run: 0, s: { ...ZERO, z: NEAR * side, yaw: side < 0 ? 0 : P, lean: { y: 0, pitch: 0, roll: 0, nod: 0 } } })); eye = { x: 0, y: 2.6, z: 0, az: -P / 2 - .6, el: .22, dist: 32, roll: 0, fov: 38 }; shake = 0; last = cur = null; });
    const all = jobs.length; return () => { jobs.shift()?.(); return jobs.length / all; };
  }

  // 手ごとの構え。グーは前のめり、チョキは武器を下げてすくう形、パーは腰を落として後ろへ
  function aim(b, act) {
    const w = Math.sin(t * 2.2 + b.side), g = { lift: .08 + .03 * w, y: 0, pitch: 0, roll: 0, nod: .03 * w, back: 0, k: 8 };
    if (act === 'goo') Object.assign(g, { lift: .24 + .05 * Math.sin(t * 7), pitch: .1, y: -.12, back: -1.1 + .16 * Math.sin(t * 7) });
    if (act === 'choki') Object.assign(g, { lift: 0, pitch: .2, y: -.05, nod: .26 + .05 * Math.sin(t * 5), roll: .05 * Math.sin(t * 2.5) });
    if (act === 'par') Object.assign(g, { lift: .3, pitch: -.13, y: -.38, back: 1 + .06 * w });
    if (act === 'win') Object.assign(g, { lift: .5 + .02 * Math.sin(t * 3), k: 6 });
    return g;
  }
  function frame(m, dt, W, H) {
    t += dt; tall = clamp((1.25 - W / H) / .6); // tall: 縦長の画面では引いて、斜めから見る
    if (cur !== m) { cur = m; last = null; }
    if (last !== m.phase + m.round) { if (m.phase === 'choose') stand(m); if (m.phase === 'over') ring(m); last = m.phase + m.round; }
    if (m.phase === 'move') { stage.use(clips[m.move.who + m.move.w.id]); stage.draw(m.move.t, W, H, m.move.who === 'foe'); return; }
    shake *= Math.exp(-dt * 7);
    const go = m.phase === 'show' ? io((m.t - Taisen.SHOW + .4) / .36) : 0, atk = m.last?.who === 'foe' ? 'foe' : 'me'; // 見せ合いの終わりに、次の場面の立ち位置へ寄る
    bugs.forEach((b, i) => {
      const who = i ? 'foe' : 'me', s = b.s, side = b.side, was = s.z, act = m.phase === 'over' ? (m.over.win === who ? 'win' : 'idle') : m.phase === 'show' ? m[who].hand : i ? m.hint : 'idle', g = aim(b, act), e = 1 - Math.exp(-dt * g.k);
      if (m.phase !== 'over') { const to = mix(side * (NEAR + g.back), side * Math.abs(START[who === atk ? 'A' : 'D'].z), go); s.z = mix(s.z, to, 1 - Math.exp(-dt * (go ? 26 : 7))); }
      s.lift = mix(s.lift, g.lift, e); s.walk = mix(s.walk, Math.abs(s.z - was) > dt * 1.5 ? 1 : 0, 1 - Math.exp(-dt * 14)); b.run += Math.abs(s.z - was); for (const q of ['y', 'pitch', 'roll', 'nod']) s.lean[q] = mix(s.lean[q], g[q] * (1 - go * .8), e);
      if (b.down) { const u = clamp((m.t - .1) / .5); s.roll = P * (1 - io(u)); s.y = mix(1.25, 1, u) + 1.5 * Math.sin(P * u); s.air = .5 * (1 - u); if (u >= 1) { b.down = false; stage.pop('dust', { at: [0, .2, s.z], size: .5, n: 8 }, b.id, t); } } // あお向けから起き上がる
    });
    camera(m, dt, go); stage.live(t, W, H, { bugs, eye, lines: 0, shake, glow: null });
  }
  // 技の後: 向かい合う位置へ戻す。ひっくり返された虫は起き上がる
  function stand(m) {
    const hurt = m.move && m.round > 1 ? bugs.findIndex(b => new THREE.Vector3(0, 1, 0).applyQuaternion(stage.bug(b.id).g.quaternion).y < 0) : -1;
    bugs.forEach((b, i) => { Object.assign(b.s, ZERO, { z: (NEAR + (m.round > 1 ? 1.4 : 5)) * b.side, yaw: b.side < 0 ? 0 : P }); b.down = i === hurt; if (b.down) b.s.roll = P; Object.assign(b.s.lean, { y: 0, pitch: 0, roll: 0, nod: 0 }); });
    if (m.round > 1) Object.assign(eye, { az: -P / 2 - .18 - .3 * tall, dist: 24 + 6 * tall, z: 0, y: 2.6, el: .16 + .05 * tall, roll: 0 });
  }
  // 決着: 勝った虫が見得を切る。押し出しでは、相手はもう切り株の下
  function ring(m) {
    const out = m.over.clip.id === 'oshidashi';
    bugs.forEach((b, i) => { const won = m.over.win === (i ? 'foe' : 'me'); Object.assign(b.s, ZERO, won ? { z: b.side * 2.6, x: 1 } : out ? { z: b.side * 26, y: -16 } : { z: b.side * 4.4, x: 2.2, y: 1.25, roll: P, air: .16 }, { yaw: b.side < 0 ? 0 : P }); if (!won) b.s.yaw += .5; b.down = false; });
    Object.assign(eye, { az: -P / 2 + .5 * (m.over.win === 'me' ? 1 : -1), dist: 14, y: 2.4, z: 0, el: .08, roll: 0 });
  }
  function camera(m, dt, go) {
    const to = { x: 0, y: 2.5, z: 0, az: -P / 2 - .3 * tall + .13 * Math.sin(t * .35), el: .15 + .04 * tall, dist: 21.5 + 6 * tall, roll: 0 }; let k = 2.6;
    if (m.phase === 'show') Object.assign(to, { az: -P / 2, el: START.cam.el, dist: mix(20 + 5 * tall, START.cam.dist + 2 * tall, go), y: START.cam.ly }), k = 5;
    if (m.phase === 'over') { const w = bugs[m.over.win === 'me' ? 0 : 1], q = m.over.win === 'me' ? 1 : -1; k = 2.2; Object.assign(to, { x: w.s.x, z: w.s.z * .3, y: 1.2 - tall, dist: 15.5 + 6 * tall, el: .07, az: -P / 2 + q * (.75 - Math.min(m.t, 9) * .09) }); }
    for (const q in to) eye[q] = mix(eye[q], to[q], 1 - Math.exp(-dt * k));
  }
  return { prepare, frame, jolt: v => { shake = v; }, now: () => t };
};
