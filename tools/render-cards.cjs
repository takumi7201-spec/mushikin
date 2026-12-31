// 札の絵、寸法、印刷用の画像とPDFを作る。Playwright が要る: node tools/render-cards.cjs [art] [print] [虫の名前...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), { CARDS, ARTS, LIFE, RARE } = require('../cards/data.js'), { measure, FILES } = require('./measure.cjs');
const args = process.argv.slice(2), step = s => args.includes(s) || !args.some(a => a === 'art' || a === 'print'), only = args.filter(a => a in FILES), list = CARDS.filter(c => !only.length || only.includes(c.id));
(async () => {
  const browser = await chromium.launch();
  if (step('art')) {
    if (!only.length) fs.writeFileSync(path.join(root, 'cards/sizes.js'), `// tools/render-cards.cjs がモデルから測った寸法(cm)\nconst SIZES = ${JSON.stringify(Object.fromEntries(CARDS.map(c => [c.id, measure(c.id)])), null, 2)};\nif (typeof module !== 'undefined') module.exports = SIZES;\n`);
    const draw = async group => {
      const page = await browser.newPage(); page.on('pageerror', e => { throw e; });
      for (const f of ['node_modules/three/build/three.min.js', 'models/kit.js', ...group.map(c => `models/${FILES[c.id]}.js`), 'tools/card-studio.js', 'tools/rare-studio.js']) await page.addScriptTag({ path: path.join(root, f) });
      for (const c of group) {
        const out = await page.evaluate(([c, life]) => [CardStudio.front(c, 1260, 1760, 1).toDataURL('image/jpeg', .9), CardStudio.back(c, life, 1).toDataURL('image/jpeg', .9)], [c, LIFE]);
        out.forEach((d, i) => fs.writeFileSync(path.join(root, `cards/${c.id}${i ? '-life' : ''}.jpg`), Buffer.from(d.split(',')[1], 'base64')));
        const save = (name, d) => fs.writeFileSync(path.join(root, `cards/${c.id}-${name}`), Buffer.from(d.split(',')[1], 'base64'));
        // R と SR: 奥の絵(jpg)、背景が透明な虫(webp)、光だけの絵(-fx.webp と -arc.webp。ある場合)
        // EPIC: 奥の絵、虫のコマ(-reel)、題字(-text)。ドットのまま可逆で保存する
        for (const [rank, x] of Object.entries(RARE[c.id] || {})) {
          if (x.scene === 'ps1') {
            await page.setContent('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One">', { waitUntil: 'networkidle' });
            for (const f of ['models/kit-ps1.js', `models/${FILES[c.id].replace('3d', '-ps1')}.js`]) await page.addScriptTag({ path: path.join(root, f) });
            const dots = await page.evaluate(async x => { if (!(await document.fonts.load('40px "Dela Gothic One"', x.art.text.map(t => t[0]).join(''))).length) throw Error('題字の書体を読みこめない'); const r = RareStudio.ps1((0, eval)(x.model), x.art); return [r.back, r.reel, r.text].map(c => c.toDataURL('image/webp', 1)); }, x);
            dots.forEach((d, i) => save(`${rank}${['', '-reel', '-text'][i]}.webp`, d)); continue;
          }
          const two = await page.evaluate(([id, x]) => { const r = RareStudio[x.scene](CardStudio.SPECS[id](), x.art, 1260, 1760, { detail: 1, over: 2 }); return [r.back.toDataURL('image/jpeg', .9), r.front.toDataURL('image/webp', .9), ...(r.fx ? [r.fx.toDataURL('image/webp', .85), r.arc.toDataURL('image/webp', .85)] : [])]; }, [c.id, x]);
          two.forEach((d, i) => save(`${rank}${['.jpg', '.webp', '-fx.webp', '-arc.webp'][i]}`, d));
        }
      }
      await page.close();
    };
    await Promise.all([0, 1].map(k => draw(list.filter((_, i) => i % 2 === k))));
  }
  if (step('print')) {
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 2 }); page.on('pageerror', e => { throw e; });
    await page.goto('file://' + path.join(root, 'cards.html'), { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready);
    fs.mkdirSync(path.join(root, 'cards/print'), { recursive: true });
    await page.pdf({ path: path.join(root, 'cards/print/sheet-a4.pdf'), preferCSSPageSize: true, printBackground: true });
    // 1枚ずつのPNG(300dpi)
    await page.addStyleTag({ content: 'header,.cards,h2,h2+p,footer{display:none!important}#sheet{display:block}#sheet section{display:block}#sheet .face{width:372px;height:520px;aspect-ratio:auto;border-radius:0}' });
    const ids = [...CARDS.map(c => c.id), 'rules', ...ARTS.map(a => a.id)];
    for (const [side, name] of [['f', 'front'], ['b', 'back']]) { const faces = page.locator(`#sheet .${side} .face`); for (const [i, id] of ids.entries()) await faces.nth(i).screenshot({ path: path.join(root, `cards/print/${id}-${name}.png`) }); }
  }
  await browser.close();
})();
