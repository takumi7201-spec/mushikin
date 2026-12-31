// 技カードの絵を、必殺技の舞台(waza-stage.js)から撮る。Playwright が要る: node tools/render-waza.cjs [技の id...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), { ARTS } = require('../cards/data.js'), { FILES } = require('./measure.cjs');
const W = 945, H = 930, only = process.argv.slice(2), list = ARTS.filter(a => !only.length || only.includes(a.id));
(async () => {
  const browser = await chromium.launch(), shoot = async group => {
    const page = await browser.newPage(); page.on('pageerror', e => { throw e; });
    for (const f of ['node_modules/three/build/three.min.js', 'models/kit.js', ...Object.values(FILES).map(f => `models/${f}.js`), 'cards/data.js', 'waza.js', 'waza-stage.js']) await page.addScriptTag({ path: path.join(root, f) });
    for (const a of group) {
      const out = await page.evaluate(([a, W, H]) => {
        const r = window.r ??= new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), st = window.st ??= WazaStage(THREE, r, { cards: CARDS }), B = { kabuto: () => Kabuto3D, noko: () => Nokogiri3D, ougon: () => Ougon3D, golofa: () => Golofa3D, hercules: () => Hercules3D, niji: () => Nijiiro3D, caucasus: () => Caucasus3D, giraffa: () => Giraffa3D, elephas: () => Elephas3D, miyama: () => Miyama3D, goliath: () => Goliath3D, palawan: () => Palawan3D, gohon: () => Gohon3D, tenaga: () => Tenaga3D, tarandus: () => Tarandus3D, metallifer: () => Metallifer3D, grant: () => Grant3D, sacer: () => Sacer3D, neptune: () => Neptune3D, okuwa: () => Okuwa3D };
        const zoom = a.zoom || 1.3, [x, y] = a.aim || [.5, .5], h = Math.round(H * zoom), w = Math.round(h * 1.5), move = Waza.LIST.find(w => w.id === a.id); r.setSize(w, h, false); st.load(B, move, move.bug === 'kabuto' ? 'noko' : 'kabuto'); st.draw(a.at, w, h); // 広めに描いて切り取る
        const c = document.createElement('canvas'), cut = (len, all, at) => Math.max(0, Math.min(all - len, all * at - len / 2)); c.width = W; c.height = H; c.getContext('2d').drawImage(r.domElement, cut(W, w, x), cut(H, h, y), W, H, 0, 0, W, H); return c.toDataURL('image/jpeg', .87);
      }, [a, W, H]);
      fs.writeFileSync(path.join(root, `cards/waza/${a.id}.jpg`), Buffer.from(out.split(',')[1], 'base64'));
    }
    await page.close();
  };
  await Promise.all([0, 1, 2].map(k => shoot(list.filter((_, i) => i % 3 === k)))); await browser.close();
})();
