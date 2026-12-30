// 試合ロジック(描画に依存しない)。x: -100(自分が落ちる) 〜 +100(相手が落ちる)
const Logic = (() => {
  const LIMIT = 45, WIND = 0.55, PERIOD = 5;

  const HEROES = [
    { id: 'kabuto', name: 'カブトムシ', art: 'kabuto', power: 6, grip: 5, lift: 5, note: '押す力が強い' },
    { id: 'noko', name: 'ノコギリクワガタ', art: 'noko', power: 5, grip: 4, lift: 7, note: 'かち上げで大きく動かす' },
    { id: 'zou', name: 'オオゾウムシ', art: 'zou', power: 4, grip: 8, lift: 4, note: '足腰が粘り強い' },
  ];
  const FOES = [
    { name: 'カナブン', rank: '序ノ口', art: 'kanabun', power: 4, grip: 4, lift: 3, skill: 0.15 },
    { name: 'センチコガネ', rank: '幕下', art: 'senchi', power: 5, grip: 5, lift: 4, skill: 0.35 },
    { name: 'シロスジカミキリ', rank: '小結', art: 'kamikiri', power: 6, grip: 5, lift: 6, skill: 0.55 },
    { name: 'ミヤマクワガタ', rank: '大関', art: 'miyama', power: 7, grip: 6, lift: 7, skill: 0.75 },
    { name: 'ゴホンヅノカブト', rank: '横綱', art: 'gohon', power: 8, grip: 7, lift: 8, skill: 0.92 },
  ];

  const fighter = s => {
    const max = 70 + s.grip * 8;
    return { power: s.power, lift: s.lift, skill: s.skill ?? 0.5, max, g: max, act: 'idle', timer: 0, plan: {}, think: 0 };
  };
  const create = (a, b) => ({ x: 0, t: 0, tilt: 0, me: fighter(a), foe: fighter(b), over: null, events: [] });
  // かち上げが決まる体力の境目。ふんばり中は狙いにくい
  const breakable = f => f.g / f.max < (f.act === 'brace' ? 0.25 : 0.45);

  function choose(f, inp, dt) {
    if (f.act === 'stun') { f.timer -= dt; if (f.timer > 0) return; f.act = 'idle'; }
    if (f.act === 'wind') return;
    if (inp.lift) { f.act = 'wind'; f.timer = WIND; return; }
    f.act = inp.brace ? 'brace' : inp.push ? 'push' : 'idle';
  }
  function resolveLift(m, f, o, dir, who) {
    if (f.act !== 'wind') return;
    if (breakable(o)) {
      m.x += dir * (14 + f.lift * 2.6) * (1 - o.g / o.max);
      o.act = 'stun'; o.timer = 0.8; o.g = Math.min(o.max, o.g + o.max * 0.35);
      f.act = 'idle'; m.events.push({ type: 'hit', who });
    } else {
      f.act = 'stun'; f.timer = 0.8; f.g = Math.max(0, f.g - 15);
      m.events.push({ type: 'miss', who });
    }
  }
  const force = (f, slope) => f.act !== 'push' ? 0 : (12 + f.power * 2.2) * (0.3 + 0.7 * f.g / f.max) * (1 + 0.6 * slope);
  function stamina(f, o, dt) {
    const rate = f.act === 'push' ? (o.act === 'brace' ? -30 : -20) : f.act === 'brace' ? 26 : f.act === 'idle' ? 10 : 0;
    f.g = Math.max(0, Math.min(f.max, f.g + rate * dt));
  }

  function step(m, dt, a, b) {
    m.events = [];
    if (m.over) return m;
    m.t += dt;
    m.tilt = Math.sin(m.t * 2 * Math.PI / PERIOD);
    const { me, foe } = m;
    choose(me, a, dt); choose(foe, b, dt);
    if (me.act === 'wind') me.timer -= dt;
    if (foe.act === 'wind') foe.timer -= dt;
    if (me.act === 'wind' && me.timer <= 0) resolveLift(m, me, foe, 1, 'me');
    if (foe.act === 'wind' && foe.timer <= 0) resolveLift(m, foe, me, -1, 'foe');
    let v = force(me, m.tilt) - force(foe, -m.tilt);
    const pushed = v > 0 ? foe : me;
    v *= pushed.act === 'brace' ? 0.25 : pushed.act === 'stun' ? 1.3 : 1;
    m.x = Math.max(-100, Math.min(100, m.x + v * dt));
    stamina(me, foe, dt); stamina(foe, me, dt);
    if (Math.abs(m.x) >= 100) m.over = { win: m.x > 0, by: 'fall' };
    else if (m.t >= LIMIT) m.over = { win: m.x > 0, by: 'time' };
    return m;
  }

  // slope: 自分にとっての傾き(+なら有利)
  function think(f, o, slope, dt, rand = Math.random) {
    f.think -= dt;
    if (f.think > 0) return { ...f.plan, lift: false };
    f.think = 0.5 - f.skill * 0.32 + rand() * 0.2;
    const smart = rand() < f.skill, r = f.g / f.max;
    let p;
    if (!smart) { const k = rand(); p = k < 0.5 ? { push: true } : k < 0.72 ? { brace: true } : k < 0.8 ? { lift: true } : {}; }
    else if (o.act === 'wind' && r < 0.45) p = { brace: true };
    else if (o.act === 'stun') p = { push: true };
    else if (breakable(o)) p = { lift: true };
    else if (r < 0.5) p = { brace: true };
    else p = slope > -0.2 ? { push: true } : { brace: true };
    f.plan = p;
    return p;
  }
  return { HEROES, FOES, LIMIT, WIND, create, step, think, breakable };
})();
if (typeof module !== 'undefined') module.exports = Logic;
