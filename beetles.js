// 虫の描画。足元が (0,0)、右向き、全長およそ220
const Beetles = (() => {
  const LOOK = {
    kabuto:   { shell: '#7a2e1d', dark: '#431510', lit: '#d9764a', leg: '#2c0f0c' },
    noko:     { shell: '#8d2433', dark: '#4a0f20', lit: '#ec6f6a', leg: '#2d0a14', flat: 0.85 },
    zou:      { shell: '#5d4a42', dark: '#33272a', lit: '#b69a83', leg: '#241a1d', pits: 1 },
    kanabun:  { shell: '#2f7d4f', dark: '#14473a', lit: '#b5e08a', leg: '#12302a' },
    senchi:   { shell: '#4a3a8c', dark: '#251c55', lit: '#b08be0', leg: '#1b1440', round: 1 },
    kamikiri: { shell: '#4d5560', dark: '#282d38', lit: '#a9b4b8', leg: '#1f232c', flat: 0.72, spots: 1 },
    miyama:   { shell: '#5a3b22', dark: '#2f1d14', lit: '#d0a05e', leg: '#20130d', flat: 0.85 },
    gohon:    { shell: '#d9b477', dark: '#94683d', lit: '#fff0c4', leg: '#1c1518', front: '#2b2024' },
  };
  function draw(c, art, { step = 0, lean = 0, stun = false } = {}) {
    const k = LOOK[art], fr = k.front || k.shell;
    const line = (w, col, ...p) => {
      c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(p[0], p[1]);
      if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
      else for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.stroke();
    };
    // 先細りの角
    const horn = (x, y, qx, qy, ex, ey, w, col) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(x - w * .4, y - w / 2);
      c.quadraticCurveTo(qx - w * .5, qy - w * .4, ex, ey);
      c.quadraticCurveTo(qx + w * .5, qy + w * .4, x + w * .4, y + w / 2); c.fill();
    };
    // 下側に影、左上に光のある丸い甲
    const dome = (x, y, rx, ry, col, dark, extra) => {
      c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip();
      c.fillStyle = col; c.fillRect(x - rx, y - ry, rx * 2, ry * 2);
      if (extra) extra();
      c.fillStyle = dark; c.globalAlpha = .75; c.beginPath();
      c.ellipse(x + rx * .1, y + ry * .95, rx * 1.2, ry * .75, 0, 0, 7); c.fill();
      c.globalAlpha = .75; c.fillStyle = k.lit; c.beginPath();
      c.ellipse(x - rx * .2, y - ry * .62, rx * .5, ry * .13, -.08, 0, 7); c.fill(); c.restore();
    };
    c.save(); c.lineCap = c.lineJoin = 'round';
    const legs = off => [-62, -8, 44].forEach((x, i) => {
      const s = Math.sin(step + i * 2.1 + off) * 7, d = i === 2 ? 1 : -1;
      line(9, k.leg, x, -34, x + d * 26, -48 + s * .5, x + d * 36 + s, -4);
      line(5, k.leg, x + d * 36 + s, -4, x + d * 50 + s, 0);
    });
    c.save(); c.translate(9, -3); c.globalAlpha = .6; legs(3); c.restore();
    legs(0);
    c.translate(-60, -20); c.rotate(-lean); c.translate(60, 20);
    const ry = 44 * (k.flat || 1) + (k.round ? 6 : 0), top = -26 - ry;
    dome(-36, top, k.round ? 68 : 78, ry, k.shell, k.dark, () => {
      if (k.pits) { c.fillStyle = k.dark; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(-108 + (i % 10) * 16 + (i / 10 | 0) % 2 * 8, top - 34 + (i / 10 | 0) * 15, 3, 0, 7); c.fill(); } }
      if (k.spots) { c.fillStyle = '#f1e6b8'; [[-88, -6], [-62, -16], [-40, -4], [-14, -17], [8, -4]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, top + y, 10, 5, .3, 0, 7); c.fill(); }); }
      line(2.5, k.dark, -112, top - ry * .1, -30, top - ry * .45, 40, top - ry * .15);
    });
    dome(48, -58, 32, k.flat ? 30 : 35, fr, k.dark);
    const hx = 82, hy = -48;
    if (art === 'kabuto') {
      horn(52, -84, 74, -104, 84, -94, 12, k.dark);
      horn(hx, hy, 132, -52, 142, -112, 17, k.shell);
      line(7, k.shell, 138, -98, 126, -112); line(7, k.shell, 138, -98, 156, -110);
    } else if (art === 'noko') {
      line(10, k.dark, hx + 8, hy, 138, -34, 146, -72);
      line(10, k.shell, hx + 8, hy - 5, 132, -94, 152, -50);
      [[112, -70], [124, -72], [135, -68]].forEach(([x, y]) => line(5, k.shell, x, y, x + 3, y + 11));
    } else if (art === 'miyama') {
      line(10, k.dark, hx + 8, hy + 2, 128, -26, 148, -58);
      line(10, k.shell, hx + 8, hy - 6, 128, -88, 154, -66);
      line(6, k.shell, 122, -74, 128, -58); line(6, k.shell, 145, -70, 152, -80);
      horn(74, -62, 72, -84, 58, -92, 16, k.lit);
    } else if (art === 'zou') {
      line(15, k.shell, hx + 6, hy, 122, -50, 130, -16);
      line(4, k.leg, 108, -48, 118, -70, 130, -66);
    } else if (art === 'kamikiri') {
      line(4, k.leg, hx + 6, hy - 10, 110, -150, -40, -148);
      line(4, k.leg, hx + 8, hy - 8, 140, -140, 40, -168);
      line(8, k.leg, hx + 12, hy + 8, 110, -36);
    } else if (art === 'gohon') {
      [[40, 58], [54, 76]].forEach(([a, b]) => { horn(a, -86, a + 6, -116, b, -132, 11, fr); horn(a + 14, -78, b + 22, -92, b + 28, -108, 10, fr); });
      horn(hx, hy, 146, -46, 146, -122, 17, fr);
    } else {
      line(4, k.leg, hx + 6, hy - 8, 104, -72, 116, -66); line(8, k.leg, 114, -68, 122, -62);
    }
    dome(hx, hy, 18, 17, fr, k.dark);
    c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(88, -53, 6.5, 0, 7); c.fill();
    if (stun) { line(2.5, '#180c12', 84, -57, 92, -49); line(2.5, '#180c12', 92, -57, 84, -49); }
    else { c.fillStyle = '#180c12'; c.beginPath(); c.arc(90, -53, 3.6, 0, 7); c.fill(); }
    c.restore();
  }
  return { draw };
})();
