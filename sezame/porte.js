/* La maison : la porte s’ouvre en 547 jours, puis le toit et cinq rayons forment le logo Sezame. */
(() => {
const sec = document.getElementById('porte'), scn = sec.querySelector('.scene'), caps = [...sec.querySelectorAll('.cap')];
const flood = document.getElementById('flood'), jour = document.getElementById('jour'), num = jour.querySelector('b'), jauge = jour.querySelector('i');
const labels = [...sec.querySelectorAll('.ray')];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const prog = () => calme ? 0 : cl(-sec.getBoundingClientRect().top / (sec.offsetHeight - innerHeight));
let dernier = -1;
const ui = p => {
  const k = p < .15 ? 0 : p < .33 ? 1 : p < .5 ? 2 : p < .65 ? 3 : p < .87 ? 4 : -1;
  caps.forEach((c, i) => { c.classList.toggle('on', i === k); c.inert = i !== k; });
  jour.classList.toggle('on', k > 0 && k < 4);
  const d = Math.round(547 * sm(.2, .6, p)); if (d !== dernier) { num.textContent = d; jauge.style.transform = `scaleX(${d / 547})`; dernier = d; }
  labels.forEach((l, i) => l.classList.toggle('on', p > .68 + i * .018 && p < .87));
  flood.style.opacity = sm(.9, .985, p);
};
let gl = () => ui(prog());
try {
  const T = THREE, r = new T.WebGLRenderer({canvas: document.getElementById('gl'), antialias: true, powerPreference: 'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 760 ? 1.75 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .05, 160); s.fog = new T.Fog('#2b47a0', 16, 62);
  const M = (c, o = {}) => new T.MeshStandardMaterial({color: c, roughness: .8, ...o});
  const add = (g, m, x = 0, y = 0, z = 0, p = s, ombre = true) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = ombre; p.add(e); return e; };
  const box = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p);
  const alea = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(547);

  /* ciel : bleu nuit vers bleu Sezame, horizon chaud */
  const cu = {t: {value: 0}};
  const ciel = new T.Mesh(new T.SphereGeometry(110, 32, 24), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: cu,
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform float t;
      vec3 h(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
      void main(){float y=max(v.y,0.);
      vec3 a=mix(h(38.,62.,146.),h(7.,17.,44.),smoothstep(0.,.42,y));
      vec3 b=mix(h(255.,190.,140.),h(94.,122.,214.),smoothstep(-.02,.13,y));b=mix(b,h(30.,52.,132.),smoothstep(.1,.5,y));
      gl_FragColor=vec4(pow(mix(a,b,t),vec3(1./2.2)),1.);}`}));
  s.add(ciel);
  const ep = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) { const a = alea() * 6.283, e = .1 + alea() * 1.2; ep.set([Math.cos(a) * Math.cos(e) * 95, Math.sin(e) * 95, Math.sin(a) * Math.cos(e) * 95], i * 3); }
  const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.BufferAttribute(ep, 3));
  const etoiles = new T.Points(eg, new T.PointsMaterial({color: '#dfe8ff', size: 1.7, sizeAttenuation: false, transparent: true, fog: false})); s.add(etoiles);

  /* tracés du logo officiel (sezame.svg) */
  const U = .14, X = x => (x - 18.595) * U, Y = y => 4.3 + (15.6 - y) * U;
  const forme = d => { const sh = new T.Shape(); let x = 0, y = 0; for (const [, c, a] of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) { const n = (a.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (c === 'M') { [x, y] = n; sh.moveTo(X(x), Y(y)); } else if (c === 'L') { [x, y] = n; sh.lineTo(X(x), Y(y)); } else if (c === 'H') { x = n[0]; sh.lineTo(X(x), Y(y)); } else if (c === 'V') { y = n[0]; sh.lineTo(X(x), Y(y)); }
    else if (c === 'C') for (let i = 0; i < n.length; i += 6) { sh.bezierCurveTo(X(n[i]), Y(n[i + 1]), X(n[i + 2]), Y(n[i + 3]), X(n[i + 4]), Y(n[i + 5])); x = n[i + 4]; y = n[i + 5]; } } return sh; };
  const extr = (sh, depth, b = .02) => new T.ExtrudeGeometry(sh, {depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 10});

  /* maison */
  const murM = M('#f3eee2'), W = 1.12, H = 2.16, L = 1.62, ey = 2.3, ay = 3.9;
  const f = new T.Shape(); f.moveTo(-L, 0); f.lineTo(-W / 2, 0); f.lineTo(-W / 2, H); f.lineTo(W / 2, H); f.lineTo(W / 2, 0); f.lineTo(L, 0); f.lineTo(L, ey); f.lineTo(0, ay); f.lineTo(-L, ey); f.closePath();
  for (const x of [-1.1, 1.1]) { const t = new T.Path(); t.moveTo(x - .27, 1.05); t.lineTo(x + .27, 1.05); t.lineTo(x + .27, 1.85); t.lineTo(x - .27, 1.85); t.closePath(); f.holes.push(t); }
  add(extr(f, .2, 0), murM, 0, 0, -.2);
  for (const x of [-1, 1]) box(.16, ey, 3.6, murM, x * (L - .08), ey / 2, -2);
  box(L * 2, ey, .16, murM, 0, ey / 2, -3.8);
  const toitM = M('#4a66b8', {roughness: .6}), facM = M('#4a66b8', {roughness: .6, emissive: '#ffcf7a', emissiveIntensity: 0});
  const chev = forme('M32.916 29.5447L21.0748 18.018L18.5954 15.6045L16.116 18.018L4.23206 29.5447L6.75419 31.9998L18.5954 20.4315L30.4366 31.9582L32.916 29.5447Z');
  add(extr(chev, 4), toitM, 0, 0, -3.88); add(extr(chev, .1), facM, 0, 0, .16);
  /* intérieur : la lumière */
  const chaud = new T.MeshBasicMaterial({color: '#ffcb80', fog: false, toneMapped: false}); add(new T.PlaneGeometry(3, 2.25), chaud, 0, 1.13, -1.1, s, false);
  const vitre = new T.MeshBasicMaterial({color: '#0f1d4c', toneMapped: false}); for (const x of [-1.1, 1.1]) { add(new T.PlaneGeometry(.56, .82), vitre, x, 1.45, -.14, s, false); box(.035, .8, .05, murM, x, 1.45, -.06); box(.54, .035, .05, murM, x, 1.45, -.06); box(.7, .06, .16, murM, x, 1.02, .05); }
  /* porte */
  const bl = M('#fffaf0', {roughness: .6}); box(.1, H + .1, .1, bl, -W / 2 - .05, (H + .1) / 2, .04); box(.1, H + .1, .1, bl, W / 2 + .05, (H + .1) / 2, .04); box(W + .2, .1, .1, bl, 0, H + .05, .04);
  const g = new T.Group(); g.position.set(-W / 2, .01, 0); s.add(g);
  const co = M('#d9663f', {roughness: .45}), cf = M('#c2532d', {roughness: .5}), or = M('#ffd48a', {metalness: .35, roughness: .25});
  box(W, H, .06, co, W / 2, H / 2, -.02, g); for (const z of [.014, -.054]) for (const [y, h] of [[.5, .66], [1.46, .96]]) box(W - .34, h, .014, cf, W / 2, y, z, g);
  for (const z of [.06, -.1]) add(new T.SphereGeometry(.045, 20, 14), or, W - .11, 1.02, z, g);
  /* seuil, allée, cartons, jardin */
  const pierre = M('#cfd6ea', {roughness: .95}); box(1.7, .12, .7, pierre, 0, 0, .45); for (let i = 0; i < 9; i++) { const q = box(1.25 - alea() * .12, .07, .62, pierre, (alea() - .5) * .1, .0, 1.25 + i * .86); q.rotation.y = (alea() - .5) * .07; }
  const ca = M('#c99f6b', {roughness: .95}), ru = M('#ecd9b4'); const carton = (x, y, z, w, h, d, a) => { const q = new T.Group(); q.position.set(x, y, z); q.rotation.y = a; s.add(q); box(w, h, d, ca, 0, h / 2, 0, q); box(.08, .006, d + .006, ru, 0, h, 0, q); box(.08, h * .35, .006, ru, 0, h * .83, d / 2 + .002, q); };
  carton(1.32, 0, .75, .62, .44, .5, -.25); carton(1.34, .44, .73, .44, .32, .38, .2); carton(1.98, 0, 1.0, .44, .34, .4, .45);
  const sol = add(new T.CircleGeometry(90, 48), M('#27479c', {roughness: .97})); sol.rotation.x = -Math.PI / 2;
  const haieM = M('#1f5a5a', {roughness: 1}), haie2 = M('#2a6f66', {roughness: 1}), bo = new T.IcosahedronGeometry(1, 2);
  for (const c of [-1, 1]) for (let i = 0; i < 9; i++) { const e = add(bo, i % 2 ? haieM : haie2, c * (2.35 + alea() * .25 + i * .3), .2, -.1 + alea() * .5 - i * .16); e.scale.set(.36 + alea() * .14, .34 + alea() * .24, .36); }
  const arbre = (x, z, k) => { add(new T.CylinderGeometry(.07 * k, .11 * k, 1.4 * k, 8), M('#5a4a55'), x, .7 * k, z); for (const [a, b, c, e] of [[0, 2.1, 0, .85], [.45, 1.75, .2, .6], [-.45, 1.8, -.1, .62], [.1, 2.7, 0, .55]]) { const q = add(bo, haieM, x + a * k, b * k, z + c * k); q.scale.setScalar(e * k); } };
  arbre(-4.7, -2.4, 1.3); arbre(4.9, -3.4, 1.5); arbre(-8.4, -8, 1.7); arbre(9.6, -9, 1.7);
  /* le quartier, au loin */
  const loin = M('#223c8c', {roughness: 1}), lueur = new T.MeshBasicMaterial({color: '#ffd58c'}), eteinte = new T.MeshBasicMaterial({color: '#1a2f73'});
  for (let i = 0; i < 15; i++) { const x = -34 + i * 4.9 + alea() * 1.5, z = -17 - alea() * 10, w = 1.5 + alea() * .7, h = 2.2 + alea() * 1.6, p = new T.Shape(); p.moveTo(-w, 0); p.lineTo(w, 0); p.lineTo(w, h); p.lineTo(0, h + w * .95); p.lineTo(-w, h); p.closePath(); add(extr(p, 3, 0), loin, x, 0, z, s, false);
    for (const a of [-.5, .5]) for (const b of [.35, .72]) add(new T.PlaneGeometry(.42, .55), alea() > .55 ? lueur : eteinte, x + a * w, h * b, z + 3.02, s, false); }

  /* lumières */
  const amb = new T.HemisphereLight('#a9bdff', '#26408f', 1.7), clef = new T.DirectionalLight('#c9d6ff', 1.5); clef.position.set(-6, 8, 9); clef.castShadow = true; clef.shadow.mapSize.set(1024, 1024); clef.shadow.bias = -.0006; clef.shadow.normalBias = .03; Object.assign(clef.shadow.camera, {left: -8, right: 8, top: 8, bottom: -5, far: 30}); s.add(amb, clef);
  const spot = new T.SpotLight('#ffc56e', 0, 26, .62, .5, 1.2); spot.position.set(0, 2.5, -1.0); spot.target.position.set(.1, -.4, 4.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.002; s.add(spot, spot.target);
  const haut = new T.PointLight('#ffd38a', 0, 14, 1.4); haut.position.set(0, 5.2, 1.6); s.add(haut);
  const rc = document.createElement('canvas'); rc.width = rc.height = 128; { const c = rc.getContext('2d'), d = c.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,222,150,.9)'); d.addColorStop(.35, 'rgba(255,208,125,.28)'); d.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = d; c.fillRect(0, 0, 128, 128); }
  const ht = new T.CanvasTexture(rc), halo = (w, h, x, y, z) => { const e = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: ht, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false})); e.position.set(x, y, z); s.add(e); return e; };
  const hp = halo(4.6, 5.4, 0, 1.15, .3), hl = halo(11, 8.5, 0, 4.7, -.4);

  /* les cinq rayons, de gauche à droite */
  const R = ['M2.05191 15.7715H6.36947C8.72061 15.7715 11.2855 16.5205 11.2855 17.4776C11.2855 18.4347 8.54962 19.1837 6.36947 19.1837H2.00916C0.89771 19.1837 0 18.4347 0 17.4776C0.0427481 16.5621 0.940459 15.7715 2.05191 15.7715Z',
    'M8.12212 5.40922L11.2 8.40531C12.8672 10.0282 14.1069 12.3169 13.4229 13.0243C12.7389 13.6901 10.2168 12.3585 8.67784 10.8604L5.59998 7.86435C4.83051 7.11532 4.74502 5.95018 5.42899 5.28438C6.15571 4.57696 7.3099 4.66019 8.12212 5.40922Z',
    'M16.6718 1.95579V6.20026C16.6718 8.48894 17.4412 10.9857 18.4244 10.9857C19.4076 10.9857 20.1771 8.32249 20.1771 6.20026V1.95579C20.1771 0.873861 19.4076 0 18.4244 0C17.4412 0 16.6718 0.873861 16.6718 1.95579Z',
    'M29.0688 5.40922L25.9909 8.40531C24.3237 10.0282 23.084 12.3169 23.768 13.0243C24.452 13.6901 26.9741 12.3585 28.513 10.8604L31.5909 7.86435C32.3604 7.11532 32.4458 5.95018 31.7619 5.28438C31.0352 4.57696 29.8382 4.66019 29.0688 5.40922Z',
    'M35.0962 15.7715H30.7359C28.3847 15.7715 25.8198 16.5205 25.8198 17.4776C25.8198 18.4347 28.5557 19.1837 30.7359 19.1837H35.0962C36.2076 19.1837 37.1053 18.4347 37.1053 17.4776C37.1053 16.5621 36.2076 15.7715 35.0962 15.7715Z'];
  const bout = [[0, 17.5], [5, 4.9], [18.5, 0], [32.1, 4.9], [37.1, 17.5]].map(([x, y]) => new T.Vector3(X(x), Y(y), .2));
  const rayons = R.map(d => { const o = new T.Group(); o.position.set(0, 4.1, .16); s.add(o); const m = new T.MeshStandardMaterial({color: '#ffd68a', emissive: '#ffbe55', emissiveIntensity: .62, roughness: .5}), e = new T.Mesh(extr(forme(d), .12), m); e.position.y = -4.1; o.add(e); return o; });

  let port = false, dist = 1, cur = prog(), raf = 0, mx = 0, my = 0, tx = 0, ty = 0, w = 1, h = 1; const v = new T.Vector3(), A = new T.Color('#2b47a0'), B = new T.Color('#8f9fdc');
  const rend = () => {
    const p = calme ? .5 : cur, o = sm(.16, .64, p), aube = sm(.3, .74, p), logo = sm(.63, .75, p), z = sm(.85, 1, p);
    cu.t.value = aube * .8; s.fog.color.copy(A).lerp(B, aube * .7); etoiles.material.opacity = 1 - sm(.3, .62, p);
    g.rotation.y = -mix(.03, 1.98, o); spot.intensity = mix(6, 150, o) * (1 - z * .6); hp.material.opacity = mix(.08, .24, o) * (1 - z);
    vitre.color.set('#0f1d4c').lerp(chaud.color, sm(.2, .4, p)); amb.intensity = mix(1.35, 2.3, aube); clef.intensity = mix(1.1, 2.1, aube);
    facM.emissiveIntensity = logo * .85; haut.intensity = logo * 5; hl.material.opacity = logo * .3 * (1 - z);
    rayons.forEach((e, i) => { const t = cl((p - .655 - i * .018) / .05), k = t <= 0 ? .0001 : 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); e.visible = t > 0; e.scale.setScalar(k); });
    const a = sm(0, .56, p), c = sm(.54, .7, p); tx += (mx - tx) * .08; ty += (my - ty) * .08;
    const px = mix(mix(-5, -1.5, a), 0, c), py = mix(mix(1.05, 1.5, a), 3.1, c), pz = mix(mix(9.4, port ? 9.6 : 8.6, a), 15.8, c) * dist;
    cam.position.set(mix(px + tx * .5 * (1 - z), 0, z), mix(py - ty * .25 * (1 - z), 1.15, z), mix(pz, -.55, z));
    cam.lookAt(0, mix(mix(2.05, 3.15, c), 1.15, z), mix(0, -4, z));
    const dx = (port ? 0 : -.2) * (1 - c), dy = port ? .17 * (1 - z) : .07 * c * (1 - z);
    cam.setViewOffset(w, h, dx * w, dy * h, w, h); cam.updateMatrixWorld(); r.render(s, cam);
    if (!port && p > .64 && p < .9) labels.forEach((l, i) => { v.copy(bout[i]).project(cam); l.style.transform = `translate(${(v.x * .5 + .5) * w}px,${(-v.y * .5 + .5) * h}px)`; });
  };
  const tick = () => { raf = 0; const t = prog(); cur += (t - cur) * .14; if (Math.abs(t - cur) < .0004) cur = t; ui(cur); if (scn.getBoundingClientRect().bottom > 0) rend(); if (cur !== t || Math.abs(mx - tx) + Math.abs(my - ty) > .004) gl(); };
  gl = () => { if (!raf) raf = requestAnimationFrame(tick); };
  new ResizeObserver(() => { w = scn.clientWidth; h = scn.clientHeight; const a = w / h; port = a < .95; dist = port ? Math.max(1.3, .7 / a) : a < 1.45 ? 1.18 : 1; r.setSize(w, h, false); cam.aspect = a; cam.updateProjectionMatrix(); sec.classList.toggle('port', port); rend(); }).observe(scn);
  if (matchMedia('(hover:hover)').matches && !calme) scn.addEventListener('pointermove', e => { mx = e.clientX / w * 2 - 1; my = e.clientY / h * 2 - 1; gl(); });
} catch (e) { console.error(e); sec.classList.add('nogl'); }
addEventListener('scroll', () => gl(), {passive: true}); ui(prog()); gl();
})();
