{
  const $ = id => document.getElementById(id), KEY = 'juekibanzuke-v1';
  const cv = $('cv'), c = cv.getContext('2d'), panel = $('panel');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const STATS = [['power', '押し'], ['grip', '足腰'], ['lift', 'かち上げ']];
  let run = null, match = null, mode = 'menu', after = 0, shake = 0, note = null, last = 0, sound = false, ac = null, warned = false;
  const input = { push: false, brace: false, lift: false };

  const save = () => { try { run ? localStorage.setItem(KEY, JSON.stringify(run)) : localStorage.removeItem(KEY); } catch {} };
  const load = () => {
    try {
      const r = JSON.parse(localStorage.getItem(KEY)), h = Logic.HEROES.find(h => h.id === r.id);
      const ok = h && Number.isInteger(r.stage) && Logic.FOES[r.stage] && STATS.every(([k]) => Number.isFinite(r[k]));
      return ok ? { ...h, stage: r.stage, grow: !!r.grow, power: r.power, grip: r.grip, lift: r.lift } : null;
    } catch { return null; }
  };
  const beep = (from, to, len, type = 'triangle') => {
    if (!sound || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  };
  const show = html => { panel.innerHTML = html; panel.hidden = false; $('pause').hidden = true; document.body.classList.toggle('menu', mode === 'menu'); panel.scrollTop = 0; };
  const release = () => { input.push = input.brace = input.lift = false; document.querySelectorAll('#keys .on').forEach(b => b.classList.remove('on')); };

  function menu() {
    mode = 'menu'; run = load(); release();
    match = Logic.create(Logic.HEROES[0], Logic.FOES[4]);
    match.artA = 'kabuto'; match.artB = 'gohon';
    show(`<h1>樹液番付</h1><p>丸太の上で押し合い、相手を端から落とせば勝ち。5番勝って横綱を倒そう。</p>
      ${run ? `<button class="go" id="cont">${run.name}で続きから</button>` : ''}
      <div class="row">${Logic.HEROES.map((h, i) => `<button class="pick" data-i="${i}"><canvas width="320" height="200"></canvas><b>${h.name}</b><span>${h.note}</span>${STATS.map(([k, n]) => `<div class="stat">${n}<i style="width:${h[k] * 10}%"></i></div>`).join('')}</button>`).join('')}</div>`);
    panel.querySelectorAll('.pick').forEach((b, i) => {
      const x = b.querySelector('canvas').getContext('2d'); x.translate(142, 180); x.scale(1.12, 1.12); Beetles.draw(x, Logic.HEROES[i].art);
      b.onclick = () => { run = { ...Logic.HEROES[i], stage: 0, grow: false }; save(); intro(); };
    });
    if (run) $('cont').onclick = () => run.grow ? growth() : intro();
  }
  function intro() {
    const f = Logic.FOES[run.stage]; mode = 'menu';
    match = Logic.create(run, f); match.artA = run.art; match.artB = f.art;
    $('nameA').textContent = run.name; $('nameB').textContent = `${f.rank} ${f.name}`;
    show(`<h2>${f.rank} ${f.name}</h2><p>丸太が相手側へ下がった時に押すと強い。押し続けると体力が減る。</p><p>相手の体力バーが赤くなったら、かち上げが決まる。早すぎると自分に隙ができる。</p><button class="go" id="start">取組開始</button>`);
    $('start').onclick = begin; $('start').focus();
  }
  function begin() {
    release(); document.body.classList.remove('menu'); panel.hidden = true; $('pause').hidden = false; mode = 'play'; after = 0; warned = false;
    note = { text: 'はじめ！', t: 1 }; beep(300, 600, .25); document.activeElement?.blur();
  }
  function pause() {
    if (mode !== 'play' || match.over) return;
    mode = 'pause'; release();
    show('<h2>一時停止中</h2><button class="go" id="resume">再開する</button><button id="quit" style="background:#6d2f45;padding:0 20px">選び直す</button>');
    $('resume').onclick = () => { panel.hidden = true; $('pause').hidden = false; mode = 'play'; document.activeElement?.blur(); };
    $('quit').onclick = menu; $('resume').focus();
  }
  function growth() {
    mode = 'menu';
    show(`<h2>勝ち星 ${run.stage}</h2><p>樹液を飲んで、ひとつ鍛えられます。</p><div class="row">${STATS.map(([k, n]) => `<button data-k="${k}"><b>${n}を鍛える</b><span>${run[k]} から ${run[k] + 1} へ</span></button>`).join('')}</div>`);
    panel.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { run[b.dataset.k]++; run.grow = false; save(); intro(); });
  }
  function finish() {
    mode = 'menu'; release();
    if (!match.over.win) {
      show(`<h2>黒星</h2><p>${match.over.by === 'time' ? '時間切れ。中央より相手側へ押し込めていれば勝ちでした。' : '丸太から落とされました。体力が赤くなる前に、ふんばって回復しよう。'}</p><button class="go" id="again">もう一番</button><button id="quit" style="background:#6d2f45;padding:0 20px">選び直す</button>`);
      $('again').onclick = intro; $('quit').onclick = menu; $('again').focus();
    } else if (run.stage === Logic.FOES.length - 1) {
      const n = run.name; run = null; save();
      show(`<h1>新横綱</h1><p>${n}が森いちばんの樹液を手に入れました。</p><button class="go" id="again">別の虫で挑む</button>`);
      $('again').onclick = menu;
    } else { run.stage++; run.grow = true; save(); growth(); }
  }

  function tick(dt) {
    if (match.over) { after += dt; if (after > 1.7) finish(); return; }
    Logic.step(match, dt, input, Logic.think(match.foe, match.me, -match.tilt, dt));
    input.lift = false;
    for (const e of match.events) {
      const hit = e.type === 'hit';
      note = { text: hit ? (e.who === 'me' ? 'かち上げ！' : 'かち上げられた！') : (e.who === 'me' ? '早すぎた！' : '相手に隙！'), t: .9 };
      if (hit) shake = 1; beep(hit ? 180 : 240, hit ? 60 : 160, .22, 'square');
    }
    const weak = Logic.breakable(match.foe);
    if (weak && !warned) beep(700, 950, .1); warned = weak;
    if (match.over) { note = { text: match.over.win ? '白星！' : '黒星…', t: 2 }; beep(match.over.win ? 400 : 300, match.over.win ? 900 : 80, .5); }
  }
  function hud() {
    for (const [f, b] of [[match.me, $('barA')], [match.foe, $('barB')]]) { b.firstChild.style.width = f.g / f.max * 100 + '%'; b.classList.toggle('weak', Logic.breakable(f)); }
    $('clock').textContent = Math.ceil(Logic.LIMIT - match.t);
  }

  function forest(w, h, floor) {
    const g = c.createLinearGradient(0, 0, 0, floor); g.addColorStop(0, '#d9414f'); g.addColorStop(1, '#ffb27a');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe0a3'; c.beginPath(); c.arc(w * .68, floor * .62, Math.min(w, h) * .17, 0, 7); c.fill();
    [['#e8785f', .5, 90], ['#a83f55', .3, 130], ['#5f2342', -.02, 210]].forEach(([col, top, gap], l) => {
      c.fillStyle = col;
      for (let i = -1; i < w / gap + 1; i++) {
        const x = i * gap + (i * 37 + l * 53) % 45, r = gap * (.42 + (i * 7 & 3) * .06), y = h * top + (i * 29 & 31);
        c.fillRect(x - gap * .06, y, gap * .13, h);
        for (const [dx, dy, k] of [[0, 0, 1], [-.8, .5, .7], [.8, .4, .75]]) { c.beginPath(); c.arc(x + r * dx, y + r * dy, r * k, 0, 7); c.fill(); }
      }
    });
    c.fillStyle = '#35172b'; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w + 40; x += 40) c.quadraticCurveTo(x - 20, h * .84 - (x * 13 % 23), x, h * .9);
    c.lineTo(w, h); c.fill();
  }
  function log(L, r) {
    c.fillStyle = '#7b4730'; c.beginPath(); c.roundRect(-L, 0, L * 2, r * 2, r * .5); c.fill();
    c.fillStyle = '#b9764a'; c.beginPath(); c.roundRect(-L + 6, 2, L * 2 - 12, r * .35, r * .17); c.fill();
    c.fillStyle = '#4f2a26'; c.beginPath(); c.roundRect(-L, r * 1.35, L * 2, r * .65, r * .4); c.fill();
    c.strokeStyle = '#4f2a26'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const x = -L * .85 + i * L * .2; c.beginPath(); c.moveTo(x, r * (.6 + i % 3 * .22)); c.lineTo(x + L * .13, r * (.6 + i % 3 * .22)); c.stroke(); }
    c.fillStyle = '#ffd166'; c.beginPath(); c.roundRect(-7, 0, 14, r * .9, 7); c.fill(); // 中央の樹液
    for (const s of [-1, 1]) [['#e9b27a', 1], ['#b9764a', .66], ['#e9b27a', .4]].forEach(([col, k]) => { c.fillStyle = col; c.beginPath(); c.ellipse(s * L, r, r * .38 * k, r * k, 0, 0, 7); c.fill(); });
  }
  function draw(now) {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0);
    const floor = h * .68, L = Math.min(w * .44, 520), s = Math.min(L / 330, h / 330), m = match, calm = still.matches;
    forest(w, h, floor);
    c.save();
    c.translate(w / 2 + (calm ? 0 : Math.sin(now / 18) * shake * 9), floor); c.rotate(m.tilt * .07);
    log(L, Math.min(34, h * .08));
    const at = m.x / 100 * (L - 40 * s);
    [[m.me, m.artA, 1, !m.over || m.over.win], [m.foe, m.artB, -1, !m.over || !m.over.win]].forEach(([f, art, dir, safe]) => {
      c.save();
      const wind = f.act === 'wind' ? Math.sin((1 - f.timer / Logic.WIND) * Math.PI) : 0;
      c.translate(at - dir * (118 * s + (f.act === 'stun' ? 12 * s : 0)), 0);
      if (!safe && m.over.by === 'fall') { c.translate(-dir * after * 130, after * after * 420 - after * 160); c.rotate(-dir * after * 3); }
      c.scale(dir * s, s);
      Beetles.draw(c, art, { step: calm ? 0 : f.act === 'push' ? now / 70 : now / 600, lean: f.act === 'stun' ? .22 : f.act === 'brace' ? .03 : f.act === 'push' ? -.05 : -.14 * wind, stun: f.act === 'stun' || !safe });
      c.restore();
    });
    c.restore();
    if (note && mode === 'play') {
      c.font = `${Math.min(52, w * .1)}px "Potta One",sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round';
      c.lineWidth = 10; c.strokeStyle = '#35172b'; c.strokeText(note.text, w / 2, h * .25); c.fillStyle = '#fff1dc'; c.fillText(note.text, w / 2, h * .25);
    }
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (mode === 'play') { tick(dt); if (note && (note.t -= dt) <= 0) note = null; }
    shake = Math.max(0, shake - dt * 3);
    hud(); draw(now); requestAnimationFrame(frame);
  }

  const set = (k, on) => { if (on && mode !== 'play') return; input[k] = on; $(k).classList.toggle('on', on); };
  const tapLift = () => { if (mode !== 'play') return; input.lift = true; $('lift').classList.add('on'); setTimeout(() => $('lift').classList.remove('on'), 150); };
  for (const k of ['push', 'brace']) {
    $(k).onpointerdown = e => { e.preventDefault(); $(k).setPointerCapture(e.pointerId); set(k, true); };
    $(k).onpointerup = $(k).onpointercancel = $(k).onlostpointercapture = () => set(k, false);
  }
  $('lift').onpointerdown = e => { e.preventDefault(); tapLift(); };
  $('keys').oncontextmenu = e => e.preventDefault();
  const MAP = { ArrowRight: 'push', KeyD: 'push', ArrowDown: 'brace', KeyS: 'brace' };
  addEventListener('keydown', e => {
    if (mode !== 'play') return;
    if (MAP[e.code]) { e.preventDefault(); set(MAP[e.code], true); }
    else if (e.code === 'Space' && !e.target.closest?.('#tools')) { e.preventDefault(); if (!e.repeat) tapLift(); }
    else if (e.code === 'KeyP' || e.code === 'Escape') pause();
  });
  addEventListener('keyup', e => { if (MAP[e.code]) set(MAP[e.code], false); });
  addEventListener('blur', pause); document.addEventListener('visibilitychange', () => document.hidden && pause());
  $('pause').onclick = pause;
  $('sound').onclick = () => {
    sound = !sound; if (sound) { try { ac ??= new AudioContext(); ac.resume().catch(() => {}); } catch { sound = false; } }
    $('sound').textContent = sound ? '音 オン' : '音 オフ'; $('sound').setAttribute('aria-pressed', sound); $('sound').blur(); beep(500, 700, .1);
  };
  menu(); requestAnimationFrame(frame);
}
