/* Accueil « vert » — composition en calques tirés de la référence, ouverture chorégraphiée,
   parallaxe, transition au défilement et badge 3D physique (cordon, mousqueton chromé, porte-badge en plastique).
   Le défilement est piloté par gallery.js (Accueil.scroll(u)) ; sans galerie 3D, l’accueil reste une section statique. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const s5 = x => (x = clamp(x), x * x * x * (x * (x * 6 - 15) + 10));
const range = (u, a, b) => clamp((u - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
const op = $('.opening'); if (!op) return;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const T = window.THREE;
const el = {
 fond: $('.fond'), lum: $('.fond .lum'), nuit: $('.fond .nuit'), nom: $('.nom'), m1: $('.nom .m1'), m2: $('.nom .m2'), letters: $$('.nom i'),
 ec: $('.ecriture'), trace: $('.ecriture .trace'), compo: $('.compo'), bureau: $('.bureau'), personne: $('.personne'), sil: $('.personne .sil'),
 pInt: $('.personne .int'), bInt: $('.bureau .int'), aura: $('.aura'), canvas: $('#badge'), cv: $('.badgecv'), b2: $('.badge2d'), nav: $('nav.top'), hint: $('.hint')
};
const parEls = {nom: $$('.nom .par'), personne: $('.personne .par'), bureau: $('.bureau .par')};
// repère de la référence (1672 × 941) : positions mesurées sur l’image
const REF = {w: 1672, h: 941, torse: 880, ceinture: 715, tete: 23, cordon: 1432, porteHaut: 357, porteBas: 877, porteL: 293};

/* ---------- mise en page ---------- */
let W = 1, H = 1, mob = false, geo = {}, u0 = 0;
function layout() {
 W = op.clientWidth; H = op.clientHeight; mob = W < 700 || W / H <= .85;
 // nom monumental : taille calculée pour occuper la largeur (une ligne) ou deux lignes en portrait
 el.nom.style.setProperty('--nom-fs', '100px');
 const w1 = el.m1.getBoundingClientRect().width, w2 = el.m2.getBoundingClientRect().width;
 let fs = mob ? 100 * W * .9 / Math.max(w1, w2) : 100 * W * .946 / (w1 + w2 + 20);
 if (!mob) fs = Math.min(fs, H * .36);
 el.nom.style.setProperty('--nom-fs', fs.toFixed(2) + 'px');
 const navB = mob ? 58 : 60;
 el.nom.style.setProperty('--nom-top', Math.max(navB, H * (mob ? .085 : .066)).toFixed(1) + 'px');
 // boîte de composition (portrait + bureau), mêmes règles que la feuille de style
 const cw = mob ? W / .44 : Math.max(W, H * REF.w / REF.h), ch = cw * REF.h / REF.w;
 const cx = mob ? W / 2 - (REF.torse / REF.w - .5) * cw : W / 2; // en portrait, le torse est centré
 if (mob) el.compo.style.setProperty('--compo-x', cx.toFixed(1) + 'px'); else el.compo.style.removeProperty('--compo-x');
 const k = cw / REF.w, left = cx - cw / 2, top = H - ch;
 geo = {k, left, top, cw, ch};
 // écriture : posée sur le bas des lettres de gauche, comme sur la référence
 const r1 = el.m1.getBoundingClientRect(), r2 = el.m2.getBoundingClientRect(), capTop = r1.top - op.getBoundingClientRect().top + fs * .075, capH = fs * .72;
 if (!mob) { const nw = r2.right - r1.left; el.ec.style.setProperty('--ec-x', (r1.left + nw * .016).toFixed(1) + 'px'); el.ec.style.setProperty('--ec-w', (nw * .272).toFixed(1) + 'px'); el.ec.style.setProperty('--ec-y', (capTop + capH * .71).toFixed(1) + 'px'); }
 else { el.ec.style.setProperty('--ec-x', (W * .06).toFixed(1) + 'px'); el.ec.style.setProperty('--ec-w', (W * .62).toFixed(1) + 'px'); el.ec.style.setProperty('--ec-y', (r2.bottom - op.getBoundingClientRect().top - fs * .22).toFixed(1) + 'px'); }
 // portrait : cadrage final de la transition (tête vers 8 % de la hauteur, ceinture en bas d’écran)
 const ph = (REF.h - REF.tete) * k, pTop = top + REF.tete * k, pcx = left + (505 + 759 / 2) * k, torse = left + REF.torse * k;
 const headF = mob ? .13 : .08, zk = (1 - headF) * H / ((REF.ceinture - REF.tete) * k);
 geo.zoom = {k: Math.max(1, zk), ty: headF * H - pTop, tx: W / 2 - pcx - (torse - pcx) * Math.max(1, zk)};
 // badge : point d’attache du cordon et taille du porte-badge
 const hp = mob ? Math.min(H * .24, W * .5) : (REF.porteBas - REF.porteHaut) * k;
 const s = hp / (REF.porteBas - REF.porteHaut);           // pixels écran par pixel de référence
 const ax = mob ? W * .8 : Math.min(left + REF.cordon * k, W - 96 - REF.porteL * s / 2);
 const hangY = mob ? Math.max(H * .3, navB + 140) : Math.min(REF.porteHaut * k, H - 92 - (REF.porteBas - REF.porteHaut) * s); // haut du porte-badge au repos
 geo.badge = {s, ax, hangY};
 if (el.b2) { el.b2.style.setProperty('--b2x', (ax - REF.porteL * s / 2).toFixed(1) + 'px'); el.b2.style.setProperty('--b2w', (REF.porteL * s).toFixed(1) + 'px'); el.b2.style.setProperty('--b2c', (hangY - 70 * s).toFixed(1) + 'px'); }
 if (badge) badge.layout();
 scroll(u0, true);
}

/* ---------- transition au défilement (u : unités de hauteur d’écran, cf. gallery.js) ---------- */
const last = {};
function set(node, key, prop, val) { if (last[key] !== val) { last[key] = val; node.style[prop] = val; } }
function scroll(u, force) {
 u0 = u; if (force) for (const k in last) delete last[k];
 const split = s5(range(u, .02, .5));
 set(el.m1, 'm1t', 'transform', `translate3d(${(-split * W * .6).toFixed(1)}px,${(-split * H * .03).toFixed(1)}px,0)`);
 set(el.m2, 'm2t', 'transform', `translate3d(${(split * W * .6).toFixed(1)}px,${(-split * H * .03).toFixed(1)}px,0)`);
 const no = (1 - s5(range(u, .1, .46))).toFixed(3); set(el.m1, 'm1o', 'opacity', no); set(el.m2, 'm2o', 'opacity', no);
 const e = s5(range(u, 0, .3));
 set(el.ec, 'ect', 'transform', `translate3d(${(-e * W * .3).toFixed(1)}px,0,0) rotate(${(-e * 6).toFixed(2)}deg)`); set(el.ec, 'eco', 'opacity', (1 - e).toFixed(3));
 // le bureau et ses accessoires quittent le cadre par la gauche
 const d = s5(range(u, 0, .48));
 set(el.bureau, 'bt', 'transform', `translate3d(${(-d * W * .62).toFixed(1)}px,${(d * H * .05).toFixed(1)}px,0) rotate(${(-d * 5).toFixed(2)}deg)`);
 set(el.bureau, 'bo', 'opacity', (1 - s5(range(u, .26, .5))).toFixed(3));
 // la caméra se rapproche : le portrait grandit jusqu’au cadrage du personnage vu de dos
 const z = s5(range(u, .04, .95)), Z = geo.zoom || {k: 1, tx: 0, ty: 0};
 set(el.personne, 'pt', 'transform', `translate3d(${(Z.tx * z).toFixed(1)}px,${(Z.ty * z).toFixed(1)}px,0) scale(${mix(1, Z.k, z).toFixed(4)})`);
 set(el.personne, 'po', 'opacity', (1 - s5(range(u, .9, 1.12))).toFixed(3));
 set(el.sil, 'so', 'opacity', (s5(range(u, .4, .86)) * .97).toFixed(3));
 set(el.aura, 'ao', 'opacity', (s5(range(u, .5, .88)) * (1 - s5(range(u, .95, 1.15)))).toFixed(3));
 // la lumière baisse : le vert bascule dans la nuit de la galerie, puis s’efface sur la scène 3D
 set(el.lum, 'lo', 'opacity', (1 - s5(range(u, .08, .6))).toFixed(3));
 set(el.nuit, 'no', 'opacity', s5(range(u, .2, .78)).toFixed(3));
 set(el.fond, 'fo', 'opacity', (1 - s5(range(u, .86, 1.12))).toFixed(3));
 if (badge) badge.rise(s5(range(u, 0, .42)));
 else if (el.b2) set(el.b2, 'b2t', 'transform', `translate3d(0,${(-s5(range(u, 0, .42)) * (geo.badge ? geo.badge.hangY + 600 : H)).toFixed(1)}px,0)`);
 if (u > .05 && (tx || ty)) parallaxTarget(0, 0);
}

/* ---------- parallaxe au pointeur : plans décalés, amortis ---------- */
let mx = 0, my = 0, tx = 0, ty = 0, praf = 0;
function parallaxTarget(x, y) { tx = x; ty = y; if (!praf) praf = requestAnimationFrame(parallax); }
function parallax() {
 praf = 0; mx += (tx - mx) * .08; my += (ty - my) * .08;
 const f = (n, dx, dy) => n && (n.style.transform = `translate3d(${(mx * dx).toFixed(2)}px,${(my * dy).toFixed(2)}px,0)`);
 parEls.nom.forEach(n => f(n, -7, -4)); f(parEls.personne, -13, -6); f(parEls.bureau, -24, -8);
 el.lum.style.transform = `translate3d(${(mx * 26).toFixed(1)}px,${(my * 14).toFixed(1)}px,0)`;
 if (Math.abs(tx - mx) + Math.abs(ty - my) > .002) praf = requestAnimationFrame(parallax);
}
if (!reduce) addEventListener('pointermove', e => {
 if (e.pointerType !== 'mouse' || u0 > .05 || scrollY > H) return;
 parallaxTarget(e.clientX / W * 2 - 1, e.clientY / H * 2 - 1);
 if (badge) badge.pointer(e.clientX, e.clientY - op.getBoundingClientRect().top);
}, {passive: true});

/* ---------- ouverture chorégraphiée (0 → 2,8 s), on peut défiler à tout moment ---------- */
function intro() {
 const root = document.documentElement;
 if (!root.classList.contains('intro')) { if (badge) badge.drop(0, true); return; }
 const A = (n, k, o) => n && n.animate(k, Object.assign({fill: 'backwards', easing: 'cubic-bezier(.2,.7,.1,1)'}, o));
 A(el.fond, [{opacity: 0}, {opacity: 1}], {duration: 650, easing: 'ease-out'});
 A(el.lum, [{opacity: 0, transform: 'scale(1.18)'}, {opacity: 1, transform: 'none'}], {duration: 1300, delay: 80});
 A(el.nav, [{opacity: 0, transform: 'translateY(-10px)'}, {opacity: 1, transform: 'none'}], {duration: 700, delay: 250});
 // nom : lettre par lettre, chaque lettre monte derrière le masque de sa ligne
 el.letters.forEach((n, i) => A(n, [{transform: 'translateY(108%)'}, {transform: 'none'}], {duration: 620, delay: 300 + i * 38, easing: 'cubic-bezier(.16,1,.3,1)'}));
 // portrait et bureau : entrée en profondeur (de l’arrière vers leur place)
 A(el.pInt, [{opacity: 0, transform: 'translate3d(0,5%,0) scale(.93)'}, {opacity: 1, transform: 'none'}], {duration: 900, delay: 600, easing: 'cubic-bezier(.16,1,.3,1)'});
 A(el.bInt, [{opacity: 0, transform: 'translate3d(-7%,4%,0) scale(.95)'}, {opacity: 1, transform: 'none'}], {duration: 850, delay: 650, easing: 'cubic-bezier(.16,1,.3,1)'});
 // écriture tracée en direct : un masque incliné parcourt les mots de gauche à droite
 A(el.trace, [{clipPath: 'polygon(0 0,0% 0,-14% 100%,0 100%)', opacity: 1}, {clipPath: 'polygon(0 0,62% 0,48% 100%,0 100%)', offset: .62}, {clipPath: 'polygon(0 0,118% 0,104% 100%,0 100%)', opacity: 1}], {duration: 1000, delay: 1000, easing: 'cubic-bezier(.45,.05,.55,.95)'});
 A(el.hint, [{opacity: 0}, {opacity: 1}], {duration: 600, delay: 2300});
 if (badge) badge.drop(1150); else if (el.b2) A(el.b2, [
  {opacity: 1, transform: 'translate3d(0,-115%,0) rotate(-7deg)'}, {transform: 'translate3d(0,4%,0) rotate(4deg)', offset: .32, easing: 'ease-in-out'},
  {transform: 'translate3d(0,-2%,0) rotate(-2.6deg)', offset: .52}, {transform: 'translate3d(0,.6%,0) rotate(1.4deg)', offset: .72}, {transform: 'none', opacity: 1}], {duration: 1500, delay: 1300, easing: 'cubic-bezier(.3,.6,.4,1)'});
 root.classList.remove('intro');
}

/* ---------- badge 3D : cordon (chaîne de Verlet), mousqueton et porte-badge (pendule rigide) ---------- */
let badge = null;
function webgl() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
const lite = reduce || !T || !webgl() || (navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
if (!lite) try { badge = makeBadge(); op.classList.add('badge3d'); } catch (e) { console.warn('Badge 3D indisponible', e); badge = null; }

function makeBadge() {
 const r = new T.WebGLRenderer({canvas: el.canvas, alpha: true, antialias: true, powerPreference: 'high-performance'});
 r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
 r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0x000000, 0);
 // pas de vérification synchrone des shaders en production (elle bloque le fil principal en attendant le GPU) ; ?debug la rétablit
 r.debug.checkShaderErrors = /[?&]debug/.test(location.search);
 const scene = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 400);
 // studio d’éclairage vert pour les reflets du plastique et du chrome (environnement pré-filtré)
 const env = new T.Scene();
 env.add(new T.Mesh(new T.BoxGeometry(40, 24, 40), new T.MeshBasicMaterial({color: new T.Color(0x7f948d), side: T.BackSide})));
 const panel = (w, h, pos, rot, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide})); m.position.set(...pos); m.rotation.set(...rot); env.add(m); };
 panel(16, 5, [0, 11.5, 2], [Math.PI / 2, 0, 0], 0xffffff, 4);          // plafond lumineux
 panel(40, 3, [0, 4, -19.5], [0, 0, 0], 0xe8fff6, 2.4);                 // bande claire derrière : reflet sur les tranches
 panel(4, 14, [-19.5, 3, 6], [0, Math.PI / 2, 0], 0xf2fff8, 2.6);       // boîte à lumière à gauche
 panel(3, 10, [19.5, 1, -2], [0, -Math.PI / 2, 0], 0xc8efe2, 1.5);     // contre-jour à droite
 panel(30, 8, [0, -8, 18], [-.6, 0, 0], 0x9fd8c6, 1.1);                 // sol menthe devant
 panel(6, 2, [-6, 6, 19.5], [0, Math.PI, 0], 0xffffff, 2.2);            // réflecteur frontal
 const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(env, .02).texture; pm.dispose();
 const key = new T.DirectionalLight(0xfff6ee, 2.1); key.position.set(-6, 9, 12); key.castShadow = true;
 key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
 scene.add(key, key.target, new T.HemisphereLight(0xe9fff7, 0x0e3a2c, .5));
 const catcher = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({color: 0x00261b, opacity: .3}));
 catcher.receiveShadow = true; scene.add(catcher);

 const loader = new T.TextureLoader(), tex = src => { const t = loader.load(src, () => kick()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
 // textures : sangle tissée (dessinée), carte et verso
 const strapTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#efeff3'; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 3) { g.fillStyle = y % 6 ? 'rgba(150,152,165,.16)' : 'rgba(255,255,255,.5)'; g.fillRect(0, y, 64, 1.4); }
  for (let x = 0; x < 64; x += 2) { g.fillStyle = 'rgba(120,122,135,' + (.04 + (x % 4 ? .03 : 0)) + ')'; g.fillRect(x, 0, 1, 256); }
  g.fillStyle = 'rgba(110,112,125,.22)'; g.fillRect(3, 0, 2, 256); g.fillRect(59, 0, 2, 256); // lisières cousues
  const t = new T.CanvasTexture(c); t.wrapS = T.ClampToEdgeWrapping; t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
 })();
 const strapNrm = (() => { // relief des côtes du tissage (carte de normales)
  const c = document.createElement('canvas'); c.width = 8; c.height = 64; const g = c.getContext('2d'), d = g.createImageData(8, 64);
  for (let y = 0; y < 64; y++) { const n = Math.cos(y / 64 * Math.PI * 2 * 21) * .55; for (let x = 0; x < 8; x++) { const i = (y * 8 + x) * 4; d.data[i] = 128; d.data[i + 1] = 128 + n * 110; d.data[i + 2] = 230; d.data[i + 3] = 255; } }
  g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
 })();
 const chrome = new T.MeshPhysicalMaterial({color: 0xf4f6f8, metalness: 1, roughness: .16, clearcoat: .6, clearcoatRoughness: .06, envMapIntensity: 2.3});
 const plastic = new T.MeshPhysicalMaterial({color: 0xffffff, metalness: 0, roughness: .04, transmission: 0, transparent: true, opacity: .24, clearcoat: 1, clearcoatRoughness: .03, ior: 1.5, specularIntensity: 1, envMapIntensity: 1.9, side: T.DoubleSide, depthWrite: false});
 const rim = new T.MeshPhysicalMaterial({color: 0xf6fffb, roughness: .08, transparent: true, opacity: .55, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false});
 const strapMat = new T.MeshStandardMaterial({map: strapTex, normalMap: strapNrm, normalScale: new T.Vector2(.6, .6), roughness: .88, metalness: 0, side: T.DoubleSide});
 const cardMat = new T.MeshStandardMaterial({map: tex('media/accueil/badge-carte.webp'), roughness: .62, metalness: 0});
 const backMat = new T.MeshStandardMaterial({map: tex('media/accueil/badge-verso.webp'), roughness: .7});

 // géométrie en pixels de référence (repère : haut du porte-badge, x centré), mise à l’échelle par le groupe
 const PW = 293, PHt = 520, TH = 7, RAD = 16;
 const rr = (w, h, rad, x0 = -w / 2, y0 = 0) => { const s = new T.Shape(); s.moveTo(x0 + rad, y0); s.lineTo(x0 + w - rad, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 - rad); s.lineTo(x0 + w, y0 - h + rad); s.quadraticCurveTo(x0 + w, y0 - h, x0 + w - rad, y0 - h); s.lineTo(x0 + rad, y0 - h); s.quadraticCurveTo(x0, y0 - h, x0, y0 - h + rad); s.lineTo(x0, y0 - rad); s.quadraticCurveTo(x0, y0, x0 + rad, y0); return s; };
 const holderShape = rr(PW, PHt, RAD);
 const hole = (cx, cy, rad) => { const p = new T.Path(); p.absarc(cx, cy, rad, 0, Math.PI * 2, true); return p; };
 holderShape.holes.push(hole(-86, -26, 10), hole(86, -26, 10));
 const slot = rr(64, 15, 7, -32, -17); holderShape.holes.push(new T.Path(slot.getPoints().reverse()));
 const holderGeo = new T.ExtrudeGeometry(holderShape, {depth: TH, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 2.2, bevelSegments: 3, curveSegments: 18});
 holderGeo.translate(0, 0, -TH / 2);
 // faces avant/arrière en plastique clair ; tranches et biseaux plus lumineux : l’épaisseur se lit (groupes 0 et 1 de l’extrusion)
 const holder = new T.Mesh(holderGeo, [plastic, rim]); holder.renderOrder = 3; holder.castShadow = true;
 const card = new T.Mesh(new T.PlaneGeometry(257, 428), cardMat); card.position.set(0, -75 - 214, .6); card.castShadow = true; card.renderOrder = 1;
 const back = new T.Mesh(new T.PlaneGeometry(257, 428), backMat); back.position.set(0, -75 - 214, -.6); back.rotation.y = Math.PI;
 const holderGrp = new T.Group(); holderGrp.add(card, back, holder);
 // mousqueton : anneau tournant, barillet, corps en goutte avec ouverture, anneau brisé passé dans la fente
 const claspGrp = new T.Group();
 const ringTop = new T.Mesh(new T.TorusGeometry(15, 3.4, 14, 40), chrome); ringTop.scale.set(1, 1.25, 1); ringTop.position.y = -18;
 const barrel = new T.Mesh(new T.CylinderGeometry(5.2, 5.2, 20, 20), chrome); barrel.position.y = -44;
 const body = (() => {
  const s = new T.Shape(); s.moveTo(-6, 0); s.bezierCurveTo(-8, -18, -26, -40, -24, -78); s.bezierCurveTo(-23, -108, 23, -108, 24, -78); s.bezierCurveTo(26, -40, 8, -18, 6, 0); s.lineTo(-6, 0);
  const h = new T.Path(); h.moveTo(-3, -22); h.bezierCurveTo(-14, -42, -15, -64, -13, -80); h.bezierCurveTo(-12, -96, 12, -96, 13, -80); h.bezierCurveTo(15, -64, 14, -42, 3, -22); h.lineTo(-3, -22); s.holes.push(h);
  const g = new T.ExtrudeGeometry(s, {depth: 5, bevelEnabled: true, bevelThickness: 2.6, bevelSize: 2.4, bevelSegments: 4, curveSegments: 24}); g.translate(0, 0, -2.5);
  const m = new T.Mesh(g, chrome); m.position.y = -54; return m;
 })();
 const gate = new T.Mesh(new T.BoxGeometry(5, 46, 7), chrome); gate.position.set(15, -112, 0); gate.rotation.z = -.32;
 const lever = new T.Mesh(new T.BoxGeometry(11, 6, 9), chrome); lever.position.set(-20, -96, 0);
 const split = new T.Mesh(new T.TorusGeometry(12, 2.6, 12, 32), chrome); split.rotation.y = Math.PI / 2; split.position.y = -176;
 claspGrp.add(ringTop, barrel, body, gate, lever, split);
 [ringTop, barrel, body, gate, lever, split].forEach(m => { m.castShadow = true; });
 const CLASP = 188; // longueur du mousqueton (pixels de référence), de la boucle de la sangle à la fente du badge
 const crimp = new T.Mesh(new T.BoxGeometry(60, 22, 9), chrome); crimp.castShadow = true;
 // sangle : ruban recalculé à chaque image le long de la chaîne
 const N = 14, strapW = 52;
 const sPos = new Float32Array((N + 1) * 2 * 3), sUv = new Float32Array((N + 1) * 2 * 2), sIdx = [];
 for (let i = 0; i < N; i++) { const a = i * 2; sIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
 const sGeo = new T.BufferGeometry(); sGeo.setAttribute('position', new T.BufferAttribute(sPos, 3)); sGeo.setAttribute('uv', new T.BufferAttribute(sUv, 2)); sGeo.setIndex(sIdx);
 const strap = new T.Mesh(sGeo, strapMat); strap.castShadow = true; strap.frustumCulled = false;
 const world = new T.Group(); world.add(strap, crimp, claspGrp, holderGrp); scene.add(world);

 /* physique (unités : pixels écran ; y vers le bas, z vers l’écran) */
 const P = [], n = N + 3; // 0..N : sangle ; N+1 : bas du mousqueton ; N+2 : centre du porte-badge
 for (let i = 0; i < n; i++) P.push({x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, w: i === 0 ? 0 : i <= N ? 6 : i === N + 1 ? 2 : .55});
 let L = [], s = 1, ax = 0, ay = -40, rise = 0, riseNow = 0, twist = 0, twistV = 0, twistT = 0;
 let falling = false, grab = null, running = false, lastT = 0, acc = 0, quietFor = 0, state = 'attente', visible = true, hover = {x: 0, y: 0, vx: 0, vy: 0, t: 0};
 const STEP = 1 / 120, G = 4200; // gravité en px/s² : la chute dure environ 0,6 s
 function lengths() {
  const g = geo.badge; s = g.s; ax = g.ax;
  const strapLen = (g.hangY - (REF.porteHaut - 195) * s) - ay;      // de l’attache (au-dessus de l’écran) à la boucle
  L = []; for (let i = 0; i < N; i++) L.push(strapLen / N);
  L.push(CLASP * s); L.push((PHt / 2 - 20) * s);                    // mousqueton ; fente → centre du porte-badge
 }
 function rest(off = 0, dx = 0) { // positions d’équilibre (cordon vertical)
  let y = ay + riseNow;
  P.forEach((p, i) => { if (i > 0) y += L[i - 1]; p.x = p.px = ax + (i > N ? dx : 0); p.y = p.py = y + off; p.z = p.pz = 0; });
  P[0].y = P[0].py = ay + riseNow;
 }
 function layoutB() {
  const dpr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(dpr); r.setSize(W, H, false);
  cam.aspect = W / H; cam.fov = 20; cam.position.set(0, 0, (H / 2) / Math.tan(cam.fov * Math.PI / 360)); cam.near = cam.position.z * .2; cam.far = cam.position.z * 3; cam.updateProjectionMatrix();
  catcher.position.z = -95 * (geo.badge.s || 1) * 1.6; catcher.scale.set(W * 3, H * 3, 1);
  const sc = key.shadow.camera, ext = Math.max(W, H) * .8; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = cam.position.z * 4; sc.updateProjectionMatrix();
  key.position.set(-W * .35, H * .9, cam.position.z * .9); key.target.position.set(0, 0, 0);
  lengths(); if (state === 'vivant') { rest(); r.render(scene, cam); kick(); } else r.clear();
 }
 const sx = x => x - W / 2, sy = y => H / 2 - y; // écran → monde (le plan z = 0 est à l’échelle 1 px)
 function constrain(a, b, len, stiff) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6, w = a.w + b.w; if (!w) return;
  const k = (d - len) / d / w * stiff; a.x += dx * k * a.w; a.y += dy * k * a.w; a.z += dz * k * a.w; b.x -= dx * k * b.w; b.y -= dy * k * b.w; b.z -= dz * k * b.w;
 }
 function step(dt) {
  riseNow += (rise - riseNow) * (1 - Math.exp(-dt * 10));
  const anchorY = ay - riseNow * (geo.badge.hangY + PHt * s + 260);
  if (falling) { // tout le cordon tombe d’un bloc ; l’attache est rattrapée à sa place : le cordon se tend, rebondit, se balance
   const a = P[0], vy = a.y - a.py; a.py = a.y; a.y += vy + G * dt * dt; a.x += (ax - a.x) * .02; a.px = a.x;
   if (a.y >= anchorY) { a.y = a.py = anchorY; falling = false; }
  } else { P[0].x = P[0].px = ax; P[0].y = P[0].py = anchorY; P[0].z = P[0].pz = 0; } // attache fixe : sa position précédente suit, sinon l’énergie résiduelle empêche le repos
  for (let i = 1; i < n; i++) {
   const p = P[i]; if (grab && i === N + 2) continue;
   const damp = falling ? .9995 : i === N + 2 ? .988 : .982, vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp, vz = (p.z - p.pz) * (i === N + 2 ? .95 : .97);
   p.px = p.x; p.py = p.y; p.pz = p.z; p.x += vx; p.y += vy + G * dt * dt; p.z += vz;
  }
  if (hover.t > 0) { const b = P[N + 2]; b.x += hover.vx * dt * .1; b.z += Math.abs(hover.vx) * dt * .01; hover.t -= dt; }
  if (grab) { const b = P[N + 2]; b.px = b.x; b.py = b.y; b.x += (grab.x - b.x) * .35; b.y += (grab.y - b.y) * .35; b.z += (24 - b.z) * .2; }
  for (let it = 0; it < 14; it++) {
   for (let i = 0; i < N; i++) constrain(P[i], P[i + 1], L[i], .55); // sangle élastique : elle s’étire au choc et renvoie le badge
   constrain(P[N], P[N + 1], L[N], 1); constrain(P[N + 1], P[N + 2], L[N + 1], 1);
   for (let i = 1; i < n; i++) if (P[i].z < -40 * s) P[i].z = -40 * s; // le badge ne passe pas derrière le mur
  }
  // rotation propre du porte-badge autour de son axe : ressort amorti, attiré vers le curseur
  twistV += (-(twist - twistT) * 38 - twistV * 3.2) * dt; twist += twistV * dt;
 }
 const v3 = (p, out) => out.set(sx(p.x), sy(p.y), p.z);
 const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), up = new T.Vector3(), side = new T.Vector3(), nrm = new T.Vector3(), q = new T.Quaternion(), m4 = new T.Matrix4();
 function orient(obj, top, bottom, tw) { // l’objet pend de top vers bottom, face à la caméra, tourné de tw
  up.subVectors(top, bottom).normalize(); side.set(1, 0, 0).applyAxisAngle(up, 0);
  nrm.set(0, 0, 1).addScaledVector(up, -up.z).normalize(); side.crossVectors(up, nrm).normalize(); nrm.crossVectors(side, up).normalize();
  m4.makeBasis(side, up, nrm); q.setFromRotationMatrix(m4); obj.quaternion.copy(q);
  if (tw) obj.rotateY(tw);
  obj.position.copy(top);
 }
 function sync() {
  world.scale.set(1, 1, 1);
  // sangle
  for (let i = 0; i <= N; i++) {
   v3(P[i], A); const j = Math.min(N, i + 1), h = Math.max(0, i - 1); v3(P[j], B); v3(P[h], C);
   up.subVectors(C, B).normalize(); side.set(up.y, -up.x, 0).normalize().multiplyScalar(strapW * s / 2);
   const tw = i / N * twist * .35; side.applyAxisAngle(up, tw);
   sPos.set([A.x - side.x, A.y - side.y, A.z - side.z, A.x + side.x, A.y + side.y, A.z + side.z], i * 6);
   const v = (P[i].y - P[0].y) / (strapW * s) * .9; sUv.set([0, v, 1, v], i * 4);
  }
  sGeo.attributes.position.needsUpdate = sGeo.attributes.uv.needsUpdate = true; sGeo.computeVertexNormals(); sGeo.computeBoundingSphere();
  // embout, mousqueton, porte-badge
  v3(P[N], A); v3(P[N + 1], B); v3(P[N + 2], C);
  orient(crimp, A, B, twist * .35); crimp.translateY(-6 * s); crimp.scale.setScalar(s);
  orient(claspGrp, A, B, twist * .6); claspGrp.scale.setScalar(s);
  claspGrp.scale.y = s * A.distanceTo(B) / (CLASP * s);
  // le porte-badge pend de la fente (bas du mousqueton) vers son centre
  orient(holderGrp, B, C, twist); holderGrp.translateY(17 * s); holderGrp.scale.setScalar(s);
 }
 // lien du CV posé sur la carte (boîte englobante projetée)
 const corners = [[-PW / 2, 0], [PW / 2, 0], [-PW / 2, -PHt], [PW / 2, -PHt]].map(([x, y]) => new T.Vector3(x, y, 0));
 const tmpV = new T.Vector3();
 function linkBox() {
  holderGrp.updateMatrixWorld(true); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  corners.forEach(c => { tmpV.copy(c).applyMatrix4(holderGrp.matrixWorld).project(cam); const X = (tmpV.x + 1) / 2 * W, Y = (1 - tmpV.y) / 2 * H; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); });
  const st = el.cv.style; st.setProperty('--bx', x0.toFixed(1) + 'px'); st.setProperty('--by', y0.toFixed(1) + 'px'); st.setProperty('--bw', (x1 - x0).toFixed(1) + 'px'); st.setProperty('--bh', (y1 - y0).toFixed(1) + 'px');
 }
 function energy() { let e = 0; P.forEach(p => { e += (p.x - p.px) ** 2 + (p.y - p.py) ** 2 + (p.z - p.pz) ** 2; }); return e + twistV * twistV * 40 + Math.abs(rise - riseNow) * 100; }
 function kick() { if (!running && visible && state === 'vivant') { running = true; lastT = performance.now(); requestAnimationFrame(tick); } }
 function tick(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now; acc += dt;
  while (acc >= STEP) { step(STEP); acc -= STEP; }
  sync(); r.render(scene, cam); linkBox();
  const e = energy(); quietFor = e < .02 && !grab && hover.t <= 0 ? quietFor + dt : 0;
  // au repos, ou masqué par une fiche projet : la boucle s’arrête (elle reprend au prochain geste)
  if (quietFor < .4 && visible && !document.documentElement.classList.contains('reading')) requestAnimationFrame(tick); else running = false;
 }
 function release() { // chute : l’ensemble (cordon tendu) part d’au-dessus de l’écran, légèrement incliné, et tombe d’un bloc
  rest(); const lift = P[N + 2].y + PHt * s * .55 + 30;     // tout le badge hors champ
  P.forEach((p, i) => { p.y -= lift; p.x += i / (n - 1) * 34 * s - 12 * s; p.px = p.x; p.py = p.y; });
  falling = true; twist = .35; twistV = 0; acc = 0; lastT = performance.now();
 }
 // saisie à la souris ou au doigt : le centre du porte-badge suit le pointeur, relâché il retombe et se balance
 let down = null, dragged = false;
 el.cv.addEventListener('pointerdown', e => {
  if (e.button > 0) return; down = {x: e.clientX, y: e.clientY}; dragged = false;
  el.cv.setPointerCapture(e.pointerId); el.cv.classList.add('tient');
  const top = op.getBoundingClientRect().top; grab = {x: e.clientX, y: e.clientY - top}; P[N + 2].w = 0; kick();
 });
 el.cv.addEventListener('pointermove', e => {
  if (!down) return; const top = op.getBoundingClientRect().top;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) dragged = true;
  grab.x = e.clientX; grab.y = e.clientY - top; twistT = clamp((e.clientX - down.x) / 300, -.6, .6); kick();
 });
 const up_ = e => { if (!down) return; down = null; grab = null; P[N + 2].w = .55; twistT = 0; el.cv.classList.remove('tient'); kick(); };
 el.cv.addEventListener('pointerup', up_); el.cv.addEventListener('pointercancel', up_);
 el.cv.addEventListener('click', e => { if (dragged) { e.preventDefault(); dragged = false; } });
 el.cv.addEventListener('dragstart', e => e.preventDefault());
 // shaders compilés pendant l’intro, en parallèle, et non à la première image de l’animation
 if (r.compileAsync) r.compileAsync(scene, cam).catch(() => {});
 let lastP = null;
 return {
  layout: layoutB,
  etat: () => ({state, running, visible, s, ax, ay, L: L.map(v => +v.toFixed(1)), P: P.map(p => [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]), twist}),
  drop(delay = 0, instant) { // attente (rien n’est simulé) → chute après le délai → vivant
   lengths();
   if (instant) { rest(); twist = 0; state = 'vivant'; r.render(scene, cam); kick(); return; }
   setTimeout(() => { release(); state = 'vivant'; kick(); }, delay);
  },
  rise(v) { if (Math.abs(v - rise) < 1e-4) return; rise = v; const vis = v < .999; if (vis !== visible) { visible = vis; el.canvas.style.visibility = vis ? '' : 'hidden'; el.cv.style.visibility = vis ? '' : 'hidden'; } kick(); },
  pointer(x, y) { // le courant d’air du curseur : une poussée et une légère rotation vers lui quand il passe près du badge
   if (lastP) { const b = P[N + 2], d = Math.hypot(x - b.x, y - b.y); if (d < 260 * s + 120) { hover.vx = (x - lastP.x) * 60; hover.t = .12; twistT = clamp((x - b.x) / (W * .5), -.35, .35) * (1 - d / (260 * s + 120)); kick(); } }
   lastP = {x, y};
  }
 };
}

/* ---------- démarrage ---------- */
const ready = Promise.race([
 Promise.all([document.fonts ? document.fonts.load('900 100px Archivo') : 0, el.pInt.querySelector('img').decode ? el.pInt.querySelector('img').decode().catch(() => 0) : 0]),
 new Promise(r => setTimeout(r, 1400))]);
layout();
ready.then(() => { layout(); requestAnimationFrame(intro); });
let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
window.Accueil = {scroll, layout, get badge() { return badge; }};
})();
