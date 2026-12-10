/* Mondes des fiches projet : Campus de l’Aubépin, LienNum, Toit à Moi, Contretemps.
   Même principe que la fiche Dalili (dalili.js) : chaque scène lit sa progression --p (0 → 1) posée au défilement.
   On peut remonter, accélérer, s’arrêter : rien ne tourne quand rien ne bouge (pas de boucle permanente).
   Chaque monde a sa propre signature, tirée du projet lui-même :
   - Campus : le signe se construit pétale par pétale, puis on passe le seuil ; la ligne verte du marquage au sol guide la lecture ;
   - LienNum : la courbe de confiance de Denise se dessine et fait défiler les dix scènes du storyboard ;
   - Toit à Moi : une porte s’ouvre sur les affiches, puis les écrans du quai ;
   - Contretemps : un disque qui tourne avec le défilement et une typographie qui s’étire avec le tempo.
   Mouvement réduit : tout est posé, rien n’est épinglé. Branché par cases.js (window.caseWorlds). */
(() => {
'use strict';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (a, b, v) => clamp((v - a) / (b - a));
const smooth = (a, b, v) => { const t = ramp(a, b, v); return t * t * (3 - 2 * t); };
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const byKey = parts => Object.fromEntries(parts.map(([k, n, t, b]) => [k, {n, t, b}]));
const fig = (src, alt, {w, h, cls = '', lazy = true, cap = true} = {}) => `<figure class="w-fig ${cls}"><button class="expand" data-large="${src}" data-caption="${esc(alt)}" aria-label="Agrandir : ${esc(alt)}"><img src="${src}" alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}${lazy ? ' loading="lazy"' : ''} decoding="async"></button>${cap ? `<figcaption>${alt}</figcaption>` : ''}</figure>`;
const nav = (parts, link) => `<nav class="w-nav chapters" aria-label="Sommaire du projet"><div>${parts.map(([k, n], j) => `<a href="${link(k)}" data-k="${k}"><span>${pad(j + 1)}</span><em>${n}</em></a>`).join('')}</div></nav>`;
const head = (P, k, j, label, extra = '', cls = '') => `<div class="w-head ${cls}"><small class="w-k">${pad(j)} · ${label}</small><h3 id="h-${k}">${P[k].n}</h3><p>${P[k].t}</p>${extra}</div>`;
const fil = cls => `<svg class="w-fil ${cls}" aria-hidden="true" preserveAspectRatio="none"><path class="halo"/><path class="ame"/><g class="pastilles"></g><circle class="tete" r="6"/></svg>`;

/* ---------- moteur commun ---------- */
function engine(dlg, root, cfg) {
 const still = reduce();
 root.classList.toggle('w-static', still);
 const ctx = {dlg, root, still, vh: 0, W: 0, mob: false};
 const scenes = [...root.querySelectorAll('[data-scene]')].map(el => ({el, kind: el.dataset.scene, pin: el.hasAttribute('data-pin'), top: 0, h: 0, on: false, p: -1, rest: +(el.dataset.rest ?? 1)}));
 const secs = [...root.querySelectorAll('section[id^="part-"]')].map(el => ({k: el.id.slice(5), el, top: 0}));
 const navs = [...root.querySelectorAll('.w-nav a')], bar = root.querySelector('.w-nav > div');
 const line = cfg.thread ? thread(root.querySelector('.w-fil'), cfg.thread) : null;
 let raf = 0, lraf = 0, here = null, W0 = 0, H0 = 0;
 // position d’un élément dans le repère du monde (fx, fy : fraction de sa boîte)
 ctx.at = (sel, fx = .5, fy = .5) => { const e = typeof sel === 'string' ? root.querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(), r0 = root.getBoundingClientRect(); return [r.left - r0.left + r.width * fx, r.top - r0.top + r.height * fy]; };
 ctx.scene = k => scenes.find(s => s.kind === k);
 function layout() {
  lraf = 0;
  ctx.vh = dlg.clientHeight; ctx.W = root.clientWidth; ctx.mob = ctx.W < 761;
  root.style.setProperty('--vh', ctx.vh + 'px');
  cfg.layout?.(ctx);
  const r0 = root.getBoundingClientRect();
  scenes.forEach(s => { s.top = s.el.getBoundingClientRect().top - r0.top; s.h = s.el.offsetHeight; });
  secs.forEach(s => { s.top = s.el.getBoundingClientRect().top - r0.top; });
  const H = root.scrollHeight;
  if (line && (ctx.W !== W0 || H !== H0)) { W0 = ctx.W; H0 = H; line.build(ctx); }
  update(true);
 }
 function update(force) {
  raf = 0;
  const vh = ctx.vh, rootTop = root.getBoundingClientRect().top;
  for (const s of scenes) {
   const top = rootTop + s.top, on = top < vh && top + s.h > 0;
   if (!on && !s.on && !force) continue;
   s.on = on;
   const p = still ? s.rest : s.pin ? clamp(-top / Math.max(1, s.h - vh)) : clamp((vh - top) / (s.h + vh));
   if (force || Math.abs(p - s.p) > 1e-4) { s.p = p; s.el.style.setProperty('--p', p.toFixed(4)); cfg.scenes?.[s.kind]?.(s, p, ctx); }
  }
  line?.update(-rootTop + vh * .62, still);
  let k = '';
  for (const s of secs) if (rootTop + s.top < vh * .5) k = s.k;
  if (k !== here) {
   here = k;
   navs.forEach(a => a.setAttribute('aria-current', a.dataset.k === k ? 'location' : 'false'));
   const a = navs.find(a => a.dataset.k === k);
   if (a && ctx.mob && bar) bar.scrollTo({left: a.offsetLeft - 18, behavior: still ? 'auto' : 'smooth'});
  }
 }
 const relayout = () => { if (!lraf) lraf = requestAnimationFrame(layout); };
 const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => update()); cfg.onScroll?.(ctx); };
 const ro = new ResizeObserver(relayout);
 dlg.addEventListener('scroll', onScroll, {passive: true});
 // apparitions, chiffres qui comptent une fois, vidéos muettes lues seulement à l’écran
 const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  const el = e.target;
  if (el.tagName === 'VIDEO') { if (e.isIntersecting && !still) el.play().catch(() => {}); else if (!e.isIntersecting) el.pause(); return; }
  if (!e.isIntersecting) return;
  el.classList.add('in'); io.unobserve(el);
  if (el.classList.contains('keyfigs')) countUp(el, still);
 }), {root: dlg, threshold: .2}) : null;
 root.querySelectorAll('.w-rv, .keyfigs, video[data-auto]').forEach(el => io ? io.observe(el) : el.classList.add('in'));
 const extra = cfg.mount?.(ctx);
 ro.observe(root);
 layout();
 return () => { dlg.removeEventListener('scroll', onScroll); ro.disconnect(); io?.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(lraf); root.querySelectorAll('video').forEach(v => v.pause()); extra?.(); };
}

function countUp(el, still) {
 if (still) return;
 el.querySelectorAll('b').forEach(b => {
  const txt = b.textContent, m = txt.match(/^([\d\s  ,]+)(.*)$/); if (!m) return;
  const num = parseFloat(m[1].replace(/[\s  ]/g, '').replace(',', '.')), dec = (m[1].split(',')[1] || '').replace(/\D/g, '').length, t0 = performance.now(), dur = 1500;
  if (!isFinite(num)) return;
  const fmt = v => v.toLocaleString('fr-FR', {minimumFractionDigits: dec, maximumFractionDigits: dec}).replace(/\s/g, ' ') + (/\s$/.test(m[1]) ? ' ' : '');
  b.style.minWidth = b.offsetWidth + 'px';
  const tick = now => { const k = ease((now - t0) / dur); if (k < 1) { b.textContent = fmt(num * k) + m[2]; requestAnimationFrame(tick); } else b.textContent = txt; };
  requestAnimationFrame(tick);
 });
}

/* fil de lecture : une courbe douce par des points clés, dessinée jusqu’à la hauteur du regard ; pastilles optionnelles */
function thread(svg, spec) {
 const halo = svg.querySelector('.halo'), ame = svg.querySelector('.ame'), tete = svg.querySelector('.tete'), g = svg.querySelector('.pastilles');
 let len = 0, samples = [], dots = [], shown = -1;
 return {
  build(ctx) {
   const W = ctx.W, H = ctx.root.scrollHeight;
   svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
   const P = spec.points(ctx).filter(Boolean);
   if (P.length < 2) return;
   let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
   for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], my = Math.max(0, y1 - y0) * .5; d += ` C${x0.toFixed(1)} ${(y0 + my).toFixed(1)} ${x1.toFixed(1)} ${(y1 - my).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
   halo.setAttribute('d', d); ame.setAttribute('d', d);
   len = ame.getTotalLength(); samples = []; let ym = -Infinity;
   for (let l = 0; l <= len + 23; l += 24) { const p = ame.getPointAtLength(Math.min(l, len)); ym = Math.max(ym, p.y); samples.push([Math.min(l, len), ym, p.x, p.y]); }
   halo.style.strokeDasharray = ame.style.strokeDasharray = len + ' ' + (len + 10);
   dots = []; shown = -1;
   if (spec.dots) { let s = ''; const step = ctx.mob ? spec.dots * .7 : spec.dots; for (let l = step * .6; l < len - 10; l += step) { const p = ame.getPointAtLength(l); dots.push(l); s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${ctx.mob ? 4 : 6.5}"/>`; } g.innerHTML = s; }
  },
  update(y, still) {
   if (!samples.length) return;
   let s;
   if (still) s = samples[samples.length - 1];
   else { let lo = 0, hi = samples.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (samples[m][1] < y) lo = m + 1; else hi = m; } s = samples[lo]; }
   halo.style.strokeDashoffset = ame.style.strokeDashoffset = (len - s[0]).toFixed(1);
   tete.setAttribute('cx', s[2].toFixed(1)); tete.setAttribute('cy', s[3].toFixed(1)); tete.style.opacity = !still && s[0] > 2 && s[0] < len - 2 ? 1 : 0;
   if (dots.length) { let n = 0; while (n < dots.length && dots[n] <= s[0]) n++; if (n !== shown) { const cs = g.children; for (let i = 0; i < cs.length; i++) cs[i].classList.toggle('on', i < n); shown = n; } }
  }
 };
}

/* ===================================================================================== */
/* Campus de l’Aubépin : « le seuil »                                                      */
/* ===================================================================================== */
// les cinq éléments du signe, tracés de la charte (Logo-Campus de l’aubepin.svg) : chemin, centre de la base
const PETALES = [
 ['M20.42,129.34c-9.42-24.7-4.71-47.86,14.13-69.48,18.84,21.62,23.55,44.78,14.13,69.48h-28.26Z', 34.55, 129.34],
 ['M58.1,106.18c-9.42-30.88-1.57-55.58,23.55-74.11,25.12,18.53,29.83,43.23,14.13,74.11h-37.68Z', 76.94, 106.18],
 ['M100.49,87.66c0-37.06,15.7-58.67,47.1-64.85v64.85h-47.1Z', 124.04, 87.66],
 ['M152.3,106.18c-15.7-30.88-10.99-55.58,14.13-74.11,25.12,18.53,32.97,43.23,23.55,74.11h-37.68Z', 171.14, 106.18],
 ['M199.41,129.34c-9.42-24.7-4.71-47.86,14.13-69.48,18.84,21.62,23.55,44.78,14.13,69.48h-28.26Z', 213.54, 129.34]];
const FLEUR = [-144, -72, 144, 0, 72];   // angle de chaque élément dans la fleur (le terracotta en bas à droite, comme sur la planche)
const ETAPES = [
 ['Observation', 'L’aubépine inspire une structure à cinq éléments.'],
 ['Simplification', 'Un élément devient l’unité de construction du symbole.'],
 ['Composition', 'L’assemblage fait émerger naturellement une arche.'],
 ['Le seuil', 'Le vide au centre : un passage, une ouverture.'],
 ['Épure', 'Le symbole est réduit à son expression essentielle.'],
 ['Le signe', 'La signature finale de l’identité visuelle.']];
const SEUILS = [0, .15, .3, .5, .63, .75];
const CP = {vert: '#1A3D2E', terra: '#E85A2C', vivant: '#2D6849', calc: '#F5F1E8', encre: '#13261d'};
const BANDES = [['Vert lisière', CP.vert, CP.calc, 'Couleur dominante'], ['Terracotta', CP.terra, '#FFFFFF', 'Accent : une entrée, une action'], ['Vert vivant', CP.vivant, CP.calc, 'Couleur secondaire'], ['Calcaire', CP.calc, CP.vert, 'Fond neutre']];
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const verdict = r => r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA grand texte' : 'décor seulement';
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(t))).toString(16).padStart(2, '0')).join('');
// douze établissements : positions dispersées (fractions de l’écran), puis alignées sur la ligne du sol
const DOUZE = [[.12, .22], [.31, .14], [.55, .2], [.78, .12], [.9, .32], [.68, .38], [.42, .36], [.2, .44], [.84, .56], [.6, .6], [.36, .58], [.08, .64]];
const signe = (cls = '') => `<svg class="cp-svg ${cls}" viewBox="-12 -16 272 182" aria-hidden="true"><g class="cp-guides"><circle cx="124" cy="96" r="58"/><line x1="-6" x2="254" y1="129.34" y2="129.34"/><line x1="124" x2="124" y1="-10" y2="160"/></g><path class="cp-porte" d="M98 106.2 V90 Q98 66 124 66 Q150 66 150 90 V106.2Z"/><g class="cp-petales">${PETALES.map(([d], i) => `<path data-i="${i}" d="${d}"/>`).join('')}</g><g class="cp-fleche"><path d="M124 150 V112"/><path d="M118 118 L124 111 L130 118"/></g></svg>`;

const campus = {
 html(parts, link) {
  const P = byKey(parts);
  return `<div class="monde w-campus" data-world>
 ${nav(parts, link)}
 ${fil('cp-fil')}
 <section id="part-contexte" aria-labelledby="h-contexte">
  <div class="cp-intro" data-scene="intro" data-pin data-rest=".5">
   <div class="w-pin">
    <div class="cp-douze" aria-hidden="true">${DOUZE.map(([x, y], i) => `<i style="--x:${x};--y:${y};--i:${i};--dx:${(((i * 37) % 11) - 5) * 9}px;--dy:${(((i * 53) % 9) - 4) * 12}px"></i>`).join('')}<b class="cp-sol"></b></div>
    <div class="cp-lignes"><small class="w-k">01 · ${P.contexte.n}</small><h3 id="h-contexte" class="sr">${P.contexte.n}</h3>
     ${['Douze établissements.', 'Une gare, un parc, une technopole.', 'Ils coexistent.', 'Il manque un signe commun.'].map((l, i) => `<p class="l l${i}">${l}</p>`).join('')}</div>
    <span class="w-defile" aria-hidden="true">Faire défiler</span>
   </div>
  </div>
  <div class="w-body cp-contexte"><p class="w-lead w-rv">${P.contexte.t}</p>${P.contexte.b}</div>
 </section>

 <section id="part-logotype" aria-labelledby="h-logotype">
  ${head(P, 'logotype', 2, 'Le signe')}
  <div class="cp-construction" data-scene="signe" data-pin data-rest="1">
   <div class="w-pin">
    <ol class="cp-etapes">${ETAPES.map(([b, e], i) => `<li data-i="${i}"><small>${pad(i + 1)}</small><b>${b}</b><em>${e}</em></li>`).join('')}</ol>
    <div class="cp-scene">${signe()}<div class="cp-mots" aria-hidden="true"><span>Passage</span><span>Ouverture</span><span>Seuil</span></div><div class="cp-nom"><b>Campus</b><span>de l’Aubépin</span></div></div>
    <div class="w-count" aria-hidden="true"><b>01</b><span>/ 06</span><i></i></div>
   </div>
  </div>
  <div class="w-body">${fig('cases/campus-signe.jpg', 'La planche d’origine : observation, simplification, composition, seuil, épure, signe', {w: 1600, h: 706, cls: 'w-rv'})}<div class="w-duo">${fig('cases/grid.jpg', 'Construction et grille', {w: 1600, h: 900, cls: 'w-rv'})}${fig('cases/versions.jpg', 'Déclinaisons sur fonds clairs et foncés', {w: 1600, h: 900, cls: 'w-rv'})}</div></div>
 </section>

 <section id="part-couleurs" class="cp-couleurs" aria-labelledby="h-couleurs">
  ${head(P, 'couleurs', 3, 'Couleurs et contraste')}
  <div class="cp-bandes" data-scene="bandes" data-pin data-rest="1">
   <div class="w-pin">
    <div class="cp-passage" aria-hidden="true">${signe('cp-final')}<p>Passer le seuil</p></div>
    <div class="cp-bandes-in">${BANDES.map(([n, c, t, r], i) => { const k = contraste(c, t); return `<div class="cp-bande" style="--c:${c};--t:${t};--i:${i}"><span class="cp-aa" aria-hidden="true">Aa</span><b>${n}</b><code>${c}</code><em>${r}</em><small>Texte ${t === '#FFFFFF' ? 'blanc' : t === CP.calc ? 'calcaire' : 'vert lisière'} : ${k.toFixed(1).replace('.', ',')} : 1 · ${verdict(k)}</small></div>`; }).join('')}</div>
   </div>
  </div>
  <div class="w-body cp-typo"><div class="cp-specimen w-rv"><small class="w-k">Typographies de la charte</small><p class="cp-spec-titre">Faire campus.</p><p class="cp-spec-txt">Archivo Black pour les titres, Inter pour la lecture. Les contrastes ci-dessus sont recalculés ici à partir des valeurs hexadécimales de la charte (formule WCAG 2.1).</p></div>
   ${fig('cases/campus-contraste.jpg', 'Le contraste démontré dans la charte, pour chaque couple de couleurs', {w: 1600, h: 844, cls: 'w-rv'})}${fig('cases/patterns.jpg', 'Motifs issus du paysage et du signe', {w: 1600, h: 900, cls: 'w-rv'})}</div>
 </section>

 <section id="part-edition" aria-labelledby="h-edition">
  ${head(P, 'edition', 4, 'Édition et papeterie')}
  <div class="cp-rail" data-scene="rail" data-pin data-rest="0">
   <div class="w-pin"><div class="cp-rail-in">
    ${[['cases/book.jpg', 'Plaquette étudiante et double page', 1672, 941], ['cases/cards.jpg', 'Cartes de visite, recto et verso', 1536, 1024], ['cases/poster.jpg', 'Affiche du Festival du seuil', 717, 1076], ['cases/bag.jpg', 'Déclinaison sur toile', 607, 758]].map(([s, a, w, h], i) => `<div class="cp-piece" style="--r:${(w / h).toFixed(3)}"><small>${pad(i + 1)} / 04</small>${fig(s, a, {w, h})}</div>`).join('')}
   </div><div class="cp-rail-bar" aria-hidden="true"><i></i></div></div>
  </div>
 </section>

 <section id="part-signaletique" class="cp-signal" aria-labelledby="h-signaletique">
  ${head(P, 'signaletique', 5, 'Signalétique')}
  <div class="cp-totems" data-scene="totems">
   ${fig('cases/sign.jpg', 'Proposition de totem vert, à l’entrée du parc', {w: 829, h: 554, cls: 'cp-t1'})}${fig('cases/sign2.jpg', 'Variante terracotta', {w: 1004, h: 565, cls: 'cp-t2'})}
  </div>
  <div class="w-body">${fig('cases/campus-sol.jpg', 'Marquage au sol : résine verte, pastilles terracotta, pictogrammes blancs', {w: 1600, h: 890, cls: 'w-rv'})}<p class="cp-parc" aria-hidden="true">Parc <span>→</span></p></div>
 </section>

 <section id="part-digital" aria-labelledby="h-digital">
  ${head(P, 'digital', 6, 'Du campus à l’écran')}
  <div class="cp-ecran" data-scene="ecran">${fig('cases/desktop.jpg', 'Accueil du site, maquette', {w: 1260, h: 779})}</div>
  <div class="w-body"><div class="cp-cols" data-scene="cols">
   <div class="cp-col">${fig('cases/campus-app.jpg', 'Application du quotidien étudiant : accueil, plan, vie étudiante', {w: 1600, h: 890})}${fig('cases/social.jpg', 'Publication pour les réseaux sociaux', {w: 1080, h: 1080})}</div>
   <div class="cp-col">${fig('cases/campus-ds.jpg', 'Composants du design system', {w: 1600, h: 890})}${fig('cases/sweat.jpg', 'Application textile', {w: 1080, h: 1080})}</div>
  </div></div>
 </section>
</div>`;
 },
 scenes: {
  intro(s, p) {
   // les douze points dérivent, puis se posent sur la ligne du sol
   s.el.style.setProperty('--conv', smooth(.6, .9, p).toFixed(4));
  },
  signe(s, p, ctx) {
   const st = s.st || (s.st = {paths: [...s.el.querySelectorAll('.cp-petales path')], lis: [...s.el.querySelectorAll('.cp-etapes li')], count: s.el.querySelector('.w-count b'), i: -1});
   const bloom = ctx.still ? 1 : smooth(0, .1, p), comp = ctx.still ? 1 : smooth(.3, .46, p), seuil = ctx.still ? 0 : smooth(.5, .56, p) * (1 - smooth(.63, .68, p));
   const signeT = ctx.still ? 1 : smooth(.75, .82, p), simp = ctx.still ? 0 : smooth(.15, .2, p) * (1 - smooth(.27, .32, p));
   st.paths.forEach((el, i) => {
    const [, bx, by] = PETALES[i], a = FLEUR[i] * Math.PI / 180, t = comp;
    const fx = 124 + Math.sin(a) * 5, fy = 80 - Math.cos(a) * 5;
    const tx = lerp(fx, bx, t), ty = lerp(fy, by, t), rot = lerp(FLEUR[i] + (1 - bloom) * -50, 0, t), sc = lerp(.86 * bloom, 1, t);
    el.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${-bx} ${-by})`);
    // couleur : fleur verte (cenelle terracotta), arche en vert lisière, puis les couleurs du signe
    const fleur = i === 2 ? CP.terra : CP.vivant, final = i === 2 ? CP.terra : i % 2 ? CP.vivant : CP.vert;
    el.setAttribute('fill', signeT > 0 ? mix(CP.vert, final, signeT) : mix(fleur, CP.vert, comp));
    el.style.opacity = i === 1 ? 1 : 1 - simp * .82;
   });
   s.el.style.setProperty('--seuil', seuil.toFixed(3)); s.el.style.setProperty('--comp', (comp * (1 - smooth(.63, .7, p))).toFixed(3));
   s.el.style.setProperty('--simp', simp.toFixed(3)); s.el.style.setProperty('--signe', signeT.toFixed(3));
   let i = 0; SEUILS.forEach((v, j) => { if (p >= v) i = j; });
   if (i !== st.i) { st.i = i; st.count.textContent = pad(i + 1); st.lis.forEach((li, j) => { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); }); }
  },
  bandes(s, p, ctx) {
   // 0 → .34 : on traverse le seuil du signe ; puis les quatre couleurs montent l’une après l’autre
   const z = ctx.still ? 1 : smooth(.04, .34, p);
   s.el.style.setProperty('--z', z.toFixed(4)); s.el.style.setProperty('--zs', (1 + Math.pow(z, 2.4) * 36).toFixed(3));
   s.el.querySelectorAll('.cp-bande').forEach((b, i) => b.style.setProperty('--b', (ctx.still ? 1 : smooth(.38 + i * .1, .56 + i * .1, p)).toFixed(4)));
  },
  rail(s, p, ctx) {
   if (ctx.still || ctx.mob) return;
   const st = s.st || {};
   s.el.querySelector('.cp-rail-in').style.transform = `translate3d(${(-(st.over || 0) * smooth(.04, .96, p)).toFixed(1)}px,0,0)`;
  },
  totems(s, p, ctx) { if (!ctx.still) s.el.style.setProperty('--q', (p - .5).toFixed(4)); },
  cols(s, p, ctx) { if (!ctx.still && !ctx.mob) s.el.querySelectorAll('.cp-col').forEach((c, j) => { c.style.transform = `translate3d(0,${((.5 - p) * [60, -60][j]).toFixed(1)}px,0)`; }); }
 },
 layout(ctx) {
  // rail horizontal : la hauteur de la piste suit la largeur à parcourir
  const s = ctx.scene('rail'); if (!s) return;
  const inner = s.el.querySelector('.cp-rail-in');
  const over = ctx.mob || ctx.still ? 0 : Math.max(0, Math.max(inner.scrollWidth, inner.offsetWidth) - ctx.W);
  s.st = {over};
  s.el.style.height = ctx.mob || ctx.still ? '' : (ctx.vh + over * 1.1) + 'px';
 },
 thread: {
  dots: 150,
  points(ctx) {
   const {root, vh, W, mob} = ctx, r0 = root.getBoundingClientRect(), side = mob ? 8 : W * .03; // téléphone : collée au bord, jamais sur le texte
   const S = k => ctx.scene(k), top = s => s.el.getBoundingClientRect().top - r0.top;
   const gap = k => { const h = root.querySelector(`#part-${k} .w-head`); if (!h) return []; const r = h.getBoundingClientRect(), t = h.querySelector('h3').getBoundingClientRect(), q = h.querySelector(':scope > p'); const x = mob ? side : q ? (t.right + q.getBoundingClientRect().left) / 2 - r0.left : W * .5; return [[x, r.top - r0.top + r.height * .3], [x, r.top - r0.top + r.height * .92]]; };
   const pin = k => { const s = S(k); if (!s) return []; const t = top(s); return [[side, t + vh * .3], [side, t + s.el.offsetHeight - vh * .4]]; };
   const intro = S('intro'), it = top(intro) + intro.el.offsetHeight;
   // téléphone : la ligne rejoint le bord dès la fin de l’intro, avant le premier paragraphe
   return [[W * .5, it - vh * .2], mob ? [side, it + 40] : [W * .5, it + vh * .25],
    ...gap('logotype'), ...pin('signe'), ...gap('couleurs'), ...pin('bandes'), ...gap('edition'), ...pin('rail'), ...gap('signaletique'),
    ctx.at('.cp-totems', mob ? .06 : .5, .1), ctx.at('.cp-parc', 0, .5)];
  }
 }
};

/* ===================================================================================== */
/* LienNum : « pas à pas »                                                                 */
/* ===================================================================================== */
// courbe émotionnelle lue sur la carte d’expérience du livrable 2 (0 = stress, 1 = confiance)
const SCENES = [
 ['Le déclencheur', 'Denise reçoit un courrier : son rendez-vous chez le spécialiste doit être pris en ligne. Seule chez elle, elle fixe son téléphone, inquiète de mal faire.', .26],
 ['La dépendance', 'Elle appelle sa fille pour l’aider, mais celle-ci est au travail et n’a pas le temps. Denise se sent dépendante et un peu découragée.', .17],
 ['La découverte', 'Au CCAS de sa ville, une médiatrice numérique lui présente LienNum, une app gratuite pour l’accompagner à son rythme.', .5],
 ['L’installation et l’accueil', 'De retour chez elle, elle installe l’app. Le premier écran la rassure aussitôt : « LienNum vous accompagne, à votre rythme, sans jugement. »', .63],
 ['L’auto-évaluation', 'L’app lui pose quelques questions simples sur son aisance numérique : « Avez-vous déjà pris un rendez-vous en ligne ? »', .58],
 ['Le résultat encourageant', 'Pas de note, pas de classement : l’app la félicite pour ce qu’elle sait déjà faire et lui propose des tutoriels adaptés. Elle se sent comprise.', .71],
 ['Le choix du tutoriel', 'Elle sélectionne le tutoriel qui la concerne : « Prendre un rendez-vous médical ». Les thèmes sont clairs, avec de grandes icônes.', .63],
 ['Le blocage', 'Guidée pas à pas, elle essaie de se connecter à son compte Doctolib, mais échoue à accéder à son espace. Elle commence à douter d’elle-même et envisage d’abandonner.', .2],
 ['L’aide humaine', 'Elle ose appuyer sur « Être aidée » et lance un appel avec un médiateur bénévole, qui la guide pas à pas avec bienveillance. Le soulagement revient.', .54],
 ['La réussite et la fierté', 'Le rendez-vous est confirmé. Denise range son téléphone, fière d’avoir réussi seule, et impatiente d’en parler à ses amies.', .83]];
const zone = v => v < 1 / 3 ? ['stress', 'Stress'] : v < 2 / 3 ? ['doute', 'Hésitation'] : ['confiance', 'Confiance'];
const CHIFFRES = [[61.9, 1, ' %', 'des 75 ans et plus en situation d’illectronisme', 'INSEE, 2021'], [70, 0, ' %', 'des 70 ans et plus sont équipés d’un smartphone', 'Baromètre du numérique, 2024'], [1, 0, '', 'frein cité : la confiance en soi, avant le matériel', 'CRÉDOC, 2024', 'N° ']];
const ECRANS = [['Accueil', 'Une promesse rassurante : à votre rythme, sans jugement.'], ['Auto-évaluation', 'Une seule question à la fois, sur un ton bienveillant.'], ['Résultat encourageant', 'Un retour positif, sans note ni classement.'], ['Choix du tutoriel', 'De grandes icônes et les démarches prioritaires.'], ['Tutoriel guidé', 'Pas à pas, progression visible, bouton « Recommencer ».'], ['Aide humaine', 'Un médiateur joignable en un geste.'], ['Confirmation', 'Le rendez-vous est confirmé, la réussite est valorisée.']];
const CITATION = 'J’ai peur d’appuyer sur le mauvais bouton et de tout casser.';

const liennum = {
 html(parts, link) {
  const P = byKey(parts), mots = CITATION.split(' ');
  return `<div class="monde w-lien" data-world>
 ${nav(parts, link)}
 <section id="part-constat" aria-labelledby="h-constat">
  <div class="ln-intro" data-scene="chiffres" data-pin data-rest="1">
   <div class="w-pin">
    <small class="w-k">01 · ${P.constat.n}</small><h3 id="h-constat" class="sr">${P.constat.n}</h3>
    <div class="ln-chiffres">${CHIFFRES.map(([v, d, suf, t, src, pre = ''], i) => `<div class="ln-chiffre" data-i="${i}"><b><span class="ln-pre">${pre}</span><span class="ln-v" data-v="${v}" data-d="${d}">${pre ? v : String(v).replace('.', ',')}</span>${suf}</b><p>${t}</p><cite>${src}</cite></div>`).join('')}</div>
    <p class="ln-chute">Le premier frein n’est pas le matériel.<br><em>C’est la peur de mal faire.</em></p>
   </div>
  </div>
  <div class="w-body"><p class="w-lead w-rv">${P.constat.t}</p>${fig('cases/lien-chiffres.jpg', 'La fracture numérique des seniors · planche du livrable 1', {w: 1600, h: 890, cls: 'w-rv'})}</div>
 </section>

 <section id="part-persona" aria-labelledby="h-persona">
  <div class="ln-cit" data-scene="citation" data-pin data-rest="1">
   <div class="w-pin">
    <img class="ln-denise" src="cases/lien/denise.webp" alt="Denise, persona illustré du projet" width="900" height="600" loading="lazy" decoding="async">
    <div class="ln-cit-txt"><small class="w-k">02 · Persona</small><h3 id="h-persona">${P.persona.n}</h3>
     <blockquote class="ln-mots" style="--n:${mots.length}">${mots.map((m, i) => `<span style="--i:${i}">${m}</span>`).join(' ')}</blockquote>
     <p class="ln-qui">Denise, 70 ans · persona de travail</p></div>
   </div>
  </div>
  <div class="w-body"><p class="w-lead w-rv">${P.persona.t}</p><div class="w-duo">${fig('cases/lien-denise.jpg', 'Fiche persona A : Denise, 70 ans', {w: 1600, h: 890, cls: 'w-rv'})}${fig('cases/lien-marcel.jpg', 'Fiche persona B : Marcel', {w: 1600, h: 890, cls: 'w-rv'})}</div></div>
 </section>

 <section id="part-storyboard" aria-labelledby="h-storyboard">
  ${head(P, 'storyboard', 3, 'Storyboard')}
  <div class="ln-courbe" data-scene="courbe" data-pin data-rest="1" style="--n:${SCENES.length}">
   <div class="w-pin">
    <div class="ln-cadres">${SCENES.map(([t], i) => `<img data-i="${i}" src="cases/lien/scene${pad(i + 1)}.webp" alt="Scène ${i + 1} : ${esc(t)}" width="640" height="640" ${i > 1 ? 'loading="lazy"' : ''} decoding="async">`).join('')}</div>
    <ol class="ln-textes">${SCENES.map(([t, d, v], i) => `<li data-i="${i}" data-z="${zone(v)[0]}"><small>Scène ${pad(i + 1)} · <span>${zone(v)[1]}</span></small><b>${t}</b><p>${d}</p></li>`).join('')}</ol>
    <div class="ln-g" aria-hidden="true"><svg class="ln-graph"></svg><div class="ln-zones"><span>Confiance</span><span>Hésitation</span><span>Stress</span></div></div>
   </div>
  </div>
  <div class="w-body"><p class="w-note">Les quatre planches du livrable, à agrandir :</p>${P.storyboard.b}</div>
 </section>

 <section id="part-parcours" aria-labelledby="h-parcours">
  ${head(P, 'parcours', 4, 'Carte d’expérience')}
  <div class="w-body"><div class="ln-loupe" data-scene="loupe">${fig('cases/journey.jpg', 'Courbe émotionnelle du scénario de Denise · carte d’expérience du livrable 2', {w: 2100, h: 1182})}</div>${fig('cases/map.jpg', 'Carte détaillée du parcours · agrandir pour lire', {w: 1920, h: 1080, cls: 'w-rv'})}</div>
 </section>

 <section id="part-ecrans" aria-labelledby="h-ecrans">
  ${head(P, 'ecrans', 5, 'Maquette Figma')}
  <div class="walk ln-walk">
   <ol class="ln-liste">${ECRANS.map(([t], i) => `<li><button type="button" data-go="${i}"${i ? '' : ' aria-current="step"'}><span>${pad(i + 1)}</span>${t}</button></li>`).join('')}</ol>
   <div class="ln-tel"><div class="ln-ecran"><img id="screen" class="s0" src="cases/screen0.jpg" alt="${ECRANS[0][0]}" width="360" height="720"></div></div>
   <div class="ln-info"><div class="ln-prog" aria-hidden="true"><i></i></div><small id="count" aria-live="polite">01 / 07</small><h4 id="stepname">${ECRANS[0][0]}</h4><p id="stepnote">${ECRANS[0][1]}</p>
    <div class="walkbtns"><button id="prev" disabled aria-label="Écran précédent">←</button><button id="next" aria-label="Écran suivant">→</button></div></div>
  </div>
 </section>

 <section id="part-accessibilite" aria-labelledby="h-accessibilite">
  ${head(P, 'accessibilite', 6, 'Hypothèses à tester')}
  <div class="w-body"><ol class="ln-hyp">${['Retrouver seule le bouton d’aide, à chaque étape.', 'Comprendre la confirmation sans relire l’écran.', 'Savoir reprendre une étape interrompue.'].map((h, i) => `<li class="w-rv"><span>${pad(i + 1)}</span><b>${h}</b><em>À tester</em></li>`).join('')}</ol>
   <div class="w-duo">${fig('cases/screen4.jpg', 'Le tutoriel en cours', {w: 282, h: 612, cls: 'w-rv ln-mini'})}${fig('cases/screen5.jpg', 'Le recours à une aide humaine', {w: 282, h: 597, cls: 'w-rv ln-mini'})}</div></div>
 </section>
</div>`;
 },
 scenes: {
  chiffres(s, p, ctx) {
   const st = s.st || (s.st = {cs: [...s.el.querySelectorAll('.ln-chiffre')], last: []});
   st.cs.forEach((c, i) => {
    // chaque chiffre entre, compte avec le défilement, se stabilise pour la lecture, puis cède la place ; le dernier reste
    const a = .03 + i * .27, inn = ctx.still ? 1 : smooth(a, a + .07, p), out = ctx.still || i === 2 ? 1 : 1 - smooth(a + .24, a + .28, p);
    c.style.setProperty('--in', inn.toFixed(3)); c.style.setProperty('--out', out.toFixed(3));
    if (i === 2) return;
    const v = c.querySelector('.ln-v'), tgt = +v.dataset.v, d = +v.dataset.d;
    const k = ctx.still ? 1 : ease(ramp(a + .01, a + .13, p)), txt = (tgt * k).toFixed(d).replace('.', ',');
    if (st.last[i] !== txt) { st.last[i] = txt; v.textContent = txt; }
   });
   s.el.style.setProperty('--chute', (ctx.still ? 1 : smooth(.84, .92, p)).toFixed(3));
  },
  courbe(s, p, ctx) {
   if (!s.geo) return;
   const st = s.st || (s.st = {imgs: [...s.el.querySelectorAll('.ln-cadres img')], lis: [...s.el.querySelectorAll('.ln-textes li')], dots: [...s.el.querySelectorAll('.ln-graph circle[data-i]')], tete: s.el.querySelector('.ln-tete'), trace: s.el.querySelector('.ln-trace'), i: -1});
   const n = SCENES.length, f = ctx.still ? n - 1 : clamp(p * n, 0, n - .001), i = Math.floor(f), P = s.geo;
   // la tête rejoint le point de la scène affichée au début de son étape, puis s’y pose pendant la lecture
   const q = ctx.still || !i ? 1 : smooth(0, .4, f - i), h = Math.max(0, i - 1);
   const x = lerp(P[h][0], P[i][0], q), y = lerp(P[h][1], P[i][1], q);
   st.tete.setAttribute('cx', x.toFixed(1)); st.tete.setAttribute('cy', y.toFixed(1));
   st.trace.style.strokeDashoffset = (1 - (ctx.still ? 1 : (h + (i ? q : 0)) / (n - 1))).toFixed(4);
   if (i !== st.i) {
    st.i = i; s.el.dataset.z = zone(SCENES[i][2])[0];
    st.imgs.forEach((im, k) => { im.classList.toggle('on', k === i); im.classList.toggle('past', k < i); });
    st.lis.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); });
    st.dots.forEach((c, k) => c.classList.toggle('on', k <= i));
    // précharge la scène suivante
    const nx = st.imgs[i + 1]; if (nx && nx.loading === 'lazy') nx.loading = 'eager';
   }
  }
 },
 layout(ctx) {
  // la courbe est recalculée à la taille réelle du graphique : pas de déformation, des points ronds
  const s = ctx.scene('courbe'); if (!s) return;
  const svg = s.el.querySelector('.ln-graph'), r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
  const W = 1000, H = Math.max(80, W * r.height / r.width), m = Math.min(16, H * .1), b = (H - 2 * m) / 3;
  const x0 = ctx.mob ? 26 : W * .12, x1 = W - 26; // à gauche, la place des étiquettes Confiance / Hésitation / Stress
  const pts = SCENES.map(([, , v], i) => [x0 + i * (x1 - x0) / 9, m + (1 - v) * (H - 2 * m)]);
  svg.setAttribute('viewBox', `0 0 ${W} ${H.toFixed(1)}`);
  svg.innerHTML = ['confiance', 'doute', 'stress'].map((z, k) => `<rect class="z-${z}" x="0" y="${(m + k * b).toFixed(1)}" width="${W}" height="${b.toFixed(1)}" rx="6"/>`).join('')
   + `<path class="ln-trace" d="${pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ')}" pathLength="1"/>`
   + pts.map(([x, y], i) => `<circle data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(H * .045).toFixed(1)}"/>`).join('')
   + `<circle class="ln-tete" r="${(H * .075).toFixed(1)}" cx="${pts[0][0]}" cy="${pts[0][1].toFixed(1)}"/>`;
  s.geo = pts; s.st = null;
 },
 mount(ctx) {
  // sept écrans : boutons, liste, flèches du clavier et glissement (identifiants attendus par les tests)
  const root = ctx.root, pic = root.querySelector('#screen'), walk = root.querySelector('.ln-walk');
  const prev = root.querySelector('#prev'), next = root.querySelector('#next'), list = [...root.querySelectorAll('.ln-liste button')];
  let n = 0;
  for (let k = 1; k < 7; k++) { const im = new Image(); im.src = 'cases/screen' + k + '.jpg'; }
  const go = m => {
   m = Math.min(6, Math.max(0, m)); if (m === n) return; const dir = m > n ? 1 : -1; n = m;
   pic.src = 'cases/screen' + n + '.jpg'; pic.className = 's' + n; pic.alt = root.querySelector('#stepname').textContent = ECRANS[n][0];
   root.querySelector('#stepnote').textContent = ECRANS[n][1]; root.querySelector('#count').textContent = pad(n + 1) + ' / 07';
   prev.disabled = !n; next.disabled = n === 6; walk.style.setProperty('--k', n / 6);
   list.forEach((b, k) => k === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
   if (!ctx.still) { pic.animate([{transform: `translate3d(${dir * 18}%,0,0) scale(.96)`, opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520, easing: 'cubic-bezier(.16,1,.3,1)'}); walk.querySelector('.ln-info').animate([{opacity: .2, transform: `translate3d(0,${10}px,0)`}, {opacity: 1, transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.16,1,.3,1)'}); }
  };
  prev.onclick = () => go(n - 1); next.onclick = () => go(n + 1);
  list.forEach((b, k) => b.onclick = () => go(k));
  walk.tabIndex = 0; walk.setAttribute('aria-label', 'Écrans de la maquette LienNum, flèches gauche et droite pour naviguer');
  walk.onkeydown = e => { if (e.key === 'ArrowRight') { go(n + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(n - 1); e.preventDefault(); } };
  let x0 = null;
  walk.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
  walk.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? n + 1 : n - 1); x0 = null; }, {passive: true});
 }
};

/* ===================================================================================== */
/* Toit à Moi : « la porte »                                                               */
/* ===================================================================================== */
// chronologie de la piste Toit à Moi, en écrans de défilement : [arrivée début, fin, départ début, fin] de chaque affiche
const TM = {U: 9.6, quais: [[2.7, 3.5, 5.2, 6], [5.2, 6, 7.3, 8.1], [7.3, 8.1, 0, 0]], ancres: [['collectif', 6.1], ['luxe', 8.4]]};
const AFFICHES = {quotidien: ['media/01.jpg', 'Affiche « Bientôt, plus qu’une chaise. »'], collectif: ['media/02.jpg', 'Affiche « Un toit se construit ensemble. »'], luxe: ['media/03.jpg', 'Affiche « Un toit ne devrait pas être un luxe. »']};
const toit = {
 html(parts, link) {
  const P = byKey(parts);
  const quai = (k, j, extra = '') => `<div class="tm-quai tm-${k}">
    <figure class="tm-panneau"><button class="expand" data-large="${AFFICHES[k][0]}" data-caption="${esc(AFFICHES[k][1])}" aria-label="Agrandir : ${esc(AFFICHES[k][1])}">${k === 'collectif' ? [0, 1, 2].map(t => `<img class="tm-tranche" style="--t:${t}" src="${AFFICHES[k][0]}" alt="${t ? '' : esc(AFFICHES[k][1])}" width="1100" height="733" decoding="async">`).join('') : `<img src="${AFFICHES[k][0]}" alt="${esc(AFFICHES[k][1])}" width="1100" height="733" decoding="async">`}${extra}</button></figure>
    <div class="tm-texte"><small class="w-k">${pad(j)} · Affiche ${pad(j)} / 03</small><h3 id="h-${k}">${P[k].n}</h3><p>${P[k].t}</p></div>
   </div>`;
  // une seule piste épinglée : la porte, puis les trois affiches qui se relaient sur le quai (aucun écran vide entre elles) ;
  // les chapitres 2 et 3 sont des ancres posées au moment exact où leur affiche est au centre
  return `<div class="monde w-toit" data-world>
 ${nav(parts, link)}
 <section id="part-quotidien" class="tm-piste" data-scene="toit" data-pin data-rest="1" style="--U:${TM.U}" aria-labelledby="h-quotidien">
  ${TM.ancres.map(([k, u]) => `<section id="part-${k}" class="tm-ancre" data-pin style="--u:${u}" aria-labelledby="h-${k}"></section>`).join('')}
  <div class="w-pin">
   <div class="tm-salle" aria-hidden="true">
    <div class="tm-lumiere"></div><div class="tm-sol"></div>
    <div class="tm-cadre"><img class="tm-dedans" src="media/01.jpg" alt="" width="1100" height="733" decoding="async"><div class="tm-battant"><i></i></div></div>
   </div>
   <p class="tm-l tm-l0" aria-hidden="true">L’indignation<br>ouvre les yeux.</p>
   <p class="tm-l tm-l1" aria-hidden="true">Votre don<br>ouvre <em>une porte.</em></p>
   <small class="tm-src">Accroches de la campagne · projet étudiant non diffusé</small>
   <span class="w-defile" aria-hidden="true">Faire défiler</span>
   ${quai('quotidien', 1)}${quai('collectif', 2)}${quai('luxe', 3, '<span class="tm-vitre" aria-hidden="true"></span>')}
  </div>
 </section>
 <section id="part-metro" class="tm-metro" aria-labelledby="h-metro">
  ${head(P, 'metro', 4, 'Affichage numérique')}
  <div class="tm-ecran-wrap" data-scene="metro"><div class="tm-ecran"><video data-auto muted loop playsinline preload="none" poster="cases/toit/dooh-debut.jpg" aria-label="Mise en situation animée : trois écrans de quai qui diffusent la campagne Toit à Moi, dix secondes"></video></div>
   <ol class="tm-temps">${['L’indignation ouvre les yeux.', 'Votre don ouvre une porte.', 'Toit à Moi : s’indigner et agir.'].map((t, i) => `<li class="w-rv" style="--i:${i}"><span>${['0 s', '4 s', '7 s'][i]}</span>${t}</li>`).join('')}</ol></div>
  <p class="w-credit">Mise en situation sur trois écrans de quai : maquette, jamais diffusée. Visuels réalisés avec assistance IA. Toit à Moi est une association existante ; cette campagne est un exercice étudiant, sans commande de sa part.</p>
 </section>
</div>`;
 },
 scenes: {
  toit(s, p, ctx) {
   const st = ctx.still, u = st ? 0 : p * TM.U, set = (el, v) => { for (const k in v) el.style.setProperty('--' + k, v[k].toFixed(4)); };
   const q = s.q || (s.q = [...s.el.querySelectorAll('.tm-quai')]);
   // la porte (u en écrans de défilement) : accroche, porte, ouverture, seconde accroche, entrée dans la pièce
   set(s.el, {l0: st ? 0 : smooth(.05, .32, u) * (1 - smooth(.7, .92, u)), cadre: st ? 1 : smooth(.65, 1.08, u), ouvre: st ? .62 : smooth(1.08, 2.05, u),
    l1: st ? 0 : smooth(1.46, 1.78, u) * (1 - smooth(2.27, 2.54, u)), entre: st ? 0 : smooth(2.16, 3.13, u), quai: st ? 1 : smooth(2.7, 3.13, u), sortie: st ? 0 : smooth(5.2, 6, u)});
   // les affiches : chacune arrive pendant que la précédente repart
   TM.quais.forEach(([a, b, c, d], i) => set(q[i], st ? {in: 1, out: 0, txt: 1, sh: 0} : {in: smooth(a, b, u), out: c ? smooth(c, d, u) : 0, txt: smooth(b - .15, b + .2, u) * (c ? 1 - smooth(c - .2, c + .1, u) : 1), sh: smooth(b, b + 1.4, u)}));
  }
 },
 layout(ctx) {
  // mouvement réduit : les ancres suivent les affiches posées les unes sous les autres
  const s = ctx.scene('toit'); if (!s) return;
  s.el.querySelectorAll('.tm-ancre').forEach(a => { const blk = s.el.querySelector('.tm-' + a.id.slice(5)); a.style.top = ctx.still && blk ? blk.offsetTop + 'px' : ''; });
 },
 mount(ctx) {
  // la vidéo du quai : 960 px sur téléphone, 1600 px ailleurs (chargée seulement à l’approche)
  const v = ctx.root.querySelector('.tm-ecran video');
  v.src = 'cases/toit/' + (innerWidth < 761 || navigator.connection?.saveData ? 'dooh-960.mp4' : 'dooh.mp4');
 }
};

/* ===================================================================================== */
/* Contretemps : « le tempo »                                                              */
/* ===================================================================================== */
const MOTS = [['Contre', 'Temps'], ['La nuit', 'Décale'], ['Le tempo', 'de Paris'], ['Contre', 'Temps']];
const SILLONS = 30;
const contretemps = {
 html(parts, link) {
  const P = byKey(parts);
  return `<div class="monde w-ct" data-world>
 ${nav(parts, link)}
 <div class="ct-platine" data-scene="platine" data-pin data-rest="0" data-v="0">
  <div class="w-pin">
   <small class="ct-haut" aria-hidden="true">Paris <i>/</i> Nuits électroniques <i>/</i> 01</small>
   <div class="ct-titre" aria-hidden="true">${MOTS.map(([a, b], i) => `<p data-i="${i}"><b><span>${a}</span></b><b><span>${b}</span></b></p>`).join('')}</div>
   <svg class="ct-disque" viewBox="-100 -100 200 200" aria-hidden="true"><g class="ct-sillons">${Array.from({length: SILLONS}, (_, i) => `<circle r="${(92 * (1 - .8 * i / (SILLONS - 1))).toFixed(2)}"/>`).join('')}</g><circle class="ct-label" r="15"/><circle class="ct-trou" r="2.6"/></svg>
   <p class="ct-pilule" aria-hidden="true"><span>12 — 13 juin</span><i>/</i><span>House + techno</span><i>/</i><span>Paris</span></p>
   <small class="ct-fictif">Festival fictif · dates inventées pour l’exercice</small>
   <span class="w-defile" aria-hidden="true">Faire défiler</span>
  </div>
 </div>
 <section id="part-animation" class="ct-boucle" aria-labelledby="h-animation">
  ${head(P, 'animation', 1, 'Motion design')}
  <div class="ct-film" data-scene="film"><div class="ct-cadre"><video data-auto muted loop playsinline preload="none" poster="media/cover.jpg" src="media/film.mp4" aria-label="Animation Contretemps, boucle de dix secondes, sans son"></video></div>
   <ol class="ct-temps">${['Contre / Temps', 'La nuit / Décale', 'Le tempo / de Paris', 'Contre / Temps'].map((t, i) => `<li class="w-rv"><span>${['0 s', '2,5 s', '5 s', '7,5 s'][i]}</span>${t}</li>`).join('')}</ol></div>
 </section>
 <section id="part-variations" aria-labelledby="h-variations">
  ${head(P, 'variations', 2, 'Trois couleurs')}
  <div class="ct-vars" data-scene="vars" data-pin data-rest="1">
   <div class="w-pin"><div class="ct-pile">${[['media/g9.jpg', 'Version orange'], ['media/g10.jpg', 'Version jaune'], ['media/g11.jpg', 'Version sombre']].map(([s, a], i) => `<figure data-i="${i}"><button class="expand" data-large="${s}" data-caption="${a}" aria-label="Agrandir : ${a}"><img src="${s}" alt="${a}" width="960" height="560" loading="lazy" decoding="async"></button></figure>`).join('')}</div>
    <ol class="ct-legende">${['Orange · encre', 'Jaune · encre', 'Nuit · orange'].map((t, i) => `<li data-i="${i}"><span>${pad(i + 1)}</span>${t}</li>`).join('')}</ol></div>
  </div>
 </section>
 <section id="part-affiche" aria-labelledby="h-affiche">
  ${head(P, 'affiche', 3, 'Format vertical')}
  <div class="w-body"><div class="w-duo ct-duo">${fig('media/cover.jpg', 'L’affiche verticale', {w: 1080, h: 1350, cls: 'w-rv'})}${fig('media/g17.jpg', 'L’affiche en situation', {w: 960, h: 560, cls: 'w-rv'})}</div></div>
 </section>
</div>`;
 },
 scenes: {
  platine(s, p, ctx) {
   const st = s.st || (s.st = {v: -1, ps: [...s.el.querySelectorAll('.ct-titre p')]});
   const v = Math.min(3, Math.floor(p * 4 + .0001));
   if (v !== st.v) { st.v = v; s.el.dataset.v = v; st.ps.forEach((el, i) => el.classList.toggle('on', i === v)); }
   s.spin?.(p);
  },
  vars(s, p, ctx) {
   const st = s.st || (s.st = {fs: [...s.el.querySelectorAll('.ct-pile figure')], ls: [...s.el.querySelectorAll('.ct-legende li')], i: -1});
   st.fs.forEach((f, i) => f.style.setProperty('--t', (i === 0 || ctx.still ? 1 : smooth(.12 + (i - 1) * .4, .42 + (i - 1) * .4, p)).toFixed(4)));
   const i = ctx.still ? 2 : p < .27 ? 0 : p < .67 ? 1 : 2;
   if (i !== st.i) { st.i = i; st.ls.forEach((l, k) => l.classList.toggle('on', k === i)); st.fs.forEach((f, k) => f.querySelector('button').tabIndex = k === i ? 0 : -1); }
  }
 },
 mount(ctx) {
  // le disque : l’angle suit le défilement (réversible) ; la vitesse tord les sillons et étire la typographie, puis tout se repose
  const s = ctx.scene('platine'), el = s.el, rings = [...el.querySelectorAll('.ct-sillons circle')], label = el.querySelector('.ct-label'), trou = el.querySelector('.ct-trou'), titre = el.querySelector('.ct-titre');
  let ang = 0, warp = 0, wt = 0, last = ctx.dlg.scrollTop, lt = performance.now(), ls = lt, raf = 0;
  const draw = () => {
   const L = 46;
   rings.forEach((c, i) => { const t = i / (SILLONS - 1), a = ang + warp * t * 1.6, k = L * Math.pow(t, 1.5); c.setAttribute('cx', (Math.cos(a) * k).toFixed(2)); c.setAttribute('cy', (Math.sin(a) * k).toFixed(2)); });
   const a = ang + warp * 1.6; label.setAttribute('cx', (Math.cos(a) * L).toFixed(2)); label.setAttribute('cy', (Math.sin(a) * L).toFixed(2)); trou.setAttribute('cx', label.getAttribute('cx')); trou.setAttribute('cy', label.getAttribute('cy'));
   titre.style.setProperty('--w', Math.min(1, Math.abs(warp) * 1.4).toFixed(3));
  };
  s.spin = p => { ang = -2.2 + p * Math.PI * 5; if (!raf) draw(); };
  const tick = now => {
   const dt = Math.min(64, now - lt); lt = now;
   warp += (wt - warp) * (1 - Math.exp(-dt / 140)); wt *= Math.exp(-dt / 220);
   draw();
   raf = Math.abs(warp) > .002 || Math.abs(wt) > .002 ? requestAnimationFrame(tick) : (warp = 0, draw(), 0);
  };
  ctx.dlg.addEventListener('scroll', onSc, {passive: true});
  function onSc() {
   if (ctx.still || !s.on) { last = ctx.dlg.scrollTop; return; }
   // vitesse du défilement en px/ms, lissée : un cran de molette tord à peine, un lancer rapide tord franchement
   const y = ctx.dlg.scrollTop, now = performance.now(), v = (y - last) / Math.max(16, now - ls); last = y; ls = now;
   wt = clamp(lerp(wt, v * .09, .5), -1.2, 1.2);
   if (!raf) { lt = now; raf = requestAnimationFrame(tick); }
  }
  draw();
  return () => { ctx.dlg.removeEventListener('scroll', onSc); cancelAnimationFrame(raf); };
 }
};

/* ---------- branchement ---------- */
const make = def => {
 let off = null;
 return {html: def.html, mount(dlg) { off?.(); const root = dlg.querySelector('[data-world]'); if (root) off = engine(dlg, root, def); }, unmount() { off?.(); off = null; }};
};
window.caseWorlds = Object.assign(window.caseWorlds || {}, {aubepin: make(campus), liennum: make(liennum), affiches: make(toit), motion: make(contretemps)});
})();
