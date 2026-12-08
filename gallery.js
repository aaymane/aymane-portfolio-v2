/* Portfolio d’Aymane Amri — traversée de l’accueil vers la galerie Three.js (l’accueil lui-même : accueil.js).
   Tout l’état visuel est une fonction pure de la position de défilement u (1 unité = 1 hauteur de scène) :
   le sens inverse rejoue exactement la même image. Aucun lissage par image sur le défilement natif ;
   seuls le pointeur (amortissement dépendant du temps), les sauts par boutons, la cadence des pas
   et le regard du visiteur 3D sont animés dans le temps — sa position, elle, reste fonction de u. */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const s5 = x => (x = clamp(x), x * x * x * (x * (x * 6 - 15) + 10));
const ss = x => (x = clamp(x), x * x * (3 - 2 * x));
const mix = (a, b, t) => a + (b - a) * t;
const range = (u, a, b) => clamp((u - a) / (b - a));
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const root = $('#museum'), stage = $('.room'), canvas = $('#scene'), progEl = $('.prog'), vigEl = $('.vig');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const T = window.THREE;
const capture = /[?&]capture/.test(location.search);

/* ---------- projets (ordre de gauche à droite dans l’abside) ---------- */
const PROJECTS = [
 {key: 'dalili', title: 'Dalili', kind: 'Web, SEO et design produit', status: 'Projet cofondé · depuis 2025', quote: 'Un site pour préparer ses études en France.', accent: '#b9b6ff', src: 'media/g0.jpg', tile: 0, col: [.681, .69, .874]},
 {key: 'aubepin', title: 'Campus de l’Aubépin', kind: 'Direction artistique et identité visuelle', status: 'Projet étudiant · 2025–2026', quote: 'Un signe commun pour douze établissements.', accent: '#eba684', src: 'cases/edition.jpg', tile: 18, col: [.642, .634, .608]},
 {key: 'liennum', title: 'LienNum', kind: 'Recherche UX et conception mobile', status: 'Projet étudiant · 2025–2026', quote: 'Accompagner les seniors dans les moments de doute.', accent: '#93dcbc', src: 'cases/lien.jpg', tile: 19, col: [.276, .477, .438]},
 {key: 'affiches', title: 'Toit à Moi', kind: 'Campagne d’affichage', status: 'Projet étudiant · assisté par IA', quote: 'Parler du retour au logement par une scène du quotidien.', accent: '#f2c7a2', src: 'media/g3.jpg', tile: 3, col: [.665, .564, .503]},
 {key: 'motion', title: 'Contretemps', kind: 'Exploration graphique et animation', status: 'Festival fictif · assisté par IA', quote: 'Faire sentir un rythme sur un écran silencieux.', accent: '#ff9469', src: 'media/g9.jpg', tile: 9, col: [.81, .271, .151]}
];
window.galleryProjects = PROJECTS;

/* ---------- atlas (outils/build_assets.py) ---------- */
const ATLAS = {cols: 8, cw: 512, ch: 341, tw: 496, th: 289, px: 8, py: 26, w: 4096, h: 2048};
const TILE_KEYS = ['g0','g1','g2','g3','g4','g5','g6','g7','g8','g9','g10','g11','g12','g13','g14','g15','g16','g17','edition','lien','sign','sign2','cards','desktop','social','denise','journey','book','patterns','versions','logo','symbol','color','grid','phones','map','m01','m02','m03','screensA','screensB'];
const TILE_COL = [[0.184,0.222,0.355],[0.645,0.785,0.737],[0.184,0.176,0.382],[0.665,0.564,0.503],[0.651,0.53,0.462],[0.301,0.246,0.219],[0.518,0.415,0.318],[0.747,0.652,0.588],[0.232,0.198,0.167],[0.809,0.271,0.151],[0.757,0.803,0.396],[0.267,0.125,0.146],[0.981,0.902,0.855],[0.646,0.336,0.258],[0.942,0.908,0.866],[0.68,0.7,0.818],[0.698,0.613,0.538],[0.756,0.572,0.571],[0.642,0.634,0.608],[0.276,0.477,0.437],[0.442,0.381,0.272],[0.501,0.417,0.309],[0.761,0.764,0.722],[0.311,0.387,0.332],[0.269,0.262,0.22],[0.912,0.787,0.658],[0.883,0.799,0.74],[0.773,0.742,0.688],[0.886,0.894,0.876],[0.844,0.821,0.791],[0.142,0.266,0.212],[0.364,0.434,0.388],[0.778,0.754,0.709],[0.937,0.94,0.933],[0.716,0.709,0.657],[0.799,0.787,0.731],[0.666,0.564,0.503],[0.651,0.53,0.462],[0.301,0.246,0.219],[0.635,0.741,0.709],[0.516,0.617,0.582]];
// familles visuellement proches : jamais voisines sur le mur
const FAMILY = {g3:'chaise',g16:'chaise',m01:'chaise',g6:'chaise',g4:'demenage',g7:'demenage',m02:'demenage',g5:'luxe',m03:'luxe',g8:'luxe',edition:'livre',book:'livre',g9:'disque',g10:'disque',g11:'disque',g17:'disque',g0:'dalili',g1:'dalili',g15:'dalili',sign:'totem',sign2:'totem',logo:'signe',symbol:'signe',journey:'carte',map:'carte',screensA:'ecrans',screensB:'ecrans',lien:'ecrans',grid:'grille',versions:'grille',color:'grille'};
const SKIP = new Set(['m01', 'm02', 'm03', 'g13']); // doublons exacts de g3/g4/g5 et second portrait : jamais sur le mur
const TILE_PROJECT = k => /^g(0|1|2|15)$/.test(k) ? 0 : /^(g(3|4|5|6|7|8|16)|m0\d)$/.test(k) ? 3 : /^g(9|10|11|17)$/.test(k) ? 4 : /^(lien|denise|journey|map|screens[AB])$/.test(k) ? 2 : /^g1[234]$/.test(k) ? -1 : 1;

/* ---------- monde (unités : environ un mètre) ---------- */
const IW = 3.3, IH = IW * 7 / 12, BORDER = .07, PW = IW + 2 * BORDER, PH = IH + 2 * BORDER;
const VR = 9.8, VYC = 3.0, PHI0 = -10.5 * Math.PI / 180, DPHI = 13.1 * Math.PI / 180, ROWS = 6;
const Z_IN = 22, NAVE_COLS = 12, STEP = 3.6, ZC = Z_IN - STEP * NAVE_COLS;           // ZC = -21.2
const APSE_N = [8, 9, 8, 7, 6, 5], PROJ_ROW = 1, PROJ_COLS = [2, 3, 4, 5, 6];
const Z_ARCH = 24.5, ARCH_W = 4.75, ARCH_H = 6.6, FRAME = .24, ARCH_DEPTH = 1.1;
const OUT_W = ARCH_W + 2 * FRAME, OUT_H = ARCH_H + FRAME;
const VISITOR = {x: 0, z: ZC + 5.6, h: 1.8, aspect: 358 / 1100};
const rowPhi = k => PHI0 + k * DPHI, rowY = k => VYC + VR * Math.sin(rowPhi(k)), rowR = k => VR * Math.cos(rowPhi(k));
const APSE_COLS = Math.PI * rowR(1) / STEP; // longueur de l’abside exprimée en colonnes de la nef

/* ---------- chronologie (u) ---------- */
const C = [4.1, 5.1, 6.1, 7.1, 8.1], END = 9.35, TRAVEL = [1.1, 3.85];
// accueil 0 → 1,1 (accueil.js) ; la scène 3D apparaît sous l’accueil à partir de SHOW, le personnage vu de dos prend le relais du portrait
const SHOW = .7, TOP = 1.78, WAIST = 1.0;

/* ---------- état ---------- */
let W = 1, H = 1, mobile = false, rootTop = 0, live = false, ready = false, paused = false, onScreen = true;
let raf = 0, last = 0, lastU = -1, dirty = true, uNow = 0;
let mx = 0, my = 0, pxs = 0, pys = 0;         // pointeur : cible / amorti
let jump = null;                                // saut animé par bouton
let renderer, scene, cam, wall, floor, visitor, mirror, shadow, entrance, jamb, focus = [], atlasTex, quality = 1, maxRatio = 1.5, ratio = 1;
let body = null, charMat = null, charMirMat = null, settle = false; // visiteur 3D (chargé après l’atlas)
const look = {yaw: 0, pitch: 0, init: false};
let startPose = null, poses = [], reading = [], hidden = new Set();
let VS = null, inPts = null, inCurve = null, inLen = 1; // trajet d’entrée : du parvis, à travers l’arche, jusqu’au centre de l’abside

/* ---------- DOM ---------- */
const opening = $('.opening'), stepsBox = $('.steps');
const caption = $('.caption'), hint = $('.hint'), steps = $$('.steps button');

/* ---------- préparation ---------- */
function webglOK() {
 try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}
function gpuTier() {
 try {
  const gl = document.createElement('canvas').getContext('webgl');
  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
  const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  gl && gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return 0;
  return 1;
 } catch (e) { return 1; }
}

if (!reduce.matches && T && webglOK()) {
 try { performance.mark('galerie:setup'); setup(); live = true; performance.mark('galerie:setup-fin'); } catch (e) { console.warn('Galerie 3D indisponible', e); live = false; }
}
if (live) {
 root.classList.add('live');
 root.style.setProperty('--end', END);
} else {
 root.classList.remove('live');
}
reduce.addEventListener?.('change', () => location.reload());

/* ---------- Three.js ---------- */
function setup() {
 const tier = gpuTier();
 renderer = new T.WebGLRenderer({canvas, antialias: tier > 0, alpha: false, powerPreference: 'high-performance', stencil: false});
 renderer.debug.checkShaderErrors = /[?&]debug/.test(location.search); // pas d’attente synchrone du GPU en production
 renderer.outputColorSpace = T.SRGBColorSpace;
 renderer.setClearColor(0x03140e, 1);
 renderer.info.autoReset = true;
 quality = tier;
 scene = new T.Scene();
 cam = new T.PerspectiveCamera(50, 1, .05, 140);
 cam.rotation.order = 'YXZ';

 const common = `
  uniform vec3 uCam; uniform vec3 uFog; uniform float uFogD; uniform float uDim;
  uniform vec3 uKey; uniform vec3 uKeyCol; uniform vec3 uFill;
  vec3 fogged(vec3 c, vec3 w){ float f = 1. - exp(-uFogD * length(uCam - w)); return mix(c, uFog, f); }`;
 const uniforms = () => ({
  uCam: {value: new T.Vector3()}, uFog: {value: new T.Color(0x05170f)}, uFogD: {value: .03}, uDim: {value: 0},
  uKey: {value: new T.Vector3(0, 6, 0)}, uKeyCol: {value: new T.Color(1, .94, .88)}, uFill: {value: new T.Color(.165, .2, .185)}
 });
 const shared = uniforms();

 /* panneaux : un seul InstancedMesh pour les murs */
 const panelVS = `
  attribute float aTile; attribute float aVar;
  varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vTile; varying float vVar;
  void main(){
   vUv = uv; mat4 m = modelMatrix * instanceMatrix; vec4 w = m * vec4(position, 1.);
   vW = w.xyz; vN = normalize(mat3(m) * vec3(0., 0., 1.)); vTile = aTile; vVar = aVar;
   gl_Position = projectionMatrix * viewMatrix * w;
  }`;
 const panelCore = `
  uniform vec2 uSize; uniform float uBorder; uniform float uReady;
  const float BZ = .03; // bord noir de l’écran, entre le cadre et l’image
  float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  // verre de l’écran : reflet de Fresnel selon l’angle de vue et deux traînées diagonales très douces
  vec3 glass(vec2 uv, vec3 w, vec3 n){
   vec3 V = normalize(uCam - w); float fr = pow(1. - clamp(dot(n, V), 0., 1.), 4.);
   float t = uv.x * .8 + uv.y * .45;
   float band = exp(-pow(t - .62, 2.) * 38.) * .7 + exp(-pow(t - .8, 2.) * 170.) * .45;
   return vec3(.9, .97, 1.) * (band * .028 + fr * .09 + .005);
  }
  vec3 framed(vec3 img, vec2 uv, out float inImg, out float edge){
   vec2 p = (uv - .5) * uSize;
   float sd = rbox(p, uSize * .5, .12);
   if (sd > 0.) discard;
   edge = -sd;
   inImg = 1. - smoothstep(-.006, .006, rbox(p, uSize * .5 - uBorder, .06));
   float pix = 1. - smoothstep(-.004, .004, rbox(p, uSize * .5 - uBorder - BZ, .045));
   float rim = 1. - smoothstep(.0, .016, edge);
   float bevel = smoothstep(.016, .032, edge) * (1. - smoothstep(.032, uBorder, edge));
   vec3 frame = vec3(.014, .022, .018) + bevel * vec3(.026, .04, .034) + rim * vec3(.31, .35, .33);
   return mix(frame, mix(vec3(.006, .007, .008), img, pix), inImg);
  }
  vec3 lit(vec3 alb, vec3 w, vec3 n, float inImg, float edge, float lift){
   vec3 L = uKey - w; float d = length(L); L /= d;
   float ndl = max(dot(n, L), 0.) * .7 + .3;
   float att = 1. / (1. + .0045 * d * d);
   vec3 light = uFill + uKeyCol * ndl * att * 1.15;
   float ao = mix(.62, 1., smoothstep(.1, 1.8, w.y)) * mix(1., .7, smoothstep(7.5, 11.5, w.y));
   float inner = mix(.8, 1., smoothstep(uBorder, uBorder + .07, edge));
   light = mix(light * ao * mix(1., inner, inImg), vec3(1.), lift);
   vec3 c = alb * (light + inImg * .3 * (1. - lift)); // écran légèrement rétroéclairé dans la salle sombre
   vec3 V = normalize(uCam - w); vec3 Hh = normalize(L + V);
   c += pow(max(dot(n, Hh), 0.), 70.) * .16 * att * inImg * (1. - lift);
   return c;
  }`;
 const wallFS = common + panelCore + `
  uniform sampler2D uAtlas; uniform vec4 uCell; uniform vec4 uTileBox;
  varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vTile; varying float vVar;
  void main(){
   vec2 p = vUv * uSize; vec2 iuv = clamp((p - uBorder - BZ) / (uSize - 2. * (uBorder + BZ)), 0., 1.);
   float col = mod(vTile, uCell.x), row = floor(vTile / uCell.x + .001);
   vec2 a = vec2(col * uCell.y + uTileBox.x, 1. - (row + 1.) * uCell.z + uTileBox.y) + iuv * uTileBox.zw;
   vec3 img = mix(vec3(.05, .042, .056), texture2D(uAtlas, a).rgb, uReady) * (.92 + vVar * .12);
   float inImg, edge; vec3 alb = framed(img, vUv, inImg, edge);
   vec3 c = lit(alb, vW, normalize(vN), inImg, edge, 0.) + glass(vUv, vW, normalize(vN)) * inImg;
   c *= mix(1., .3, uDim);
   gl_FragColor = linearToOutputTexel(vec4(fogged(c, vW), 1.));
  }`;
 const focusVS = `
  varying vec2 vUv; varying vec3 vW; varying vec3 vN;
  void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(0., 0., 1.)); gl_Position = projectionMatrix * viewMatrix * w; }`;
 const focusFS = common + panelCore + `
  uniform sampler2D uMap; uniform vec4 uUv; uniform float uLift; uniform float uOther;
  varying vec2 vUv; varying vec3 vW; varying vec3 vN;
  void main(){
   vec2 p = vUv * uSize; vec2 iuv = clamp((p - uBorder - BZ) / (uSize - 2. * (uBorder + BZ)), 0., 1.);
   vec3 img = mix(vec3(.05, .042, .056), texture2D(uMap, uUv.xy + iuv * uUv.zw).rgb, uReady);
   float inImg, edge; vec3 alb = framed(img, vUv, inImg, edge);
   float accent = 1. - smoothstep(.0, .02, edge); // liseré nacré : l’œuvre exposée se distingue du mur
   alb = mix(alb, vec3(1., .96, .92), accent * .85);
   vec3 c = lit(alb, vW, normalize(vN), inImg, edge, uLift) + glass(vUv, vW, normalize(vN)) * inImg * (1. - uLift * .6);
   c *= mix(1., .3, uOther);
   gl_FragColor = linearToOutputTexel(vec4(mix(fogged(c, vW), c, uLift), 1.));
  }`;

 const plane = new T.PlaneGeometry(1, 1);
 const wallMat = new T.ShaderMaterial({
  uniforms: Object.assign(shared, {
   uAtlas: {value: null}, uReady: {value: 0}, uSize: {value: new T.Vector2(PW, PH)}, uBorder: {value: BORDER},
   uCell: {value: new T.Vector4(ATLAS.cols, ATLAS.cw / ATLAS.w, ATLAS.ch / ATLAS.h, 0)},
   uTileBox: {value: new T.Vector4(ATLAS.px / ATLAS.w, (ATLAS.ch - ATLAS.py - ATLAS.th) / ATLAS.h, ATLAS.tw / ATLAS.w, ATLAS.th / ATLAS.h)}
  }), vertexShader: panelVS, fragmentShader: wallFS
 });

 /* disposition des panneaux */
 const slots = [];
 const basis = (pos, hx, hz, phi, scale = 1) => {
  const n = new T.Vector3(hx * Math.cos(phi), -Math.sin(phi), hz * Math.cos(phi));
  const up = new T.Vector3(hx * Math.sin(phi), Math.cos(phi), hz * Math.sin(phi));
  const right = new T.Vector3().crossVectors(up, n);
  const m = new T.Matrix4().makeBasis(right, up, n);
  const q = new T.Quaternion().setFromRotationMatrix(m);
  return {pos, q, n, scale};
 };
 for (let k = 0; k < ROWS; k++) {
  const y = rowY(k), r = rowR(k), phi = rowPhi(k);
  for (let j = 0; j < NAVE_COLS; j++) {
   const z = Z_IN - STEP / 2 - j * STEP;
   slots.push(Object.assign(basis(new T.Vector3(-r, y, z), 1, 0, phi), {row: k, col: j, side: -1}));
   slots.push(Object.assign(basis(new T.Vector3(r, y, z), -1, 0, phi), {row: k, col: NAVE_COLS + APSE_COLS + (NAVE_COLS - 1 - j), side: 1}));
  }
  const n = APSE_N[k];
  for (let i = 0; i < n; i++) {
   const th = (-90 + (i + .5) * 180 / n) * Math.PI / 180;
   const s = Object.assign(basis(new T.Vector3(r * Math.sin(th), y, ZC - r * Math.cos(th)), -Math.sin(th), Math.cos(th), phi, k === PROJ_ROW ? .96 : 1), {row: k, col: NAVE_COLS - .5 + (i + .5) * APSE_COLS / n, side: 0, theta: th});
   const pi = k === PROJ_ROW ? PROJ_COLS.indexOf(i) : -1;
   if (pi >= 0) { s.project = pi; s.tile = PROJECTS[pi].tile; }
   slots.push(s);
  }
 }
 // attribution des tuiles sans doublons voisins
 const wallSlots = slots.filter(s => s.project === undefined);
 const used = new Map(), fam = k => FAMILY[k] || k;
 let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
 const order = wallSlots.map((s, i) => i).sort((a, b) => wallSlots[a].col - wallSlots[b].col || wallSlots[a].row - wallSlots[b].row);
 const count = new Array(TILE_KEYS.length).fill(0);
 const apseOnly = new Set(PROJECTS.map(p => fam(TILE_KEYS[p.tile]))); // dans l’abside, les cinq œuvres exposées restent uniques
 for (const i of order) {
  const s = wallSlots[i];
  const near = slots.filter(o => o !== s && o.tile !== undefined && Math.abs(o.row - s.row) <= 1 && Math.abs(o.col - s.col) <= 2.3).map(o => fam(TILE_KEYS[o.tile]));
  let best = -1, bestScore = 1e9;
  for (let t = 0; t < TILE_KEYS.length; t++) {
   if (SKIP.has(TILE_KEYS[t]) || near.includes(fam(TILE_KEYS[t])) || (s.side === 0 && apseOnly.has(fam(TILE_KEYS[t])))) continue;
   const sc = count[t] + rnd() * .9;
   if (sc < bestScore) { bestScore = sc; best = t; }
  }
  if (best < 0) best = count.indexOf(Math.min(...count.filter((c, t) => !SKIP.has(TILE_KEYS[t]))));
  s.tile = best; count[best]++;
 }
 wall = new T.InstancedMesh(plane, wallMat, wallSlots.length);
 const aTile = new Float32Array(wallSlots.length), aVar = new Float32Array(wallSlots.length), m4 = new T.Matrix4();
 wallSlots.forEach((s, i) => {
  m4.compose(s.pos, s.q, new T.Vector3(PW * s.scale, PH * s.scale, 1)); wall.setMatrixAt(i, m4);
  aTile[i] = s.tile; aVar[i] = rnd();
 });
 wall.geometry = plane.clone();
 wall.geometry.setAttribute('aTile', new T.InstancedBufferAttribute(aTile, 1));
 wall.geometry.setAttribute('aVar', new T.InstancedBufferAttribute(aVar, 1));
 wall.userData.slots = wallSlots;
 wall.frustumCulled = false;
 scene.add(wall);

 /* cinq panneaux de projet */
 const tileUv = t => {
  const c = t % ATLAS.cols, r = Math.floor(t / ATLAS.cols);
  return new T.Vector4((c * ATLAS.cw + ATLAS.px) / ATLAS.w, 1 - (r * ATLAS.ch + ATLAS.py + ATLAS.th) / ATLAS.h, ATLAS.tw / ATLAS.w, ATLAS.th / ATLAS.h);
 };
 slots.filter(s => s.project !== undefined).forEach(s => {
  const p = PROJECTS[s.project];
  const mat = new T.ShaderMaterial({uniforms: Object.assign({}, shared, {
   uMap: {value: null}, uUv: {value: tileUv(p.tile)}, uReady: {value: 0}, uLift: {value: 0}, uOther: {value: 0},
   uSize: {value: new T.Vector2(PW, PH)}, uBorder: {value: BORDER}}), vertexShader: focusVS, fragmentShader: focusFS});
  const mesh = new T.Mesh(plane, mat);
  mesh.userData = {project: s.project, home: s.pos.clone(), q: s.q.clone(), n: s.n.clone(), scale: s.scale};
  mesh.position.copy(s.pos); mesh.quaternion.copy(s.q); mesh.scale.set(PW * s.scale, PH * s.scale, 1);
  focus[s.project] = mesh; scene.add(mesh);
 });

 /* sol : lumière, rebond coloré des œuvres, occlusion au pied des murs */
 const wallCols = new Uint8Array(128 * 4);
 for (let i = 0; i < 128; i++) {
  const s = i / 127, near = wallSlots.filter(o => o.row <= 1).map(o => ({o, p: perimeter(o)})).sort((a, b) => Math.abs(a.p - s) - Math.abs(b.p - s)).slice(0, 2);
  const c = near.reduce((acc, {o}) => acc.map((v, j) => v + TILE_COL[o.tile][j] / near.length), [0, 0, 0]);
  wallCols.set([c[0] * 255, c[1] * 255, c[2] * 255, 255], i * 4);
 }
 const wallTex = new T.DataTexture(wallCols, 128, 1); wallTex.colorSpace = T.SRGBColorSpace; wallTex.magFilter = T.LinearFilter; wallTex.needsUpdate = true;
 const FLOOR_Z0 = ZC - VR - 1.5, FLOOR_Z1 = Z_ARCH + 14; // le sol continue sur le parvis, devant l’arche, où le personnage attend
 floor = new T.Mesh(new T.PlaneGeometry(40, FLOOR_Z1 - FLOOR_Z0), new T.ShaderMaterial({
  uniforms: Object.assign({}, shared, {uWall: {value: wallTex}, uFocusCol: {value: new T.Color()}, uFocusPos: {value: new T.Vector3()}, uFocusAmt: {value: 0},
   uEntry: {value: new T.Vector3(0, 0, Z_IN)}, uEntryAmt: {value: 0}, uVisitor: {value: new T.Vector3(VISITOR.x, 0, VISITOR.z)}}),
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: common + `
   uniform sampler2D uWall; uniform vec3 uFocusCol; uniform vec3 uFocusPos; uniform float uFocusAmt; uniform vec3 uEntry; uniform float uEntryAmt; uniform vec3 uVisitor;
   varying vec3 vW;
   float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
   // parquet en point de Hongrie (chevrons à 45°), teinté du vert de l’accueil ; joints et fil du bois antialiasés, fondus au loin
   vec3 wood(vec2 p, out float seam){
    const float CW = .62, PWY = .17;
    float cx = p.x / CW, ci = floor(cx), lx = fract(cx) * CW;
    float lxs = mod(ci, 2.) < 1. ? lx : CW - lx;
    float d = (p.y + lxs) / PWY, pi = floor(d), ld = fract(d);
    float fwd = fwidth(d), fwx = fwidth(cx), far = smoothstep(.25, .8, fwd);
    float sl = 1. - smoothstep(0., fwd * 1.1 + .011, min(ld, 1. - ld));
    float sc = 1. - smoothstep(0., fwx * 1.1 + .003, min(fract(cx), 1. - fract(cx)));
    seam = max(sl, sc) * (1. - far);
    float h = hash(vec2(ci, pi)), h2 = hash(vec2(pi * 1.7, ci + 3.1));
    float along = (p.y - lxs) * 1.4142;
    float grain = sin((ld * 6. + sin(along * 1.7 + h * 6.28) * 1.1 + h2 * 11.) * 3.14159);
    float vein = smoothstep(.82, 1., abs(sin((ld * 3. + sin(along * .9 + h2 * 6.) * .6) * 3.14159))); // veines plus sombres
    float fibre = hash(vec2(floor(along * 55.), pi + ci * 31.)) - .5;
    vec3 base = mix(vec3(.0028, .016, .0105), vec3(.0125, .045, .027), h * .8 + h2 * .2); // vert lisière profond, une teinte par lame
    base *= mix(vec3(1.12, .94, 1.), vec3(.86, 1.06, 1.02), h2); // lames plus olive ou plus sapin
    base *= 1. + (.2 * grain + .08 * fibre - .28 * vein) * (1. - far);
    return mix(base, vec3(.0068, .027, .017), far);
   }
   void main(){
    vec2 p = vW.xz; float dWall, s;
    if (p.y > ${ZC.toFixed(2)}) { dWall = ${VR.toFixed(2)} - abs(p.x); float t = clamp((${Z_IN.toFixed(1)} - p.y) / ${(Z_IN - ZC).toFixed(2)}, 0., 1.); s = p.x < 0. ? t * .35 : 1. - t * .35; }
    else { vec2 q = p - vec2(0., ${ZC.toFixed(2)}); dWall = ${VR.toFixed(2)} - length(q); s = .5 + atan(q.x, -q.y) / 3.14159 * .3; }
    float seam; vec3 alb = wood(p, seam);
    float kd = length(p - uKey.xz), beam = exp(-kd * kd / 70.) * .05 + exp(-kd * kd / 7.) * .1; // faisceau d’exposition, plus serré
    vec3 col = alb * (.42 + 13. * beam * uKeyCol); // le bois éclairé par le faisceau
    col += mix(uKeyCol, vec3(.62, .95, .84), .35) * beam * .5 * (1. - seam * .7); // vernis : reflet du faisceau, teinté menthe
    vec3 wc = texture2D(uWall, vec2(s, .5)).rgb;
    float dw = max(dWall, 0.);
    col += wc * (exp(-dw * .45) * .11 + exp(-dw * 2.2) * .07) * (.6 + .4 * exp(-kd * kd / 120.)) * (1. - seam * .6); // parquet vernis : reflet coloré des œuvres
    vec3 V = normalize(uCam - vW); float fres = pow(1. - clamp(V.y, 0., 1.), 4.); // vernis : rasant, le parquet devient miroir
    col += wc * fres * .16 * (1. - seam * .8);
    col *= mix(.35, 1., smoothstep(.0, 1.3, dWall));
    float fd = length(p - uFocusPos.xz);
    col += uFocusCol * uFocusAmt * exp(-fd * fd / 10.) * .13;
    float vd = length(p - uVisitor.xz);
    col *= mix(.55, 1., smoothstep(.25, 1.6, vd));
    col += vec3(.78, .95, .86) * uEntryAmt * exp(-pow(length(p - uEntry.xz), 2.) / 22.) * .09;
    if (p.y > ${Z_ARCH.toFixed(2)}) { // parvis : sol sombre, la lumière de la galerie s’échappe par l’arche
     float dz = p.y - ${Z_ARCH.toFixed(2)}, ax = abs(p.x);
     float spill = (1. - smoothstep(${(ARCH_W / 2 - .5).toFixed(2)} + dz * .3, ${(ARCH_W / 2 + .7).toFixed(2)} + dz * .55, ax)) * exp(-dz * .2);
     col = alb * .5 + vec3(.86, .95, .84) * spill * (.06 + .05 * exp(-dz * .9)) * (1. - seam * .5);
     col *= mix(.4, 1., smoothstep(.0, .7, dz + step(ax, ${(ARCH_W / 2).toFixed(2)})));
     col *= mix(.5, 1., smoothstep(.2, 1.4, vd));
    }
    col *= 1. - seam * .42;
    col *= mix(1., .55, uDim);
    gl_FragColor = linearToOutputTexel(vec4(fogged(col, vW), 1.));
   }`,
  extensions: {derivatives: true}
 }));
 floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (FLOOR_Z1 + FLOOR_Z0) / 2); scene.add(floor);

 /* entrée : mur sombre percé de l’arche + embrasure orange */
 const archPath = (w, h, hole) => {
  const s = hole ? new T.Path() : new T.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0);
  return s;
 };
 const wallShape = new T.Shape(); wallShape.moveTo(-40, -1); wallShape.lineTo(40, -1); wallShape.lineTo(40, 30); wallShape.lineTo(-40, 30); wallShape.lineTo(-40, -1);
 wallShape.holes.push(archPath(OUT_W, OUT_H, true));
 entrance = new T.Mesh(new T.ShapeGeometry(wallShape, 24), new T.MeshBasicMaterial({color: 0x03140e, toneMapped: false, fog: false}));
 entrance.position.z = Z_ARCH; scene.add(entrance);
 const ringShape = archPath(OUT_W, OUT_H, false); ringShape.holes.push(archPath(ARCH_W, ARCH_H, true));
 jamb = new T.Mesh(new T.ExtrudeGeometry(ringShape, {depth: ARCH_DEPTH, bevelEnabled: false, curveSegments: 32}), [
  new T.MeshBasicMaterial({color: 0xf3e6dc, toneMapped: false}), new T.MeshBasicMaterial({color: 0xbca7b3, toneMapped: false})]);
 jamb.position.z = Z_ARCH - ARCH_DEPTH; scene.add(jamb);

 /* visiteur : découpe réelle, pieds au sol, éclairage de bord, ombre de contact et reflet */
 const visGeo = new T.PlaneGeometry(1, 1); visGeo.translate(0, .5, 0);
 const visUniforms = Object.assign({}, shared, {uMap: {value: null}, uRim: {value: new T.Color(1, .88, .8)}, uRimAmt: {value: .4}, uOpacity: {value: 1}, uMirror: {value: 0}, uReady: {value: 0}});
 const visFS = common + `
  uniform sampler2D uMap; uniform vec3 uRim; uniform float uRimAmt; uniform float uOpacity; uniform float uMirror; uniform float uReady;
  varying vec2 vUv; varying vec3 vW;
  void main(){
   vec4 t = texture2D(uMap, vUv);
   if (t.a < .03 || uReady < .5) discard;
   vec2 o = vec2(.012, .004);
   float n = texture2D(uMap, vUv + vec2(o.x, 0.)).a + texture2D(uMap, vUv - vec2(o.x, 0.)).a + texture2D(uMap, vUv + vec2(0., o.y)).a;
   float rim = clamp(1. - n / 3., 0., 1.);
   vec3 c = t.rgb * (.5 + .38 * smoothstep(.0, 1., vUv.y)) * uKeyCol;
   c += uRim * rim * uRimAmt * t.a;
   c *= mix(1., .55, uDim);
   float a = t.a * uOpacity;
   if (uMirror > .5) a *= .17 * (1. - smoothstep(.0, .42, vUv.y));
   gl_FragColor = linearToOutputTexel(vec4(fogged(c, vW), a));
  }`;
 const visVS = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
 visitor = new T.Mesh(visGeo, new T.ShaderMaterial({uniforms: visUniforms, vertexShader: visVS, fragmentShader: visFS, transparent: true, depthWrite: false}));
 visitor.scale.set(VISITOR.h * VISITOR.aspect, VISITOR.h, 1); visitor.position.set(VISITOR.x, 0, VISITOR.z); visitor.renderOrder = 4; scene.add(visitor);
 mirror = new T.Mesh(visGeo, new T.ShaderMaterial({uniforms: Object.assign({}, visUniforms, {uMirror: {value: 1}, uOpacity: {value: 1}}), vertexShader: visVS, fragmentShader: visFS, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide}));
 mirror.scale.set(VISITOR.h * VISITOR.aspect, -VISITOR.h, 1); mirror.position.copy(visitor.position); mirror.renderOrder = 2; scene.add(mirror);
 const sc = document.createElement('canvas'); sc.width = 128; sc.height = 256; const g = sc.getContext('2d');
 let gr = g.createRadialGradient(64, 64, 0, 64, 64, 60); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
 g.fillStyle = gr; g.save(); g.translate(0, 0); g.fillRect(0, 0, 128, 128); g.restore();
 g.save(); g.translate(64, 150); g.scale(.55, 1.6); gr = g.createRadialGradient(0, 0, 0, 0, 0, 64); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128); g.restore();
 const shTex = new T.CanvasTexture(sc); shTex.colorSpace = T.SRGBColorSpace;
 const shGeo = new T.PlaneGeometry(1, 2); shGeo.translate(0, -.55, 0);
 shadow = new T.Mesh(shGeo, new T.MeshBasicMaterial({map: shTex, transparent: true, depthWrite: false, toneMapped: false}));
 shadow.rotation.order = 'YXZ'; shadow.renderOrder = 1; scene.add(shadow);

 /* visiteur 3D (Renderpeople, CC BY 4.0) : maillage articulé, même éclairage que la salle, reflet au sol.
    Les matériaux existent dès maintenant ; le maillage arrive avec preload(). */
 const charVS = `
  #include <skinning_pars_vertex>
  uniform float uMirror; uniform vec3 uDyn[6];
  attribute vec4 aEx; // brillance, souplesse, zone de mouvement secondaire (cheveux, blouson, cravate, jambes)
  varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vH; varying float vGl; varying float vHair;
  void main(){
   vUv = uv; vGl = aEx.x; vHair = step(.1, aEx.z) * step(aEx.z, .2);
   #include <skinbase_vertex>
   #include <beginnormal_vertex>
   #include <skinnormal_vertex>
   #include <begin_vertex>
   #include <skinning_vertex>
   vec4 w = modelMatrix * vec4(transformed, 1.);
   w.xyz += uDyn[clamp(int(aEx.z * 6.375 + .5), 0, 5)] * aEx.y; // inertie : décalage amorti calculé par ressort (secondary)
   vec3 n = normalize(mat3(modelMatrix) * objectNormal);
   vH = w.y;
   if (uMirror > .5) { w.y = -w.y; n.y = -n.y; }
   vW = w.xyz; vN = n;
   gl_Position = projectionMatrix * viewMatrix * w;
  }`;
 const charFS = common + `
  uniform sampler2D uMap; uniform sampler2D uWall; uniform vec3 uRim; uniform float uRimAmt; uniform float uMirror; uniform float uReady; uniform float uSil;
  varying vec2 vUv; varying vec3 vW; varying vec3 vN; varying float vH; varying float vGl; varying float vHair;
  void main(){
   if (uReady < .5) discard;
   vec3 alb = texture2D(uMap, vUv).rgb;
   // cheveux : teinte calculée (des tubes fins changent de boucle d’un pixel à l’autre : la texture filtrée virerait au gris)
   float hs = clamp((vUv.x * 2048. - 400.) / 96., 0., 1.);
   alb = mix(alb, vec3(.0168, .0083, .005) * (.32 + .9 * pow(hs, 1.3)), vHair);
   vec3 N = normalize(vN), V = normalize(uCam - vW);
   vec3 L = uKey - vW; float d = length(L); L /= d;
   float att = 1. / (1. + .0045 * d * d);
   float wrap = clamp(dot(N, L) * .55 + .45, 0., 1.);
   vec3 light = uFill * (.8 + .35 * N.y) + uKeyCol * wrap * att * 1.3;
   light *= mix(.5, 1., smoothstep(.0, .6, vH));
   vec3 c = alb * light;
   float fr = pow(1. - clamp(dot(N, V), 0., 1.), 3.) * mix(1., .28, vHair); // tubes fins : le liseré resterait sur chaque boucle
   c += uRim * fr * uRimAmt * (.55 + .5 * vGl);
   // reflets : cuir ciré, verres et métal des lunettes, boucles (spéculaire de la lampe, plus net quand c’est brillant)
   vec3 Hh = normalize(L + V);
   c += uKeyCol * pow(max(dot(N, Hh), 0.), mix(10., 90., vGl)) * vGl * att * (.35 + 1.4 * vGl);
   // cuir et chaussures cirées : la salle s’y reflète (couleurs des œuvres à l’horizon, lampe au zénith), fresnel de Schlick
   vec3 R = reflect(-V, N);
   vec3 env = texture2D(uWall, vec2(.5 + atan(R.x, -R.z) / 3.14159 * .3, .5)).rgb * smoothstep(-.35, .3, R.y) * (1. - smoothstep(.5, .9, R.y)) * smoothstep(.35, -.25, R.z) * .7
            + uKeyCol * smoothstep(.6, .98, R.y) * .35; // vers l’entrée (dos de la salle) : rien à refléter, pas de couture
   float F = .04 + .96 * pow(1. - clamp(dot(N, V), 0., 1.), 5.);
   c += env * smoothstep(.55, .95, vGl) * F * (1. - vHair);
   c = mix(c, c * .07 + uRim * fr * .5, uSil); // contre-jour du seuil
   c *= mix(1., .55, uDim);
   float a = uMirror > .5 ? .15 * (1. - smoothstep(.0, .8, vH)) : 1.;
   gl_FragColor = linearToOutputTexel(vec4(fogged(c, vW), a));
  }`;
 const charUniforms = Object.assign({}, shared, {uMap: {value: null}, uWall: {value: wallTex}, uRim: {value: new T.Color(1, .88, .8)}, uRimAmt: {value: .4}, uMirror: {value: 0}, uReady: {value: 0}, uSil: {value: 0}, uDyn: {value: Array.from({length: 6}, () => new T.Vector3())}});
 charMat = new T.ShaderMaterial({uniforms: charUniforms, vertexShader: charVS, fragmentShader: charFS});
 charMirMat = new T.ShaderMaterial({uniforms: Object.assign({}, charUniforms, {uMirror: {value: 1}, uSil: {value: 0}}), vertexShader: charVS, fragmentShader: charFS, transparent: true, depthWrite: false, side: T.BackSide});

 const V = new T.Vector3(VISITOR.x, 0, VISITOR.z), d0 = new T.Vector3(focus[0].userData.home.x - V.x, 0, focus[0].userData.home.z - V.z).normalize();
 VS = new T.Vector3(0, 0, Z_ARCH + 2.2);
 inPts = [VS.clone(), new T.Vector3(.05, 0, Z_ARCH - 3.5), new T.Vector3(.3, 0, 11), new T.Vector3(.55, 0, 1.5), new T.Vector3(1.25, 0, -7.5), V.clone().addScaledVector(d0, -2.2), V.clone()];
 inCurve = new T.CatmullRomCurve3(inPts, false, 'centripetal'); inCurve.arcLengthDivisions = 400; inLen = inCurve.getLength();
 ready = true;
 scene.userData.shared = shared;
}

function perimeter(o) { // position le long du mur en U (0 → entrée gauche, .5 → fond, 1 → entrée droite)
 if (o.side === -1) return clamp((Z_IN - o.pos.z) / (Z_IN - ZC)) * .35;
 if (o.side === 1) return 1 - clamp((Z_IN - o.pos.z) / (Z_IN - ZC)) * .35;
 return .5 + o.theta / Math.PI * .3;
}

/* ---------- visiteur 3D ----------
   Fichier media/visiteur.bin (outils/blender_visiteur.py) : en-tête JSON puis géométrie quantifiée, peau,
   squelette au repos, boucle de marche de 32 images et pose debout. Le corps (position, orientation, foulée)
   reste une fonction pure de la progression ; seul le regard est amorti dans le temps pour tourner en douceur. */
const angWrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const angMix = (a, b, t) => a + angWrap(b - a) * t;
const tmp = T ? {q1: new T.Quaternion(), q2: new T.Quaternion(), qp: new T.Quaternion(), qi: new T.Quaternion(), qr: new T.Quaternion(), qa: new T.Quaternion(),
 ax: new T.Vector3(), up: new T.Vector3(0, 1, 0), v: new T.Vector3(), t: new T.Vector3(), tgt: new T.Vector3(), alt: new T.Vector3()} : null;
function buildVisitor(buf, tex) {
 const hl = new DataView(buf).getUint32(0, true);
 const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
 const o = 4 + hl, S = head.sections, nv = head.nv;
 const sec = (k, C) => new C(buf, o + S[k][0], S[k][1] / C.BYTES_PER_ELEMENT);
 const q = sec('pos', Uint16Array), pos = new Float32Array(nv * 3);
 for (let i = 0; i < pos.length; i++) pos[i] = head.min[i % 3] + q[i] * head.scale[i % 3];
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.BufferAttribute(pos, 3));
 g.setAttribute('normal', new T.BufferAttribute(sec('nrm', Int8Array), 3, true));
 g.setAttribute('uv', new T.BufferAttribute(sec('uv', Uint16Array), 2, true));
 g.setAttribute('skinIndex', new T.BufferAttribute(sec('si', Uint8Array), 4));
 g.setAttribute('skinWeight', new T.BufferAttribute(sec('sw', Uint8Array), 4, true));
 g.setIndex(new T.BufferAttribute(sec('idx', head.idx === 'H' ? Uint16Array : Uint32Array), 1));
 if (S.ex) g.setAttribute('aEx', new T.BufferAttribute(sec('ex', Uint8Array), 4, true));
 const bones = head.bones.map(b => { const x = new T.Bone(); x.name = b.n; x.position.fromArray(b.t); x.quaternion.fromArray(b.q); return x; });
 const group = new T.Group();
 head.bones.forEach((b, i) => (b.p >= 0 ? bones[b.p] : group).add(bones[i]));
 group.updateMatrixWorld(true);
 const skel = new T.Skeleton(bones);
 charMat.uniforms.uMap.value = tex; charMat.uniforms.uReady.value = 1;
 const mesh = new T.SkinnedMesh(g, charMat), refl = new T.SkinnedMesh(g, charMirMat);
 group.add(mesh, refl); mesh.bind(skel); refl.bind(skel, mesh.bindMatrix);
 mesh.frustumCulled = refl.frustumCulled = false; mesh.renderOrder = 1; refl.renderOrder = 2;
 if (S.curls && head.curls) { // anglaises construites ici (quelques Kio de paramètres au lieu d’un maillage lourd) ; pas de reflet : trop haut
  const hg = curlGeometry(sec('curls', Float32Array), head.curls, mobile ? 11 : head.curls.segs, head.curls.sides);
  const hair = new T.SkinnedMesh(hg, charMat); group.add(hair); hair.bind(skel, mesh.bindMatrix); hair.frustumCulled = false; hair.renderOrder = 1;
 }
 const unit = a => Float32Array.from(a, v => v / 32767), by = n => bones[head.bones.findIndex(b => b.n === n)] || null;
 body = {group, bones, nb: head.nb, F: head.frames, stride: head.stride, passing: head.passing[0],
  WQ: unit(sec('walkQ', Int16Array)), WT: Float32Array.from(sec('walkT', Float32Array)), SQ: unit(sec('standQ', Int16Array)), ST: Float32Array.from(sec('standT', Float32Array)),
  hip: bones[head.hip], spine: by('spine_03'), neck: by('neck'), head: by('head')};
 body.springs = S.ex ? springsFor(g, by) : [];
 if (/[?&]debug/.test(location.search)) window.galerieDebug = {dyn: () => charMat.uniforms.uDyn.value.map(v => +(v.length() * 1000).toFixed(1))}; // millimètres, pour les tests
 // trajets : entrée depuis le parvis, à travers l’arche, jusqu’au centre de l’abside ; puis quelques pas vers le fond à la sortie
 const V = new T.Vector3(VISITOR.x, 0, VISITOR.z), flat = v => new T.Vector3(v.x - V.x, 0, v.z - V.z).normalize();
 const d0 = flat(focus[0].userData.home), d4 = flat(focus[4].userData.home);
 body.yawSt = focus.map(f => { const d = flat(f.userData.home); return Math.atan2(d.x, d.z); });
 body.walkIn = walkPath(inPts.map(v => v.clone()));
 body.walkOut = walkPath([V.clone(), V.clone().addScaledVector(d4, .9), new T.Vector3(V.x + .25, 0, V.z - 2.3), new T.Vector3(V.x, 0, V.z - 3.4)]);
 body.apse = new T.Vector3(0, 4.6, ZC - VR + 1.5);
 scene.add(group);
 floor.material.depthWrite = false; // le reflet passe sous le sol : il est masqué par le personnage, pas par le sol
 visitor.visible = mirror.visible = false;
}
/* anglaises : même algorithme que sources/visiteur-habille/boucles.py (tube hélicoïdal le long d’un axe) */
function curlGeometry(C, info, segs, sides) {
 const n = info.n, NPm = info.np, per = (segs + 1) * sides + 1, hc = new T.Vector3().fromArray(info.centre);
 const pos = new Float32Array(n * per * 3), nrm = new Float32Array(n * per * 3), uv = new Float32Array(n * per * 2), ex = new Uint8Array(n * per * 4);
 const idx = new Uint32Array(n * (segs * sides * 6 + sides * 3));
 const p = new T.Vector3(), a = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), c = new T.Vector3(), c0 = new T.Vector3(), c1 = new T.Vector3(),
  ax = new T.Vector3(), Tn = new T.Vector3(), N0 = new T.Vector3(), B = new T.Vector3(), nn = new T.Vector3(), out = new T.Vector3();
 let vi = 0, ii = 0;
 for (let i = 0; i < n; i++) {
  const o = i * NPm; p.fromArray(C, o); a.fromArray(C, o + 3); u.fromArray(C, o + 6); v.crossVectors(a, u);
  const L = C[o + 9], r = C[o + 10], turns = C[o + 11], ph = C[o + 12], tube = C[o + 13], shade = C[o + 14], vv = 1 - (16 + 96 * ((i * .618) % 1)) / 2048;
  const centre = (t, dst, axis) => { const th = ph + turns * 2 * Math.PI * t, rr = r * (.45 + .55 * Math.min(1, t * 2.5));
   if (axis) axis.copy(p).addScaledVector(a, L * t);
   return dst.copy(p).addScaledVector(a, L * t).addScaledVector(u, Math.cos(th) * rr).addScaledVector(v, Math.sin(th) * rr); };
  const base = vi;
  for (let s = 0; s <= segs; s++) {
   const t = s / segs; centre(t, c, ax); centre(Math.min(1, t + .02), c1); centre(Math.max(0, t - .02), c0);
   Tn.subVectors(c1, c0).normalize();
   N0.subVectors(c, ax); N0.addScaledVector(Tn, -N0.dot(Tn)); if (N0.lengthSq() < 1e-18) N0.crossVectors(Tn, nn.set(0, 1, 0)); N0.normalize();
   B.crossVectors(Tn, N0);
   const rad = tube * (1 - .55 * t * t); out.subVectors(c, hc).normalize();
   for (let k = 0; k < sides; k++) {
    const f = 2 * Math.PI * k / sides; nn.copy(N0).multiplyScalar(Math.cos(f)).addScaledVector(B, Math.sin(f));
    pos[vi * 3] = c.x + nn.x * rad; pos[vi * 3 + 1] = c.y + nn.y * rad; pos[vi * 3 + 2] = c.z + nn.z * rad;
    nrm[vi * 3] = nn.x; nrm[vi * 3 + 1] = nn.y; nrm[vi * 3 + 2] = nn.z;
    const sh = Math.min(1, Math.max(0, shade * (.35 + .65 * Math.max(0, .5 * nn.dot(out) + .5)) * (.75 + .25 * t)));
    uv[vi * 2] = (384 + 16 + 96 * sh) / 2048; uv[vi * 2 + 1] = vv;
    ex[vi * 4] = 70; ex[vi * 4 + 1] = Math.round((.6 + .4 * t) * 255); ex[vi * 4 + 2] = 40; vi++;
   }
  }
  centre(1, c); centre(.98, c0); Tn.subVectors(c, c0).normalize();
  pos[vi * 3] = c.x + Tn.x * tube * .45; pos[vi * 3 + 1] = c.y + Tn.y * tube * .45; pos[vi * 3 + 2] = c.z + Tn.z * tube * .45;
  nrm[vi * 3] = Tn.x; nrm[vi * 3 + 1] = Tn.y; nrm[vi * 3 + 2] = Tn.z; uv[vi * 2] = (384 + 16 + 96 * Math.min(1, shade)) / 2048; uv[vi * 2 + 1] = vv;
  ex[vi * 4] = 70; ex[vi * 4 + 1] = 255; ex[vi * 4 + 2] = 40; const tip = vi++;
  for (let s = 0; s < segs; s++) for (let k = 0; k < sides; k++) {
   const a0 = base + s * sides + k, a1 = base + s * sides + (k + 1) % sides, b0 = a0 + sides, b1 = a1 + sides;
   idx[ii++] = a0; idx[ii++] = a1; idx[ii++] = b0; idx[ii++] = a1; idx[ii++] = b1; idx[ii++] = b0;
  }
  const last = base + segs * sides;
  for (let k = 0; k < sides; k++) { idx[ii++] = last + k; idx[ii++] = last + (k + 1) % sides; idx[ii++] = tip; }
 }
 const g = new T.BufferGeometry(), nv = vi;
 g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nrm, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
 g.setAttribute('aEx', new T.BufferAttribute(ex, 4, true));
 const si = new Uint8Array(nv * 4), sw = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { si[i * 4] = info.bone; sw[i * 4] = 255; }
 g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true));
 g.setIndex(new T.BufferAttribute(idx, 1));
 return g;
}
/* mouvement secondaire : un ressort amorti par zone, excité par l’accélération de son point d’ancrage
   (une vitesse constante ne déforme rien ; démarrage, arrêt, rebond du pas, tête qui tourne : oui) */
function springsFor(g, by) {
 const P = g.attributes.position.array, E = g.attributes.aEx.array, cen = Array.from({length: 6}, () => [new T.Vector3(), 0]);
 for (let i = 0; i < E.length / 4; i++) { const z = Math.round(E[i * 4 + 2] / 40), w = E[i * 4 + 1] / 255; if (z > 0 && w > .3) { cen[z][0].x += P[i * 3] * w; cen[z][0].y += P[i * 3 + 1] * w; cen[z][0].z += P[i * 3 + 2] * w; cen[z][1] += w; } }
 const spec = [ // zone, os d’ancrage, fréquence (Hz), amortissement, gain, plafond (m), part verticale
  [1, 'head', 3.2, .3, 1, .012, .6], [2, 'hip', 3, .38, .8, .018, .5], [3, 'spine_03', 1.9, .24, .85, .03, .25], [4, 'lowerleg_l', 3.2, .42, .35, .03, .2], [5, 'lowerleg_r', 3.2, .42, .35, .03, .2]];
 body.group.updateMatrixWorld(true);
 return spec.filter(s => cen[s[0]][1] > 0 && by(s[1])).map(([zone, bn, f, zeta, gain, max, vert]) => {
  const bone = by(bn), c = cen[zone][0].divideScalar(cen[zone][1]);
  return {zone, bone, local: bone.worldToLocal(c.clone()), w: 2 * Math.PI * f, zeta, gain, max, vert, init: false,
   prev: new T.Vector3(), vel: new T.Vector3(), o: new T.Vector3(), ov: new T.Vector3(), out: charMat.uniforms.uDyn.value[zone]};
 });
}
function secondary(dt) {
 const b = body; if (!b.springs.length) return;
 b.group.updateMatrixWorld(true);
 const h = Math.max(dt, 1 / 240), nsub = Math.ceil(h * 120), hs = h / nsub, A = tmp.alt, V = tmp.t;
 let moving = false;
 for (const s of b.springs) {
  s.bone.localToWorld(tmp.v.copy(s.local));
  if (!s.init || tmp.v.distanceToSquared(s.prev) > .25) { s.prev.copy(tmp.v); s.vel.set(0, 0, 0); s.o.set(0, 0, 0); s.ov.set(0, 0, 0); s.out.set(0, 0, 0); s.init = true; continue; }
  V.subVectors(tmp.v, s.prev).divideScalar(h); A.subVectors(V, s.vel).divideScalar(h).clampLength(0, 40).multiplyScalar(s.gain);
  s.vel.copy(V); s.prev.copy(tmp.v);
  const k = s.w * s.w, c = 2 * s.zeta * s.w;
  for (let i = 0; i < nsub; i++) {
   s.ov.x += (-k * s.o.x - c * s.ov.x - A.x) * hs; s.ov.y += (-k * s.o.y - c * s.ov.y - A.y) * hs; s.ov.z += (-k * s.o.z - c * s.ov.z - A.z) * hs;
   s.o.addScaledVector(s.ov, hs);
  }
  s.o.clampLength(0, s.max * 1.5);
  s.out.set(s.o.x, s.o.y * s.vert, s.o.z).clampLength(0, s.max);
  if (s.o.lengthSq() > 4e-8 || s.ov.lengthSq() > 4e-6) moving = true;
 }
 if (moving) settle = true;
}
function walkPath(pts) {
 const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 400;
 const len = c.getLength(), n = Math.max(1, Math.round(2 * len / body.stride));
 return {c, len, stride: 2 * len / n}; // un nombre entier de pas : on part et on arrive pieds joints
}
function poseBody(phase, w) {
 const b = body, F = b.F, nb = b.nb, f = ((phase % 1) + 1) % 1 * F, i0 = Math.floor(f) % F, i1 = (i0 + 1) % F, t = f - Math.floor(f);
 for (let k = 0; k < nb; k++) {
  tmp.q1.fromArray(b.WQ, (i0 * nb + k) * 4); tmp.q2.fromArray(b.WQ, (i1 * nb + k) * 4); tmp.q1.slerp(tmp.q2, t);
  b.bones[k].quaternion.fromArray(b.SQ, k * 4).slerp(tmp.q1, w).normalize();
 }
 const W = b.WT, S = b.ST;
 b.hip.position.set(mix(S[0], mix(W[i0 * 3], W[i1 * 3], t), w), mix(S[1], mix(W[i0 * 3 + 1], W[i1 * 3 + 1], t), w), mix(S[2], mix(W[i0 * 3 + 2], W[i1 * 3 + 2], t), w));
}
function turnBone(bone, yaw, pitch, facing) { // rotation dans le repère du monde, autour de l’articulation
 if (!bone) return;
 bone.parent.getWorldQuaternion(tmp.qp);
 tmp.qr.setFromAxisAngle(tmp.up, yaw);
 if (pitch) { tmp.ax.set(Math.cos(facing + yaw), 0, -Math.sin(facing + yaw)); tmp.qa.setFromAxisAngle(tmp.ax, -pitch); tmp.qr.premultiply(tmp.qa); }
 tmp.qi.copy(tmp.qp).invert();
 bone.quaternion.premultiply(tmp.qp).premultiply(tmp.qr).premultiply(tmp.qi); // l’os suivant relira sa chaîne de parents
}
function onPath(p, s, out) {
 const walked = s * p.len;
 p.c.getPointAt(s, tmp.v); p.c.getTangentAt(s, tmp.t);
 out.x = tmp.v.x; out.z = tmp.v.z; out.tan = Math.atan2(tmp.t.x, tmp.t.z);
 out.phase = body.passing + walked / p.stride;
 out.w = ss(range(walked, 0, .6)) * ss(range(p.len - walked, 0, .9)); // démarre et s’arrête en douceur
 return out;
}
const vstate = {x: 0, z: 0, tan: 0, phase: 0, w: 0};
// démarche : la position suit le défilement, mais la cadence des pas reste humaine (bornée), et le pas
// s’éteint en douceur quand le défilement s’arrête ; en capture, phase liée à la distance (déterministe)
const gait = {phase: 0, w: 0, spd: 0, x: NaN, z: NaN, dir: 1};
function updateVisitor(P, amt, dt) {
 const b = body, st = vstate, tgt = tmp.tgt;
 let yaw;
 if (P < 0) { // entrée : il franchit l’arche et marche devant la caméra jusqu’au centre de l’abside
  const s = ss(range(P + 1, .04, .98)); onPath(b.walkIn, s, st);
  yaw = angMix(st.tan, b.yawSt[0], ss(range(s, .85, 1)));
  b.walkIn.c.getPointAt(Math.min(1, s + 3 / b.walkIn.len), tgt); tgt.y = 1.55;
  tgt.lerp(focus[0].position, ss(range(s, .72, .97))); // la tête se tourne vers la première œuvre avant le corps
 } else if (P <= 4) { // arrêts : le corps pivote d’une œuvre à l’autre, la tête part la première
  st.x = VISITOR.x; st.z = VISITOR.z; st.phase = b.passing; st.w = 0;
  const k = Math.min(3, Math.floor(P)), t = P - k;
  yaw = angMix(b.yawSt[k], b.yawSt[k + 1], ss(range(t, .15, .85)));
  amt.forEach((a, i) => { if (a > 0) { const r = reading[i].pos; yaw += angWrap(Math.atan2(r.x - st.x, r.z - st.z) - b.yawSt[i]) * .3 * s5(a); } });
  tgt.copy(focus[k].position).lerp(focus[k + 1].position, ss(range(t, 0, .6)));
  // une œuvre venue derrière lui (écran étroit) : il garde les yeux sur son emplacement au mur
  const rel = Math.abs(angWrap(Math.atan2(tgt.x - st.x, tgt.z - st.z) - yaw));
  tmp.alt.copy(focus[k].userData.home).lerp(focus[k + 1].userData.home, ss(range(t, 0, .6)));
  tgt.lerp(tmp.alt, ss(range(rel, 1.2, 1.6)));
 } else { // sortie : quelques pas vers le fond, le regard monte vers le mur d’œuvres
  const s = ss(range(P - 4, .08, .95)); onPath(b.walkOut, s, st);
  yaw = angMix(b.yawSt[4], st.tan, ss(range(s, 0, .2)));
  tgt.copy(focus[4].position).lerp(b.apse, ss(range(P - 4, 0, .45)));
 }
 let phase = st.phase, w = st.w;
 if (!capture) {
  const first = Number.isNaN(gait.x), dx0 = first ? 0 : st.x - gait.x, dz0 = first ? 0 : st.z - gait.z, d = Math.hypot(dx0, dz0);
  gait.x = st.x; gait.z = st.z;
  if (d > 1e-5) gait.dir = dx0 * Math.sin(yaw) + dz0 * Math.cos(yaw) >= 0 ? 1 : -1;
  // vitesse perçue : monte vite, retombe lentement (les crans de molette arrivent par rafales)
  const raw = Math.min(d / Math.max(dt, 1 / 240), 30);
  gait.spd += (raw - gait.spd) * (1 - Math.exp(-dt * (raw > gait.spd ? 14 : 2.6)));
  const wt = st.w * clamp(gait.spd / .25);
  gait.w += (wt - gait.w) * (1 - Math.exp(-dt * (wt > gait.w ? 9 : 4)));
  if (gait.w > .002) gait.phase += gait.dir * dt * clamp(gait.spd / b.stride, .6, 1.4);
  else gait.phase = st.phase;
  phase = gait.phase; w = gait.w;
  if (Math.abs(wt - gait.w) > .004 || (gait.spd > .02 && st.w > 0)) settle = true; // aux arrêts, rien ne tourne pour rien
 }
 poseBody(phase, w);
 b.group.position.set(st.x, 0, st.z); b.group.rotation.y = yaw; // matrices recalculées à la demande (chaîne des parents) puis par le rendu
 const dx = tgt.x - st.x, dz = tgt.z - st.z;
 const ty = clamp(angWrap(Math.atan2(dx, dz) - yaw), -1.15, 1.15), tp = clamp(Math.atan2(tgt.y - 1.62, Math.hypot(dx, dz)), -.35, .45);
 const k = capture || !look.init ? 1 : 1 - Math.exp(-dt * 4.2);
 look.yaw += (ty - look.yaw) * k; look.pitch += (tp - look.pitch) * k; look.init = true;
 if (Math.abs(ty - look.yaw) + Math.abs(tp - look.pitch) > .004) settle = true;
 turnBone(b.spine, look.yaw * .2, 0, yaw);
 turnBone(b.neck, look.yaw * .35, look.pitch * .4, yaw + look.yaw * .2);
 turnBone(b.head, look.yaw * .45, look.pitch * .6, yaw + look.yaw * .55);
 secondary(dt);
 return st;
}
async function loadVisitor() {
 const [buf, tex] = await Promise.all([
  fetch(srcOf('media/visiteur.bin')).then(r => { if (!r.ok) throw new Error('visiteur.bin ' + r.status); return r.arrayBuffer(); }),
  loadTexture(fileMode || mobile || quality < 1 || navigator.connection?.saveData ? 'media/visiteur.jpg' : 'media/visiteur-2k.jpg')]); // visage net sur grand écran
 await new Promise(r => idle(r));
 buildVisitor(buf, tex); renderer.initTexture(tex);
}

/* ---------- chargement progressif ---------- */
const fileMode = location.protocol === 'file:';
function srcOf(path) { return fileMode && window.art && window.art[path] || path; }
function loadTexture(path, {srgb = true, mips = true} = {}) {
 return new Promise((res, rej) => {
  const done = tex => { tex.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); tex.generateMipmaps = mips; tex.minFilter = mips ? T.LinearMipmapLinearFilter : T.LinearFilter; tex.needsUpdate = true; res(tex); };
  const src = srcOf(path);
  if ('createImageBitmap' in window && !/^data:/.test(src) && T.ImageBitmapLoader) {
   const l = new T.ImageBitmapLoader(); l.setOptions({imageOrientation: 'flipY', premultiplyAlpha: 'none'});
   l.load(src, bmp => { const t = new T.Texture(bmp); t.flipY = false; done(t); }, undefined, () => new T.TextureLoader().load(src, done, undefined, rej));
  } else new T.TextureLoader().load(src, done, undefined, rej);
 });
}
const idle = fn => ('requestIdleCallback' in window ? requestIdleCallback(fn, {timeout: 900}) : setTimeout(fn, 60));
// travail GPU différable (œuvres en haute définition) : seulement quand on ne défile pas, sinon il fait sauter des images
let lastScroll = 0;
addEventListener('scroll', () => { lastScroll = performance.now(); }, {passive: true});
const calme = (max = 6000) => new Promise(r => { const t0 = performance.now(); const f = () => performance.now() - lastScroll > 260 || performance.now() - t0 > max ? idle(r) : setTimeout(f, 120); f(); });
async function preload() {
 if (fileMode && !window.art) await new Promise(r => { const s = document.createElement('script'); s.src = 'art.js'; s.onload = s.onerror = r; document.head.append(s); });
 const big = !fileMode && !mobile && quality > 0 && renderer.capabilities.maxTextureSize >= 4096 && innerWidth * (devicePixelRatio || 1) > 1700; // atlas 4096 réservé aux écrans denses
 const visP = loadVisitor().then(() => { performance.mark('galerie:visiteur'); invalidate(); }, async e => { // repli : la silhouette découpée d’origine
  console.warn('Visiteur 3D indisponible', e); body = null;
  const vt = await loadTexture('media/visitor-cut.webp', {mips: false}); vt.wrapS = vt.wrapT = T.ClampToEdgeWrapping;
  await new Promise(r => idle(r)); renderer.initTexture(vt);
  [visitor, mirror].forEach(m => { m.material.uniforms.uMap.value = vt; m.material.uniforms.uReady.value = 1; });
 });
 try {
  atlasTex = await loadTexture(big ? 'media/atlas-4096.jpg' : 'media/atlas-2048.jpg');
  await new Promise(r => idle(r)); performance.mark('galerie:atlas'); renderer.initTexture(atlasTex);
  wall.material.uniforms.uAtlas.value = atlasTex; wall.material.uniforms.uReady.value = 1;
  focus.forEach(f => { f.material.uniforms.uMap.value = atlasTex; f.material.uniforms.uReady.value = 1; });
  invalidate();
  await visP;
  performance.mark('galerie:shaders'); if (renderer.compileAsync) await renderer.compileAsync(scene, cam); else renderer.compile(scene, cam); performance.mark('galerie:shaders-prets');
  await new Promise(r => idle(r)); warm(); performance.mark('galerie:prechauffe');
  invalidate();
  for (const p of PROJECTS) {
   const t = await loadTexture(p.src); await calme(); performance.mark('galerie:oeuvre-' + p.key); renderer.initTexture(t);
   const u = focus[PROJECTS.indexOf(p)].material.uniforms; u.uMap.value = t; u.uUv.value.set(0, 0, 1, 1); invalidate();
  }
 } catch (e) { console.warn('Texture', e); }
}

// premier rendu complet hors écran (canvas encore masqué) : envoi des géométries et liaison des programmes
// pendant un temps mort du chargement, et non à l’instant où l’on franchit l’arche
function warm() {
 if (uFromScroll() >= SHOW) return;
 const saved = [];
 scene.traverse(o => { if (o.isMesh) { saved.push([o, o.frustumCulled, o.visible]); o.frustumCulled = false; o.visible = true; } });
 applyPose(poses[2]); cam.updateMatrixWorld();
 renderer.render(scene, cam);
 renderer.clear(); // l’image de préchauffage n’est jamais présentée : le canvas reste de la couleur du fond
 saved.forEach(([o, f, v]) => { o.frustumCulled = f; o.visible = v; });
 dirty = true;
}

/* ---------- mise en page ---------- */
function layout() {
 W = stage.clientWidth; H = stage.clientHeight; mobile = W < 700 || innerWidth / innerHeight <= .85; // même seuil que la feuille de style (tablettes en portrait)
 rootTop = root.offsetTop;
 if (!live) return;
 root.style.height = (END * H + H) + 'px';
 const fov = mobile ? 64 : H < 560 ? 46 : 50;
 cam.fov = fov; cam.aspect = W / H; cam.updateProjectionMatrix();
 ratio = Math.min(devicePixelRatio || 1, mobile ? 2 : maxRatio) * (quality > 0 ? 1 : .75);
 renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
 // pose de départ : juste derrière le personnage, cadré comme le portrait à la fin de l’accueil (tête vers 8 %, taille en bas)
 const tanH = Math.tan(fov * Math.PI / 360), headF = mobile ? .13 : .08;
 const d0 = (TOP - WAIST) / (2 * tanH * (1 - headF)), h0 = WAIST + d0 * tanH;
 startPose = {pos: new T.Vector3(VS.x, h0, VS.z + d0), yaw: 0, pitch: 0, d0};
 // poses des cinq arrêts
 poses = PROJECTS.map((p, i) => stationPose(focus[i].userData.home));
 // position de lecture de chaque panneau, figée dans le monde face à la caméra de l’arrêt
 reading = poses.map(pose => readingPose(pose));
 dirty = true; invalidate();
}
function project(v) { const p = v.clone().project(cam); return {x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z}; }
function stationPose(home) {
 const V = new T.Vector3(VISITOR.x, 0, VISITOR.z);
 const dir = new T.Vector3(home.x - V.x, 0, home.z - V.z).normalize();
 const yaw = Math.atan2(-dir.x, -dir.z);
 const right = new T.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
 const rho = mobile ? 5.6 : 4.7, lat = mobile ? -.4 : -.3, hc = mobile ? 2.55 : 2.25, pitch = mobile ? -.1 : -.05;
 const pos = V.clone().addScaledVector(dir, -rho).addScaledVector(right, lat); pos.y = hc;
 return {pos, yaw, pitch};
}
function applyPose(p) { cam.position.copy(p.pos); cam.rotation.set(p.pitch, p.yaw, 0, 'YXZ'); }
function readingPose(pose) {
 const c = new T.PerspectiveCamera(cam.fov, cam.aspect); c.rotation.order = 'YXZ'; c.position.copy(pose.pos); c.rotation.set(pose.pitch, pose.yaw, 0); c.updateMatrixWorld();
 const d = mobile ? 5.2 : 5.8, tanH = Math.tan(cam.fov * Math.PI / 360), vh = tanH * d, vw = vh * cam.aspect;
 let fw = mobile ? 2 * vw * .88 : 2 * vw * .47; fw = Math.min(fw, 2 * vh * (mobile ? .4 : .6) * PW / PH);
 const local = mobile ? new T.Vector3(0, vh * .38, -d) : new T.Vector3(-vw * .36, vh * .12, -d);
 const pos = local.applyMatrix4(c.matrixWorld);
 const q = c.quaternion.clone(); if (!mobile) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), .085));
 return {pos, q, w: fw, h: fw * PH / PW};
}

/* ---------- position de défilement -> progression ---------- */
function uFromScroll() { return clamp((scrollY - rootTop) / H, 0, END); }
function camProgress(u) { // -1 départ, 0..4 arrêts, 5 sortie
 if (u < TRAVEL[0]) return -1;
 if (u < TRAVEL[1]) return -1 + s5(range(u, TRAVEL[0], TRAVEL[1]));
 for (let i = 0; i < 4; i++) {
  if (u <= C[i] + .25) return i;
  if (u < C[i + 1] - .25) return i + s5(range(u, C[i] + .25, C[i + 1] - .25));
 }
 if (u <= C[4] + .25) return 4;
 return 4 + s5(range(u, C[4] + .25, END - .15));
}
function camProgressLin(u) { // même trajet, sans paliers : vitesse continue pendant un saut
 if (u < TRAVEL[0]) return -1;
 if (u < C[0]) return -1 + range(u, TRAVEL[0], C[0]);
 if (u < C[4]) { const i = Math.min(3, Math.floor(u - C[0])); return i + range(u, C[i], C[i + 1]); }
 return camProgress(u);
}
function amounts(u) {
 return C.map(c => s5(range(u, c - .62, c - .24)) * (1 - s5(range(u, c + .26, c + .62))));
}
function poseAt(P, out) {
 if (P <= -1) { out.pos.copy(startPose.pos); out.yaw = 0; out.pitch = 0; return out; }
 if (P < 0) return followPose(P + 1, out);
 if (P >= 4) {
  const t = clamp(P - 4), a = poses[4];
  out.pos.set(mix(a.pos.x, 0, t), mix(a.pos.y, 3.4, t), mix(a.pos.z, VISITOR.z + 9.5, t));
  out.yaw = mix(a.yaw, 0, t); out.pitch = mix(a.pitch, -.08, t); return out;
 }
 // arc autour du visiteur entre deux arrêts
 const i = Math.floor(P), t = P - i, a = poses[i], b = poses[Math.min(4, i + 1)];
 const V = new T.Vector3(VISITOR.x, a.pos.y, VISITOR.z);
 const va = a.pos.clone().sub(V), vb = b.pos.clone().sub(V);
 const angA = Math.atan2(va.x, va.z), angB = Math.atan2(vb.x, vb.z), ang = mix(angA, angB, t), rad = mix(va.length(), vb.length(), t);
 out.pos.set(V.x + Math.sin(ang) * rad, mix(a.pos.y, b.pos.y, t), V.z + Math.cos(ang) * rad);
 out.yaw = mix(a.yaw, b.yaw, t); out.pitch = mix(a.pitch, b.pitch, t);
 return out;
}

// traversée : la caméra reste d’abord immobile (il s’éloigne vers l’arche), monte, puis le suit sur son propre trajet,
// à distance constante et légèrement décalée sur sa droite ; elle rejoint enfin la pose du premier arrêt
const fol = T ? {a: new T.Vector3(), ta: new T.Vector3(), v: new T.Vector3(), tv: new T.Vector3(), g: new T.Vector3()} : null;
function pathAt(arc, out, tan) { // point du trajet d’entrée à l’abscisse curviligne arc (prolongé en ligne droite avant le départ)
 if (arc <= 0) { inCurve.getTangentAt(0, tan); out.copy(inPts[0]).addScaledVector(tan, arc); return; }
 const s = Math.min(1, arc / inLen); inCurve.getPointAt(s, out); inCurve.getTangentAt(s, tan);
}
function followPose(t, out) {
 const sv = ss(range(t, .04, .98)), arcV = sv * inLen;        // même loi que le personnage (updateVisitor)
 const a0 = -startPose.d0, D = mobile ? 2.6 : 3.1, K = 2;
 const x = arcV - D - a0, camArc = a0 + (x <= 0 ? 0 : x < K ? x * x / (2 * K) : x - K / 2); // départ adouci (raccord C1)
 pathAt(camArc, fol.a, fol.ta); pathAt(arcV, fol.v, fol.tv);
 const rise = s5(range(t, .02, .32)), side = s5(range(t, .06, .4)) * (mobile ? .3 : .5);
 out.pos.set(fol.a.x - fol.ta.z * side, mix(startPose.pos.y, mobile ? 2.5 : 2.3, rise), fol.a.z + fol.ta.x * side);
 const lead = mix(30, 2.6, s5(range(t, 0, .3)));
 fol.g.copy(fol.v).addScaledVector(fol.tv, lead); fol.g.y = mix(startPose.pos.y, 1.2, rise);
 const dx = fol.g.x - out.pos.x, dz = fol.g.z - out.pos.z;
 let yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(fol.g.y - out.pos.y, Math.hypot(dx, dz));
 const e = s5(range(t, .72, 1)), s0 = poses[0];
 if (e > 0) { out.pos.lerp(s0.pos, e); yaw = angMix(yaw, s0.yaw, e); pitch = mix(pitch, s0.pitch, e); }
 out.yaw = yaw; out.pitch = pitch; return out;
}

/* ---------- rendu d’une image ---------- */
const pose = {pos: null, yaw: 0, pitch: 0};
function draw(u, dt) {
 let P = camProgress(u), amt = amounts(u);
 if (jump) {
  // pendant un saut : trajectoire sans arrêts intermédiaires, panneaux intermédiaires laissés au mur
  const t = clamp((performance.now() - jump.t0) / jump.dur);
  P = mix(P, camProgressLin(u), ss(t / .2));
  amt = amt.map((a, i) => (i - jump.from) * (i - jump.to) < 0 ? 0 : a);
 }
 const show = u >= SHOW;
 settle = false;
 if (ready) {
  if (!pose.pos) pose.pos = new T.Vector3();
  poseAt(P, pose);
  if (body && P > -1 && P < 0) { // traversée : la caméra garde le visiteur dans le cadre (écrans étroits)
   body.walkIn.c.getPointAt(ss(range(P + 1, .04, .98)), tmp.alt);
   const off = angWrap(Math.atan2(-(tmp.alt.x - pose.pos.x), -(tmp.alt.z - pose.pos.z)) - pose.yaw);
   const lim = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) * .6;
   pose.yaw += Math.sign(off) * Math.max(0, Math.abs(off) - lim);
  }
  // léger décalage au pointeur, amorti dans le temps
  const par = mobile || u < TRAVEL[0] + .8 ? 0 : 1;
  cam.position.copy(pose.pos); cam.position.x += pxs * .12 * par; cam.position.y += -pys * .06 * par;
  cam.rotation.set(pose.pitch - pys * .012 * par, pose.yaw - pxs * .02 * par, 0, 'YXZ');
  cam.updateMatrixWorld();
 }
 heroAt(u);
 if (canvas.classList.contains('on') !== show) {
  canvas.classList.toggle('on', show);
  // le canvas reste composité en permanence (pas de création de calque au passage de l’arche) ;
  // hors galerie il est simplement effacé à la couleur du fond, une seule fois
  if (!show && ready) renderer.clear();
 }
 hud(u, P, amt);
 if (!show || !ready || !onScreen) return;

 // lumière clé : devant la caméra dans la nef, au-dessus du visiteur dans l’abside
 const tr = P < 0 ? P + 1 : 1, w = s5(range(tr, .55, 1));
 const fwd = new T.Vector3(-Math.sin(pose.yaw), 0, -Math.cos(pose.yaw));
 const sh = scene.userData.shared;
 sh.uKey.value.set(mix(cam.position.x + fwd.x * 8, VISITOR.x, w), 6.2, mix(cam.position.z + fwd.z * 8, VISITOR.z - 3.2, w));
 sh.uCam.value.copy(cam.position);
 const best = amt.reduce((b, a, i) => a > amt[b] ? i : b, 0), amount = amt[best];
 sh.uDim.value = amount * .82;
 sh.uFogD.value = mix(.032, .024, w);
 const entry = 1 - s5(range(u, TRAVEL[0] + .5, TRAVEL[0] + 1.3));
 floor.material.uniforms.uEntryAmt.value = entry;
 sh.uKeyCol.value.setRGB(1, mix(.94, .84, entry), mix(.88, .76, entry));

 // panneaux : quitter l’emplacement, venir à hauteur de lecture, revenir
 focus.forEach((m, i) => {
  const a = s5(amt[i]), r = reading[i], d = m.userData;
  m.visible = !hidden.has(i);
  if (a <= 0) { m.position.copy(d.home); m.quaternion.copy(d.q); m.scale.set(PW * d.scale, PH * d.scale, 1); }
  else {
   const ctrl = d.home.clone().addScaledVector(d.n, 3.2); ctrl.y = mix(d.home.y, r.pos.y, .5);
   const k = 1 - a; // Bézier quadratique : sortir du mur puis rejoindre la position de lecture
   m.position.set(k * k * d.home.x + 2 * k * a * ctrl.x + a * a * r.pos.x, k * k * d.home.y + 2 * k * a * ctrl.y + a * a * r.pos.y, k * k * d.home.z + 2 * k * a * ctrl.z + a * a * r.pos.z);
   m.quaternion.copy(d.q).slerp(r.q, ss(a));
   m.scale.set(mix(PW * d.scale, r.w, a), mix(PH * d.scale, r.h, a), 1);
  }
  m.material.uniforms.uLift.value = ss(range(a, .55, 1));
  m.material.uniforms.uOther.value = i === best ? 0 : amount * .82;
  m.renderOrder = a > 0 ? 3 : 0;
 });
 const fc = PROJECTS[best].col;
 floor.material.uniforms.uFocusCol.value.setRGB(fc[0], fc[1], fc[2]);
 floor.material.uniforms.uFocusPos.value.copy(reading[best].pos);
 floor.material.uniforms.uFocusAmt.value = amount;

 // visiteur : personnage 3D qui marche et regarde les œuvres ; à défaut, silhouette toujours de dos
 let vx = VISITOR.x, vz = VISITOR.z;
 const rimMat = body ? charMat : visitor.material;
 rimMat.uniforms.uRim.value.setRGB(mix(1, fc[0], amount), mix(.86, fc[1], amount), mix(.8, fc[2], amount));
 rimMat.uniforms.uRimAmt.value = .28 + amount * .35;
 if (body) { const st = updateVisitor(P, amt, dt); vx = st.x; vz = st.z; charMat.uniforms.uSil.value = charMirMat.uniforms.uSil.value = 1 - s5(range(u, TRAVEL[0] - .05, TRAVEL[0] + .55)); }
 else { const yawV = Math.atan2(cam.position.x - vx, cam.position.z - vz); visitor.rotation.y = yawV; mirror.rotation.y = yawV; }
 floor.material.uniforms.uVisitor.value.set(vx, 0, vz);
 const key = sh.uKey.value, lx = vx - key.x, lz = vz - key.z;
 shadow.position.set(vx, .004, vz); shadow.rotation.set(-Math.PI / 2, Math.atan2(lx, lz), 0, 'YXZ'); shadow.scale.set(1.1, 1.1, 1);
 const near = Math.hypot(cam.position.x - vx, cam.position.z - vz);
 const vis = near > .45; shadow.visible = vis;
 if (body) body.group.visible = vis; else visitor.visible = mirror.visible = vis;

 renderer.render(scene, cam);
}

/* ---------- accueil (accueil.js) ---------- */
function heroAt(u) {
 if (u > 1.15) { if (opening.style.visibility !== 'hidden') { opening.style.visibility = 'hidden'; opening.inert = true; opening.classList.add('paused'); } return; }
 if (opening.style.visibility) opening.style.visibility = '';
 if (opening.inert !== u > .5) opening.inert = u > .5;
 opening.classList.toggle('paused', u > .85 || paused || !onScreen);
 if (window.Accueil) window.Accueil.scroll(u);
}

/* ---------- légende, boutons, progression ---------- */
let shown = -2;
const hudLast = {pr: '', vg: ''};
function hud(u, P, amt) {
 const pr = (u / END).toFixed(4); if (pr !== hudLast.pr) { hudLast.pr = pr; progEl.style.transform = 'scaleX(' + pr + ')'; }
 const vg = s5(range(u, 1.0, 1.6)).toFixed(3); if (vg !== hudLast.vg) { hudLast.vg = vg; vigEl.style.opacity = vg; }
 // plan de salle : rail de numéros sur l’accueil, effacé pendant la traversée, index complet une fois l’arche franchie
 const rail = u < .9, idx = rail ? 1 - s5(range(u, .12, .36)) : s5(range(u, 1.55, 1.9));
 idxNow = idx; exitIdx();
 if (stepsBox.classList.contains('rail') !== rail) stepsBox.classList.toggle('rail', rail);
 const best = amt.reduce((b, a, i) => a > amt[b] ? i : b, 0), a = amt[best];
 const vis = s5(range(a, .35, .9));
 caption.style.opacity = vis.toFixed(3);
 caption.style.transform = `translate3d(0, ${((1 - vis) * 18).toFixed(1)}px, 0)`;
 const inert = vis < .6; if (caption.inert !== inert) caption.inert = inert;
 if (shown !== best && a > .02) {
  shown = best; const p = PROJECTS[best];
  $('#number').textContent = 'Œuvre 0' + (best + 1) + ' / 05'; $('#work').textContent = p.title; $('#kind').textContent = p.kind; $('#status').textContent = p.status; $('#quote').textContent = p.quote;
  stage.style.setProperty('--accent', p.accent);
  $('#open').href = '#/projet/' + p.key; $('#open').setAttribute('aria-label', 'Ouvrir le projet ' + p.title);
 }
 const cur = u < .6 ? 0 : P < -.5 ? -1 : Math.round(clamp(P, 0, 4)) + 1;
 steps.forEach((b, j) => { const v = String(j === cur); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
 const txt = u < .5 ? 'Défiler pour entrer' : P < -.55 ? 'Le suivre dans la galerie' : P < 0 ? 'Entrer dans la galerie' : u > C[4] + .5 ? 'Index des œuvres' : 'Défiler pour avancer';
 if (hint.textContent !== txt) hint.textContent = txt;
}

/* ---------- boucle ---------- */
// plan de salle : visibilité de la galerie × sortie de salle (u est borné à END, la sortie lit le défilement brut)
let idxNow = 1, idxShown = -1;
function exitIdx() {
 const v = idxNow * (1 - s5(range((scrollY - rootTop) / H, END + .02, END + .3)));
 if (Math.abs(v - idxShown) < .002) return; idxShown = v;
 stepsBox.style.setProperty('--idx', v.toFixed(3)); const pe = v < .5 ? 'none' : ''; if (stepsBox.style.pointerEvents !== pe) stepsBox.style.pointerEvents = pe;
}
function invalidate() { if (!raf) raf = requestAnimationFrame(frame); }
function frame(now) {
 raf = 0;
 if (!live) return;
 const dt = last ? Math.min(.1, (now - last) / 1000) : .016; last = now;
 if (jump) {
  const t = clamp((now - jump.t0) / jump.dur), y = mix(jump.y0, jump.y1, io(t));
  scrollToY(y);
  if (t >= 1) jump = null;
 }
 const u = capture && window.__u !== undefined ? window.__u : uFromScroll();
 if (!capture) exitIdx();
 const k = 1 - Math.exp(-dt * 6);
 pxs += (mx - pxs) * k; pys += (my - pys) * k;
 const moving = Math.abs(mx - pxs) + Math.abs(my - pys) > .002;
 if (!paused && (dirty || u !== lastU || moving || jump || settle)) {
  uNow = u; lastU = u; dirty = false;
  draw(u, dt); adapt(now);
 }
 if (moving || jump || (settle && !paused)) invalidate(); else last = 0;
}
// qualité adaptative : réduit le ratio de pixels si les images dépassent durablement le budget
let slow = 0, fast = 0, prevT = 0, cooldown = 0;
function adapt(now) {
 if (!ready || !canvas.classList.contains('on')) { prevT = 0; return; }
 const d = prevT ? now - prevT : 0; prevT = now;
 if (!d || d > 100) return;
 if (d > 24) slow++; else slow = Math.max(0, slow - .5);
 if (d < 17.5) fast++; else fast = 0;
 if (now < cooldown) return;
 if (slow > 30 && ratio > .75) { ratio = Math.max(.75, ratio - .25); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); slow = 0; cooldown = now + 2500; dirty = true; }
 else if (fast > 600 && ratio < Math.min(devicePixelRatio || 1, mobile ? 2 : maxRatio)) { ratio += .25; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); fast = 0; cooldown = now + 4000; dirty = true; }
}

/* ---------- interactions ---------- */
function scrollToY(y) { window.scrollTo(0, Math.round(y)); }
window.scrollToY = scrollToY;
function yForU(u) { return rootTop + u * H; }
window.galleryY = yForU;
function goTo(u, to = -1) {
 if (!live) return;
 const y1 = yForU(u), y0 = scrollY, u0 = uFromScroll();
 if (reduce.matches || Math.abs(y1 - y0) < 2) { scrollToY(y1); return; }
 const du = Math.abs(u - u0);
 const from = amounts(u0).reduce((b, a, i, arr) => a > arr[b] ? i : b, 0);
 jump = {t0: performance.now(), dur: clamp(480 + Math.pow(du, .7) * 260, 620, 1700), y0, y1, from: amounts(u0)[from] > .1 ? from : (u0 < C[0] ? -9 : 9), to};
 invalidate();
}
steps.forEach((b, i) => b.addEventListener('click', () => goTo(i ? C[i - 1] : 0, i - 1)));
['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, e => { if (jump && !(e.target.closest && e.target.closest('.steps'))) jump = null; }, {passive: true}));
addEventListener('scroll', invalidate, {passive: true});
let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); }); });
stage.addEventListener('pointermove', e => {
 if (e.pointerType !== 'mouse') return;
 const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
 invalidate(); if (ready && canvas.classList.contains('on')) hoverAt(e.clientX - r.left, e.clientY - r.top);
}, {passive: true});
stage.addEventListener('pointerleave', () => { mx = my = 0; invalidate(); });
const ray = T ? new T.Raycaster() : null;
function pick(x, y) {
 ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
 const hit = ray.intersectObjects([...focus, wall], false)[0];
 if (!hit) return -1;
 if (hit.object === wall) return TILE_PROJECT(TILE_KEYS[wall.userData.slots[hit.instanceId].tile]);
 return hit.object.userData.project;
}
let hoverRaf = 0;
function hoverAt(x, y) { if (hoverRaf) return; hoverRaf = requestAnimationFrame(() => { hoverRaf = 0; canvas.style.cursor = pick(x, y) >= 0 ? 'pointer' : 'default'; }); }
canvas.addEventListener('click', e => {
 if (!ready) return;
 const r = canvas.getBoundingClientRect(), i = pick(e.clientX - r.left, e.clientY - r.top);
 if (i < 0) return;
 const amt = amounts(uFromScroll());
 if (amt[i] > .6) window.openCase?.(PROJECTS[i].key); else goTo(C[i], i);
});
if ('IntersectionObserver' in window) new IntersectionObserver(es => { onScreen = es[0].isIntersecting; opening.classList.toggle('paused', !onScreen); if (onScreen) { dirty = true; invalidate(); } }).observe(stage);

/* ---------- API pour les fiches ---------- */
window.cardRect = i => {
 if (!ready || !live) return null;
 const amt = amounts(uFromScroll()); if (amt[i] < .5) return null;
 const m = focus[i]; m.updateMatrixWorld();
 const pts = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([a, b]) => { const inset = new T.Vector3(a * (1 - 2 * BORDER / PW), b * (1 - 2 * BORDER / PH), 0).applyMatrix4(m.matrixWorld); return project(inset); });
 const r = canvas.getBoundingClientRect(), xs = pts.map(p => p.x), ys = pts.map(p => p.y);
 return {left: r.left + Math.min(...xs), top: r.top + Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys)};
};
window.galleryHide = (i, h) => { if (h) hidden.add(i); else hidden.delete(i); dirty = true; invalidate(); };
window.galleryPause = p => { paused = p; opening.classList.toggle('paused', p); if (!p) { dirty = true; invalidate(); } };
window.galleryLive = () => live;
window.galleryStation = i => yForU(C[Math.max(0, i)]);
if (capture) window.pose = u => { window.__u = u; dirty = true; invalidate(); };

/* ---------- démarrage ---------- */
layout();
if (live) {
 const start = () => idle(() => preload());
 if (document.readyState === 'complete') start(); else addEventListener('load', start, {once: true});
}
invalidate();
})();
