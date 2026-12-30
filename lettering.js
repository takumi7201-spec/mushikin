// 立体文字のSVG。カードと必殺技の画面で共用する
const Lettering = (() => {
  let uid = 0;
  // 立体文字: 影を重ねて厚みを出し、濃いふち、白いふち、上下2色の面の順に重ねる
  const letters = (text, x, y, size, { tint, deep }, { width, anchor = 'start', tilt = -5, thick = .13 } = {}) => {
    const id = `g${uid++}`, at = `x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}"${width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : ''}`, t = extra => `<text ${at} ${extra}>${text}</text>`;
    const block = [4, 3, 2, 1].map(i => t(`transform="translate(${i * size * thick * .16} ${i * size * thick * .25})" fill="${deep}" stroke="${deep}" stroke-width="${size * .27}"`)).join('');
    return `<g class="big" stroke-linejoin="round" transform="rotate(${tilt} ${x} ${y}) translate(${x} ${y}) skewX(-9) translate(${-x} ${-y})"><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y - size * .84}" y2="${y + size * .1}"><stop offset="0" stop-color="#fff"/><stop offset=".48" stop-color="${tint[0]}"/><stop offset=".5" stop-color="${tint[1]}"/><stop offset="1" stop-color="${tint[0]}"/></linearGradient>${block}${t(`fill="#fff" stroke="#fff" stroke-width="${size * .13}"`)}${t(`fill="url(#${id})" stroke="${deep}" stroke-width="${size * .025}"`)}</g>`;
  };
  // 技名の立体文字(よみがなつき)
  const move = (m, c) => { const n = m.name.length, x = n > 4 ? 7 : n > 2 ? 12 : 28; return `<svg viewBox="0 0 100 30">${letters(m.name, x, 25, Math.min(17.5, 82 / n), c, { tilt: -4 })}<text x="${x + 1}" y="6.6" font-size="3.6" fill="#fff" stroke="${c.deep}" stroke-width="1.1" paint-order="stroke" stroke-linejoin="round" transform="rotate(-4 12 8)">${m.kana}</text></svg>`; };
  return { letters, move };
})();
