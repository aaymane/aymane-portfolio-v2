(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* signe Sezame : un rayon par mission */
const C = $$('#signe path').map(p => p.getAttribute('d')), x0 = d => +d.match(/^M([\d.]+)/)[1], ordre = d => ({32: -1, 2: 0, 8: 1, 16: 2, 29: 3, 35: 4})[Math.floor(x0(d))];
const signe = n => `<svg viewBox="-1 -1 39.2 34" aria-hidden="true">${C.map(d => { const i = ordre(d); return `<path d="${d}" class="${i < 0 ? 'toit' : 'ry ' + (i < n ? 'al' : '') + (i === n - 1 ? ' ici' : '')}"/>`; }).join('')}</svg>`;
$$('[data-signe]').forEach(e => e.innerHTML = signe(+e.dataset.signe || 0));
/* suivi : le rayon de la mission en cours s’allume */
const suivi = $('.suivi'), ou = $('#ou'), secs = $$('[data-nom]'), porte = $('#porte'); let ici = -2;
const suit = () => { const lim = innerHeight * .5; suivi.classList.toggle('on', secs[0].getBoundingClientRect().top < innerHeight * .6);
  let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < lim) k = i; });
  if (k !== ici) { ici = k; $('[data-signe]', suivi).innerHTML = signe(k < 0 ? 0 : Math.min(k + 1, 5)); ou.textContent = k < 0 ? 'Cinq missions' : secs[k].dataset.nom; suivi.classList.toggle('bout', k === 5); } };
addEventListener('scroll', suit, {passive: true}); addEventListener('resize', suit); suit();
/* apparition d’objets précis, une seule fois */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .25});
$$('.fac,.comp,.trio figure,.seuil,.fr,.embr,.points,.ligne').forEach(e => io.observe(e));
const vo = new IntersectionObserver(es => es.forEach(e => { const v = e.target; e.isIntersecting && !calme ? v.play().catch(() => {}) : v.pause(); }), {threshold: .35}); $$('[data-play]').forEach(v => vo.observe(v));
/* immeuble : 100 fenêtres */
const fen = $('#fen'), parts = [['a', 39], ['b', 33], ['c', 4], ['d', 2], ['e', 1], ['f', 21]], L = parts.flatMap(([k, n]) => Array(n).fill(k));
fen.innerHTML = L.map((k, i) => `<i class="k${k}" style="--d:${((i * 37) % 100) * 12}ms"></i>`).join('');
$$('#cles button').forEach(b => { const on = () => fen.dataset.vu = b.dataset.k, off = () => delete fen.dataset.vu; b.onpointerenter = on; b.onpointerleave = off; b.onfocus = on; b.onblur = off; b.onclick = on; });
/* recherche Google */
const Q = [['les pièges de la location accession', ['CDC Habitat', 'Logimanche', 'Empruntis'], [3], '<b>3<sup>e</sup> résultat.</b> Pour le prix figé, Google cite CDC Habitat. Chez vous, cette partie est vide.'],
 ['salaire minimum location accession', ['Proprietairemaintenant.fr', 'Pierre Passion', 'aide-logement-social.fr'], [], '<b>Absent de la première page.</b> Votre FAQ contient pourtant une réponse simple.'],
 ['location vente maison', ['Generali', 'Action Logement', 'Century 21'], [11, 12, 13, 14, 15, 16, 17, 18, 19, 20], '<b>Deuxième page.</b> Semrush voyait le guide 6<sup>e</sup> le 2 décembre. La place bouge encore.']];
const serp = $('#serp'), q = $('#q'), p1 = $('#p1'), p2 = $('#p2'); let frappe;
const place = r => [p1, p2].forEach((p, j) => p.innerHTML = Array.from({length: 10}, (_, i) => { const n = j * 10 + i + 1; return `<i class="${r.includes(n) ? 'nous' : ''}"></i>`; }).join(''));
place(Q[0][2]);
$$('.tabs button', serp).forEach((b, i) => b.onclick = () => { $$('.tabs button', serp).forEach(x => x.setAttribute('aria-pressed', x === b)); clearInterval(frappe); const [t, ia, r, v] = Q[i]; serp.classList.add('cherche'); let n = calme ? t.length : 0;
  const fin = () => { q.textContent = t; $('#ia').innerHTML = ia.map(x => `<li>${x}</li>`).join(''); place(r); $('#verdict').innerHTML = v; serp.classList.remove('cherche'); };
  if (calme) return fin(); frappe = setInterval(() => { q.textContent = t.slice(0, ++n); if (n >= t.length) { clearInterval(frappe); setTimeout(fin, 160); } }, 22); });
/* 954 points */
const lit = new Set(); for (let g = 43; lit.size < 43;) { g = g * 16807 % 2147483647; lit.add(g % 954); }
const cv = $('#pts'), dess = () => { const w = cv.clientWidth; if (!w) return; const col = Math.round(w / 15), pas = w / col, lig = Math.ceil(954 / col), d = Math.min(devicePixelRatio, 2); cv.width = w * d; cv.height = lig * pas * d; cv.style.height = lig * pas + 'px'; const c = cv.getContext('2d'); c.scale(d, d);
  for (let i = 0; i < 954; i++) { const on = lit.has(i); c.fillStyle = on ? '#d9663f' : '#c3cde8'; c.beginPath(); c.arc((i % col + .5) * pas, (Math.floor(i / col) + .5) * pas, on ? pas * .42 : pas * .24, 0, 7); c.fill(); } };
new ResizeObserver(dess).observe(cv.parentNode);
/* article */
const doc = $('#doc'), sb = $$('.seg button', doc); sb.forEach(b => b.onclick = () => { doc.classList.toggle('avant', b.dataset.v === 'avant'); sb.forEach(x => x.setAttribute('aria-pressed', x === b)); });
/* carrousel dans le téléphone */
const rail = $('#rail'), sl = $$('.s', rail), dots = $('#dots'); sl.forEach(s => s.insertAdjacentHTML('beforeend', '<div class="sol"></div>' + (s.classList.contains('n') ? '' : '<div class="lum"></div><div class="pt"><i></i></div>'))); dots.innerHTML = sl.map(() => '<i></i>').join('');
let act = -1; const pasS = () => sl[1].offsetLeft - sl[0].offsetLeft, maj = () => { const k = Math.max(0, Math.min(6, Math.round(rail.scrollLeft / pasS()))); if (k === act) return; act = k; sl.forEach((s, i) => s.classList.toggle('act', i === k)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); $('#pv').disabled = k === 0; $('#nx').disabled = k === 6; };
const go = d => rail.scrollTo({left: Math.max(0, Math.min(6, act + d)) * pasS(), behavior: calme ? 'auto' : 'smooth'});
rail.addEventListener('scroll', maj, {passive: true}); maj(); $('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1); sl.forEach((s, i) => s.addEventListener('click', () => { if (i !== act) go(i - act); }));
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
const cp = $('#cp'); cp.onclick = async () => { try { await navigator.clipboard.writeText($('#txt').textContent); cp.textContent = 'Texte copié'; } catch { cp.textContent = 'Sélectionnez le texte à côté'; } setTimeout(() => cp.textContent = 'Copier le texte', 2500); };
})();
