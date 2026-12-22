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
const plus = $('#plus'); plus.onclick = () => { const r = $('#reste'), o = r.hidden; r.hidden = !o; plus.setAttribute('aria-expanded', o); plus.textContent = o ? 'voir moins' : '… voir plus'; };
const lia = $('#li-aime'); lia.onclick = () => lia.setAttribute('aria-pressed', lia.getAttribute('aria-pressed') !== 'true');
/* instagram : une image panoramique par carrousel, sept points d’arrêt */
const IG = {
dossier: ['Des années de travail ne tiennent pas toujours dans les cases d’une banque. Et vous, qu’est-ce qui bloque votre projet ?', ['Une banque voit un dossier. Il y a plusieurs chemins pour devenir propriétaire.', 'Nous voyons une histoire.', 'Des années de travail. Des économies. Des projets.', 'Et parfois, un simple « non » suffit à tout mettre en attente.', 'Devenir propriétaire ne devrait pas dépendre d’un seul chemin.', 'Emménagez aujourd’hui. Préparez votre achat.', 'Votre histoire mérite une suite. Tester mon éligibilité.']],
stella: ['Stella voulait acheter. Sa banque lui a refusé le montant nécessaire. Sezame a acheté la maison et elle s’y est installée.', ['Elle s’appelle Stella.', 'Aide-soignante. Mère de cinq enfants. Son parcours ne rentre pas dans une case.', '« Non ». Un refus bancaire.', 'Pas la fin d’un rêve.', 'Une histoire ne se résume pas à un dossier.', 'Vous recevez votre budget. Sezame achète, vous emménagez. Vous levez l’option d’achat.', 'Son histoire mérite une suite. Emménager aujourd’hui. Préparer son achat.']],
loyer: ['Chez Sezame, la redevance constitue votre apport si vous rachetez le logement. Combien de loyers avez-vous déjà payés ?', ['12 loyers plus tard, qu’est-ce qu’il vous reste ?', 'Un loyer versé, c’est 0 € d’apport.', '100 % de votre redevance Sezame constitue votre apport.', 'Mois après mois, votre apport se construit.', 'Vous vivez déjà chez vous. Le prix de rachat est fixé dès le départ.', '6 à 24 mois plus tard, vous levez l’option d’achat.', 'Ne payez plus pour attendre. Payez pour devenir propriétaire. Sans rachat, les redevances ne sont pas récupérées.']],
solvable: ['Un refus parle souvent de votre situation du moment. À enregistrer avant votre prochain rendez-vous à la banque.', ['Solvable, pas encore finançable.', 'Vous payez votre loyer. Tous les mois. Sans retard.', 'Mais la banque regarde des cases : CDI confirmé, trois bilans, 10 % d’apport.', 'Le problème n’est pas votre budget. C’est le calendrier.', 'Et si on inversait l’ordre ? Emménager d’abord, acheter ensuite.', '6 à 24 mois pour préparer votre prêt. Prix de rachat fixé dès le départ.', 'Solvable aujourd’hui. Propriétaire demain. Sous réserve d’éligibilité.']],
refus: ['C’est la question à poser avant de signer. Le leasing donne du temps pour préparer un prêt, il ne garantit pas de l’obtenir.', ['Et si la banque refuse encore à la fin ?', 'Vous avez de 6 à 24 mois. Le prix de rachat est connu dès le départ.', 'Le prêt est accordé. Vos redevances et votre dépôt servent d’apport.', 'Le prêt est refusé. Vous quittez le logement. Le dépôt et les redevances ne sont pas récupérés. Une indemnité de 1 % du prix peut s’ajouter.', 'On prépare la fin dès le début. Votre dossier est étudié avant l’achat.', 'Trois questions avant de signer : l’écart de prix, ce qui manque au dossier, le nombre de mois.', 'Où en est votre projet ? Quatre questions pour une première réponse.']]};
const rail = $('#rail'), piste = $('.piste'), pano = $('#pano'), dots = $('#dots'), aime = $('#aime'), garde = $('#garde'), coeur = $('.coeur'), N = 7, gouts = {}, src = c => `/sezame/media/reseaux/${c}.webp`;
piste.insertAdjacentHTML('beforeend', '<i></i>'.repeat(N)); dots.innerHTML = '<i></i>'.repeat(N);
let post = 'loyer', act = -1, larg = 0; const pas = () => rail.clientWidth;
const maj = () => { const k = Math.max(0, Math.min(N - 1, Math.round(rail.scrollLeft / pas()))); if (k === act) return; act = k; $('#cpt').textContent = k + 1 + '/' + N; [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); $('#pv').disabled = k === 0; $('#nx').disabled = k === N - 1; $('#dit').textContent = `Image ${k + 1} sur ${N}. ${IG[post][1][k]}`; };
const va = (k, doux = true) => rail.scrollTo({left: Math.max(0, Math.min(N - 1, k)) * pas(), behavior: doux && !calme ? 'smooth' : 'instant'});
const etat = () => { const g = gouts[post] || {}; aime.setAttribute('aria-pressed', !!g.a); garde.setAttribute('aria-pressed', !!g.g); };
const ouvre = async c => { post = c; $$('.grille button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === c)); $('#leg').textContent = IG[c][0].replace(/ ([?!:;%€])/g, '\u00a0$1'); etat(); piste.classList.add('ch');
  const im = new Image(); im.src = src(c); try { await im.decode(); } catch {} if (post !== c) return; pano.src = src(c); va(0, false); act = -1; maj(); requestAnimationFrame(() => piste.classList.remove('ch')); };
$$('.grille button').forEach(b => b.onclick = () => { if (b.dataset.c !== post) ouvre(b.dataset.c); });
$('#leg').textContent = IG[post][0].replace(/ ([?!:;%€])/g, '\u00a0$1');
rail.addEventListener('scroll', maj, {passive: true}); maj(); $('#pv').onclick = () => va(act - 1); $('#nx').onclick = () => va(act + 1);
new ResizeObserver(() => { const l = pas(); if (larg && l !== larg) { const k = act; rail.scrollTo({left: k * l, behavior: 'instant'}); } larg = l; }).observe(rail);
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); va(act + (e.key === 'ArrowRight' ? 1 : -1)); } });
/* à la souris, on tire l’image comme avec le doigt */
let sx = null, s0 = 0, k0 = 0, vx = 0, px = 0;
rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; sx = px = e.clientX; s0 = rail.scrollLeft; k0 = act; vx = 0; rail.setPointerCapture(e.pointerId); rail.classList.add('tire'); });
rail.addEventListener('pointermove', e => { if (sx === null) return; vx = .7 * vx + .3 * (e.clientX - px); px = e.clientX; rail.scrollLeft = s0 - (e.clientX - sx); });
const lache = e => { if (sx === null) return; const d = e.clientX - sx; sx = null; const k = Math.max(0, Math.min(N - 1, Math.abs(d) > pas() * .3 || Math.abs(vx) > 4 ? k0 - Math.sign(d) : k0)); va(k);
  const fin = () => { if (sx === null) rail.classList.remove('tire'); }; let n = 0; const att = () => { if (sx !== null) return; Math.abs(rail.scrollLeft - k * pas()) < 1.5 || n++ > 90 ? fin() : requestAnimationFrame(att); }; att(); };
rail.addEventListener('pointerup', lache); rail.addEventListener('pointercancel', lache);
/* double appui : on aime, comme dans l’application */
const note = (c, v) => { (gouts[post] ||= {})[c] = v; etat(); };
aime.onclick = () => note('a', !gouts[post]?.a); garde.onclick = () => note('g', !gouts[post]?.g);
let der = 0, dx = 0; rail.addEventListener('click', e => { if (e.timeStamp - der < 320 && Math.abs(e.clientX - dx) < 40) { note('a', true); coeur.classList.remove('on'); void coeur.getBoundingClientRect(); coeur.classList.add('on'); der = 0; } else { der = e.timeStamp; dx = e.clientX; } });
/* première apparition : l’image glisse un peu pour montrer qu’elle continue */
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (!calme && act === 0) pano.decode().then(() => piste.classList.add('inv')).catch(() => {}); Object.keys(IG).filter(c => c !== post).forEach((c, i) => setTimeout(() => { new Image().src = src(c); }, 1500 + i * 700)); } }, {threshold: .6}).observe($('.vue'));
/* film : format choisi selon l’écran, lecture avec le son au clic */
const film = $('#film'), vid = $('#vid'), lire = $('#lire'), fb = $$('[data-f]', film);
const format = f => { vid.pause(); vid.controls = false; lire.hidden = false; film.classList.toggle('v', f === '9x16'); fb.forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); vid.poster = `/sezame/media/reseaux/film-${f}.webp`; vid.src = `/sezame/media/reseaux/film-${f}.mp4`; };
fb.forEach(b => b.onclick = () => format(b.dataset.f)); if (matchMedia('(max-width:700px)').matches) format('9x16');
lire.onclick = () => { lire.hidden = true; vid.controls = true; vid.play().catch(() => { lire.hidden = false; }); vid.focus(); };
vid.onended = () => { vid.controls = false; lire.hidden = false; vid.load(); };
})();
