// 札の絵柄(HTML)。cards.html と taisen.html で共用する。lettering.js、data.js、sizes.js、waza.js の後に読む
const Faces = (() => {
  const { letters } = Lettering, full = c => c.name.join(''), svg = (h, s) => `<svg viewBox="0 0 63 ${h}" aria-hidden="true">${s}</svg>`, look = c => `style="--deep:${c.deep}"`;
  const wrap = (s, n) => { const a = []; for (let i = 0; i < s.length;) { let e = i + n; while (e < s.length && '、。'.includes(s[e])) e++; a.push(s.slice(i, e)); i = e; } return a; };
  // 手の印: 指を太い線で描く。中心 (x, y)、大きさ s
  const FINGERS = { goo: [[-5.6, 1, -5.8, -4.6], [-1.9, 1, -2, -5.6], [1.9, 1, 2, -5.6], [5.6, 1, 5.8, -4.6], [-7.6, 5.4, 2.6, 4.6]], choki: [[-3.2, 2, -6.8, -14], [2.2, 2, 5.4, -14], [6.4, 2, 6.8, -2.6], [-7.4, 6, 4.4, 3.6]], par: [[-5.8, 2, -8.8, -10], [-2, 1, -3, -14], [2, 1, 3, -14], [5.8, 2, 8.8, -10], [-6.4, 7.6, -13.4, 1.4]] };
  const hand = (k, x, y, s, dark = '#1a0a08') => `<g transform="translate(${x} ${y}) scale(${s / 30})" stroke-linecap="round" stroke-linejoin="round"><rect x="-8.4" y="-1" width="16.8" height="14.6" rx="5.4" fill="#fff" stroke="${dark}" stroke-width="3.4"/>${FINGERS[k].map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}" stroke="${dark}" stroke-width="8"/><path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="4.8"/>`).join('')}<rect x="-6.4" y="2" width="${k === 'par' ? 12.8 : 0}" height="9.4" rx="3.6" fill="#fff"/></g>`;
  const drop = (x, y, s, on = true) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-1.25C.5-.5.86-.05.86.4A.86.86 0 0 1-.86.4C-.86-.05-.5-.5 0-1.25z" fill="${on ? '#ffc21c' : '#0008'}" stroke="${on ? '#5a2600' : '#fff8'}" stroke-width=".26"/>`;

  // 虫カード: 体力と、手ごとのダメージ
  const CELLS = 14, SPAN = { life: 105, goo: 30, choki: 30, par: 30 };
  const gauge = (c, on) => STATS.map(([k, n], i) => {
    const y = 71 + i * 4.2, x0 = 15.5, w = 2.28, v = c.stat[k] / SPAN[k] * CELLS;
    const cells = Array.from({ length: CELLS }, (_, j) => { const part = Math.max(0, Math.min(1, v - j)), x = x0 + j * w; return `<rect x="${x}" y="${y - 2.7}" width="${w - .4}" height="2.7" fill="#000" fill-opacity=".5"/>${part ? `<rect x="${x}" y="${y - 2.7}" width="${(w - .4) * part}" height="2.7" fill="${c.tint[1]}"/><rect x="${x}" y="${y - 2.7}" width="${(w - .4) * part}" height="1" fill="#fff" fill-opacity=".55"/>` : ''}`; }).join('');
    return `<g data-k="${k}"><path class="hit" d="M3.6 ${y + .75}l1-4.2h54.3l-1 4.2z" fill="#fff" fill-opacity="${k === on ? .3 : 0}"/><text x="${k === 'life' ? 4.9 : 7.9}" y="${y - .25}" font-size="2.4" fill="#fff">${n}</text>${k === 'life' ? '' : hand(k, 6.1, y - 1.35, 3.3, c.deep)}<g transform="translate(0 ${y}) skewX(-12) translate(0 ${-y})">${cells}</g><text class="big" x="58" y="${y}" font-size="3.7" text-anchor="end" fill="#fff">${c.stat[k]}</text></g>`;
  }).join('');
  const title = c => c.name.length === 1 ? letters(c.name[0], 4.5, 63.6, 10.6, c, { width: 52 }) : letters(c.name[0], 4.5, 57.8, c.name[0].length > 5 ? 8 : 9, c, { width: 45 }) + letters(c.name[1], 59, 62.6, Math.min(6.8, 55.5 / c.name[1].length), c, { anchor: 'end' });
  // rank: 'n' 'r' 'sr' 'ep'。付けると左上に印が入り、N のほかは絵が変わる。奥の絵、光(fx。あるものだけ)、箔、虫の順に重ねる。EPIC は虫だけがドット絵のコマ送り(reel)
  const MARK = { n: { deep: '#3a1206', tint: ['#ffffff', '#ffd9a0'] }, r: { deep: '#071a44', tint: ['#ffffff', '#6cc0ff'] }, sr: { deep: '#3a0508', tint: ['#fffde8', '#ffb200'] }, ep: { deep: '#1c0440', tint: ['#ffe8ff', '#ff5ae0'] } }, mark = r => { const t = RANKS.find(k => k[0] === r)[1]; return letters(t, 4.4, 11.6, t.length > 2 ? 6.4 : 7.6, MARK[r]); };
  const bug = (c, on, rank) => {
    const x = rank && rank !== 'n' && RARE[c.id][rank], d = x ? { ...c, deep: x.deep, tint: x.tint } : c;
    return `<span class="face front${x ? ` rare ${rank}` : ''}" ${look(d)}><img src="cards/${c.id}${x ? '-' + rank : ''}.jpg" alt="">${x ? `${x.fx ? `<span class="glow">${['', ' b'].map(k => `<img class="fx${k}" src="cards/${c.id}-${rank}-fx.webp" alt="">`).join('')}<img class="arc" src="cards/${c.id}-${rank}-arc.webp" alt=""><span class="foil"></span></span>` : '<span class="foil"></span>'}${x.frames ? `<span class="reel" style="--n:${x.frames};background-image:url(cards/${c.id}-${rank}-reel.webp)"></span>` : `<img class="pop" src="cards/${c.id}-${rank}.webp" alt="">`}` : ''}${svg(88, `<path d="M3 67.2h57v13.2l-4 4.2H3z" fill="${d.deep}" fill-opacity="${x ? .66 : .78}"/>${gauge(d, on)}${title(d)}${rank ? mark(rank) : ''}`)}</span>`;
  };
  const ticks = Array.from({ length: LIFE.h + 1 }, (_, i) => `<path d="M0 ${i}h${i % 10 ? i % 5 ? 1.6 : 2.6 : 4}" stroke="#fff" stroke-width=".28"/>${i % 10 || !i || i > 70 ? '' : `<text x="4.6" y="${i + 1}">${i / 10}</text>`}`).join('');
  const bugBack = c => `<span class="face back" ${look(c)}><img src="cards/${c.id}-life.jpg" alt="">${svg(88, `<g font-size="2.7" fill="#fff" stroke="${c.deep}" stroke-width=".9" paint-order="stroke" stroke-linejoin="round">${ticks}<text x="4.6" y="4.2">実物大 cm</text><text x="60.6" y="4.2" text-anchor="end" font-style="italic" font-size="2.5">${c.latin}</text>${ITEMS.map(([k, n], i) => `<text x="60.6" y="${8.4 + i * 3.5}" font-size="2.4" text-anchor="end">${n} ${SIZES[c.id][k] ? SIZES[c.id][k].toFixed(1) : 'なし'}</text>`).join('')}</g><path d="M0 75.4L63 73.6V88H0z" fill="${c.deep}"/><path d="M0 75.4L63 73.6" stroke="${c.tint[1]}" stroke-width=".7"/><text class="big" x="3" y="79.8" font-size="${Math.min(3.7, 31 / full(c).length)}" fill="${c.tint[0]}">${full(c)}</text><text x="60.4" y="79.6" font-size="2.3" text-anchor="end" fill="#fff">${c.from}</text>${wrap(c.fact, 22).map((l, i) => `<text x="3" y="${83 + i * 3.1}" font-size="2.55" fill="#fff">${l}</text>`).join('')}`)}</span>`;

  // 技カード: 上に技の場面、左上に手の印、右上に要る樹液、下に説明と、足されるダメージ
  let n = 0;
  const art = a => {
    const w = Waza.LIST.find(w => w.id === a.id), h = HANDS[a.hand], [lite, main, deep] = h.color, c = CARDS.find(c => c.id === w.bug), id = `f${n++}`, len = w.name.length;
    return `<span class="face front art" ${look({ deep })}><img src="cards/waza/${a.id}.jpg" alt="">${svg(88, `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${main}"/><stop offset="1" stop-color="${deep}"/></linearGradient><path d="M0 60.4L63 54.6V88H0z" fill="url(#${id})"/><path d="M0 60.4L63 54.6" stroke="#fff" stroke-width="1"/><path d="M0 62L63 56.2" stroke="${lite}" stroke-width=".7"/>
<path d="M0 0H25L17 19.6H0z" fill="${main}"/><path d="M25 0L17 19.6H0" fill="none" stroke="#fff" stroke-width="1"/>${hand(a.hand, 9.4, 7.6, 12.4, deep)}<text class="big" x="9.3" y="17.7" font-size="4" text-anchor="middle" fill="#fff" stroke="${deep}" stroke-width="1" paint-order="stroke">${h.name}</text>
${Array.from({ length: a.cost }, (_, i) => drop(57.4 - i * 5, 7.4, 2.7)).join('')}
<path d="M3.4 71.8H59.6V84.8H3.4z" fill="#000" fill-opacity=".34"/>${wrap(w.text, 13).map((l, i) => `<text x="4.8" y="${74.7 + i * 2.95}" font-size="2.3" fill="#fff">${l}</text>`).join('')}
<text class="big" x="58.6" y="79.6" font-size="8.4" text-anchor="end" fill="#fff" stroke="${deep}" stroke-width="1.2" paint-order="stroke">+${a.power}</text><text x="58.6" y="83.3" font-size="2.36" text-anchor="end" fill="${lite}">${c.name.length > 1 ? c.name[0].replace('・', '') : c.name[0]}なら+${HOME}</text>
${letters(w.name, 4, 70, Math.min(11.4, 53 / len), { deep, tint: ['#ffffff', lite] }, { tilt: -5, width: Math.min(54, len * 11.4) })}<path d="M1.2 1.2H61.8V86.8H1.2z" fill="none" stroke="${lite}" stroke-width=".9"/>`)}</span>`;
  };

  const red = { deep: '#4a0208', tint: ['#fff3a0', '#ffb000'] }, rays = Array.from({ length: 18 }, (_, i) => { const p = d => { const a = (i * 20 + d) * Math.PI / 180; return `${31.5 + Math.cos(a) * 70} ${44 + Math.sin(a) * 70}`; }; return `<path d="M31.5 44L${p(0)}L${p(10)}z" fill="#ff7a1a"/>`; }).join(''), bed = `<path d="M0 0h63v88H0z" fill="#d9161b"/>${rays}`;
  const how = ['虫カードと技カードを1枚ずつ選び、見せ合う。樹液は1滴ずつ持つ。', 'じゃんけんをして、勝った手の数だけ相手の体力を減らす。', '負けた人は樹液を1滴もらう。あいこは2人とももらい、次に減らす数が5増える。', '技カードの手で勝ち、樹液が足りれば、使って技の数も足す。', '相手の体力を先に0にすれば勝ち。'];
  const rules = () => `<span class="face front" ${look(red)}>${svg(88, `${bed}<path d="M3 17.5L60 14.5V85H3z" fill="#4a0208" fill-opacity=".9"/>${letters('あそび方', 5, 14.6, 9.6, red, { width: 42 })}`)}<span class="how">${how.map(t => `<span>${t}</span>`).join('')}</span></span>`;
  const back = () => `<span class="face back" ${look(red)}>${svg(88, bed + letters('樹液', 5, 36, 21, red, { width: 40 }) + letters('番付', 58, 58, 21, red, { anchor: 'end', width: 40 }) + letters('カード', 58, 70, 8, red, { anchor: 'end' }))}</span>`;
  const sayBug = (c, rank) => `${full(c)}${rank ? ` ${RANKS.find(r => r[0] === rank)[1]}` : ''}。${STATS.map(([k, n]) => n + c.stat[k]).join('、')}`, sayArt = a => { const w = Waza.LIST.find(w => w.id === a.id); return `${w.name}。${HANDS[a.hand].name}の技、樹液${a.cost}滴、ダメージ${a.power}追加。${w.text}`; };
  return { full, hand, drop, bug, bugBack, art, rules, back, how, red, sayBug, sayArt };
})();
