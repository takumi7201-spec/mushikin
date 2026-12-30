// 対戦の見せ方: ルール(taisen.js)の状態から、2匹の姿勢・位置・カメラを決めて舞台(waza-stage.js)に描く
const TaisenView = (THREE, stage) => {
  const P = Math.PI, FAR = 10.2, RUN = .62, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  const ZERO = { x: 0, y: 1, z: 0, yaw: 0, pitch: 0, roll: 0, lift: 0, walk: 0, air: 0, curl: 0, wings: 0, vis: 1 };
  let clips = {}, bugs = [], eye = null, t = 0, shake = 0, gap = 5, last = null, cur = null, dust = 0, fall = null, tall = 0;
  // 胴の中心から武器の先まで(前向き)
  const reach = f => { f.model.pose('lift', 0); f.g.position.set(0, 0, 0); f.g.rotation.set(0, 0, 0); f.g.updateMatrixWorld(true); return f.tip.clone().applyMatrix4(f.model.head.matrixWorld).z; };

  // 試合の前に虫と4技をすべて用意しておく(試合中に引っかからないように)。next() を呼ぶごとに1つ進み、残りの数を返す
  function prepare(builders, me, foe) {
    for (const k in clips) stage.drop(clips[k]); clips = {}; stage.clear(); const jobs = [() => stage.ready(builders, me), () => stage.ready(builders, foe)];
    for (const [a, d] of [[me, foe], [foe, me]]) for (const w of Waza.LIST.filter(w => w.bug === a)) jobs.push(() => { clips[w.id] = stage.make(builders, w, d); });
    jobs.push(() => { gap = clamp(Math.max(reach(stage.bug(me)), reach(stage.bug(foe))) * .92 + .9, 4.6, 6.6); bugs = [[me, -1], [foe, 1]].map(([id, side]) => ({ id, side, run: 0, s: { ...ZERO, z: FAR * side, yaw: side < 0 ? 0 : P, lean: { y: 0, pitch: 0, roll: 0, nod: 0 } } })); eye = { x: 0, y: 2.6, z: 0, az: -P / 2 - .5, el: .2, dist: 30, roll: 0, fov: 38 }; shake = 0; fall = null; last = null; });
    const all = jobs.length; return () => { jobs.shift()?.(); return jobs.length / all; };
  }

  // 1匹の目標の姿勢。u: この動作になってからの秒数
  function aim(b, act, u, o) {
    const g = { lift: .06 + .03 * Math.sin(t * 2.2 + b.side), y: 0, pitch: 0, roll: 0, nod: .03 * Math.sin(t * 2.2 + b.side), walk: 0, back: 0, k: 12 };
    if (act === 'push') Object.assign(g, { lift: .2, pitch: .1 + .03 * Math.sin(t * 9), y: -.08, walk: 1, back: -.18 - .14 * Math.sin(t * 5 + b.side) });
    if (act === 'brace') Object.assign(g, { lift: .12, pitch: -.05, y: -.34 + .015 * Math.sin(t * 40), back: .12, k: 18 });
    if (act === 'wind') Object.assign(g, { lift: .3 * io(u / .3), pitch: .17, y: -.3, roll: .02 * Math.sin(t * 60), back: .5 * io(u / .35), k: 20 });
    if (act === 'stun') Object.assign(g, { lift: u < .12 ? .52 : .1, pitch: u < .2 ? -.3 : .1 * Math.sin(t * 8), roll: .13 * Math.sin(t * 9), nod: .2 * Math.sin(t * 7), back: .9, k: u < .2 ? 26 : 9 });
    if (act === 'win') Object.assign(g, { lift: .5 + .02 * Math.sin(t * 3), k: 7 });
    return g;
  }
  const events = (m, cx) => { for (const e of m.events) {
    const at = [0, 1.6, cx], who = b => m[b].id;
    if (e.type === 'clash') { const by = e.edge >= 0 ? 'me' : 'foe'; stage.pop('hit', { at, size: .8 + .5 * Math.max(m.me.sap, m.foe.sap) / 100 }, who(by), t); stage.pop('dust', { at: [0, .3, cx], size: .7, n: 12 }, who(by), t); shake = .35; }
    if (e.type === 'miss') { const b = bugs[e.who === 'me' ? 0 : 1]; stage.pop('dust', { at: [0, .3, b.s.z], size: .6, n: 9 }, b.id, t); shake = .16; }
    if (e.type === 'over' && e.by === 'out') { fall = { who: e.win === 'me' ? 1 : 0, z: bugs[e.win === 'me' ? 1 : 0].s.z, t }; stage.pop('hit', { at, size: 1.5 }, who(e.win), t); shake = .5; }
  } };

  function frame(m, dt, W, H) {
    t += dt; tall = clamp((1.25 - W / H) / .6); if (cur !== m) { cur = m; last = fall = null; } // tall: 縦長の画面では引いて、斜めから見る
    if (last !== m.phase + m.round) { if (m.phase === 'rise' || (m.phase === 'charge' && last === null)) stand(m); if (m.phase === 'over' && m.over.by === 'ko') ring(m); last = m.phase + m.round; }
    if (m.phase === 'move') { stage.use(clips[m.move.w.id]); stage.draw(m.move.t, W, H, m.move.who === 'foe'); return; }
    const cx = m.x / 100 * 12.4; events(m, cx); shake *= Math.exp(-dt * 7);
    const left = m.phase === 'charge' ? m.go - m.t : 0, dash = m.phase === 'charge' ? clamp(1 - left / RUN) : 0;
    bugs.forEach((b, i) => {
      const f = m[i ? 'foe' : 'me'], s = b.s, side = b.side, was = s.z; let act = f.act, g;
      if (m.phase === 'over') act = m.over.win === (i ? 'foe' : 'me') ? 'win' : 'idle';
      if (b.act !== act) { b.act = act; b.t = t; } g = aim(b, act, t - b.t, m); let z = cx + side * gap / 2 + side * g.back, k = 14;
      if (m.phase === 'charge') { z = side * mix(FAR, gap / 2, dash ** 1.7); g.walk = dash > 0 ? 1 : 0; g.lift = dash > 0 ? .22 : .16 + .05 * Math.sin(t * 5); g.pitch = dash > 0 ? .08 : -.04; k = 60; if (dash > 0 && (b.puff ?? 0) < t) { b.puff = t + .12; stage.pop('dust', { at: [side * .4, .2, s.z + side * 2], size: .28, n: 4 }, b.id, t); } }
      if (m.phase === 'rise') { z = side * FAR; k = 6; }
      if (m.phase === 'over') { z = m.over.by === 'out' && act === 'win' ? cx + side * gap / 2 : s.z; k = 6; }
      s.z = mix(s.z, z, 1 - Math.exp(-dt * k)); const e = 1 - Math.exp(-dt * g.k); s.lift = mix(s.lift, g.lift, e); s.walk = mix(s.walk, g.walk, 1 - Math.exp(-dt * 16)); for (const q of ['y', 'pitch', 'roll', 'nod']) s.lean[q] = mix(s.lean[q], g[q], e);
      b.run += Math.abs(s.z - was) + (act === 'push' && m.phase === 'push' ? dt * 4.2 : 0); // 押し合いでは、進まなくても脚が地面をかく
      if (m.phase === 'push' && act === 'push' && dust < t) { dust = t + .16; stage.pop('dust', { at: [side * .3 + Math.sin(t * 30), .15, s.z + side * 2.4], size: .24, n: 3 }, b.id, t); }
      s.yaw = (side < 0 ? 0 : P) + (m.phase === 'push' ? side * .05 : 0); s.x = m.phase === 'push' || m.phase === 'charge' ? side * .22 * (m.phase === 'charge' ? dash : 1) : s.x;
      if (b.down) { const u = clamp((m.t - .25) / .55); s.roll = P * (1 - io(u)); s.y = mix(1.25, 1, u) + 1.5 * Math.sin(P * u); s.air = .5 * (1 - u); if (u >= 1) b.down = false; } // あお向けから起き上がる
      if (fall && fall.who === i) { const u = t - fall.t; s.z = fall.z + side * (9 * u + 2 * u * u); s.y = 1 + 5 * u - 15 * u * u; s.pitch = -2.6 * u; s.air = 1; if (s.y < -11) { s.y = -11.4; s.air = .2; if (!fall.hit) { fall.hit = true; stage.pop('dust', { at: [0, -12, s.z], size: 1, n: 14 }, b.id, t); } s.z = fall.z + side * 17; s.pitch = -P; } }
      else if (m.phase !== 'over') s.pitch = 0;
    });
    camera(m, dt, cx, dash); const full = [m.me, m.foe].findIndex(f => f.sap >= 100);
    stage.live(t, W, H, { bugs, eye, lines: m.phase === 'charge' ? .8 * io((dash - .3) / .5) : 0, shake, glow: full >= 0 && m.phase !== 'over' ? [full, 160 + 90 * Math.sin(t * 7)] : null });
  }
  // 技の後: 元の位置へ戻す。投げられた方はあお向けから起き上がる
  function stand(m) { const hurt = m.phase === 'rise' && m.move ? (m.move.who === 'me' ? 1 : 0) : -1; bugs.forEach((b, i) => { Object.assign(b.s, ZERO, { z: FAR * b.side, yaw: b.side < 0 ? 0 : P }); b.down = i === hurt; if (b.down) b.s.roll = P; Object.assign(b.s.lean, { y: 0, pitch: 0, roll: 0, nod: 0 }); }); Object.assign(eye, { az: -P / 2 - .35 - .3 * tall, dist: 27 + 5 * tall, z: 0, y: 2.6, el: .16 + .05 * tall }); }
  // 決着: 勝った虫が、倒れた相手のそばで見得を切る
  function ring(m) { bugs.forEach((b, i) => { const won = m.over.win === (i ? 'foe' : 'me'); Object.assign(b.s, ZERO, won ? { z: b.side * 2.6, x: 1 } : { z: b.side * 4.4, x: 2.2, y: 1.25, roll: P, air: .16 }, { yaw: b.side < 0 ? 0 : P }); if (!won) b.s.yaw += .5; b.down = false; }); Object.assign(eye, { az: -P / 2 + .5 * (m.over.win === 'me' ? 1 : -1), dist: 14, y: 2.4, z: 0, el: .08 }); }

  function camera(m, dt, cx, dash) {
    const danger = Math.max(0, Math.abs(m.x) - 60) / 40, dir = Math.sign(m.x), to = { x: 0, y: 2.5, z: cx * (.75 + .2 * tall), az: -P / 2 + .16 * Math.sin(t * .35), el: .17, dist: 20.5, roll: 0 }; let k = 3.2;
    if (m.phase === 'charge') Object.assign(to, { z: 0, dist: mix(27 + 5 * tall, 21, dash), el: .13 + .05 * tall, az: -P / 2 - .12 - .45 * tall * (1 - dash) }), k = 4;
    if (m.phase === 'rise') Object.assign(to, { dist: 27 + 5 * tall, z: 0, el: .13 + .05 * tall, az: -P / 2 - .45 * tall }), k = 2.6;
    if (m.phase === 'push') { const wind = m.me.act === 'wind' || m.foe.act === 'wind' ? 1 : 0; to.az += dir * danger * .55; to.dist -= danger * 2.5 + wind * 2.4; to.roll = dir * danger * .04; }
    if (m.phase === 'over') { const w = bugs[m.over.win === 'me' ? 0 : 1], spin = (m.over.win === 'me' ? 1 : -1) * Math.min(m.t, 9) * .09; k = 2.2; m.over.by === 'out' && m.t < 1.5 ? Object.assign(to, { z: cx * .8 + dir * 3, dist: 25, el: .2, y: 0 }) : Object.assign(to, { x: w.s.x, z: w.s.z * (m.over.by === 'ko' ? .3 : 1), y: 1.2 - tall, dist: 15.5 + 2.5 * tall, el: .07, az: -P / 2 + (m.over.win === 'me' ? .75 : -.75) - spin }); }
    for (const q in to) eye[q] = mix(eye[q], to[q], 1 - Math.exp(-dt * k));
  }
  return { prepare, frame, spot: i => stage.spot(bugs[i].id, 3), now: () => t };
};
