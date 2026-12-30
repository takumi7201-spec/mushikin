// 効果音: 短い雑音と低い音を、その場で合成する。必殺技と対戦の画面で共用する
const Oto = (() => {
  let ac = null, noise, loud = true;
  const wake = () => { if (ac) return ac.resume(); try { ac = new AudioContext(); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; } };
  const swish = (sec, vol, f0, f1, type = 'bandpass') => { if (!ac || !loud) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; s.loop = true; f.type = type; f.Q.value = 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sec); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + sec); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * .5); s.stop(t + sec); };
  const thud = (sec, vol, f0, f1, type = 'sine') => { if (!ac || !loud) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sec); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + sec); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + sec); };
  const SOUND = { hit: o => { swish(.12, .35, 3200, 700); thud(.16, .4 * Math.min(1.4, o.size), 210, 60); }, slam: o => { swish(.5, .4, 900, 70, 'lowpass'); thud(.55, .7 * Math.min(1.4, o.size), 120, 30); }, trail: () => swish(.45, .13, 500, 2600), slash: () => swish(.22, .3, 6000, 1200, 'highpass'), bolt: () => { swish(.6, .35, 5000, 200); thud(.3, .15, 1400, 90, 'sawtooth'); }, beams: () => thud(.9, .14, 300, 1500, 'sawtooth'), volcano: () => { swish(.9, .4, 300, 90, 'lowpass'); thud(.7, .4, 80, 35); }, whirl: () => swish(1.6, .2, 300, 1500), saw: () => thud(1.4, .07, 480, 900, 'sawtooth'), flurry: () => { for (let i = 0; i < 12; i++) setTimeout(() => swish(.07, .22, 4200, 1300), i * 105); }, shears: o => { swish(1.1, .3, 400, 5200); setTimeout(() => { swish(.16, .5, 7000, 900, 'highpass'); thud(.5, .16, 1900, 1500, 'triangle'); }, (o.snap - 1.2) * 1000); }, shatter: () => swish(.9, .45, 5200, 400), rain: () => { for (let i = 0; i < 8; i++) setTimeout(() => thud(.4, .05, 1500 + 240 * (i * 5 % 7), 1400), i * 170); } };
  const tone = (f, sec, vol, type = 'triangle') => thud(sec, vol, f, f * .995, type);
  const drum = (vol = .5) => { thud(.32, vol, 150, 52); swish(.06, vol * .4, 1800, 600); };

  // 名乗りの場面: 足音、急停止、見得
  const { len, skid, pose } = Waza.CUT, CUES = [[skid, () => swish(.3, .3, 2600, 400)], [pose + .05, () => { swish(.8, .32, 300, 4200); thud(.7, .4, 90, 240, 'sawtooth'); }]]; for (let t = -len; t < skid; t += .115) CUES.push([t, () => { swish(.05, .16, 1500, 500); thud(.05, .16, 150, 70); }]);
  // 技の時刻が was から t へ進む間に鳴る音を出す
  const play = (move, was, t) => { for (const [at, kind, o] of move.fx) if (was < at && t >= at) SOUND[kind]?.(o); if (was < 0) for (const [at, f] of CUES) if (was < at && t >= at) f(); };
  return { wake, swish, thud, tone, drum, play, SOUND, mute: v => { loud = !v; } };
})();
