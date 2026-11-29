// Boîte à outils commune aux jeux de la pause : version de l'APPLI (copiée de .impeccable/maquettes/pause-commun.js).
// En plus de la maquette : le verrou « après les devoirs » et les boutons de fin (retour à la séance ou à l'accueil).
// À charger après commun.js, animaux.js et sync.js.
// Un jeu n'a à écrire que son terrain : le reste (durée, minuteur, choix de l'animal, sons, fin) est ici.

const PARAMS_JEU = new URLSearchParams(location.search);
const TEST_RAPIDE = PARAMS_JEU.has("duree");

// ---- Mode « partie » : une mini-partie entre deux blocs de devoirs (BRIEF-mini-parties.md, 26 nov. 2026) ----
// La séance ouvre le jeu dans un cadre (iframe) : <jeu>.html?partie=courte&animal=7&graine=12
//   partie  : « courte » (≈ 1 min) ou « longue » (≈ 2–3 min) ;
//   animal  : l'animal choisi par l'appli (pas de menu de choix) ; graine : un nombre qui change à chaque partie.
// Le jeu annonce SA vraie fin avec finPartie({ titre, phrase }) : arrivée, trésor, boss… Pas de ballena dans ce mode.
// Un jeu qui n'a pas encore sa vraie fin s'arrête au minuteur (DUREE_JEU = la durée cible), puis finDePause → finPartie.
const MODE_PARTIE = ["courte", "longue"].includes(PARAMS_JEU.get("partie")) ? PARAMS_JEU.get("partie") : null;
const PARTIE_COURTE = MODE_PARTIE === "courte";
const DUREE_CIBLE = PARTIE_COURTE ? 60000 : 150000; // ce que vise une partie (le jeu peut finir un peu avant ou après)
const ANIMAL_IMPOSE = +PARAMS_JEU.get("animal") || 0;
const GRAINE = +PARAMS_JEU.get("graine") || Math.floor(Math.random() * 1e6);
// Dans la séance (cadre) : la voix et les sons passent par la page de la séance, que Dorian a déjà touchée.
// Sur Android, un cadre tout neuf n'a pas le droit de parler ni de jouer un son avant qu'on l'ait touché.
if (MODE_PARTIE && window.parent !== window) {
  try { const P = window.parent; if (P.dire && P.audio) { CTX = P.audio(); window.dire = (...a) => P.dire(...a); } } catch {}
}

// ---- Le verrou (décidé avec Kevin le 29 nov. 2026, remplace celui du 25 nov.) ----
// Chrome est en « durée illimitée » dans Family Link : les jeux de l'appli échappent à la limite de temps. Donc :
//   - plus de jeu libre après les devoirs : les jeux n'existent qu'entre deux missions (dans la séance, cadre), automatiques ;
//   - un adulte peut ouvrir UN pass de 10 min (un calcul, sur l'accueil), puis tout se referme.
// Le pass est une heure de fin gardée sur le téléphone : recharger la page ne rajoute pas de temps.
const PASE_CLE = "dorian.juegos.pase"; // { debut, fin } en ms
const PASE_MS = 10 * 60000;
function resteDuPase() {
  try {
    const p = JSON.parse(localStorage.getItem(PASE_CLE));
    const reste = p && +p.fin ? +p.fin - Date.now() : 0;
    return reste > 0 && reste <= PASE_MS ? reste : 0; // une heure de fin trop lointaine (horloge changée) ne compte pas
  } catch { return 0; }
}
const juegosAbiertos = () => resteDuPase() > 0;
const ouvrirJuegosHoy = () => { try { localStorage.setItem(PASE_CLE, JSON.stringify({ debut: Date.now(), fin: Date.now() + PASE_MS })); } catch {} };
const EN_PAUSE = PARAMS_JEU.get("pausa"); // ancien lien de la grande pause : n'ouvre plus rien à lui seul
// Le jeu entre deux missions : une partie ouverte par la séance, dans son cadre (pas une adresse tapée).
const DANS_SEANCE = !!MODE_PARTIE && window.parent !== window && (() => { try { return /seance\.html$/.test(window.parent.location.pathname); } catch { return false; } })();
const EN_LOCAL = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname); // ?duree=N : seulement pour les tests en local
// Une page de jeu ouverte sans droit (adresse tapée, ancien onglet, pass fini) ramène à l'accueil.
if (typeof NE_PAS_VERROUILLER === "undefined" && !DANS_SEANCE && !(TEST_RAPIDE && EN_LOCAL) && !juegosAbiertos()) location.replace("index.html");

// ---- Durée ----
// La durée suit le réglage des parents (Sync.pausa(), espace parent) : pause de 5 min → 3 min de jeu, 10 min → 8 min.
// Une partie bonus (?bonus, ticket offert) peut durer jusqu'à maxMinutos si les parents l'ont permis.
// ?duree=N force N secondes, pour tester.
const PARTIE_BONUS = PARAMS_JEU.has("bonus");
function dureeDuJeu({ bonus = PARTIE_BONUS } = {}) {
  if (TEST_RAPIDE) return (+PARAMS_JEU.get("duree") || 180) * 1000;
  if (MODE_PARTIE) return DUREE_CIBLE;
  if (juegosAbiertos()) return resteDuPase(); // le pass d'un adulte : un jeu jusqu'au bout des 10 min, jamais plus
  const reglage = typeof Sync !== "undefined" && Sync.pausa ? Sync.pausa() : { minutos: 5, libreEnBonus: false, maxMinutos: 15 };
  if (bonus && reglage.libreEnBonus) return reglage.maxMinutos * 60000;
  return (reglage.minutos >= 10 ? 8 : 3) * 60000; // le reste de la pause : défi physique + ballena
}
const DUREE_JEU = dureeDuJeu();

// ---- Animaux ----
const AVEC_IMAGE = ANIMAUX.map((a) => a.n); // les 18 ont leur image (liste du 25 nov. 2026)
const imgAnimal = (n) => `img/${String(n).padStart(2, "0")}.jpg`;
const animalN = (n) => ANIMAUX.find((a) => a.n === n);
const nomCourt = (a) => a.es.replace(/^(el|la) /, "");
const nomMaj = (a) => a.es.charAt(0).toUpperCase() + a.es.slice(1); // « El jaguar »
// Ses animaux à lui (s'il en a au moins `min`), sinon tous : en maquette, ou chez la grand-mère avant toute séance.
function mesAnimaux(min = 3) {
  const siens = collection().filter((n) => AVEC_IMAGE.includes(n));
  return siens.length >= min ? siens : AVEC_IMAGE.slice();
}
// Images prêtes à dessiner dans une toile : chargerImages([1, 4]) → { 1: Image, 4: Image }
// Une image qui n'arrive pas (réseau lent, serveur occupé) est redemandée jusqu'à 4 fois.
// imageSure(src) remplace new Image() ; on peut aussi lui donner son src plus tard (img.src = …).
function imageSure(src) {
  const i = new Image(); let essais = 0;
  i.addEventListener("load", () => (essais = 0));
  i.addEventListener("error", () => {
    if (++essais > 4) return;
    const base = i.src.replace(/[?&]r=\d+$/, "");
    setTimeout(() => (i.src = base + (base.includes("?") ? "&" : "?") + "r=" + essais), 700 * essais);
  });
  if (src) i.src = src;
  return i;
}
function chargerImages(liste) { const o = {}; liste.forEach((n) => (o[n] = imageSure(imgAnimal(n)))); return o; }
// Pareil pour les <img> de la page (cromos, compteur) : on les redemande aussi.
function redemanderImg(i) {
  if (!(i instanceof HTMLImageElement) || !i.src) return;
  const essais = +(i.dataset.essais || 0) + 1; if (essais > 4) return;
  i.dataset.essais = essais;
  const base = i.src.replace(/[?&]r=\d+$/, "");
  setTimeout(() => (i.src = base + (base.includes("?") ? "&" : "?") + "r=" + essais), 700 * essais);
}
document.addEventListener("error", (e) => redemanderImg(e.target), true);
document.addEventListener("load", (e) => { if (e.target instanceof HTMLImageElement) delete e.target.dataset.essais; }, true); // une image arrivée remet le compteur à zéro
// celles qui ont raté avant que ce fichier soit chargé (les <img> écrites dans la page)
document.querySelectorAll("img").forEach((i) => { if (i.complete && !i.naturalWidth) redemanderImg(i); });
const imagePrete = (i) => !!(i && i.complete && i.naturalWidth); // une image cassée ne doit jamais figer le jeu

// ---- Sprites : l'animal détouré, sans fond (img/sprite/NN.webp, faits depuis animaux/detoure/NN.png) ----
// Pour un personnage qui court, nage ou saute « en vrai ». Le rond (dessinerRond) reste pour les cromos et les compteurs.
const spriteAnimal = (n) => `img/sprite/${String(n).padStart(2, "0")}.webp`;
// Ceux-là regardent vers la gauche sur leur image : dessinerSprite les retourne pour qu'ils avancent vers la droite.
const REGARDE_A_GAUCHE = [6, 12, 13]; // delfín, narval, orca
function chargerSprites(liste) { const o = {}; liste.forEach((n) => (o[n] = imageSure(spriteAnimal(n)))); return o; }
// dessinerSprite(g, img, n, x, y, h) : l'animal posé sur (x, y) = le milieu de ses pieds, haut de h pixels.
// vers : 1 = il regarde à droite (défaut), -1 = à gauche. ecrase : <1 écrasé (atterrissage), >1 étiré (saut). rotation en radians.
function dessinerSprite(g, img, n, x, y, h, { vers = 1, ecrase = 1, rotation = 0, ombre = true } = {}) {
  if (!imagePrete(img)) return false;
  const w = h * img.naturalWidth / img.naturalHeight;
  if (ombre) { g.fillStyle = "rgba(0,0,0,.16)"; g.beginPath(); g.ellipse(x, y, w * .38, h * .06, 0, 0, 7); g.fill(); }
  g.save(); g.translate(x, y); g.rotate(rotation);
  g.scale((REGARDE_A_GAUCHE.includes(n) ? -1 : 1) * vers / Math.sqrt(ecrase), ecrase);
  g.drawImage(img, -w / 2, -h, w, h);
  g.restore();
  return true;
}

// Un animal dans un rond à bord blanc (comme les cromos), dessiné dans une toile.
// anneau : une couleur, ou "arc" pour l'arc-en-ciel (niveau max, super pouvoir).
function dessinerRond(g, img, a, x, y, r, { anneau = "#FFFFFF", bord = 5, t = 0 } = {}) {
  if (anneau === "arc" && g.createConicGradient) {
    const gr = g.createConicGradient(t / 300, x, y);
    ["#E0453F", "#F08A1C", "#F2B90F", "#2E9E57", "#3FB8E8", "#B05BE0", "#E0453F"].forEach((c, i) => gr.addColorStop(i / 6, c));
    g.fillStyle = gr;
  } else g.fillStyle = anneau === "arc" ? "#F2B90F" : anneau;
  g.beginPath(); g.arc(x, y, r + bord, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  g.fillStyle = MILIEUX[a.m].fond; g.fillRect(x - r, y - r, r * 2, r * 2);
  if (imagePrete(img)) g.drawImage(img, x - r, y - r, r * 2, r * 2);
  g.restore();
}

// ---- Écran « elige tu animal » ----
// choixAnimal(conteneur, { sousTitre: (a) => "Salta doble", surChoix: (a) => … })
function choixAnimal(conteneur, { sousTitre, surChoix }) {
  // En mode partie, l'appli a déjà choisi l'animal : pas de menu.
  if (MODE_PARTIE && ANIMAL_IMPOSE && animalN(ANIMAL_IMPOSE)) { conteneur.innerHTML = ""; setTimeout(() => surChoix(animalN(ANIMAL_IMPOSE))); return; }
  conteneur.innerHTML = "";
  mesAnimaux().forEach((n) => {
    const a = animalN(n), b = document.createElement("button");
    b.style.background = MILIEUX[a.m].fond;
    b.innerHTML = `<span class="ani"><img src="${imgAnimal(n)}" alt=""></span><b>${nomCourt(a)}</b>${sousTitre ? `<small>${sousTitre(a)}</small>` : ""}`;
    b.addEventListener("click", () => { try { audio().resume?.(); } catch {} surChoix(a); });
    conteneur.append(b);
  });
}

// ---- Petit message en haut du terrain (« ¡Nivel 2! ») ----
function messageJeu(el, texte, ms = 2000, or = false) {
  el.textContent = texte; el.className = "bulle" + (or ? " or" : ""); el.hidden = false;
  clearTimeout(el._t); el._t = setTimeout(() => (el.hidden = true), ms);
}
// Le compteur qui saute quand on ramasse quelque chose
function compteurPop(el, valeur, nombre) { if (nombre) nombre.textContent = valeur; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }

// ---- Sons et vibrations (jamais de son d'échec) ----
let BRUIT_BLANC;
function bruitFiltre(frequence, q, duree, volume) {
  try {
    const a = audio();
    if (!BRUIT_BLANC) { BRUIT_BLANC = a.createBuffer(1, a.sampleRate * .4, a.sampleRate); const d = BRUIT_BLANC.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), gg = a.createGain(), t = a.currentTime;
    s.buffer = BRUIT_BLANC; f.type = "bandpass"; f.frequency.value = frequence; f.Q.value = q;
    gg.gain.setValueAtTime(volume, t); gg.gain.exponentialRampToValueAtTime(.0001, t + duree);
    s.connect(f).connect(gg).connect(a.destination); s.start(t); s.stop(t + duree + .02);
  } catch {}
}
const SONS_JEU = {
  item: () => note(1046, 1568, .1, .09),
  gemme: () => { note(1175, 1568, .14, .14); setTimeout(() => note(1568, 2093, .18, .12), 80); },
  boing: () => { note(260, 520, .16, .13, "triangle"); setTimeout(() => note(520, 300, .12, .07, "triangle"), 110); }, // une erreur = un son rigolo
  casse: () => { bruitFiltre(700, 1.5, .22, 1); note(200, 110, .16, .22, "triangle"); },
  saut: () => note(420, 760, .14, .1),
};
const vibrer = (ms) => { try { navigator.vibrate?.(ms); } catch {} };
const DOUX_JEU = matchMedia("(prefers-reduced-motion: reduce)").matches;
const RIRES = ["¡Boing!", "¡Uy! ¡Jijí!", "¡Qué risa!"];
const rireAuHasard = () => RIRES[Math.floor(Math.random() * RIRES.length)];

// ---- Éclats et confettis, pour une toile ----
// const e = new Eclats(); e.jaillir(x, y, "#F2B90F", 12); puis à chaque image : e.dessiner(g, dt)
class Eclats {
  constructor() { this.liste = []; }
  jaillir(x, y, couleur, n, force = 1, taille = 1) {
    if (DOUX_JEU) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (2 + Math.random() * 5) * force; this.liste.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * force, t: 1, s: (4 + Math.random() * 6) * taille, c: couleur, r: Math.random() * 6 }); }
  }
  dessiner(g, dt, { gravite = .4, decalageY = 0 } = {}) {
    for (let i = this.liste.length - 1; i >= 0; i--) {
      const e = this.liste[i]; e.x += e.vx; e.y += e.vy; e.vy += gravite; e.t -= dt * 1.6; e.r += .2;
      if (e.t <= 0) { this.liste.splice(i, 1); continue; }
      g.save(); g.globalAlpha = Math.min(1, e.t * 2); g.translate(e.x, e.y - decalageY); g.rotate(e.r); g.fillStyle = e.c; g.fillRect(-e.s / 2, -e.s / 2, e.s, e.s); g.restore();
    }
  }
}

// ---- Minuteur doux : une barre qui se vide (sans chiffres), « ¡Último minuto! » 30 s avant la fin ----
// ---- Langue de la voix des jeux (décidé avec Kevin le 29 nov. 2026) ----
// Les jeux PARLENT en français pour qu'il entende du français en jouant. Le texte affiché reste tel quel.
// Pour revenir à l'espagnol : LANGUE_JEUX = "es-ES". Dans un jeu : direJeu(…) ; versions françaises : annonceFr, dit.
const LANGUE_JEUX = "fr-FR";
const JEUX_EN_ESPAGNOL = LANGUE_JEUX.startsWith("es");
const direJeu = (texte) => dire(texte, LANGUE_JEUX);

// minuteurJeu({ barre, bandeau, annonce: "¡Último minuto! …", annonceFr: "Dernière minute ! …", surFin }) → fonction pour l'arrêter
function minuteurJeu({ barre, bandeau, annonce = "¡Último minuto! Casi es hora de seguir.", annonceFr = "Dernière minute ! Bientôt l'heure de continuer.", surFin, duree = DUREE_JEU }) {
  const debut = Date.now(); let avise = false;
  const avant = Math.min(30000, duree * .25);
  const tic = setInterval(() => {
    const reste = Math.max(0, duree - (Date.now() - debut));
    barre.style.transform = `scaleX(${reste / duree})`;
    if (!avise && reste <= avant) { avise = true; if (!MODE_PARTIE) { bandeau.hidden = false; direJeu(JEUX_EN_ESPAGNOL ? annonce : annonceFr); } } // pas de « ¡Último minuto! » dans une partie d'1 min
    if (!reste) { clearInterval(tic); surFin(); }
  }, 250);
  return () => clearInterval(tic);
}
// Ancien nom, gardé pour ¡A casa! et Mi mundo
const minuteurPause = ({ barre, bandeau, surFin }) => minuteurJeu({ barre, bandeau, surFin, annonce: "¡Último juego! Casi es hora de seguir.", annonceFr: "Dernier jeu ! Bientôt l'heure de continuer." });

// ---- Fin : bravo, puis on respire avec la ballena, puis « ¡Seguimos! » ----
// dit : ce que dit la voix en français (« Bravo ! Tu as trouvé 12 trésors. »). Sans lui, la voix dit juste « Bravo ! ».
function finDePause(conteneur, titre, phrase, { dit } = {}) {
  if (MODE_PARTIE) return finPartie({ titre, phrase, conteneur, dit });
  conteneur.innerHTML = `<div class="centre"><h2>${titre}</h2><p>${phrase}</p></div>`;
  conteneur.hidden = false;
  sonBien(); direJeu(JEUX_EN_ESPAGNOL ? titre.replace(/<[^>]+>/g, "") + " " + phrase + " Ahora, respira como una ballena." : (dit || "Bravo !") + " Maintenant, respire comme une baleine.");
  setTimeout(() => {
    conteneur.innerHTML = `<div class="centre"><div class="souffle" id="souffleFin">Inhala</div><h2>Respira como una ballena</h2><p>Coge mucho aire… y sopla despacio.</p></div>`;
    let dedans = true;
    const tic = setInterval(() => { dedans = !dedans; const s = document.getElementById("souffleFin"); if (s) s.textContent = dedans ? "Inhala" : "Sopla"; }, 4000);
    setTimeout(() => {
      clearInterval(tic);
      // Pendant la pause : retour à la séance (2e séance proposée, ou « ¡Hasta mañana! »).
      // Depuis l'accueil : un autre jeu (le choix), ou l'accueil. Chaque partie s'arrête toujours seule.
      if (EN_PAUSE) {
        conteneur.innerHTML = `<div class="centre"><h2>¡Pausa terminada!</h2><p>Tu cerebro está listo.</p><a class="gros" href="seance.html?lecon=${encodeURIComponent(EN_PAUSE)}&despues">¡Seguimos!</a></div>`;
        direJeu(JEUX_EN_ESPAGNOL ? "¡Pausa terminada! ¿Seguimos?" : "Pause terminée ! On continue ?");
      } else {
        // « Otro juego » seulement s'il reste du temps sur le pass de l'adulte (au moins 1 min).
        const encore = resteDuPase() > 60000;
        conteneur.innerHTML = `<div class="centre"><h2>¡Muy bien!</h2><p>Tu cerebro está listo.</p>${encore ? `<a class="gros" href="juegos.html">Otro juego</a>` : ""}<a class="gros${encore ? " clair" : ""}" href="index.html">Volver</a></div>`;
        direJeu(JEUX_EN_ESPAGNOL ? (encore ? "¡Muy bien! ¿Otro juego, o volvemos?" : "¡Muy bien! Se acabó el juego. Volvemos.") : (encore ? "Bravo ! Un autre jeu, ou on revient ?" : "Bravo ! Le jeu est fini. On revient."));
      }
    }, TEST_RAPIDE ? 4000 : 20000);
  }, 3500);
}

// ---- Fin d'une partie (mode partie) ----
// finPartie({ titre: "¡Has llegado!", phrase: "…" }) : à appeler par le jeu à SA vraie fin. Une seule fois (les appels suivants sont ignorés).
// Dans la séance (iframe) : le message { type: "dorian:fin-partie", jeu, titre, phrase } part vers la page de la séance,
// qui ferme le jeu et affiche le retour aux devoirs. Hors séance (test direct de l'adresse) : un écran bravo simple.
let PARTIE_FINIE = false;
function finPartie({ titre = "¡Muy bien!", phrase = "", conteneur, dit } = {}) {
  if (PARTIE_FINIE) return; PARTIE_FINIE = true;
  const jeu = location.pathname.split("/").pop().replace(/\.html$/, "");
  const texte = (t) => String(t || "").replace(/<[^>]+>/g, "");
  if (window.parent !== window) { try { window.parent.postMessage({ type: "dorian:fin-partie", jeu, titre: texte(titre), phrase: texte(phrase), dit: JEUX_EN_ESPAGNOL ? "" : (dit || "Bravo !"), langue: LANGUE_JEUX }, location.origin); } catch {} return; }
  const c = conteneur || document.getElementById("fin") || document.body.appendChild(Object.assign(document.createElement("section"), { className: "ecran-fin" }));
  c.innerHTML = `<div class="centre"><h2>${titre}</h2><p>${phrase}</p><a class="gros" href="${location.href}">Otra partida</a></div>`;
  c.hidden = false; sonBien(); direJeu(JEUX_EN_ESPAGNOL ? texte(titre) + " " + texte(phrase) : (dit || "Bravo !"));
}
// Filet : une partie qui n'a pas trouvé sa fin (jeu bloqué, onglet en veille…) se termine quand même.
if (MODE_PARTIE && !TEST_RAPIDE) setTimeout(() => finPartie({ titre: "¡Muy bien!" }), 2 * DUREE_CIBLE + 10000);
