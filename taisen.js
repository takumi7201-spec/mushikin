// 対戦のルールとAI。画面には依存しない(描くのは taisen-view.js、操作と表示は taisen.html)
// 虫カードと技カードを1枚ずつ選び、グー・チョキ・パーの三すくみで闘う
// 流れ: 手を選ぶ(choose) → 手を見せ合う(show) → 攻撃か、あいこの場面(move) → 選ぶ … → 決着(over)
const Taisen = (() => {
  const node = typeof module !== 'undefined' && typeof require !== 'undefined', W = node ? require('./waza.js') : Waza, D = node ? require('./cards/data.js') : { CARDS, HANDS, ARTS, HOME };
  const KEYS = Object.keys(D.HANDS), RANKS = [['序ノ口', .1], ['幕下', .28], ['小結', .46], ['関脇', .64], ['大関', .82], ['横綱', 1]], LEVELS = [['やさしい', .1], ['ふつう', .5], ['つよい', 1]]; // 相手の格と、AIの腕前 0〜1
  const SHOW = 1.55, SAP = 5, TIE = 5; // 手を見せる秒数、樹液の上限(滴)、あいこ1回で次の一撃に足すダメージ
  const art = id => D.ARTS.find(a => a.id === id), waza = id => W.LIST.find(w => w.id === id), bug = id => D.CARDS.find(c => c.id === id).stat, side = (m, who) => m[who], rival = who => who === 'me' ? 'foe' : 'me';
  // 手 a と b の勝ち負け 1:aの勝ち -1:bの勝ち 0:あいこ
  const judge = (a, b) => a === b ? 0 : D.HANDS[a].beats === b ? 1 : -1, counter = h => KEYS.find(k => D.HANDS[k].beats === h);
  const fighter = ([id, artId]) => ({ id, art: art(artId), home: waza(artId).bug === id, stat: bug(id), max: bug(id).life, life: bug(id).life, sap: 1, hand: null, past: [] });

  // その手で勝った時のダメージの内訳
  function blow(m, who, hand) { const f = m[who], fires = f.art.hand === hand && f.sap >= f.art.cost, base = f.stat[hand], plus = fires ? f.art.power : 0, home = fires && f.home ? D.HOME : 0, tie = m.ties * TIE; return { fires, base, plus, home, tie, sum: base + plus + home + tie }; }
  // 相手の手を決める。skill が高いほど、技の出る手や、こちらのくせに合わせた手を選ぶ
  function think(m, who, skill, rand = m.rand) {
    const f = m[who], o = m[rival(who)], w = KEYS.map(h => 1 + skill * 1.1 * (blow(m, who, h).sum / 25 - .5));
    if (rand() < skill * .42) { const v = KEYS.map(h => 1 + 2 * o.past.slice(-5).filter(x => x === h).length + blow(m, rival(who), h).sum / 14); let r = rand() * v.reduce((a, b) => a + b); return counter(KEYS[v.findIndex(x => (r -= x) < 0)] ?? 'goo'); }
    let r = rand() * w.reduce((a, b) => a + b); return KEYS[w.findIndex(x => (r -= x) < 0)] ?? 'par';
  }
  // 気配: 相手の構えから見える手。格が上がるほど、だましが増える
  const honest = skill => .8 - .42 * skill;
  function deal(m) { m.phase = 'choose'; m.t = 0; m.round++; m.me.hand = null; m.foe.hand = think(m, 'foe', m.skill); m.last = null; const lie = KEYS.filter(k => k !== m.foe.hand); m.hint = m.rand() < honest(m.skill) ? m.foe.hand : lie[Math.floor(m.rand() * 2)]; m.events.push({ type: 'deal' }); }
  // me, foe: [虫カードの id, 技カードの id]
  function create(me, foe, skill = .5, rand = Math.random) { const m = { phase: '', t: 0, round: 0, ties: 0, me: fighter(me), foe: fighter(foe), skill, rand, move: null, last: null, over: null, events: [] }; deal(m); return m; }

  function pick(m, hand) {
    if (m.phase !== 'choose' || !D.HANDS[hand]) return false; const r = judge(m.me.hand = hand, m.foe.hand), who = r > 0 ? 'me' : r < 0 ? 'foe' : null; m.phase = 'show'; m.t = 0;
    for (const f of [m.me, m.foe]) f.past.push(f.hand);
    const b = who && blow(m, who, m[who].hand), o = who && m[rival(who)], ko = !!who && o.life <= b.sum, clip = !who ? 'aiko' : b.fires ? m[who].art.id : ko && m[who].hand === 'goo' ? 'oshidashi' : m[who].hand; m.last = { me: hand, foe: m.foe.hand, who, blow: b, clip, ko }; return true;
  }
  // 時間を進める。選んでいる間は待つ
  function step(m, dt) {
    m.events = []; m.t += dt;
    if (m.phase === 'show' && m.t >= SHOW) { const { who, clip, blow: b } = m.last, w = waza(clip) || W.BASE.find(w => w.id === clip); m.phase = 'move'; m.t = 0; m.move = { w, who: who || 'me', t: -w.cut, hit: false }; if (b?.fires) m[who].sap -= m[who].art.cost; m.events.push({ type: 'move', w, who, fires: !!b?.fires }); }
    else if (m.phase === 'move') {
      const v = m.move, { who, blow: b, ko } = m.last; v.t += dt * W.pace(v.w, v.t);
      if (!v.hit && v.t >= v.w.crash) { v.hit = true; if (who) { const o = m[rival(who)]; o.life = Math.max(0, o.life - b.sum); o.sap = Math.min(SAP, o.sap + 1); m.ties = 0; m.events.push({ type: 'damage', who: rival(who), dmg: b.sum, ko }); } else { m.ties++; for (const f of [m.me, m.foe]) f.sap = Math.min(SAP, f.sap + 1); m.events.push({ type: 'tie', ties: m.ties }); } }
      if (v.t >= v.w.end) { if (ko) { m.phase = 'over'; m.t = 0; m.over = { win: who, clip: v.w }; m.events.push({ type: 'over', win: who }); } else deal(m); }
    }
    return m;
  }
  return { KEYS, RANKS, LEVELS, SHOW, SAP, TIE, art, waza, judge, counter, blow, think, honest, create, pick, step };
})();
if (typeof module !== 'undefined') module.exports = Taisen;
