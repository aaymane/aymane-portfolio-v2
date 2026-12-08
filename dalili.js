/* Fiche Dalili : « Le fil ». Comme dans le film de marque, un fil bleu guide la lecture : il se dessine au défilement
   et relie le constat, l'onboarding de l'app, les parcours, le site, les résultats Google et le film.
   Chaque scène est une fonction de sa progression (--p, de 0 à 1) : on peut remonter, accélérer, s'arrêter.
   Mouvement réduit : tout est posé, rien n'est épinglé. Branché par cases.js (window.caseWorlds.dalili). */
(() => {
'use strict';
const D = 'cases/dalili/';
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const MARK = 'M71 23 L52 23 L31.5 41 L41.5 51 L56.5 38 L63.5 38 L79.5 59.5 L54.5 84 L27 84 L0 50.5 L0 75 L18.5 99 L60.5 99 L100 60.5Z M29 76 L48 76 L68.5 58 L58.5 48 L43.5 61 L36.5 61 L20.5 39.5 L45.5 15 L73 15 L100 48.5 L100 24 L81.5 0 L39.5 0 L0 38.5Z';

// écrans de l'application réelle (export web, mode démonstration, profils fictifs), capturés à 390 × 844 ×3
const STEPS = [
 ['o01-bienvenue', 'Bienvenue', 'Un seul point d’entrée : Google, Apple ou une adresse e-mail.'],
 ['o03-ou-vis-tu', 'Où vis-tu ?', 'L’étudiant encore à l’étranger et celui déjà installé en France ne suivent pas le même parcours.'],
 ['o04-question', 'Tes études', 'Bac, licence, master ou doctorat : les démarches proposées suivent le niveau d’études.'],
 ['o05-question', 'Campus France', 'Pas commencé, dossier en cours, accepté, inscrit : l’application reprend là où en est l’étudiant.'],
 ['o06-question', 'Ta ville', 'Bordeaux, Lyon, Paris… avec le budget mensuel de chaque ville, ou « je ne sais pas encore ».'],
 ['o07-question', 'Ton arrivée', 'Une date précise, ou « je ne sais pas encore » : Dalili se cale alors sur les périodes de rentrée.'],
 ['o08-question', 'Ton logement', 'Souvent la démarche la plus stressante : pas encore cherché, en recherche ou réglé.'],
 ['o09-inquietudes', 'Ce qui t’inquiète', 'Visa, logement, budget, solitude… Dalili met l’accent sur ce qui compte pour cet étudiant.'],
 ['o10-echeances', 'Tes échéances', 'Avant même la fin de l’inscription, les dates clés apparaissent : visa, CVEC, CAF.'],
 ['o11-prepare', 'Le parcours se prépare', 'Mentors adaptés, cartographie des démarches, communauté de la ville : l’espace se construit sous ses yeux.'],
 ['o12-accueil', 'Une seule chose à faire', 'L’accueil montre la prochaine démarche, pas une liste de quarante tâches.']];
const COLS = [
 [['s-parcours', 'Le parcours : 23 étapes, le retard signalé'], ['s-fiche', 'Une démarche : durée, coût, source officielle'], ['s-explorer', 'Trouver un mentor près de sa future ville']],
 [['m-accueil', 'Espace mentor : le prochain appel'], ['m-agenda', 'Les demandes d’appel à traiter'], ['m-profil', 'Le profil d’un mentor vérifié']],
 [['s-communaute', 'Communautés et événements par ville'], ['s-profil', 'Le passeport : un tampon par étape'], ['s-ia', 'Dalili IA répond à partir des guides']]];
const tel = (src, alt, lazy = true) => `<div class="iphone"><div class="ip-ecran"><img src="${src}" alt="${alt}" width="390" height="844"${lazy ? ' loading="lazy"' : ''} decoding="async"><span class="ip-reflet"></span></div></div>`;
const VIEWS = [['site-accueil', 'L’accueil : le téléphone, la nuit, l’avion'], ['site-guide', '« Ton guide pour la France »'], ['site-outils', 'Budget, calendrier Campus France, comparateur de villes'], ['site-erreurs', 'Les erreurs les plus fréquentes, chiffrées']];
// clics Google par semaine, du 31 juillet au 29 octobre 2026 (export Search Console de début novembre, 13 semaines pleines)
const WEEKS = [236, 226, 233, 266, 249, 281, 255, 227, 250, 237, 229, 189, 213];
const pad = n => String(n).padStart(2, '0');

function html(parts, link) {
 const P = Object.fromEntries(parts.map(([k, n, t, b]) => [k, {n, t, b}]));
 const max = 300, pts = WEEKS.map((v, i) => [i / (WEEKS.length - 1) * 1000, 300 - v / max * 270]);
 const line = pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
 const nav = parts.map(([k, n], j) => `<a href="${link(k)}" data-k="${k}"><span>${pad(j + 1)}</span><em>${n}</em></a>`).join('');
 const head = (k, j, label) => `<small class="dl-k">${pad(j)} · ${label}</small><h3 id="h-${k}">${P[k].n}</h3><p>${P[k].t}</p>`;
 return `<div class="dl" data-dl>
 <nav class="dl-nav" aria-label="Sommaire du projet"><div>${nav}</div></nav>
 <svg class="dl-fil" aria-hidden="true" preserveAspectRatio="none"><path class="halo"/><path class="ame"/><circle class="tete" r="4.5"/></svg>

 <section id="part-fil" class="dl-intro" data-scene="intro" aria-labelledby="h-fil">
  <div class="dl-pin">
   <video class="dl-bg" muted playsinline loop preload="none" poster="${D}fil-boucle.jpg" aria-hidden="true"><source src="${D}fil-boucle.mp4" type="video/mp4"></video>
   <div class="dl-voile"></div>
   <div class="dl-lignes"><small class="dl-k">01 · ${P.fil.n}</small><h3 id="h-fil" class="sr">${P.fil.n}</h3>
    ${['Un visa à obtenir.', 'Un logement à trouver.', 'Un compte à ouvrir.', 'Et chaque démarche renvoie vers un site différent.'].map((l, i) => `<p class="l l${i}">${l}</p>`).join('')}</div>
   <div class="dl-marque"><svg viewBox="-4 -4 108 107" aria-hidden="true"><path class="trait" d="${MARK}" pathLength="1"/><path class="plein" d="${MARK}"/></svg><b>Dalili</b><span>${P.fil.t}</span></div>
   <span class="dl-defile" aria-hidden="true">Faire défiler</span>
  </div>
 </section>

 <section id="part-application" class="dl-app" aria-labelledby="h-application">
  <div class="dl-head">${head('application', 2, 'L’application réelle')}</div>
  <div class="dl-track" data-scene="app" style="--n:${STEPS.length}">
   <div class="dl-pin">
    <ol class="dl-steps">${STEPS.map(([, h, t], i) => `<li data-i="${i}"><small>Écran ${pad(i + 1)}</small><b>${h}</b><em>${t}</em></li>`).join('')}</ol>
    <div class="dl-device iphone"><div class="ip-ecran dl-screens">${STEPS.map(([k, h], i) => `<img data-i="${i}" src="${D}app/${k}.webp" alt="Écran « ${h} » de l’application Dalili" width="390" height="844" ${i > 1 ? 'loading="lazy"' : ''} decoding="async">`).join('')}<span class="ip-reflet"></span></div></div>
    <div class="dl-count" aria-hidden="true"><b>01</b><span>/ ${pad(STEPS.length)}</span><i></i></div>
   </div>
  </div>
  <div class="dl-essai">${P.application.b}</div>
 </section>

 <section id="part-parcours" class="dl-parcours" data-scene="cols" aria-labelledby="h-parcours">
  <div class="dl-head">${head('parcours', 3, 'Parcours')}</div>
  <div class="dl-cols">${COLS.map((c, j) => `<div class="dl-col" data-c="${j}">${c.map(([k, a]) => `<figure class="dl-card">${tel(`${D}app/${k}.webp`, a)}<figcaption>${a}</figcaption></figure>`).join('')}</div>`).join('')}</div>
 </section>

 <section id="part-site" class="dl-site" aria-labelledby="h-site">
  <div class="dl-head">${head('site', 4, 'dalili.study')}${P.site.b}</div>
  <div class="dl-track" data-scene="site" style="--n:${VIEWS.length}">
   <div class="dl-pin">
    <ol class="dl-vues">${VIEWS.map(([, c], i) => `<li data-i="${i}"><span>${pad(i + 1)}</span>${c}</li>`).join('')}</ol>
    <div class="dl-browser"><div class="dl-bar"><i></i><i></i><i></i><b class="dl-nav-fl" aria-hidden="true">‹ ›</b><span>dalili.study</span></div>
     <div class="dl-views">${VIEWS.map(([k, c], i) => `<picture data-i="${i}"><source media="(max-width: 760px)" srcset="${D}m-${k}.webp"><img src="${D + k}.jpg" alt="dalili.study : ${c}" width="1280" height="800" decoding="async"></picture>`).join('')}</div></div>
   </div>
  </div>
 </section>

 <section id="part-seo" class="dl-seo" data-scene="seo" aria-labelledby="h-seo">
  <div class="dl-head">${head('seo', 5, 'Référencement')}</div>
  ${P.seo.b}
  <figure class="dl-chart"><div class="dl-chart-in"><svg viewBox="-14 -24 1028 340" role="img" aria-label="Clics Google par semaine : entre ${Math.min(...WEEKS)} et ${Math.max(...WEEKS)} clics, de fin juillet à fin octobre 2026">
   ${[100, 200, 300].map(v => `<line x1="0" x2="1000" y1="${300 - v / max * 270}" y2="${300 - v / max * 270}"/><text x="0" y="${294 - v / max * 270}">${v}</text>`).join('')}
   <path class="aire" d="${line} L1000 300 L0 300Z"/><path class="courbe" d="${line}" pathLength="1"/>
   ${pts.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" style="--k:${(i / (pts.length - 1)).toFixed(3)}"/>`).join('')}
  </svg><div class="dl-axe" aria-hidden="true"><span>31 juil.</span><span>sept.</span><span>29 oct.</span></div></div>
  <figcaption>Clics Google par semaine, du 31 juillet au 29 octobre 2026 (export Search Console de début novembre, 13 semaines pleines). Les chiffres ci-dessus portent sur le bilan de fin novembre.</figcaption></figure>
 </section>

 <section id="part-film" class="dl-film" data-scene="film" aria-labelledby="h-film">
  <div class="dl-head">${head('film', 6, 'Films')}</div>
  <div class="dl-films">
   <figure class="dl-vertical"><div class="dl-tel"><video class="dl-intro-v" muted playsinline loop preload="none" poster="${D}introduction.jpg" aria-label="Introduction de Dalili, motion design vertical de 25 secondes"><source src="${D}introduction.mp4" type="video/mp4"></video>
     <button class="dl-son" type="button" aria-pressed="false"><span aria-hidden="true"></span><b>Activer le son</b></button></div>
    <figcaption>Introduction · 25 s · format vertical · Blender et Remotion</figcaption></figure>
   <figure class="dl-large"><div class="dl-ecran"><video preload="none" playsinline poster="${D}le-fil-affiche.jpg" aria-label="Bande-annonce du film « Le Fil »"><source src="${D}le-fil-bande-annonce.mp4" type="video/mp4"></video>
     <button class="dl-play" type="button"><span aria-hidden="true"></span>Voir la bande-annonce <small>1 min · avec le son</small></button></div>
    <figcaption>« Le Fil » · bande-annonce du film de marque de 80 s</figcaption></figure>
  </div>
  <p class="dl-credit">Écrans : application réelle, export web en mode démonstration, profils fictifs. Vues du site : captures de dalili.study (décembre 2026). Introduction : motion design 3D (Blender, Remotion). « Le Fil » : plans générés par IA (Seedance, Hailuo), 3D Blender, musique générée (Suno), montage personnel.</p>
 </section>
</div>`;
}

/* ---------- moteur de défilement ---------- */
let state = null;
function mount(dlg) {
 unmount();
 const root = dlg.querySelector('[data-dl]'); if (!root) return;
 const still = reduce();
 root.classList.toggle('dl-static', still);
 const scenes = [...root.querySelectorAll('[data-scene]')].map(el => ({el, kind: el.dataset.scene, pin: ['intro', 'app', 'site'].includes(el.dataset.scene), top: 0, h: 0, on: false}));
 const secs = [...root.querySelectorAll('section[id^="part-"]')].map(el => ({k: el.id.slice(5), el, top: 0}));
 const sc = k => scenes.find(s => s.kind === k);
 const fil = root.querySelector('.dl-fil'), halo = fil.querySelector('.halo'), ame = fil.querySelector('.ame'), tete = fil.querySelector('.tete');
 const bg = root.querySelector('.dl-bg');
 const shots = [...root.querySelectorAll('.dl-screens img')], lis = [...root.querySelectorAll('.dl-steps li')], count = root.querySelector('.dl-count b');
 const views = [...root.querySelectorAll('.dl-views picture')], vlis = [...root.querySelectorAll('.dl-vues li')];
 const cols = [...root.querySelectorAll('.dl-col')], navs = [...root.querySelectorAll('.dl-nav a')];
 let samples = [], len = 0, last = {app: -1, site: -1, nav: ''}, raf = 0, lraf = 0, counted = false, W0 = 0, H0 = 0;

 // tracé du fil : une courbe douce qui passe par les pièces maîtresses de chaque scène (coordonnées du document)
 function layout() {
  lraf = 0;
  const vh = dlg.clientHeight; root.style.setProperty('--vh', vh + 'px');
  const r0 = root.getBoundingClientRect(), W = root.clientWidth, H = root.scrollHeight;
  scenes.forEach(s => { s.top = s.el.getBoundingClientRect().top - r0.top; s.h = s.el.offsetHeight; });
  secs.forEach(s => { s.top = s.el.getBoundingClientRect().top - r0.top; });
  if (W === W0 && H === H0 && samples.length) { update(true); return; }
  W0 = W; H0 = H;
  fil.setAttribute('viewBox', `0 0 ${W} ${H}`); fil.style.height = H + 'px';
  const at = (sel, fx, fy) => { const e = root.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left - r0.left + r.width * fx, r.top - r0.top + r.height * fy]; };
  const mob = W < 760, side = mob ? W * .045 : W * .028;
  const app = sc('app'), site = sc('site'), cols0 = sc('cols'), dv = root.querySelector('.dl-device').getBoundingClientRect();
  const xa = mob ? side : dv.left - r0.left - Math.min(44, W * .03);
  // dans chaque en-tête, le fil passe par la gouttière entre le titre et le texte (jamais à travers un paragraphe)
  const gap = k => { const h = root.querySelector(`#part-${k} .dl-head`); if (!h) return null; const r = h.getBoundingClientRect(), t = h.querySelector('h3').getBoundingClientRect(), q = h.querySelector(':scope > p');
   const x = mob ? side : q ? (t.right + q.getBoundingClientRect().left) / 2 - r0.left : W * .5; return [[x, r.top - r0.top + r.height * .25], [x, r.top - r0.top + r.height * .9]]; };
  const P = [[mob ? side : W * .5, sc('intro').top + sc('intro').h - vh * .25],
   ...(gap('application') || []), [xa, app.top + vh * .3], [xa, app.top + app.h - vh * .35],
   ...(gap('parcours') || []), ...(mob ? [[side, cols0.top + vh * .2], [side, cols0.top + cols0.h - vh * .2]] : [at('.dl-col[data-c="1"]', .5, .02), at('.dl-col[data-c="1"]', .5, .98)]),
   ...(gap('site') || []), [side, site.top + vh * .3], [side, site.top + site.h - vh * .35],
   ...(gap('seo') || []), at('.dl-seo .keyfigs', 0, 0) && [side, at('.dl-seo .keyfigs', 0, 0)[1] - 24], at('.dl-chart', .02, .12), at('.dl-chart', .98, .9),
   ...(gap('film') || []), mob ? [side, sc('film').top + sc('film').h * .6] : at('.dl-ecran', .5, .02), [mob ? side : W * .5, H - 4]].filter(Boolean);
  let d = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`;
  for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], my = Math.max(0, y1 - y0) * .5; d += ` C${x0.toFixed(1)} ${(y0 + my).toFixed(1)} ${x1.toFixed(1)} ${(y1 - my).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
  halo.setAttribute('d', d); ame.setAttribute('d', d);
  len = ame.getTotalLength(); samples = []; let ym = -Infinity;
  for (let l = 0; l <= len + 23; l += 24) { const p = ame.getPointAtLength(Math.min(l, len)); ym = Math.max(ym, p.y); samples.push([Math.min(l, len), ym, p.x, p.y]); }
  halo.style.strokeDasharray = ame.style.strokeDasharray = len + ' ' + (len + 10);
  update(true);
 }
 const relayout = () => { if (!lraf) lraf = requestAnimationFrame(layout); };
 function lengthAt(y) { // le fil s'arrête à la hauteur du regard ; ordonnées cumulées pour rester monotone
  if (!samples.length) return null;
  let lo = 0, hi = samples.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (samples[m][1] < y) lo = m + 1; else hi = m; }
  return samples[lo];
 }
 function update(force) {
  raf = 0;
  const vh = dlg.clientHeight, rootTop = root.getBoundingClientRect().top - dlg.getBoundingClientRect().top;
  if (still) { halo.style.strokeDashoffset = ame.style.strokeDashoffset = 0; }
  else {
   const s = lengthAt(-rootTop + vh * .62);
   if (s) { halo.style.strokeDashoffset = ame.style.strokeDashoffset = (len - s[0]).toFixed(1); tete.setAttribute('cx', s[2].toFixed(1)); tete.setAttribute('cy', s[3].toFixed(1)); tete.style.opacity = s[0] > 2 && s[0] < len - 2 ? 1 : 0; }
  }
  let here = '';
  for (const s of secs) if (rootTop + s.top < vh * .5) here = s.k;
  for (const s of scenes) {
   const top = rootTop + s.top, on = top < vh && top + s.h > 0;
   if (!on && !s.on && !force) continue;
   s.on = on;
   const p = still ? 1 : s.pin ? clamp(-top / Math.max(1, s.h - vh)) : clamp((vh - top) / (s.h + vh));
   s.el.style.setProperty('--p', p.toFixed(4));
   if (s.kind === 'intro') {
    if (bg && !still) { if (on && bg.paused) bg.play().catch(() => {}); else if (!on && !bg.paused) bg.pause(); }
   } else if (s.kind === 'app') {
    const f = p * STEPS.length, i = still ? 0 : Math.min(STEPS.length - 1, Math.floor(f));
    if (i !== last.app) {
     last.app = i; count.textContent = pad(i + 1);
     shots.forEach((im, j) => { im.classList.toggle('on', j === i); im.classList.toggle('past', j < i); });
     lis.forEach((li, j) => { li.classList.toggle('on', j === i); li.classList.toggle('done', j < i); });
    }
    s.el.style.setProperty('--q', clamp(f - i).toFixed(3));
   } else if (s.kind === 'site') {
    const i = still ? VIEWS.length - 1 : Math.min(VIEWS.length - 1, Math.floor(p * VIEWS.length));
    if (i !== last.site) { last.site = i; views.forEach((im, j) => im.classList.toggle('on', j <= i)); vlis.forEach((li, j) => li.classList.toggle('on', j === i)); }
   } else if (s.kind === 'cols') {
    if (!still) cols.forEach((c, j) => c.style.transform = `translate3d(0,${((.5 - p) * [90, -70, 130][j]).toFixed(1)}px,0)`);
   } else if (s.kind === 'seo' && !counted && p > .3) { counted = true; countUp(s.el); }
  }
  if (here !== last.nav) { last.nav = here; navs.forEach(a => a.setAttribute('aria-current', a.dataset.k === here ? 'location' : 'false')); }
 }
 function countUp(el) {
  if (still) return;
  el.querySelectorAll('.keyfigs b').forEach(b => {
   const txt = b.textContent, m = txt.match(/^([\d\s ,]+)(.*)$/); if (!m) return;
   const num = parseFloat(m[1].replace(/[\s ]/g, '').replace(',', '.')), dec = (m[1].split(',')[1] || '').length, t0 = performance.now(), dur = 1500;
   const fmt = v => v.toLocaleString('fr-FR', {minimumFractionDigits: dec, maximumFractionDigits: dec}).replace(/\s/g, ' ');
   b.style.minWidth = b.offsetWidth + 'px';
   const tick = now => { const k = ease((now - t0) / dur); if (k < 1) { b.textContent = fmt(num * k) + m[2]; requestAnimationFrame(tick); } else b.textContent = txt; };
   requestAnimationFrame(tick);
  });
 }
 const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => update()); };
 const ro = new ResizeObserver(relayout);
 dlg.addEventListener('scroll', onScroll, {passive: true});
 ro.observe(root);
 // film : la bande-annonce ne se charge qu'à la demande, avec le son
 const film = root.querySelector('.dl-ecran video'), play = root.querySelector('.dl-play');
 const iv = root.querySelector('.dl-intro-v'), son = root.querySelector('.dl-son');
 son.onclick = () => { const on = iv.muted; iv.muted = !on; son.setAttribute('aria-pressed', String(on)); son.querySelector('b').textContent = on ? 'Couper le son' : 'Activer le son'; if (on) { iv.currentTime = 0; iv.play().catch(() => {}); } };
 const ivo = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { if (e.isIntersecting && !still) iv.play().catch(() => {}); else if (!e.isIntersecting) { iv.pause(); if (!iv.muted) son.click(); } }, {threshold: .35}) : null;
 ivo?.observe(iv);
 play.onclick = () => { film.controls = true; film.play().catch(() => {}); play.hidden = true; film.focus(); };
 film.addEventListener('ended', () => { film.controls = false; play.hidden = false; });
 state = {cleanup: () => { dlg.removeEventListener('scroll', onScroll); ro.disconnect(); ivo?.disconnect(); iv.pause(); cancelAnimationFrame(raf); cancelAnimationFrame(lraf); bg?.pause(); film.pause(); }};
 layout();
}
function unmount() { state?.cleanup(); state = null; }

window.caseWorlds = Object.assign(window.caseWorlds || {}, {dalili: {html, mount, unmount}});
})();
