/* Fiches projet : routes #/projet/<clé>/<chapitre>, transition partagée depuis le panneau 3D,
   restauration exacte du défilement, de la caméra et du focus au retour. */
(() => {
'use strict';
const $ = s => document.querySelector(s), html = document.documentElement;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const img = k => k.includes('/') ? k : 'cases/' + k + '.jpg';
const ratios = {"cases/versions.jpg":1.7773,"cases/map.jpg":1.7775,"cases/edition.jpg":1.7143,"cases/journey.jpg":1.7766,"cases/phones.jpg":1.4988,"cases/sweat.jpg":1,"cases/denise.jpg":1.5005,"cases/patterns.jpg":1.7773,"cases/lien.jpg":1.7143,"cases/sign2.jpg":1.777,"cases/logo.jpg":1.7773,"cases/sign.jpg":1.4964,"cases/cards.jpg":1.5,"cases/grid.jpg":1.7773,"cases/poster.jpg":.6664,"cases/desktop.jpg":1.6175,"cases/bag.jpg":.8008,"cases/symbol.jpg":1.0078,"cases/book.jpg":1.7768,"cases/color.jpg":1.7773,"cases/social.jpg":1,"media/01.jpg":1.5007,"media/02.jpg":1.5007,"media/03.jpg":1.5007,"media/g0.jpg":1.7143,"media/g1.jpg":1.7143,"media/g3.jpg":1.7143,"media/g9.jpg":1.7143,"media/g10.jpg":1.7143,"media/g11.jpg":1.7143,"media/g15.jpg":1.7143,"media/g17.jpg":1.7143,"media/cover.jpg":.8,"cases/campus-contexte.jpg":1.7978,"cases/campus-signe.jpg":2.2663,"cases/campus-contraste.jpg":1.8957,"cases/campus-sol.jpg":1.7978,"cases/campus-app.jpg":1.7978,"cases/campus-ds.jpg":1.7978,"cases/lien-chiffres.jpg":1.7978,"cases/lien-denise.jpg":1.7978,"cases/lien-marcel.jpg":1.7978,"cases/lien-story1.jpg":1.7978,"cases/lien-story2.jpg":1.7978,"cases/lien-story3.jpg":1.7978,"cases/lien-story4.jpg":1.7978};
const ratio = k => ratios[img(k)] || 1.72;
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const photo = (k, alt, cls = '') => `<figure class="${cls}"><button class="expand" data-large="${img(k)}" data-caption="${esc(alt)}" aria-label="Agrandir : ${esc(alt)}"><img style="aspect-ratio:${ratio(k)}" loading="lazy" decoding="async" src="${img(k)}" alt="${esc(alt)}"></button><figcaption>${alt}</figcaption></figure>`;
const pair = (...a) => '<div class="duo">' + a.map(x => photo(...x)).join('') + '</div>';
const figures = (items, label) => `<div class="reel" role="region" aria-label="${label}" tabindex="0">${items.map(x => photo(...x)).join('')}</div>`;
const keyfigs = (rows, note) => `<div class="keyfigs">${rows.map(([b, s]) => `<div><b>${b.replace(/(\d) (\d)/g, '$1\u202f$2')}</b><small>${s}</small></div>`).join('')}</div>${note ? `<p class="note">${note}</p>` : ''}`; // pas de coupure à l’intérieur d’un nombre
const screens = ['Accueil', 'Auto-évaluation', 'Résultat encourageant', 'Choix du tutoriel', 'Tutoriel guidé', 'Aide humaine', 'Confirmation'];
const screenNotes = ['Une promesse rassurante : à votre rythme, sans jugement.', 'Une seule question à la fois, sur un ton bienveillant.', 'Un retour positif, sans note ni classement.', 'De grandes icônes et les démarches prioritaires.', 'Pas à pas, progression visible, bouton « Recommencer ».', 'Un médiateur joignable en un geste.', 'Le rendez-vous est confirmé, la réussite est valorisée.'];

/* id, nom, rôle, statut, ton, couverture (identique au panneau de la galerie), mission, métadonnées, chapitres */
const projects = [
['dalili', 'Dalili', 'Web, SEO et design produit', 'Projet cofondé · depuis 2025', '#d9dcff', 'media/g0.jpg',
 'Comment aider un étudiant à préparer son arrivée en France quand chaque démarche renvoie vers un site différent ? Avec deux associés, j’ai créé Dalili. J’ai développé le site et je travaille sur le référencement des guides et les parcours mobiles.',
 [['Rôle', 'Cofondateur · développement, SEO, parcours'], ['Outils', 'Next.js, Supabase, Search Console, Figma, Blender'], ['Statut', 'Projet en ligne, application en conception']],
 [['fil', 'Le constat', 'Ton guide jusqu’en France.', ''],
  ['application', 'L’application', 'Le site aide à trouver une réponse. Dans l’application, je cherche à rendre visible la prochaine démarche et à faciliter le contact avec un mentor. Cinq questions suffisent pour construire un parcours personnel.', `<div class="demo dl-proto"><div class="dl-proto-txt"><small class="dl-k">Prototype · application réelle</small><b>Pas une maquette : la vraie application.</b><p>C’est le code de l’application Dalili (Expo, React Native), exporté pour le web en mode démonstration. Trois entrées : le parcours de Salma, une étudiante qui arrive à Lyon dans douze jours ; l’espace mentor ; ou l’inscription depuis le début.</p><p>Tout tourne hors ligne : rien n’est envoyé, les profils et les échanges sont fictifs.</p><p class="demo-note">Sur téléphone, l’application s’ouvre en plein écran ; « Quitter » vous ramène ici.</p></div><div class="device iphone dl-proto-tel" data-src="dalili-app/" data-file-src="media/app.html" data-sandbox="allow-scripts allow-same-origin"><div class="ip-ecran"><img src="cases/dalili/app/proto.webp" alt="Accueil de l’application Dalili : le parcours de Salma" width="390" height="844" loading="lazy"><span class="ip-reflet"></span></div><div class="dl-essais"><button class="try" type="button" data-go="dev-profil/?p=salma">Essayer en étudiant</button><button class="try-alt" type="button" data-go="dev-profil/?p=salma&amp;role=mentor">Espace mentor</button><button class="try-alt try-lien" type="button" data-go="">Depuis l’inscription</button></div></div></div>`],
  ['parcours', 'Trois parcours', 'Étudiant, mentor ou hôte : chaque rôle a son chemin. Les guides expliquent une démarche à la fois, avec son budget et le bon moment pour la faire ; les communautés réunissent les étudiants d’une même ville.', ''],
  ['site', 'Le site', 'J’ai construit le site avec Next.js et Supabase. Il réunit plus de 130 pages. Pour organiser les guides, je pars des questions que les étudiants posent sur Google.', `<a class="visit" href="https://dalili.study" target="_blank" rel="noopener">Explorer dalili.study</a>`],
  ['seo', 'Les recherches Google', 'Le bilan de novembre montre un paradoxe. Les guides apparaissent plus souvent sur Google, mais le taux de clic est passé de 1,7 % à 1,1 %. La période précédente incluait le lancement. Pour choisir les pages à retravailler, je compare les requêtes aux titres affichés.', keyfigs([['2 981', 'Clics Google'], ['262 k', 'Impressions environ'], ['1,1 %', 'Taux de clic moyen'], ['130+', 'Pages publiées']], 'Source : Google Search Console, trois mois analysés fin novembre 2026.')],
  ['film', 'Deux films', 'Pour annoncer l’application, j’ai réalisé deux films. Une introduction verticale de 25 secondes en motion design 3D, pensée pour les réseaux sociaux. Et « Le Fil », un film de marque de 80 secondes : Lina arrive seule en France, et un fil bleu, celui de Dalili, la guide jusqu’à son premier sourire. C’est ce fil qui accompagne la lecture de cette page.', '']]],
['aubepin', 'Campus de l’Aubépin', 'Direction artistique et identité visuelle', 'Projet étudiant · 2025–2026', '#e6ece1', 'cases/edition.jpg',
 'À Laval, douze établissements partagent un territoire sans toujours donner le sentiment d’appartenir au même campus. J’ai imaginé un signe commun que l’on pourrait reconnaître à l’entrée du parc, sur une affiche ou sur un téléphone.',
 [['Cadre', 'Cas pratique de direction artistique, Bachelor'], ['Livrable', 'Charte graphique de 49 pages'], ['Statut', 'Projet étudiant, applications proposées']],
 [['contexte', 'Un campus à faire exister', 'Le Campus de l’Aubépin est le principal pôle d’enseignement supérieur de Laval Agglomération, entre la gare LGV, le parc et la technopole. Il s’est développé sans vision d’ensemble : les établissements coexistent plus qu’ils ne composent un campus, et le site reste peu lisible pour ses usagers.', keyfigs([['8 000 → 10 000', 'étudiants à terme'], ['12', 'établissements'], ['1 h 10', 'de Paris en LGV'], ['1 parc', 'au cœur du campus']], 'Données du brief, reprises dans la charte.') + photo('campus-contexte', 'Le site du campus entre le parc, la technopole et les quartiers · planche de la charte')],
  ['logotype', 'Le logotype', 'Le point de départ est le seuil, ce passage entre la ville et le parc. Les cinq pétales de l’aubépine deviennent une arche. Le vide au centre laisse une entrée ouverte, et l’élément terracotta évoque la cenelle, le fruit de l’aubépine.', photo('symbol', 'Le signe et le nom du campus') + photo('campus-signe', 'Construction du signe : observation, simplification, composition, seuil, épure, signe') + pair(['grid', 'Construction et grille'], ['versions', 'Déclinaisons sur fonds clairs et foncés'])],
  ['couleurs', 'Couleurs et typographies', 'Le vert lisière installe l’identité du campus. Le terracotta attire le regard sur une entrée ou une action. Chaque combinaison a été vérifiée : le terracotta reste réservé aux accents et aux grands aplats, les textes courants passent en vert ou en encre pour tenir le contraste AA. Archivo Black donne du poids aux titres, Inter accompagne la lecture.', '<div class="swatches">' + ['#1A3D2E', '#E85A2C', '#2D6849', '#F5F1E8'].map((x, i) => `<span style="background:${x};color:${i % 2 ? '#131313' : 'white'}">${['Vert lisière', 'Terracotta', 'Vert vivant', 'Calcaire'][i]}<br>${x}</span>`).join('') + '</div>' + photo('campus-contraste', 'Le contraste démontré pour chaque couple de couleurs') + photo('patterns', 'Motifs issus du paysage et du signe')],
  ['edition', 'Édition et papeterie', 'La plaquette accueille les nouveaux étudiants. La même arche sert de repère sur la couverture, les cartes et l’affiche du Festival du seuil.', photo('book', 'Plaquette étudiante et double page') + photo('cards', 'Cartes de visite, recto et verso') + pair(['poster', 'Affiche du Festival du seuil'], ['bag', 'Déclinaison sur toile'])],
  ['signaletique', 'La signalétique', 'À l’échelle du campus, le signe doit rester visible de loin. Le totem marque le seuil aux quatre entrées principales ; au sol, une ligne verte ponctuée de pastilles terracotta tous les 50 m guide vers le parc.', pair(['sign', 'Proposition de totem vert'], ['sign2', 'Variante terracotta']) + photo('campus-sol', 'Marquage au sol : résine verte, pastilles terracotta, pictogrammes blancs')],
  ['digital', 'Du campus à l’écran', 'Les mêmes formes relient les supports physiques aux maquettes du site et de l’application, construites sur un petit design system commun : boutons, cartes, champs et espacements.', photo('desktop', 'Accueil du site, maquette') + photo('campus-app', 'Application du quotidien étudiant : accueil, plan, vie étudiante') + photo('campus-ds', 'Composants du design system') + pair(['social', 'Publication pour les réseaux sociaux'], ['sweat', 'Application textile'])]]],
['liennum', 'LienNum', 'Recherche UX et conception mobile', 'Projet étudiant · 2025–2026', '#cbe9dc', 'cases/lien.jpg',
 'Prendre un rendez-vous médical en ligne peut devenir difficile dès qu’un écran inattendu apparaît. LienNum explore une façon d’accompagner les seniors dans ces moments de doute. Le projet comprend des personas, une carte d’expérience et un storyboard conçu sur Figma.',
 [['Cadre', 'Bachelor UX/UI Design, trois livrables'], ['Méthode', 'Personas, carte d’expérience, storyboard'], ['Statut', 'Scénario de travail, sans test utilisateur à ce stade']],
 [['constat', 'Le constat', 'Les seniors sont de plus en plus équipés, mais beaucoup n’osent pas faire leurs démarches seuls. Les sources publiques consultées pointent d’abord la peur de mal faire, avant le manque de matériel. LienNum part de ce constat.', keyfigs([['61,9 %', 'des 75 ans et plus en situation d’illectronisme · INSEE 2021'], ['70 %', 'des 70 ans et plus équipés d’un smartphone · Baromètre du numérique 2024'], ['Frein n°1', 'la confiance en soi, avant le matériel · CRÉDOC 2024']]) + photo('lien-chiffres', 'La fracture numérique des seniors · planche du livrable 1')],
  ['persona', 'Le point de vue de Denise', 'Denise est un persona de travail. Elle possède un smartphone et souhaite gagner en autonomie, mais elle hésite à valider une action quand elle ignore si elle pourra revenir en arrière : « J’ai peur d’appuyer sur le mauvais bouton et de tout casser. » Un second profil, Marcel, sert à éprouver les choix d’accessibilité.', photo('denise', 'Denise, persona illustré du projet LienNum') + pair(['lien-denise', 'Fiche persona A : Denise, 70 ans'], ['lien-marcel', 'Fiche persona B : Marcel'])],
  ['storyboard', 'Le storyboard', 'Dix scènes racontent le parcours : le courrier qui impose un rendez-vous en ligne, la fille indisponible, la découverte de l’application au CCAS, l’auto-évaluation sans note, le blocage sur un mot de passe oublié, l’appel à un médiateur, puis la fierté d’avoir réussi.', figures([['lien-story1', 'Scènes 1 à 3 : le déclencheur, la dépendance, la découverte'], ['lien-story2', 'Scènes 4 à 6 : l’accueil, l’auto-évaluation, le résultat'], ['lien-story3', 'Scènes 7 à 9 : le tutoriel, le blocage, l’aide humaine'], ['lien-story4', 'Scène 10 : la réussite et la fierté']], 'Storyboard en quatre planches, faire défiler horizontalement')],
  ['parcours', 'Le moment de blocage', 'J’ai découpé la prise de rendez-vous en dix moments, du besoin initial à la confirmation. La baisse de confiance pendant le tutoriel m’a conduit à prévoir un accès à une personne de confiance.', photo('journey', 'Courbe émotionnelle du scénario de Denise') + photo('map', 'Carte détaillée du parcours · agrandir pour lire')],
  ['ecrans', 'Sept écrans clés', 'Un écran porte une seule idée. Le texte reste grand, les boutons dépassent 48 px, chaque pictogramme est accompagné d’un mot et le bouton « Être aidé·e » reste toujours visible. Parcourez les écrans de la maquette.', `<div class="walk"><img id="screen" src="${img('screen0')}" alt="Accueil" width="245" height="440"><div><small id="count" aria-live="polite">01 / 07</small><h4 id="stepname">Accueil</h4><p id="stepnote">${screenNotes[0]}</p><div class="walkbtns"><button id="prev" disabled aria-label="Écran précédent">←</button><button id="next" aria-label="Écran suivant">→</button></div></div></div>`],
  ['accessibilite', 'Ce qu’il reste à vérifier', 'Je voudrais observer si une personne retrouve seule le bouton d’aide, comprend la confirmation et sait reprendre une étape. Ces points sont des hypothèses à tester avec des utilisateurs.', pair(['screen4', 'Le tutoriel en cours'], ['screen5', 'Le recours à une aide humaine'])]]],
['affiches', 'Toit à Moi', 'Conception de campagne et affichage', 'Projet étudiant · non diffusé · visuels assistés par IA', '#f2dcca', 'media/g3.jpg',
 'Comment parler du retour au logement à travers une scène du quotidien ? Ces trois pistes explorent la possibilité de recevoir, la force du collectif et le contraste entre logement et luxe. Les visuels ont été réalisés avec assistance IA.',
 [['Cadre', 'Projet étudiant'], ['Format', 'Trois affiches de campagne'], ['Statut', 'Non diffusé, visuels assistés par IA']],
 [['quotidien', 'Une chaise pour recevoir', 'Une chaise vide laisse imaginer la prochaine visite. L’objet raconte ce qui redevient possible quand on a une adresse.', photo('media/01.jpg', 'La chaise')],
  ['collectif', 'Le geste collectif', 'Le déménagement permet de montrer comment plusieurs personnes participent à une installation.', photo('media/02.jpg', 'Ensemble')],
  ['luxe', 'Les codes du luxe', 'La vitrine et sa lumière chaude mettent à distance un intérieur ordinaire. Le décalage porte le message de l’affiche.', photo('media/03.jpg', 'Le luxe')],
  ['metro', 'Sur le quai', 'Pour l’affichage numérique du métro, j’ai décliné la campagne sur trois écrans de quai qui se répondent. En dix secondes, la porte s’ouvre, puis l’appel au don apparaît avec un QR code.', '']]],
['motion', 'Contretemps', 'Exploration graphique et animation', 'Festival fictif · démonstration assistée par IA', '#ff845b', 'media/g9.jpg',
 'Comment faire sentir un rythme sur un écran silencieux ? Cette expérimentation associe des formes inspirées des sillons d’un disque à des changements de typographie et de couleur. Les dates du festival sont fictives.',
 [['Cadre', 'Exploration personnelle'], ['Format', 'Boucle de dix secondes et déclinaisons'], ['Statut', 'Festival fictif, démonstration assistée par IA']],
 [['animation', 'La boucle de dix secondes', 'La composition est pensée pour être vue en passant. Le nom revient en fin de boucle pour rester identifiable.', `<video controls loop muted playsinline preload="none" poster="${img('media/cover.jpg')}" src="media/film.mp4" aria-label="Animation Contretemps"></video>`],
  ['variations', 'Les variations', 'Trois combinaisons de couleurs reprennent le même motif circulaire.', pair(['media/g10.jpg', 'Version jaune'], ['media/g11.jpg', 'Version sombre'])],
  ['affiche', 'L’affiche', 'Le même système tient en format vertical : le disque au centre, le nom au-dessus et au-dessous, une pastille pour la date et le genre musical.', '']]]
];

const dlg = $('#case'), zoom = $('#zoom'), fmt = i => String(i + 1).padStart(2, '0');
const url = (i, k = '') => '#/projet/' + projects[i][0] + (k ? '/' + k : '');
const cat = $('#catalog');
cat.innerHTML = projects.map((p, i) => `<a href="${url(i)}"><span class="thumb"><img loading="lazy" src="${img(p[5])}" alt=""></span><span class="n">${fmt(i)}</span><strong>${p[1]}</strong><span class="k">${p[2]}</span><em>${p[3]}</em><span class="go" aria-hidden="true">→</span></a>`).join('');

/* index des œuvres : l’aperçu suit le curseur avec un léger retard (souris uniquement) */
const peek = Object.assign(document.createElement('div'), {className: 'peek'}); peek.setAttribute('aria-hidden', 'true');
document.body.append(peek);
let pk = {x: 0, y: 0, tx: 0, ty: 0, raf: 0, hov: -1, loaded: false};
const peekLoop = () => {
 pk.x += (pk.tx - pk.x) * .15; pk.y += (pk.ty - pk.y) * .15;
 const tilt = Math.max(-7, Math.min(7, (pk.tx - pk.x) * .04));
 peek.style.transform = `translate3d(${pk.x.toFixed(1)}px,${pk.y.toFixed(1)}px,0) translate(-50%,-58%) rotate(${tilt.toFixed(2)}deg) scale(${pk.hov >= 0 ? 1 : .88})`;
 pk.raf = (pk.hov >= 0 || Math.abs(pk.tx - pk.x) + Math.abs(pk.ty - pk.y) > .4) ? requestAnimationFrame(peekLoop) : 0;
};
cat.addEventListener('pointermove', e => {
 if (e.pointerType !== 'mouse' || reduce()) return;
 if (!pk.loaded) { pk.loaded = true; peek.innerHTML = projects.map(q => `<img src="${img(q[5])}" alt="">`).join(''); }
 const a = e.target.closest('#catalog > a'), i = a ? [...cat.children].indexOf(a) : -1;
 if (pk.hov < 0 && i >= 0) { pk.x = e.clientX; pk.y = e.clientY; }
 pk.tx = e.clientX; pk.ty = e.clientY;
 if (i !== pk.hov) { pk.hov = i; peek.classList.toggle('on', i >= 0); [...peek.children].forEach((im, j) => im.classList.toggle('on', j === i)); }
 if (!pk.raf) pk.raf = requestAnimationFrame(peekLoop);
}, {passive: true});
cat.addEventListener('pointerleave', () => { pk.hov = -1; peek.classList.remove('on'); });

let current = -1, origin = 0, observer, focusBefore, historyCount = 0, fromGallery = false, closing = false;
const gallery = () => window.galleryLive?.();
const stationOf = key => (window.galleryProjects || []).findIndex(p => p.key === key);

function render(i) {
 const [id, name, role, status, tone, cover, mission, meta, parts] = projects[i], next = (i + 1) % projects.length;
 const world = window.caseWorlds?.[id];
 Object.values(window.caseWorlds || {}).forEach(w => w.unmount());
 if (demoClose) demoClose(true);
 dlg.dataset.project = id;
 dlg.innerHTML = `<div class="casebar"><button id="back"><span class="ic" aria-hidden="true">←</span> Galerie</button><span class="where"><small>Œuvre ${fmt(i)} / 05</small> ${name}</span><a href="${url(next)}">Projet suivant <span class="ic" aria-hidden="true">→</span></a></div>
 <article><header class="casehead"><div class="headtop"><small>Œuvre ${fmt(i)} / 05</small><small>${status}</small></div><h2>${name.split(' ').map(w => `<span class="w"><span>${w}</span></span>`).join(' ')}</h2>
 <div class="headgrid"><div class="coverwrap"><img class="cover" style="aspect-ratio:12/7" src="${img(cover)}" alt="${esc(name)}, visuel de couverture"></div><div class="headtext"><b>${role}</b><p>${mission}</p><dl>${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div></header>
 ${id === 'aubepin' ? '<p class="credit">Projet de direction artistique étudiant. Couverture de la charte mise en scène dans Blender pour ce portfolio. Les applications présentées sont des propositions.</p>' : ''}${id === 'liennum' ? '<p class="credit">Projet étudiant. Les écrans illustrent un scénario de travail ; aucune validation utilisateur n’est revendiquée. Illustrations et planches issues des trois livrables du projet.</p>' : ''}
 ${world ? world.html(parts, k => url(i, k)) : `<div class="readinggrid"><nav class="chapters" aria-label="Sommaire du projet"><small>Dans ce projet</small>${parts.map(([k, n], j) => `<a href="${url(i, k)}" data-k="${k}"><span>${fmt(j)}</span> ${n}</a>`).join('')}</nav>
 <div class="chapbody">${parts.map(([k, n, txt, body], j) => `<section id="part-${k}" aria-labelledby="h-${k}"><small>${fmt(j)} / ${String(parts.length).padStart(2, '0')}</small><h3 id="h-${k}">${n}</h3><p>${txt}</p>${body}</section>`).join('')}</div></div>`}
 <a class="following" href="${url(next)}"><span><small>Œuvre suivante · ${fmt(next)} / 05</small><strong>${projects[next][1]}</strong><span class="fgo"><b aria-hidden="true">→</b> Continuer la visite</span></span><span class="fimg"><img src="${img(projects[next][5])}" alt="" loading="lazy"></span></a></article>`;
 dlg.scrollTop = 0; dlg.querySelector('.casebar').style.setProperty('--read', 0);
 reveals();
 $('#back').onclick = closeCase;
 observer?.disconnect();
 observer = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const k = e.target.id.slice(5);
  dlg.querySelectorAll('.chapters [data-k]').forEach(a => a.setAttribute('aria-current', a.dataset.k === k ? 'location' : 'false'));
  const a = dlg.querySelector('.chapters [aria-current=location]');
  if (a && innerWidth <= 760) a.parentElement.scrollTo({left: a.offsetLeft - 18, behavior: reduce() ? 'auto' : 'smooth'});
 }), {root: dlg, rootMargin: '-20% 0px -55%'});
 dlg.querySelectorAll('.chapbody section').forEach(el => observer.observe(el));
 if (!world && $('#screen')) walker();
 world?.mount(dlg);
 const device = dlg.querySelector('.device');
 if (device) bindDemo(device);
}

/* apparitions pendant la lecture : textes qui montent, images qui s’ouvrent */
let revealer;
function reveals() {
 revealer?.disconnect();
 if (reduce() || !('IntersectionObserver' in window)) return;
 const txt = [...dlg.querySelectorAll('.chapbody section>small, .chapbody h3, .chapbody section>p, .keyfigs, .swatches, .walk, .demo, .reel, .visit, .credit, .following>span')];
 const pics = [...dlg.querySelectorAll('.chapbody .expand, .chapbody video, .following .fimg')].filter(el => !el.closest('.reel'));
 txt.forEach(el => el.classList.add('rv')); pics.forEach(el => el.classList.add('rvi'));
 revealer = new IntersectionObserver(es => {
  es.filter(e => e.isIntersecting).forEach((e, j) => { e.target.style.transitionDelay = (j * 90) + 'ms'; e.target.classList.add('in'); revealer.unobserve(e.target); });
 }, {root: dlg, rootMargin: '0px 0px -6% 0px', threshold: .06});
 [...txt, ...pics].forEach(el => revealer.observe(el));
}
function titleIn(delay = 0) {
 if (reduce()) return;
 dlg.querySelectorAll('.casehead h2 .w>span').forEach((w, j) => w.animate([{transform: 'translateY(108%)'}, {transform: 'none'}], {duration: 1150, delay: delay + j * 85, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}));
 const top = dlg.querySelector('.headtop'); top?.animate([{opacity: 0}, {opacity: 1}], {duration: 700, delay, easing: 'ease-out', fill: 'backwards'});
}
let readRaf = 0;
dlg.addEventListener('scroll', () => {
 if (readRaf) return;
 readRaf = requestAnimationFrame(() => { readRaf = 0; const bar = dlg.querySelector('.casebar'); if (!bar) return; const max = dlg.scrollHeight - dlg.clientHeight; bar.style.setProperty('--read', max > 0 ? (dlg.scrollTop / max).toFixed(4) : 0); });
}, {passive: true});

/* sept écrans LienNum : boutons, flèches du clavier et glissement */
function walker() {
 let n = 0; const pic = $('#screen');
 for (let k = 1; k < 7; k++) { const p = new Image(); p.src = img('screen' + k); }
 const move = d => {
  const m = Math.min(6, Math.max(0, n + d)); if (m === n) return; n = m;
  pic.src = img('screen' + n); pic.alt = $('#stepname').textContent = screens[n]; $('#stepnote').textContent = screenNotes[n];
  $('#count').textContent = fmt(n) + ' / 07'; $('#prev').disabled = !n; $('#next').disabled = n === 6;
 };
 $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);
 const walk = pic.closest('.walk'); walk.tabIndex = 0; walk.setAttribute('aria-label', 'Écrans de la maquette LienNum, flèches gauche et droite pour naviguer');
 walk.onkeydown = e => { if (e.key === 'ArrowRight') { move(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { move(-1); e.preventDefault(); } };
 let x0 = null; walk.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive: true});
 walk.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) move(dx < 0 ? 1 : -1); x0 = null; }, {passive: true});
}

/* application Dalili : interactive seulement sur demande, pour ne jamais capturer le défilement.
   Ordinateur : elle tourne dans le téléphone de la page. Téléphone : elle s’ouvre en plein écran depuis le mockup
   (découpe animée, sans déformer l’écran), défilement de la fiche bloqué, « Quitter » la ramène à sa place. */
let demoClose = null;
const bindDemo = device => device.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => tryDemo(device, b.dataset.go); });
function tryDemo(device, path = '') {
 if (demoClose) demoClose(true);
 const file = location.protocol === 'file:' && device.dataset.fileSrc, ecran = device.querySelector('.ip-ecran') || device;
 // l’application réelle a besoin de son stockage local ; ouverte depuis un fichier, on retombe sur la maquette simplifiée
 const frame = document.createElement('iframe');
 frame.title = file ? 'Maquette simplifiée de Dalili' : 'Application Dalili, mode démonstration'; frame.setAttribute('sandbox', file ? 'allow-scripts' : device.dataset.sandbox || 'allow-scripts');
 frame.src = file || device.dataset.src + path;
 const bar = document.createElement('div'); bar.className = 'dl-barre';
 bar.innerHTML = '<span><b>Dalili</b> · <i>chargement…</i></span>';
 // pendant le démarrage de l’app (CanvasKit, scripts), la capture reste affichée ; l’app apparaît en fondu une fois prête
 device.classList.add('charge');
 frame.addEventListener('load', () => setTimeout(() => { device.classList.remove('charge'); const i = bar.querySelector('i'); if (i) i.textContent = 'démonstration'; }, 1100), {once: true});
 const quit = document.createElement('button'); quit.type = 'button'; quit.className = 'quit'; quit.innerHTML = '<span aria-hidden="true">✕</span> Quitter l’app';
 bar.append(quit);
 const full = innerWidth <= 760, anim = !reduce();
 let place = null, rect = null;
 if (full) {
  rect = device.getBoundingClientRect();
  place = document.createElement('div'); place.className = 'dl-place'; place.style.cssText = `width:${rect.width}px;height:${rect.height}px`;
  device.before(place);
 }
 device.classList.add('active'); ecran.append(frame); device.append(bar);
 if (full) {
  device.classList.add('plein'); dlg.classList.add('app-ouverte');
  const clip = r => `inset(${r.top.toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(innerHeight - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round 46px)`;
  if (anim) device.animate([{clipPath: clip(rect)}, {clipPath: 'inset(0px 0px 0px 0px round 0px)'}], {duration: 620, easing: 'cubic-bezier(.2,.8,.15,1)'});
 }
 const close = (now = false) => {
  demoClose = null;
  const end = () => { frame.remove(); bar.remove(); place?.remove(); device.classList.remove('active', 'plein', 'charge'); dlg.classList.remove('app-ouverte'); if (!now) device.querySelector('[data-go]')?.focus({preventScroll: true}); };
  if (full && anim && !now && place) {
   const r = place.getBoundingClientRect(), clip = `inset(${r.top.toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(innerHeight - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round 46px)`;
   device.animate([{clipPath: 'inset(0px 0px 0px 0px round 0px)'}, {clipPath: clip}], {duration: 480, easing: 'cubic-bezier(.4,0,.2,1)'}).finished.then(end, end);
  } else end();
 };
 quit.onclick = () => close();
 demoClose = close;
 frame.focus();
}

/* transition partagée : un seul visuel voyage entre le panneau et la couverture */
function flight(src, from, to, {duration = 860, back = false} = {}) {
 const f = document.createElement('img'); f.src = src; f.className = 'flyer'; f.alt = '';
 Object.assign(f.style, {left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px'});
 dlg.append(f);
 const sx = from.width / to.width, sy = from.height / to.height, dx = from.left - to.left, dy = from.top - to.top;
 const a = f.animate([{transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`}, {transform: 'none'}].map((k, j, arr) => back ? arr[arr.length - 1 - j] : k), {duration, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both'});
 return a.finished.then(() => f, () => f);
}
const rectOf = el => { const r = el.getBoundingClientRect(); return {left: r.left, top: r.top, width: r.width, height: r.height}; };

async function openTransition(i) {
 const cover = dlg.querySelector('.cover'), head = dlg.querySelector('.headtext'), panel = window.cardRect?.(i);
 if (!panel || reduce()) { dlg.classList.add('settled'); return; }
 dlg.classList.add('arriving');
 window.galleryHide?.(i, true);
 cover.style.visibility = 'hidden';
 await new Promise(r => cover.complete ? r() : (cover.onload = cover.onerror = r));
 const to = rectOf(cover);
 // la barre remplace la navigation (même hauteur, même fond) ; seul le contenu de la fiche apparaît en fondu
 dlg.querySelector('article').animate([{opacity: 0}, {opacity: 1}], {duration: 520, delay: 180, easing: 'ease-out', fill: 'backwards'});
 [...head.children].forEach((el, j) => el.animate([{opacity: 0, transform: 'translateY(26px)'}, {opacity: 1, transform: 'none'}], {duration: 700, delay: 520 + j * 80, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'}));
 titleIn(260);
 const f = await flight(cover.src, panel, to);
 cover.style.visibility = ''; f.remove();
 dlg.classList.remove('arriving'); dlg.classList.add('settled');
}

async function closeTransition(i) {
 const cover = dlg.querySelector('.cover');
 // 1. restaurer le défilement et la caméra pendant que la fiche couvre encore la galerie
 html.classList.remove('reading');
 window.scrollToY ? window.scrollToY(origin) : window.scrollTo(0, origin);
 window.galleryPause?.(false);
 await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
 if (reduce()) return;
 const panel = gallery() ? window.cardRect?.(i) : null, from = cover && rectOf(cover);
 const parts = [dlg.querySelector('.casebar'), dlg.querySelector('article')];
 if (!panel || !from || from.top + from.height < 40 || from.top > innerHeight) {
  // pas de panneau à rejoindre : la fiche s’efface simplement sur la galerie restaurée
  dlg.classList.add('leaving');
  await Promise.all(parts.map(el => el.animate([{opacity: 1}, {opacity: 0}], {duration: 280, easing: 'ease-in', fill: 'forwards'}).finished.catch(() => {})));
  return;
 }
 window.galleryHide?.(i, true);
 cover.style.visibility = 'hidden';
 dlg.classList.add('leaving');
 parts.forEach(el => el.animate([{opacity: 1}, {opacity: 0}], {duration: 380, easing: 'ease-in', fill: 'forwards'}));
 const f = await flight(cover.src, panel, from, {duration: 700, back: true});
 window.galleryHide?.(i, false); f.remove();
}

async function route() {
 const [, prefix, key, part] = location.hash.split('/'), i = prefix === 'projet' ? projects.findIndex(p => p[0] === key) : -1;
 if (zoom.open) zoom.close();
 if (i < 0) {
  if (dlg.open && !closing) {
   closing = true; observer?.disconnect(); Object.values(window.caseWorlds || {}).forEach(w => w.unmount());
   await closeTransition(current);
   dlg.close(); dlg.innerHTML = ''; dlg.className = '';
   html.classList.remove('reading');
   window.scrollToY ? window.scrollToY(origin) : window.scrollTo(0, origin);
   window.galleryPause?.(false);
   focusBefore?.focus?.({preventScroll: true});
   closing = false;
  }
  current = -1; historyCount = 0; return;
 }
 const first = !dlg.open;
 if (first) {
  origin = scrollY; focusBefore = document.activeElement;
  fromGallery = gallery() && !!window.cardRect?.(i) && !part;
  // lien direct : au retour, on arrive devant le panneau de ce projet dans la galerie
  if (!fromGallery && gallery() && document.activeElement === document.body && window.galleryStation) origin = window.galleryStation(stationOf(key));
  if (!fromGallery && !gallery() && document.activeElement === document.body) origin = $('#projets').offsetTop;
  dlg.className = '';
  dlg.showModal();
  html.classList.add('reading');
 }
 if (i !== current) {
  current = i; render(i);
  if (first && fromGallery) openTransition(i).then(() => window.galleryPause?.(true));
  else {
   dlg.classList.add('settled'); window.galleryPause?.(true);
   if (!reduce()) {
    dlg.querySelector('article').animate([{opacity: 0, transform: 'translateY(30px)'}, {opacity: 1, transform: 'none'}], {duration: 620, easing: 'cubic-bezier(.16,1,.3,1)'});
    titleIn(120);
    if (first) dlg.animate([{opacity: 0}, {opacity: 1}], {duration: 260, easing: 'ease-out'});
   }
  }
  $('#back').focus({preventScroll: true});
 }
 if (part) {
  const el = document.getElementById('part-' + part);
  const off = el?.hasAttribute('data-pin') ? 0 : el?.closest('[data-world]') ? (innerWidth <= 760 ? 104 : 68) : el?.closest('[data-dl]') ? (innerWidth <= 760 ? 76 : 92) : (innerWidth <= 760 ? 124 : 92);
  // un chapitre lointain s’ouvre directement : défiler en douceur traverserait toutes les scènes épinglées
  if (el) requestAnimationFrame(() => { const d = el.getBoundingClientRect().top - off; dlg.scrollTo({top: dlg.scrollTop + d, behavior: reduce() || Math.abs(d) > innerHeight * 2.5 ? 'auto' : 'smooth'}); });
 }
}

function closeCase() {
 if (zoom.open) { zoom.close(); return; }
 if (historyCount > 0) { history.go(-historyCount); historyCount = 0; }
 else { history.replaceState(null, '', location.pathname + location.search); route(); }
}
function openCase(key) {
 const i = projects.findIndex(p => p[0] === key); if (i < 0) return;
 history.pushState({case: true}, '', url(i)); historyCount++; route();
}
window.openCase = openCase;

/* visionneuse : agrandissement depuis la vignette, légende, précédent / suivant */
let zoomList = [], zoomAt = 0, zoomFrom = null;
const zImg = $('#zoomImage'), zCap = $('#zoomCaption');
const zPrev = Object.assign(document.createElement('button'), {className: 'znav prev', textContent: '←', ariaLabel: 'Visuel précédent'});
const zNext = Object.assign(document.createElement('button'), {className: 'znav next', textContent: '→', ariaLabel: 'Visuel suivant'});
zPrev.setAttribute('aria-label', 'Visuel précédent'); zNext.setAttribute('aria-label', 'Visuel suivant');
zoom.append(zPrev, zNext);
function showZoom(n) {
 zoomAt = (n + zoomList.length) % zoomList.length; const b = zoomList[zoomAt];
 zoom.classList.remove('magnify'); zImg.src = b.dataset.large; zImg.alt = b.querySelector('img').alt; zCap.textContent = b.dataset.caption + (zoomList.length > 1 ? `  ·  ${zoomAt + 1} / ${zoomList.length}` : '');
 zPrev.hidden = zNext.hidden = zoomList.length < 2;
}
function openZoom(btn) {
 zoomList = [...(btn.closest('dialog') || document).querySelectorAll('[data-large]')]; zoomFrom = btn;
 showZoom(zoomList.indexOf(btn)); zoom.showModal();
 if (!reduce()) {
  const r = btn.querySelector('img').getBoundingClientRect();
  requestAnimationFrame(() => { const t = zImg.getBoundingClientRect(); if (!t.width) return; const s = Math.min(r.width / t.width, r.height / t.height) || 1;
   zImg.animate([{transform: `translate(${r.left + r.width / 2 - (t.left + t.width / 2)}px,${r.top + r.height / 2 - (t.top + t.height / 2)}px) scale(${s})`}, {transform: 'none'}], {duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)'});
   zoom.animate([{backgroundColor: 'rgba(18,18,18,0)'}, {backgroundColor: 'rgba(18,18,18,1)'}], {duration: 300}); });
 }
}
zPrev.onclick = () => showZoom(zoomAt - 1); zNext.onclick = () => showZoom(zoomAt + 1);
zoom.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showZoom(zoomAt - 1); if (e.key === 'ArrowRight') showZoom(zoomAt + 1); });
$('#closeZoom').onclick = () => zoom.close();
zImg.onclick = () => zoom.classList.toggle('magnify');
zoom.onclose = () => { zoom.classList.remove('magnify'); zoomFrom?.focus({preventScroll: true}); };
zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });

document.addEventListener('click', e => {
 const btn = e.target.closest('[data-large]'); if (btn) { openZoom(btn); return; }
 const a = e.target.closest('a[href^="#/projet/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
 e.preventDefault(); const href = a.getAttribute('href');
 if (current >= 0 && href.startsWith(url(current) + '/')) history.replaceState({case: true}, '', href);
 else { history.pushState({case: true}, '', href); historyCount++; }
 route();
});
dlg.addEventListener('cancel', e => { e.preventDefault(); if (demoClose) demoClose(); else closeCase(); });
addEventListener('popstate', () => { if (historyCount > 0) historyCount--; route(); });
route();
})();
