(() => {
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* signe Sezame : un rayon par mission */
const C = $$('#signe path').map(p => p.getAttribute('d')), x0 = d => +d.match(/^M([\d.]+)/)[1], ordre = d => ({32: -1, 2: 0, 8: 1, 16: 2, 29: 3, 35: 4})[Math.floor(x0(d))];
const signe = n => `<svg viewBox="-1 -1 39.2 34" aria-hidden="true">${C.map(d => { const i = ordre(d); return `<path d="${d}" class="${i < 0 ? 'toit' : 'ry ' + (i < n ? 'al' : '') + (i === n - 1 ? ' ici' : '')}"/>`; }).join('')}</svg>`;
$$('[data-signe]').forEach(e => e.innerHTML = signe(+e.dataset.signe || 0));
/* barre du haut : le rayon de la mission en cours s’allume */
const suivi = $('.suivi'), ou = $('#ou'), secs = $$('[data-nom]'), liens = $$('.liens a'); let ici = -1;
const suit = () => { suivi.classList.toggle('on', secs[0].getBoundingClientRect().top < 80); let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; });
  if (k !== ici) { ici = k; $('[data-signe]', suivi).innerHTML = signe(Math.min(k + 1, 5)); ou.textContent = secs[k].dataset.nom; liens.forEach((l, i) => i === k ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); } };
addEventListener('scroll', suit, {passive: true}); addEventListener('resize', suit); suit();
/* apparition d’objets précis, une seule fois */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .25});
$$('.trio figure,.embr').forEach(e => io.observe(e));
/* onglets : article et e-mails */
$$('[data-tabs]').forEach(z => { const bs = $$('[data-t]', z), ps = $$('[data-p]', z); bs.forEach(b => b.onclick = () => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); ps.forEach(p => p.hidden = p.dataset.p !== b.dataset.t); }); });
/* post LinkedIn replié */
const plus = $('#plus'); plus.onclick = () => { const o = $('.post').classList.toggle('ouvert'); plus.setAttribute('aria-expanded', o); plus.textContent = o ? 'Réduire' : 'Lire la suite'; };
/* carrousel dans le téléphone */
const rail = $('#rail'), sl = $$('.s', rail), dots = $('#dots'); sl.forEach(s => s.insertAdjacentHTML('beforeend', '<div class="sol"></div>' + (s.classList.contains('n') ? '' : '<div class="lum"></div><div class="pt"><i></i></div>'))); dots.innerHTML = sl.map(() => '<i></i>').join('');
let act = -1; const pasS = () => sl[1].offsetLeft - sl[0].offsetLeft, maj = () => { const k = Math.max(0, Math.min(6, Math.round(rail.scrollLeft / pasS()))); if (k === act) return; act = k; sl.forEach((s, i) => s.classList.toggle('act', i === k)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); $('#pv').disabled = k === 0; $('#nx').disabled = k === 6; };
const go = d => rail.scrollTo({left: Math.max(0, Math.min(6, act + d)) * pasS(), behavior: calme ? 'auto' : 'smooth'});
rail.addEventListener('scroll', maj, {passive: true}); maj(); $('#pv').onclick = () => go(-1); $('#nx').onclick = () => go(1); sl.forEach((s, i) => s.addEventListener('click', () => { if (i !== act) go(i - act); }));
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
})();
