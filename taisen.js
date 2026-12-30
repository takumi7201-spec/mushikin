// 対戦のルールとAI。画面には依存しない(描くのは taisen-view.js、操作と表示は taisen.html)
// 流れ: 立ち合い(charge) → 押し合い(push) → 技(move) → 起き上がり(rise) → 立ち合い … → 決着(over)
// x: 押し合いの位置。-100(自分が落ちる) 〜 +100(相手が落ちる)
const Taisen = (() => {
  const W = typeof Waza !== 'undefined' ? Waza : require('./waza.js');
  // 能力値。合計はどの虫も同じ。ゲーム用の設定で、実際の虫の強さではない
  const STATS = {
    kabuto: { life: 5, push: 6, grip: 5, tech: 4 }, noko: { life: 4, push: 4, grip: 5, tech: 7 }, ougon: { life: 5, push: 4, grip: 6, tech: 5 }, golofa: { life: 3, push: 5, grip: 5, tech: 7 },
    hercules: { life: 6, push: 5, grip: 4, tech: 5 }, niji: { life: 5, push: 4, grip: 5, tech: 6 }, caucasus: { life: 4, push: 7, grip: 4, tech: 5 },
  };
  const RANKS = [['序ノ口', .12], ['幕下', .3], ['小結', .46], ['関脇', .62], ['大関', .78], ['横綱', .94]]; // 勝ち抜き戦の相手の格と、AIの腕前
  const LEVELS = [['やさしい', .15], ['ふつう', .5], ['つよい', .88]];
  const TIME = 75, WIND = .5, GRACE = .13, FROM = .2, RISE = 1.3; // 制限時間(押し合いの間だけ減る)、かち上げの溜め、輪が合ってから判定するまで、投げ技を途中から始める時刻、起き上がり
  const move = (id, kind) => W.LIST.find(w => w.bug === id && w.kind === kind), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const grade = e => e <= .075 ? 1 : e <= .17 ? .6 : 0; // 輪との時間のずれ → 1:会心 .6:よし 0:はずれ

  const fighter = id => { const s = STATS[id], max = 98 + s.life * 4, gripMax = 58 + s.grip * 10; return { id, stats: s, max, life: max, gripMax, grip: gripMax, sap: 0, act: 'idle', timer: 0, press: null, mark: null, ai: { wait: 0, plan: {}, aim: null, key: '' } }; };
  function create(me, foe, rand = Math.random) { const m = { phase: '', t: 0, clock: TIME, x: 0, round: 0, me: fighter(me), foe: fighter(foe), move: null, over: null, events: [], rand }; charge(m); return m; }
  const other = (m, f) => f === m.me ? m.foe : m.me, name = (m, f) => f === m.me ? 'me' : 'foe';
  const enter = (m, phase) => { m.phase = phase; m.t = 0; for (const f of [m.me, m.foe]) { f.act = 'idle'; f.timer = 0; f.press = f.mark = null; } };
  function charge(m) { enter(m, 'charge'); m.x = 0; m.round++; m.go = 1.75 + m.rand() * .8; m.events.push({ type: 'ready' }); }
  const sap = (f, n) => { f.sap = clamp(f.sap + n, 0, 100); };
  // かち上げが決まる粘りの境目。ふんばっている相手には決まりにくい
  const line = f => f.act === 'brace' ? .24 : .45, weak = f => f.grip / f.gripMax < line(f);

  // 輪: 合わせる瞬間までの秒数(過ぎたら負)と、この場面での役目
  function cue(m) {
    if (m.phase === 'charge') return { left: m.go - m.t, me: 'charge', foe: 'charge' };
    if (m.phase === 'move' && !m.move.done) { const v = m.move, mine = v.who === 'me'; return { left: v.after > 0 ? -v.after : v.w.crash - v.t, me: mine ? 'chase' : 'ukemi', foe: mine ? 'ukemi' : 'chase' }; }
    return null;
  }
  function press(m, f, on) { const c = cue(m); if (!on || !c || f.press !== null || c.left > 1.1 || c.left < -GRACE) return; f.press = c.left; f.mark = grade(Math.abs(c.left)); m.events.push({ type: 'mark', who: name(m, f), mark: f.mark, late: c.left < 0, role: c[name(m, f)] }); }

  function start(m, f, kind) {
    const w = move(f.id, kind), who = name(m, f); enter(m, 'move'); m.move = { w, who, kind, t: kind === 'super' ? -w.cut : FROM, after: 0, done: false, dmg: 0 };
    if (kind === 'super') f.sap = 0; m.events.push({ type: 'move', who, kind, w });
  }
  function act(m, f, inp, dt) { // 押し合いの間の動作
    if (f.act === 'stun') { f.timer -= dt; if (f.timer > 0) return; f.act = 'idle'; }
    if (f.act === 'wind') { f.timer -= dt; if (f.timer > 0) return; const o = other(m, f); if (weak(o)) return start(m, f, 'throw'); f.act = 'stun'; f.timer = .85; f.grip = Math.max(0, f.grip - 14); sap(o, 8); return void m.events.push({ type: 'miss', who: name(m, f) }); }
    if (inp.super && f.sap >= 100) return start(m, f, 'super');
    if (inp.lift) { f.act = 'wind'; f.timer = WIND; return void m.events.push({ type: 'wind', who: name(m, f) }); }
    f.act = inp.brace ? 'brace' : inp.push ? 'push' : 'idle';
  }
  const force = f => f.act !== 'push' ? 0 : (22 + f.stats.push * 4) * (.35 + .65 * f.grip / f.gripMax);
  function finish(m, win, by) { const w = win === 'me' ? m.me : m.foe; enter(m, 'over'); m.over = { win, by, move: by === 'ko' ? m.move.w : null, close: w.life / w.max }; m.events.push({ type: 'over', win, by }); }

  // 1こま進める。a: 自分の操作 b: 相手の操作 { push, brace: 押している間 / lift, super, hit: 押した瞬間だけ true }
  function step(m, dt, a, b) {
    m.events = []; m.t += dt; const { me, foe } = m;
    press(m, me, a.hit); press(m, foe, b.hit);
    if (m.phase === 'charge') {
      if (m.t < m.go + GRACE) return m;
      const p = me.mark || 0, q = foe.mark || 0, d = p - q; for (const [f, k, e] of [[me, p, -d], [foe, q, d]]) { sap(f, 10 * k); f.grip = clamp(f.grip - Math.max(0, e) * 26, 0, f.gripMax); }
      enter(m, 'push'); m.x = 36 * d; m.events.push({ type: 'clash', edge: d }); return m;
    }
    if (m.phase === 'push') {
      m.clock = Math.max(0, m.clock - dt); const order = m.rand() < .5 ? [[me, a], [foe, b]] : [[foe, b], [me, a]]; // 同時に技が出たら、どちらかが先
      for (const [f, inp] of order) { act(m, f, inp, dt); if (m.phase !== 'push') return m; }
      let v = force(me) - force(foe); const back = v > 0 ? foe : me, edge = Math.max(0, (Math.abs(m.x) - 70) / 30) * (Math.sign(m.x) === Math.sign(v) ? 1 : 0); // 俵際では足がかかって粘れる
      v *= (back.act === 'brace' ? .3 : back.act === 'stun' ? 1.35 : 1) * (1 - .45 * edge); m.x = clamp(m.x + v * dt, -100, 100); m.v = v;
      for (const f of [me, foe]) { const o = other(m, f); f.grip = clamp(f.grip + dt * (f.act === 'push' ? (o.act === 'brace' ? -27 : -17) : f.act === 'brace' ? 24 : f.act === 'idle' ? 11 : f.act === 'wind' ? -4 : 0), 0, f.gripMax); sap(f, dt * (f.act === 'push' ? 2.6 : f.act === 'brace' && o.act === 'push' ? 4.4 : .5)); }
      if (Math.abs(m.x) >= 100) finish(m, m.x > 0 ? 'me' : 'foe', 'out'); else if (m.clock <= 0) finish(m, me.life / me.max >= foe.life / foe.max ? 'me' : 'foe', 'time');
      return m;
    }
    if (m.phase === 'move') {
      const v = m.move, f = m[v.who], o = other(m, f); v.t += dt * W.pace(v.w, v.t);
      if (!v.done && v.t >= v.w.crash) {
        v.after += dt; if (!v.hit) { v.hit = true; m.events.push({ type: 'crash', who: v.who }); }
        if (v.after >= GRACE) { v.done = true; const s = f.stats.tech, base = v.kind === 'super' ? 42 + s * 2.2 : 24 + s * 1.9; v.dmg = Math.round(base * (1 + .25 * (f.mark || 0)) * (1 - .35 * (o.mark || 0))); o.life = Math.max(0, o.life - v.dmg); sap(o, 16); sap(f, v.kind === 'super' ? 0 : 8); m.events.push({ type: 'damage', who: name(m, o), dmg: v.dmg, ko: o.life <= 0 }); }
      }
      if (v.t >= v.w.end - .25) { if (o.life <= 0) finish(m, v.who, 'ko'); else { enter(m, 'rise'); m.x = 0; for (const g of [me, foe]) g.grip = Math.max(g.grip, g.gripMax * .75); m.events.push({ type: 'rise', who: name(m, o) }); } }
      return m;
    }
    if (m.phase === 'rise' && m.t >= RISE) charge(m);
    return m;
  }

  // 相手の操作を決める。skill 0〜1: 腕前(反応の速さ、読みの正しさ、輪を合わせる正確さ)
  function think(m, side, skill, dt, rand = Math.random) {
    const f = m[side], o = other(m, f), ai = f.ai, c = cue(m), key = m.phase + m.round + (m.move ? m.move.w.id : '');
    if (c) { if (ai.key !== key) { ai.key = key; ai.aim = rand() < .35 + .65 * skill ? (rand() + rand() - 1) * (.34 - .27 * skill) : 9; } return { hit: ai.aim < 9 && c.left <= ai.aim }; }
    if (m.phase !== 'push') return {};
    ai.wait -= dt; if (ai.wait > 0) return { ...ai.plan, lift: false, super: false };
    ai.wait = .52 - skill * .36 + rand() * .2; const r = f.grip / f.gripMax, danger = (side === 'me' ? -m.x : m.x) > 55; let p;
    if (f.sap >= 100 && rand() < .12 + .5 * skill) p = { super: true };
    else if (rand() > .25 + .75 * skill) { const k = rand(); p = k < .5 ? { push: true } : k < .72 ? { brace: true } : k < .8 ? { lift: true } : {}; }
    else if (o.act === 'wind' && r < .5) p = { brace: true };
    else if (weak(o) && o.act !== 'brace') p = { lift: true };
    else if (o.act === 'stun') p = { push: true };
    else if (weak(o)) p = { lift: true };
    else if (r < .52 || (o.act === 'push' && (danger || r < o.grip / o.gripMax + .1) && rand() < .55)) p = { brace: true };
    else p = { push: true };
    return ai.plan = p;
  }
  return { STATS, RANKS, LEVELS, TIME, WIND, GRACE, RISE, FROM, create, step, think, cue, weak, line, move, grade };
})();
if (typeof module !== 'undefined') module.exports = Taisen;
