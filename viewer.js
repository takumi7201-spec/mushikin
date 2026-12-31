{
  const $ = id => document.getElementById(id), stage = $('stage'), cv = $('cv'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fail = () => { $('wait').textContent = '3D表示を開始できませんでした。通信環境か、ブラウザのWebGL設定を確認してください。'; };
  const BUGS = { kabuto: { hi: Kabuto3D, ps1: KabutoPS1 }, noko: { hi: Nokogiri3D, ps1: NokogiriPS1 }, ougon: { hi: Ougon3D, ps1: OugonPS1 }, golofa: { hi: Golofa3D, ps1: GolofaPS1 }, hercules: { hi: Hercules3D, ps1: HerculesPS1 }, niji: { hi: Nijiiro3D, ps1: NijiiroPS1 }, caucasus: { hi: Caucasus3D, ps1: CaucasusPS1 }, giraffa: { hi: Giraffa3D, ps1: GiraffaPS1 }, elephas: { hi: Elephas3D, ps1: ElephasPS1 }, miyama: { hi: Miyama3D, ps1: MiyamaPS1 }, goliath: { hi: Goliath3D, ps1: GoliathPS1 }, palawan: { hi: Palawan3D, ps1: PalawanPS1 }, gohon: { hi: Gohon3D, ps1: GohonPS1 }, tenaga: { hi: Tenaga3D, ps1: TenagaPS1 }, tarandus: { hi: Tarandus3D, ps1: TarandusPS1 }, metallifer: { hi: Metallifer3D, ps1: MetalliferPS1 }, grant: { hi: Grant3D, ps1: GrantPS1 }, sacer: { hi: Sacer3D, ps1: SacerPS1 }, neptune: { hi: Neptune3D, ps1: NeptunePS1 }, okuwa: { hi: Okuwa3D, ps1: OkuwaPS1 } };
  const start = () => {
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const camera = new THREE.PerspectiveCamera(30, 1, .1, 80);
    const hiScene = bug => {
      const scene = new THREE.Scene(), model = bug.hi.build(THREE, { detail: .75 }); model.root.scale.setScalar(1); scene.add(model.root); // どの虫も同じくらいの大きさで見せる

      // 映り込み用の環境: 上の大きな面光源と、周囲の黄色い反射
      const env = new THREE.Scene(); const page = model.spec.page || {}; env.background = new THREE.Color(...(page.sky || [.42, .34, .2]));
      for (const [x, y, z, w, h, d, i] of page.lamps || [[-4, 9, 3, 7, .1, 5, 9], [9, 4, -3, .1, 5, 6, 4], [0, 3, 10, 8, 3, .1, 2], [0, -6, 0, 20, .1, 20, 1.1]]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * .95, i * .82) })); m.position.set(x, y, z); env.add(m);
      }
      const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .03).texture;
      const sun = new THREE.DirectionalLight('#fff0d6', 2.6); sun.position.set(-4, 10, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
      Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 }); scene.add(sun);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: model.spec.page?.shade || '#6b3a00', opacity: .42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
      return { ...model, scene, floor };
    };

    // PS1風: 240本相当の小さな画面に描き、最近傍で引き伸ばす
    const loScene = bug => {
      const scene = new THREE.Scene(), model = bug.ps1.build(THREE); model.root.scale.setScalar(1);
      const skin = PS1Kit.material(THREE, model.map), base = PS1Kit.ground(THREE, model.spec.shadow, model.spec.ground);
      model.root.traverse(o => { if (o.isMesh) o.material = skin; }); scene.add(model.root, base.group);
      return { ...model, scene, floor: base.group, skins: [skin, base.mat] };
    };
    const small = new THREE.WebGLRenderTarget(320, 240, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), blit = new THREE.Scene();
    blit.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: small.texture } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 v; void main() { gl_FragColor = texture2D(t, v); }', depthTest: false })));

    // 選ばれた方だけを組み立て、二度目からは使い回す
    const made = {}; let cur = null, bug = '', kind = '', motion = 'idle', wire = false, rough = true, wait = 0;
    const press = (id, key, value) => $(id).querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o.dataset[key] === value));
    const pick = (b, name) => {
      if (b === bug && name === kind) return; bug = b; kind = name; const id = b + name;
      if (!made[id]) {
        const m = made[id] = name === 'ps1' ? loScene(BUGS[b]) : hiScene(BUGS[b]);
        m.mixer = new THREE.AnimationMixer(m.root); m.acts = Object.fromEntries(m.animations.map(a => [a.name, m.mixer.clipAction(a)]));
        m.tri = 0; m.root.traverse(o => { if (o.isMesh) m.tri += (o.geometry.index || o.geometry.attributes.position).count / 3; });
      }
      if (cur) cur.tags.forEach(t => { t.style.visibility = 'hidden'; });
      cur = made[id]; cur.tags ??= tagsFor(cur.parts); cur.mixer.stopAllAction(); cur.now = cur.acts[motion]; cur.now.reset().play(); cur.mixer.update(0);
      cur.root.traverse(o => { if (o.isMesh) o.material.wireframe = wire; });
      $('rough').hidden = name !== 'ps1'; $('count').textContent = ` ${cur.tri.toLocaleString('ja-JP')}三角形。`;
      const s = cur.spec; $('title').textContent = s.name; $('size').textContent = s.size; $('lift').textContent = s.liftName; target.set(...s.view.target); reach = s.view.dist;
      for (const n of ['bg', 'ink', 'tab']) { const c = s.page?.[n]; c ? document.documentElement.style.setProperty('--' + n, c) : document.documentElement.style.removeProperty('--' + n); }
      press('models', 'k', name); press('bugs', 'b', b); { const n = $('bugs'), o = n.querySelector('[aria-pressed=true]'); n.scrollLeft = o.offsetLeft - n.offsetLeft - (n.clientWidth - o.offsetWidth) / 2; } // 狭い画面では横に送る列なので、選んだ虫を中央へ
    };

    const move = name => { const n = cur.acts[motion = name]; if (n === cur.now) return; n.reset().play(); cur.now.crossFadeTo(n, .25); cur.now = n; };

    // 回転と拡大
    const view = { a: .75, b: 1.2, z: 1 }, goal = { ...view }, target = new THREE.Vector3(), pts = new Map(); let gap = 0, reach = 13;
    const zoom = k => goal.z = Math.max(.35, Math.min(1.8, goal.z * k));
    const turn = (x, y) => { goal.a -= x; goal.b = Math.max(.05, Math.min(3.09, goal.b - y)); mark(null); };
    const mark = b => $('views').querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; };
    cv.onpointermove = e => {
      const p = pts.get(e.pointerId); if (!p) return;
      if (pts.size === 1) turn((e.clientX - p[0]) * .008, (e.clientY - p[1]) * .008);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap && d) zoom(gap / d); gap = d; }
    };
    cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { pts.delete(e.pointerId); gap = 0; };
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .003)); }, { passive: false });
    cv.onkeydown = e => {
      const k = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .12], ArrowDown: [0, -.12] }[e.key];
      if (k) turn(...k); else if (e.key === '+' || e.key === ';' || e.key === '=') zoom(.9); else if (e.key === '-') zoom(1.1); else return;
      e.preventDefault();
    };
    $('views').onclick = e => { const b = e.target.closest('button'); if (!b) return; const [a, t] = b.dataset.v.split(',').map(Number); goal.a = a + Math.round((goal.a - a) / Math.PI / 2) * Math.PI * 2; goal.b = t; goal.z = 1; mark(b); };
    $('moves').onclick = e => { const b = e.target.closest('button'); if (!b) return; move(b.dataset.m); $('moves').querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); };
    const toggle = b => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); return on; };
    $('wire').onclick = () => { wire = toggle($('wire')); cur.root.traverse(o => { if (o.isMesh) o.material.wireframe = wire; }); };
    $('rough').onclick = () => { rough = toggle($('rough')); };
    // 住所の # で虫とモデルを直接開ける: #kabuto #kabuto-ps1 #noko #ougon-ps1 など(#ps1 は以前の形)
    const route = () => { const [b, k] = location.hash.slice(1).split('-'); pick(b in BUGS ? b : 'kabuto', k === 'ps1' || b === 'ps1' ? 'ps1' : 'hi'); };
    const visit = (b, k) => { history.replaceState(null, '', '#' + b + (k === 'ps1' ? '-ps1' : '')); route(); };
    $('models').onclick = e => { const b = e.target.closest('button'); if (b) visit(bug, b.dataset.k); };
    $('bugs').onclick = e => { const b = e.target.closest('button'); if (b) visit(b.dataset.b, kind); };
    addEventListener('hashchange', route);
    let names = true; $('names').onclick = () => { names = toggle($('names')); };

    // 部位名: 左右の余白に並べ、引き出し線でつなぐ
    const tagsFor = parts => parts.map(p => { const s = document.createElement('span'), b = document.createElement('b'), i = document.createElement('i'); b.textContent = p.name; i.textContent = p.note; s.append(b, i); $('tags').append(s); return s; });
    const P = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion();
    function label(w, h) {
      const small = w < 560, side = { l: [], r: [] }; let svg = '';
      cur.parts.forEach((p, i) => {
        P.copy(p.pos); p.node.localToWorld(P); D.copy(p.dir).applyQuaternion(p.node.getWorldQuaternion(Q));
        const facing = D.lengthSq() === 0 || D.dot(camera.position.clone().sub(P)) > 0; P.project(camera);
        const x = (P.x + 1) / 2 * w, y = (1 - P.y) / 2 * h, on = names && facing && x > 0 && x < w && y > 0 && y < h;
        cur.tags[i].style.visibility = on ? 'visible' : 'hidden'; if (on) side[x < w / 2 ? 'l' : 'r'].push({ i, x, y });
      });
      while (Math.abs(side.l.length - side.r.length) > 1) { const [a, b] = side.l.length > side.r.length ? [side.l, side.r] : [side.r, side.l]; a.sort((p, q) => Math.abs(q.x - w / 2) - Math.abs(p.x - w / 2)); b.push(a.pop()); }
      const tall = small ? 26 : 46;
      for (const k of ['l', 'r']) {
        const list = side[k].sort((a, b) => a.y - b.y); let y = 10;
        list.forEach((t, n) => { t.ty = Math.max(y, Math.min(t.y - 18, h - tall * (list.length - n) - 6)); y = t.ty + tall; });
        for (const t of list) {
          const el = cur.tags[t.i], pad = small ? 10 : 20, lw = el.offsetWidth, tx = k === 'l' ? pad : w - pad - lw, ex = k === 'l' ? tx + el.firstChild.textContent.length * (small ? 13 : 15) + 6 : tx - 6, ey = t.ty + 9;
          el.style.transform = `translate(${tx}px,${t.ty}px)`; el.style.left = el.style.top = 0;
          svg += `<path d="M${ex.toFixed(1)} ${ey.toFixed(1)}L${t.x.toFixed(1)} ${t.y.toFixed(1)}"/><circle cx="${t.x.toFixed(1)}" cy="${t.y.toFixed(1)}" r="4"/>`;
        }
      }
      $('lines').innerHTML = svg;
    }
    let last = 0;
    renderer.setAnimationLoop(t => {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      const pr = Math.min(devicePixelRatio || 1, 2), size = renderer.getSize(new THREE.Vector2());
      if (size.x !== w || size.y !== h || renderer.getPixelRatio() !== pr) { renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const k = calm ? 1 : 1 - Math.exp(-dt * 9); for (const n of ['a', 'b', 'z']) view[n] += (goal[n] - view[n]) * k;
      const dist = reach * view.z * Math.max(1, (w < 560 ? 1.5 : 1.7) / camera.aspect);
      camera.position.setFromSphericalCoords(dist, view.b, view.a).add(target); camera.lookAt(target);
      cur.floor.visible = camera.position.y > .1;
      const lo = kind === 'ps1' && rough, go = calm && motion === 'idle' ? 0 : dt;
      wait += go; if (!lo || wait >= 1 / 15) { cur.mixer.update(wait); wait = 0; } // 粗い描画では動きも毎秒15コマ
      cur.scene.updateMatrixWorld(); camera.updateMatrixWorld(); label(w, h);
      if (kind === 'ps1') for (const s of cur.skins) { s.uniforms.rough.value = +rough; s.uniforms.res.value.set(small.width, small.height); }
      if (lo) {
        const H = 240, W = Math.round(H * w / h); if (small.width !== W) small.setSize(W, H);
        renderer.setRenderTarget(small); renderer.clear(); renderer.render(cur.scene, camera); renderer.setRenderTarget(null); renderer.render(blit, flat);
      } else renderer.render(cur.scene, camera);
    });
    route(); mark($('views').querySelector('button')); $('wait').remove();
  };
  // 案内文を先に描いてから組み立てる
  requestAnimationFrame(() => setTimeout(() => { try { start(); } catch (e) { console.error(e); fail(); } }, 30));
}
