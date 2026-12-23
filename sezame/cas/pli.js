/* Une lettre de refus se plie en maison : deux coins rabattus font le toit, quatre fenêtres s’ouvrent. */
window.Pli = (() => {
const L = 2.1, H = 2.97, E = H - L / 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const FEN = [[-.5, 1.38], [.5, 1.38], [-.5, .43], [.5, .43]], FL = .46, FH = .48;
/* le texte de la lettre : générique, aucune banque réelle */
const lettre = (tampon = true) => { const c = document.createElement('canvas'), k = 2; c.width = 1050 * k; c.height = 1485 * k; const g = c.getContext('2d'); g.scale(k, k);
  g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 1050, 1485); g.fillStyle = '#0a1e3f'; g.textBaseline = 'alphabetic';
  g.font = '600 40px Bricolage, sans-serif'; g.fillText('Votre banque', 96, 150); g.font = '400 25px Inter, sans-serif'; g.fillStyle = '#41506b'; g.fillText('Service des prêts immobiliers', 96, 190);
  g.fillStyle = '#0a1e3f'; g.font = '600 31px Inter, sans-serif'; g.fillText('Objet : votre demande de prêt', 96, 372); g.font = '400 30px Inter, sans-serif';
  ['Madame, Monsieur,', '', 'Nous avons étudié votre dossier avec attention.', 'Nous ne pouvons pas y donner une suite favorable.', '', 'Votre situation ne correspond pas, à ce jour,', 'à nos critères : apport, ancienneté, statut.', '', '', '', '', '', '', 'Nous vous prions d’agréer, Madame, Monsieur,', 'l’expression de nos salutations distinguées.'].forEach((t, i) => g.fillText(t, 96, 462 + i * 52));
  if (tampon) { g.save(); g.translate(525, 1032); g.rotate(-.075); g.scale(.86, .86); g.globalAlpha = .93; g.strokeStyle = g.fillStyle = '#d9502a'; g.lineWidth = 13; g.beginPath(); g.roundRect(-330, -104, 660, 208, 22); g.stroke(); g.font = '800 156px Bricolage, sans-serif'; g.textAlign = 'center'; g.fillText('REFUSÉ', 0, 55); g.restore(); }
  return c; };
const usine = (T, tex) => { const recto = new T.MeshStandardMaterial({map: tex, roughness: .92, side: T.FrontSide, shadowSide: T.DoubleSide}), verso = new T.MeshStandardMaterial({color: '#3355c4', roughness: .85, side: T.BackSide, shadowSide: T.DoubleSide});
  const forme = (pts, trous = []) => { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); trous.forEach(t => s.holes.push(new T.Path(t.map(p => new T.Vector2(...p))))); const g = new T.ShapeGeometry(s), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + L / 2) / L, p.getY(i) / H); return g; };
  const rect = ([x, y]) => [[x - FL / 2, y - FH / 2], [x + FL / 2, y - FH / 2], [x + FL / 2, y + FH / 2], [x - FL / 2, y + FH / 2]];
  const G = {corps: forme([[-L / 2, 0], [L / 2, 0], [L / 2, E], [0, H], [-L / 2, E]], FEN.map(rect)), g: forme([[-L / 2, E], [0, H], [0, H + .014], [-L / 2, H + .014]]), d: forme([[L / 2, E], [L / 2, H], [0, H]]), v: FEN.map(f => forme(rect(f))), lum: new T.PlaneGeometry(FL + .06, FH + .06)};
  const piece = (geo, px, py, parent) => { const pivot = new T.Group(); pivot.position.set(px, py, 0); [recto, verso].forEach((m, i) => { const e = new T.Mesh(geo, m); e.position.set(-px, -py, 0); e.castShadow = !i; e.receiveShadow = true; pivot.add(e); }); parent.add(pivot); return pivot; };
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), gr = c.createRadialGradient(128, 150, 10, 128, 140, 190); gr.addColorStop(0, '#fff3cf'); gr.addColorStop(.45, '#ffd888'); gr.addColorStop(1, '#f0a13f'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.fillStyle = '#8a4d1c'; c.fillRect(123, 0, 10, 256); c.fillRect(0, 118, 256, 10);
  const vitre = new T.CanvasTexture(cv); vitre.colorSpace = T.SRGBColorSpace; vitre.anisotropy = 8; const ag = new T.Vector3(1, 1, 0).normalize(), ad = new T.Vector3(-1, 1, 0).normalize();
  return () => { const m = new T.Group(); piece(G.corps, 0, 0, m); const cg = piece(G.g, -L / 2, E, m), cd = piece(G.d, L / 2, E, m);
    const vol = FEN.map((f, i) => piece(G.v[i], f[0] + (f[0] < 0 ? -1 : 1) * FL / 2, f[1], m)), lum = FEN.map(f => { const e = new T.Mesh(G.lum, new T.MeshBasicMaterial({map: vitre, transparent: true, opacity: 0, toneMapped: false})); e.position.set(f[0], f[1], -.03); e.visible = false; m.add(e); return e; });
    m.plie = (a, b) => { cg.quaternion.setFromAxisAngle(ag, a * 3.09); cd.quaternion.setFromAxisAngle(ad, -b * 3.075); };
    m.ouvre = (i, o) => { vol[i].rotation.y = (FEN[i][0] < 0 ? -1 : 1) * o * 2.05; lum[i].visible = o > .02; lum[i].material.opacity = clamp(o * 2); };
    m.plie(0, 0); return m; }; };
const monde = (cv, o = {}) => { const T = THREE, r = new T.WebGLRenderer({canvas: cv, antialias: true, preserveDrawingBuffer: !!o.garde, powerPreference: 'high-performance'}); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setPixelRatio(o.dpr || Math.min(devicePixelRatio, innerWidth < 760 ? 1.75 : 2));
  const s = new T.Scene(); s.background = new T.Color(); s.fog = new T.Fog('#fff', 9, 30); const cam = new T.PerspectiveCamera(30, 1, .1, 80);
  const tex = new T.CanvasTexture(lettre(o.tampon)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = r.capabilities.getMaxAnisotropy(); const neuve = usine(T, tex);
  const sol = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({roughness: 1})); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; s.add(sol);
  const ciel = new T.HemisphereLight('#ffffff', '#dfe4f2', 1.9), jour = new T.DirectionalLight('#fff6e6', 2.1); jour.position.set(-3.4, 6, 5.4); jour.castShadow = true; const e = o.etendue || 4.2; Object.assign(jour.shadow.camera, {left: -e, right: e, top: e, bottom: -e, near: .5, far: 26}); jour.shadow.mapSize.set(2048, 2048); jour.shadow.radius = 5; jour.shadow.bias = -.0004; jour.shadow.normalBias = .02; s.add(ciel, jour, jour.target);
  const A = {fond: new T.Color('#e9e6db'), sol: new T.Color('#efece2')}, B = {fond: new T.Color('#0d2350'), sol: new T.Color('#1a3676')};
  const nuit = n => { s.background.copy(A.fond).lerp(B.fond, n); s.fog.color.copy(s.background); sol.material.color.copy(A.sol).lerp(B.sol, n); ciel.intensity = 1.9 - .8 * n; jour.intensity = 2.1 - .75 * n; jour.color.set('#fff6e6').lerp(new T.Color('#ffe3bd'), n); };
  const lampe = p => { const l = new T.SpotLight('#ffc566', 0, 14, .85, .45, 1.1); l.position.set(0, 2.15, -2.3); l.target.position.set(0, -.5, 2.2); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.radius = 3; p.add(l, l.target); return l; };
  return {T, r, s, cam, neuve, nuit, lampe}; };

/* ouverture de la page */
const hero = sec => { const sc = sec.querySelector('.scene'), caps = [...sec.querySelectorAll('.cap')], calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const but = () => calme ? 1 : clamp(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - sc.offsetHeight));
  let p = but(), vu = true, act = -1, survol = -1, chaud = 0, W = 0, HH = 0, t0 = performance.now(), sale = true;
  const ui = () => { const k = p < .16 ? 0 : p < .66 ? 1 : 2; if (k !== act) { act = k; caps.forEach((c, i) => { c.classList.toggle('on', i === k); c.inert = i !== k; }); sec.classList.toggle('soir', k === 2); } };
  ui(); let dessine = () => {};
  try { const M = monde(sec.querySelector('canvas')), {r, s, cam} = M, f = M.neuve(), l = M.lampe(f); s.add(f); let port = false;
    const taille = () => { W = sc.clientWidth; HH = sc.clientHeight; port = W < HH * .95; r.setSize(W, HH, false); cam.aspect = W / HH; cam.updateProjectionMatrix(); sale = true; }; new ResizeObserver(taille).observe(sc); taille();
    dessine = t => { const a = sm(.1, .4, p), b = sm(.2, .5, p), pose = sm(.12, .5, p), n = sm(.46, .72, p); f.plie(a, b); let tot = 0; for (let i = 0; i < 4; i++) { const o = sm(.6 + i * .055, .74 + i * .055, p); f.ouvre(i, o * (survol < 0 || survol === i ? 1 : 1 - .62 * chaud)); tot += o; }
      const arr = sm(0, 1, (t - t0) / 1100); l.intensity = tot * 11; M.nuit(n); f.position.set(0, (1 - pose) * .42 + (1 - arr) * .8, 0); f.rotation.set((1 - pose) * -.12, (1 - pose) * -.34 - n * .12 * (1 - pose) + (1 - arr) * -.5 + pose * .16 * Math.cos(p * 3), (1 - pose) * .055);
      const x = port ? 0 : 1.42 * (1 - .06 * n), d = port ? 12.8 : 8.7; cam.position.set(x + (port ? .5 : .3) * (1 - p), 2.05 + .45 * n, d); cam.lookAt(x, port ? .5 : 1.36, 0); r.render(s, cam); return arr < 1; };
  } catch (e) { sec.classList.add('nogl'); }
  let tourne = false; const boucle = t => { const c = but(), d = c - p; p = Math.abs(d) < .0004 ? c : p + d * .13; const cs = survol < 0 ? 0 : 1, dc = cs - chaud; chaud = Math.abs(dc) < .01 ? cs : chaud + dc * .16; ui(); const vit = dessine(t); if (vu && (sale || vit || p !== c || chaud !== cs)) { sale = false; requestAnimationFrame(boucle); } else tourne = false; };
  const va = () => { if (!tourne && vu) { tourne = true; requestAnimationFrame(boucle); } }; addEventListener('scroll', va, {passive: true}); addEventListener('resize', () => { sale = true; va(); });
  new IntersectionObserver(e => { vu = e[0].isIntersecting; sale = true; va(); }).observe(sec); sec.querySelectorAll('[data-fen]').forEach(a => { const i = +a.dataset.fen, on = () => { survol = i; va(); }, off = () => { survol = -1; chaud = 0; sale = true; va(); }; a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); }); va(); };
return {monde, hero, lettre}; })();
