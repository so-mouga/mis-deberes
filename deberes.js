// Ce qui remplace LECON_DU_JOUR : le choix de la séance du jour, le journal de chaque séance (erreurs, pauses)
// et le Repaso de la semaine. Chargé après lecons.js et maths.js (il lit LECONS), et après sync.js.
// Tout est gardé sur le téléphone : sans réseau, rien ne bloque.

const Deberes = (() => {
  const CLE_HECHAS = "dorian.hechas";     // { leçon: "AAAA-MM-JJ" } : la dernière fois qu'elle a été finie
  const CLE_PUNTOS = "dorian.puntos";     // les points ratés à revoir : { id: { leccion, tipo, clave, txt, fallos, ultimo, exitos: [idSéance] } }
  const CLE_EN_CURSO = "dorian.sesion";   // la séance commencée, gardée à chaque événement
  const REPASO = "repaso";

  const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch {} };

  // ---- Dates en heure locale, au format AAAA-MM-JJ ----
  const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const ecart = (de, a) => Math.round((new Date(a + "T12:00") - new Date(de + "T12:00")) / 864e5);
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const quand = (date, hoy) => { const n = ecart(hoy, date); return n === 0 ? "hoy" : n === 1 ? "mañana" : "el " + DIAS[new Date(date + "T12:00").getDay()]; };

  // ---- Les points ratés ----
  const idPoint = (leccion, tipo, clave) => `${leccion}|${tipo}|${clave}`;
  const puntos = () => lire(CLE_PUNTOS, {});
  // Ceux qu'on peut rejouer : les mots, phrases et questions des leçons de langue (pas les maths).
  const rejouables = (p = puntos()) => Object.entries(p).filter(([, x]) => x.tipo !== "mates" && LECONS[x.leccion] && LECONS[x.leccion].langue !== "es-ES");

  // ---- Le Repaso : une leçon construite à la volée avec les étapes d'origine, filtrées sur les points ratés ----
  // Une seule langue par Repaso (jamais de français et d'anglais dans un même jeu) : celle qui a le plus de points.
  const FILTRES = {
    toca: (e, a) => { const c = (e.cibles || e.items).filter((i) => a("mot", i.voz)); return c.length && { ...e, cibles: c, n: c.length }; },
    elige: (e, a) => { const q = e.questions.filter((x) => a("mot", x.bonne)); return q.length && { ...e, questions: q }; },
    vrai: (e, a) => { const q = e.questions.filter((x) => a("frase", x.phrase)); return q.length && { ...e, questions: q }; },
    letras: (e, a) => { const m = e.mots.filter((x) => a("mot", x.mot)); return m.length && { ...e, mots: m }; },
    papa: (e, a) => { const q = e.questions.filter((x) => a("papa", x.q + " · " + x.r)); return q.length && { ...e, questions: q }; },
  };
  const NOM_LANGUE = { "en-GB": "Inglés", "fr-FR": "Francés" };

  // Un point ne se rejoue que s'il correspond encore à une étape de sa leçon (une leçon découpée ou réécrite
  // laisse des points orphelins, qui prendraient les places du Repaso pour rien).
  const aUneEtape = ([id, x]) => (LECONS[x.leccion].etapes || []).some((e) => FILTRES[e.type] && FILTRES[e.type](e, (tipo, clave) => idPoint(x.leccion, tipo, clave) === id));

  function leconRepaso(p = puntos()) {
    const liste = rejouables(p).filter(aUneEtape);
    if (!liste.length) return null;
    const parLangue = {};
    liste.forEach(([id, x]) => (parLangue[LECONS[x.leccion].langue] ??= []).push([id, x]));
    const [langue, points] = Object.entries(parLangue).sort((a, b) => b[1].length - a[1].length)[0];
    // Au plus 6 points : les plus ratés d'abord, puis les plus anciens.
    const choisis = points.sort((a, b) => b[1].fallos - a[1].fallos || a[1].ultimo.localeCompare(b[1].ultimo)).slice(0, 6);
    const ids = new Set(choisis.map(([id]) => id));
    const lecons = [...new Set(choisis.map(([, x]) => x.leccion))];
    const etapes = [];
    for (const type of Object.keys(FILTRES)) {
      for (const leccion of lecons) {
        const a = (tipo, clave) => ids.has(idPoint(leccion, tipo, clave));
        LECONS[leccion].etapes.filter((e) => e.type === type).forEach((e) => {
          const f = FILTRES[type](e, a);
          if (f) etapes.push({ ...f, origen: leccion });
        });
      }
    }
    if (!etapes.length) return null;
    return {
      titre: `Repaso · ${NOM_LANGUE[langue] || ""}`,
      court: "Repaso",
      sujet: "Lo que costó esta semana",
      langue,
      cromos: [],
      repaso: true,
      puntos: [...ids],
      etapes,
    };
  }

  // ---- L'état d'une leçon : la seule fonction qui lit les réglages « temas » (espace parent v2, 26 nov. 2026) ----
  // temas[k] = { semana: bool, control: "AAAA-MM-JJ" | "" }
  //   semana  : la leçon est « au programme » (cochée par un parent) ;
  //   control : la date de l'examen de sa matière (la page parent la recopie sur chaque leçon de la matière).
  // temas.__examenes = { en|fr|ma: "AAAA-MM-JJ" } : la date saisie par matière (pour la page parent).
  // temas.__plan = { "AAAA-MM-JJ": ["fr", "ma"] } : les matières choisies pour un jour (facultatif).
  // C'est le même format qu'avant (semana / control) : un téléphone pas encore mis à jour continue de marcher.
  // Le lendemain de l'examen, la leçon n'est plus au programme (sans rien effacer : la page parent la recoche si besoin).
  function etatLecon(t, hoy = jour()) {
    t = t || {};
    const n = t.control ? ecart(hoy, t.control) : null; // jours avant l'examen (0 = aujourd'hui)
    const passe = n !== null && n < 0;
    const programme = !!t.semana && !passe;
    return { programme, passe, examen: passe ? "" : t.control || "", jours: passe ? null : n, priorite: programme && n !== null && n <= 2 };
  }
  const matiereDe = (k) => String(k).slice(0, 2); // en, fr, ma (le préfixe de l'id)
  const estMelange = (k) => !!(LECONS[k] && LECONS[k].mezcla); // « tout mélangé » : seulement la veille et le jour de l'examen

  // Le meilleur thème parmi des candidats : pas déjà fait aujourd'hui ; si possible pas fait hier non plus ;
  // puis jamais fait, puis le plus de points ratés à revoir (ce qu'il sait le moins), puis le moins récent.
  function meilleur(ids, hechas, hoy, pts) {
    const hier = jour(new Date(new Date(hoy + "T12:00").getTime() - 864e5));
    const rates = (k) => Object.values(pts || {}).filter((x) => x.leccion === k).length;
    const libres = ids.filter((k) => hechas[k] !== hoy);
    const pasHier = libres.filter((k) => hechas[k] !== hier);
    return (pasHier.length ? pasHier : libres).sort((x, y) =>
      (hechas[x] ? 1 : 0) - (hechas[y] ? 1 : 0) || rates(y) - rates(x) || (hechas[x] || "").localeCompare(hechas[y] || "") || ids.indexOf(x) - ids.indexOf(y))[0];
  }

  // ---- Le choix de la séance du jour (la première règle qui s'applique) ----
  // ajustes : { temas, forzada, repasoDia } ; hechas : { leçon: date } ; repaso : la leçon Repaso possible (ou null) ;
  // pts : les points ratés (sur la page parent, on ne les a pas : le choix se fait alors sur le reste).
  // raison : forzada | plan | examen | repaso | turno | ninguno (la page parent la traduit) ; motivo : la même chose, en espagnol.
  function choisir({ ajustes, hechas = {}, repaso = null, hoy = jour(), pts = null }) {
    const a = ajustes || {};
    const temas = a.temas || {};
    const ordre = Object.keys(LECONS).filter((k) => k !== REPASO);
    const E = (k) => etatLecon(temas[k], hoy);
    const prog = ordre.filter((k) => E(k).programme);
    // Une matière : la leçon « tout mélangé » la veille et le jour de l'examen, sinon le thème qu'il sait le moins.
    const pourMatiere = (m) => {
      const ls = prog.filter((k) => matiereDe(k) === m);
      const melange = ls.find((k) => estMelange(k) && E(k).jours !== null && E(k).jours <= 1 && hechas[k] !== hoy);
      return melange || meilleur(ls.filter((k) => !estMelange(k)), hechas, hoy, pts);
    };
    // 1. Un parent a forcé une leçon pour aujourd'hui.
    if (a.forzada && a.forzada.fecha === hoy && LECONS[a.forzada.lecon]) return { id: a.forzada.lecon, raison: "forzada", motivo: "Elegida por papá o mamá para hoy" };
    // 2. Les matières prévues pour aujourd'hui (planning) : la première pas encore faite aujourd'hui.
    for (const m of (temas.__plan || {})[hoy] || []) {
      if (ordre.some((k) => matiereDe(k) === m && hechas[k] === hoy)) continue;
      const id = pourMatiere(m);
      if (id) return { id, raison: "plan", motivo: "Previsto para hoy" };
    }
    // 3. Un examen dans les 3 jours (aujourd'hui compris) : la matière de l'examen le plus proche.
    const urgents = prog.filter((k) => E(k).priorite).sort((x, y) => E(x).examen.localeCompare(E(y).examen));
    for (const k of urgents) {
      const id = pourMatiere(matiereDe(k));
      if (id) return { id, raison: "examen", examen: E(k).examen, motivo: `Control ${quand(E(k).examen, hoy)}` };
    }
    // 4. Le jour du Repaso, s'il y a des points ratés (et s'il n'a pas déjà été fait aujourd'hui).
    const jourRepaso = a.repasoDia ?? 5;
    if (repaso && new Date(hoy + "T12:00").getDay() === +jourRepaso && hechas[REPASO] !== hoy) return { id: REPASO, raison: "repaso", motivo: "Día de repaso" };
    // 5. On alterne les thèmes au programme.
    const id = meilleur(prog.filter((k) => !estMelange(k)), hechas, hoy, pts);
    if (id) return { id, raison: "turno", motivo: "Turno de los temas de la semana" };
    // 6. Rien au programme : la dernière leçon faite, ou la première de la liste.
    const derniere = ordre.filter((k) => hechas[k]).sort((x, y) => hechas[y].localeCompare(hechas[x]))[0];
    return { id: derniere || ordre[0], raison: "ninguno", motivo: "Ningún tema marcado esta semana" };
  }

  const hechas = () => lire(CLE_HECHAS, {});
  // Sur le téléphone de Dorian : avec ses propres réglages et son historique.
  const leconDuJour = () => choisir({ ajustes: Sync.ajustes(), hechas: hechas(), repaso: LECONS[REPASO] || null, pts: puntos() });

  // ---- Le journal de la séance ----
  let S = null; // la séance en cours

  // Gardée à chaque événement, avec l'heure de la dernière activité (pour la durée d'une séance interrompue).
  const garder = () => { if (S) { S.dernier = new Date().toISOString(); ecrire(CLE_EN_CURSO, S); } };

  function commencer(leccion) {
    const maintenant = new Date();
    S = {
      id: maintenant.getTime().toString(36) + Math.random().toString(36).slice(2, 6),
      fecha: jour(maintenant), leccion, titulo: LECONS[leccion]?.titre || leccion,
      inicio: maintenant.toISOString(), fin: "", pausas: 0, fallos: {}, terminada: false,
    };
    garder();
  }

  // Une erreur : le point raté a un identifiant stable (leçon d'origine + type + clé), et un texte lisible pour les parents.
  function erreur(leccion, tipo, clave, txt = clave) {
    if (!S) return;
    const id = idPoint(leccion, tipo, clave);
    const f = (S.fallos[id] ??= { leccion, tipo, txt, n: 0 });
    f.n++;
    garder();
    if (tipo === "mates" || !LECONS[leccion] || LECONS[leccion].langue === "es-ES") return; // les maths ne se rejouent pas
    const p = puntos();
    const x = (p[id] ??= { leccion, tipo, clave, txt, fallos: 0, exitos: [] });
    x.fallos++; x.ultimo = new Date().toISOString();
    ecrire(CLE_PUNTOS, p);
  }

  function pause() { if (S) { S.pausas++; garder(); } }

  // Ce qui part vers le Sheet : les erreurs en liste, la durée en minutes, et le nombre de points encore à revoir.
  function versEnvoi(s, terminada) {
    const fin = s.fin || new Date().toISOString();
    return {
      id: s.id, fecha: s.fecha, leccion: s.leccion, titulo: s.titulo, inicio: s.inicio, fin,
      minutos: Math.max(1, Math.round((new Date(fin) - new Date(s.inicio)) / 60000)),
      pausas: s.pausas, terminada, aparato: Sync.lien()?.nombre || "",
      avisos: s.avisos || [], // « rapida » (séance anormalement rapide), « azar » (beaucoup de réponses au hasard)
      fallos: Object.values(s.fallos),
      pendientes: rejouables().length,
    };
  }

  // La séance (une mission) est finie. Repaso : un point réussi (sans erreur) gagne une réussite ;
  // après 2 réussites lors de Repasos différents, il sort de la liste.
  // avisos : drapeaux pour le suivi parent (jamais une note) ; trabajo : le temps de travail (ms), pour le résumé adulte.
  // Renvoie la mission suivante de la soirée (son id), ou null si tout est terminé.
  // Plus de ticket de jeu (29 nov. 2026) : le jeu entre deux missions est automatique.
  function terminer({ avisos = [], trabajo = 0 } = {}) {
    if (!S) return null;
    S.fin = new Date().toISOString();
    S.avisos = avisos;
    const L = LECONS[S.leccion];
    if (L && L.repaso) {
      const p = puntos(), fuera = lire("dorian.puntos.fuera", {});
      L.puntos.forEach((id) => {
        if (!p[id] || S.fallos[id]) return;
        if (!p[id].exitos.includes(S.id)) p[id].exitos.push(S.id);
        if (p[id].exitos.length >= 2) { delete p[id]; fuera[id] = new Date().toISOString(); }
      });
      ecrire(CLE_PUNTOS, p);
      ecrire("dorian.puntos.fuera", fuera);
    }
    const h = hechas(); h[S.leccion] = S.fecha; ecrire(CLE_HECHAS, h);
    const { id, leccion } = S;
    Sync.encoler(versEnvoi(S, true));
    try { localStorage.removeItem(CLE_EN_CURSO); } catch {}
    S = null;
    Sync.vider();
    const suite = missionFaite(leccion, { trabajo, avisos });
    Sync.synchroniserProgreso(); // les leçons faites partent vers les autres téléphones (les jeux s'y ouvrent aussi)
    return suite;
  }

  // Au lancement : une séance commencée et jamais finie (appli fermée, il a craqué) part aussi, marquée « sin terminar ».
  // Sauf si elle date d'aujourd'hui et qu'au moins une étape est faite : Dorian est peut-être sorti par erreur,
  // elle attend qu'il revienne (reprendre). Le lendemain, elle part comme les autres.
  const reprenable = (s) => !!(s && s.id && s.fecha === jour() && s.etape > 0);
  function envoyerInachevee(s) {
    try { localStorage.removeItem(CLE_EN_CURSO); } catch {}
    Sync.encoler(versEnvoi({ ...s, fin: s.fin || s.dernier || s.inicio }, false));
  }
  function recuperer() {
    const s = lire(CLE_EN_CURSO, null);
    if (!s || !s.id || reprenable(s)) return;
    envoyerInachevee(s);
  }
  // À l'ouverture d'une séance : si la même leçon a été quittée aujourd'hui en cours de route, on la reprend
  // (renvoie l'étape où reprendre, et le journal continue). Sinon 0, et une autre séance en attente part.
  function reprendre(leccion) {
    const s = lire(CLE_EN_CURSO, null);
    if (reprenable(s) && s.leccion === leccion) { S = s; garder(); return s.etape; }
    if (s && s.id) envoyerInachevee(s);
    return 0;
  }
  // L'étape où en est Dorian (celle à refaire s'il sort maintenant).
  function etape(i) { if (S) { S.etape = i; garder(); } }

  // ---- Les étapes, nommées (écran du jour) ----
  const ICONE = { descubre: "oeil", toca: "oreille", elige: "question", vrai: "ok", letras: "lettres", papa: "duo", cuaderno: "crayon", palitos: "palitos", problema: "calcul", fin: "drapeau" };
  function nomEtape(e) {
    if (e.type === "elige") return e.tren || e.questions.some((q) => q.wagons) ? "El tren" : "Elige";
    if (e.type === "problema") return e.problemes.length > 1 ? "Problemas" : "Un problema";
    return { descubre: "Descubre", toca: "Escucha y toca", vrai: "¿Es verdad?", letras: "Completa", papa: "Con un mayor", cuaderno: "En el cuaderno", palitos: "Palitos", fin: "¡Misión hecha!" }[e.type] || e.type;
  }

  // ---- « Esta semana » : les thèmes cochés par les parents, avec leur état ----
  // Lundi de la semaine de « hoy » (AAAA-MM-JJ).
  const lundi = (hoy) => { const d = new Date(hoy + "T12:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return jour(d); };
  const nomCourt = (k) => { const [m, s] = LECONS[k].titre.split(" · "); return s ? `${m} · ${s[0].toLowerCase()}${s.slice(1)}` : m; };
  // [{ id, nom, etiquette: { classe: "hoy"|"ctl"|"ok"|"", texte } }]
  function semaine(idDuJour, hoy = jour()) {
    const temas = (Sync.ajustes() || {}).temas || {};
    const h = hechas();
    return Object.keys(LECONS).filter((k) => k !== REPASO && etatLecon(temas[k], hoy).programme).map((k) => {
      const t = { control: etatLecon(temas[k], hoy).examen };
      const n = t.control ? ecart(hoy, t.control) : -1;
      let etiquette = { classe: "", texte: "" };
      if (h[k] && h[k] >= lundi(hoy)) etiquette = { classe: "ok", texte: "✓ " + (h[k] === hoy ? "hoy" : DIAS[new Date(h[k] + "T12:00").getDay()]) };
      if (n >= 0 && n <= 2) etiquette = { classe: "ctl", texte: "examen " + quand(t.control, hoy).replace(/^el /, "") };
      if (k === idDuJour && h[k] !== hoy) etiquette = { classe: "hoy", texte: "hoy" };
      return { id: k, nom: nomCourt(k), etiquette };
    });
  }

  // ---- Une 2e séance, seulement proposée après la pause (jamais une 3e) ----
  // Seulement si un autre thème de la semaine a un contrôle demain ou après-demain,
  // ou n'a pas encore été fait cette semaine alors qu'on est jeudi ou plus tard.
  const MATIERE = { en: ["el inglés", "inglés"], fr: ["el francés", "francés"], ma: ["las mates", "mates"] };
  // « el inglés », « las mates »… (« los deberes » pour le Repaso).
  const matiere = (id) => (MATIERE[String(id).slice(0, 2)] || ["los deberes"])[0];
  function deuxiemeSeance(actuelle, hoy = jour()) {
    const h = hechas();
    const faites = Object.values(h).filter((d) => d === hoy).length;
    const ajustes = Sync.ajustes() || {};
    const temas = ajustes.temas || {};
    // Un jour planifié avec plusieurs matières (le week-end, par exemple) : une séance par matière, 3 au plus.
    const plan = (temas.__plan || {})[hoy] || [];
    if (plan.length > 1) {
      if (faites >= Math.min(plan.length, 3)) return null;
      const c = choisir({ ajustes: { ...ajustes, forzada: null }, hechas: h, hoy, pts: puntos() });
      if (c.raison !== "plan" || c.id === actuelle || h[c.id] === hoy) return null;
      const [avecArticle, seul] = MATIERE[c.id.slice(0, 2)] || ["esto", "sí"];
      const meme = actuelle && actuelle.slice(0, 2) === c.id.slice(0, 2);
      return { id: c.id, raison: "Papá o mamá lo han previsto para hoy.", question: meme ? `¿Hacemos otra de ${seul} hoy?` : `¿Hacemos también ${avecArticle} hoy?`, oui: meme ? "Sí, ¡otra!" : `Sí, ¡${seul}!` };
    }
    if (faites >= 2) return null;
    const E = (k) => etatLecon(temas[k], hoy);
    const cands = Object.keys(LECONS).filter((k) => k !== REPASO && k !== actuelle && E(k).programme && !estMelange(k) && h[k] !== hoy);
    const examen = cands.filter((k) => E(k).examen && [1, 2].includes(E(k).jours))
      .sort((x, y) => E(x).examen.localeCompare(E(y).examen))[0];
    const finSemaine = [4, 5, 6, 0].includes(new Date(hoy + "T12:00").getDay());
    const pasFait = finSemaine && cands.find((k) => !(h[k] && h[k] >= lundi(hoy)));
    const id = examen || pasFait;
    if (!id) return null;
    const raison = examen ? (E(id).jours === 1 ? "Mañana tienes examen." : "Pasado mañana tienes examen.") : "Todavía no lo has hecho esta semana.";
    const [avecArticle, seul] = MATIERE[id.slice(0, 2)] || ["esto", "sí"];
    const memeMatiere = actuelle && actuelle.slice(0, 2) === id.slice(0, 2);
    return {
      id, raison,
      question: memeMatiere ? `¿Hacemos otra de ${seul} hoy?` : `¿Hacemos también ${avecArticle} hoy?`,
      oui: memeMatiere ? "Sí, ¡otra!" : `Sí, ¡${seul}!`,
    };
  }

  // Le Repaso existe dès qu'il y a des points à revoir : l'écran du jour et la séance le trouvent dans LECONS.
  // Reconstruit aussi après la fusion de la progression (des points ratés ont pu arriver d'un autre téléphone).
  function reconstruireRepaso() { const R = leconRepaso(); if (R) LECONS[REPASO] = R; else delete LECONS[REPASO]; }
  reconstruireRepaso();

  // ---- La révision avant la pause (quand la séance a été finie trop vite) ----
  // Des exercices autonomes (pas de « Con un mayor », pas de cahier), chacun avec sa leçon d'origine :
  // d'abord les points ratés (Repaso), puis les autres thèmes de la semaine, puis la leçon du jour.
  const AUTONOMES = ["toca", "elige", "vrai", "letras", "palitos"];
  function etapesRevision(actuelle) {
    const file = [];
    const ajouter = (id, etapes) => etapes.filter((e) => AUTONOMES.includes(e.type)).forEach((e) => file.push({ ...e, origen: e.origen || id }));
    if (LECONS[REPASO]) ajouter(REPASO, LECONS[REPASO].etapes);
    const temas = (Sync.ajustes() || {}).temas || {};
    Object.keys(LECONS).filter((k) => k !== REPASO && k !== actuelle && etatLecon(temas[k]).programme).forEach((k) => ajouter(k, LECONS[k].etapes));
    if (LECONS[actuelle] && actuelle !== REPASO) ajouter(actuelle, LECONS[actuelle].etapes);
    return file;
  }

  // ---- Las misiones de hoy (BRIEF-misiones.md, décidé avec Kevin le 29 nov. 2026) ----
  // Plusieurs devoirs enchaînés le même soir, un jeu automatique entre deux, et une seule vraie fin (« ¡Todo terminado! »).
  // Réglages (page des parents, rangés dans la clé « pausa » du Sheet : rien à redéployer) :
  //   pausa.misiones = { porDia: 1 | 2 | 3, juego: "corto" | "largo" }. Sans réglage : 2 et corto.
  // Le plan de la soirée, gardé sur le téléphone (localStorage « dorian.misiones ») :
  //   { fecha, ids: [leçon, …], faites: { leçon: { trabajo: ms, avisos: [], fin } }, fige: bool, n }
  //   « fige » : une mission a commencé, le plan ne bouge plus (sauf si les parents changent le nombre).
  // Une leçon déjà faite aujourd'hui (sur ce téléphone ou un autre, via la progression) compte comme une mission faite.
  const CLE_MISIONES = "dorian.misiones";
  function reglageMissions(ajustes = Sync.ajustes()) {
    const m = ((ajustes || {}).pausa || {}).misiones || {};
    return { porDia: [1, 2, 3].includes(+m.porDia) ? +m.porDia : 2, juego: m.juego === "largo" ? "largo" : "corto" };
  }
  // La mission suivante : ce que deuxiemeSeance aurait proposé (examen dans 1 ou 2 jours, thème pas encore fait
  // cette semaine à partir du jeudi), sinon la prochaine leçon que choisir donne. Jamais une leçon déjà dans le plan.
  function candidatSuivant({ exclus, ajustes, h, hoy, pts, repaso }) {
    const a = ajustes || {};
    const temas = a.temas || {};
    const E = (k) => etatLecon(temas[k], hoy);
    if (((temas.__plan || {})[hoy] || []).length <= 1) {
      const cands = Object.keys(LECONS).filter((k) => k !== REPASO && !exclus.includes(k) && E(k).programme && !estMelange(k) && h[k] !== hoy);
      const examen = cands.filter((k) => E(k).examen && [1, 2].includes(E(k).jours)).sort((x, y) => E(x).examen.localeCompare(E(y).examen))[0];
      const finSemaine = [4, 5, 6, 0].includes(new Date(hoy + "T12:00").getDay());
      const pasFait = finSemaine && cands.find((k) => !(h[k] && h[k] >= lundi(hoy)));
      if (examen || pasFait) return examen || pasFait;
    }
    const c = choisir({ ajustes: { ...a, forzada: null }, hechas: h, repaso, hoy, pts });
    return c.raison !== "ninguno" && (LECONS[c.id] || c.id === REPASO) && !exclus.includes(c.id) && h[c.id] !== hoy ? c.id : null;
  }
  // Le plan complet à partir des missions déjà fixées (base) : pur, utilisé aussi par la page des parents.
  function planifier({ base = [], porDia, ajustes, hechas: hh = {}, hoy = jour(), pts = null, repaso = null }) {
    const h = { ...hh }, ids = [...base];
    ids.forEach((id) => { h[id] = hoy; });
    while (ids.length < porDia) {
      const id = ids.length === 0 && !base.length
        ? choisir({ ajustes, hechas: hh, repaso, hoy, pts }).id
        : candidatSuivant({ exclus: ids, ajustes, h, hoy, pts, repaso });
      if (!id || ids.includes(id) || !(LECONS[id] || (id === REPASO && repaso))) break;
      ids.push(id); h[id] = hoy;
    }
    return ids;
  }
  const faitesAujourdhui = (hoy) => Object.keys(hechas()).filter((k) => hechas()[k] === hoy && (LECONS[k] || k === REPASO));
  // Le plan de ce soir (recalculé tant qu'aucune mission n'a commencé : les réglages peuvent encore arriver).
  function plan(hoy = jour()) {
    const ajustes = Sync.ajustes();
    const { porDia } = reglageMissions(ajustes);
    let p = lire(CLE_MISIONES, null);
    if (!p || p.fecha !== hoy || !Array.isArray(p.ids)) p = { fecha: hoy, ids: [], faites: {}, fige: false };
    p.faites = p.faites || {};
    // Les leçons faites aujourd'hui ailleurs (autre téléphone, accès libre) comptent comme faites.
    faitesAujourdhui(hoy).forEach((k) => { if (!p.faites[k]) p.faites[k] = { trabajo: 0, avisos: [], ailleurs: true }; });
    if (!p.fige || p.n !== porDia || p.ids.some((k) => !LECONS[k])) {
      const base = [...p.ids.filter((k) => p.faites[k]), ...Object.keys(p.faites).filter((k) => !p.ids.includes(k))].filter((k) => LECONS[k]);
      const cours = p.fige && p.ids.find((k) => !p.faites[k] && LECONS[k]);
      if (cours) base.push(cours);
      const n = Math.max(porDia, base.length);
      p.ids = base.length >= n ? base : planifier({ base, porDia: n, ajustes, hechas: hechas(), hoy, pts: puntos(), repaso: LECONS[REPASO] || null });
      if (!p.ids.length) p.ids = [leconDuJour().id];
      p.n = porDia;
    }
    ecrire(CLE_MISIONES, p);
    return p;
  }
  // Une mission commence (séance enregistrée) : le plan se fige. Une leçon hors plan (choisie par un parent, ?lecon=)
  // prend la place de la prochaine mission tant que rien n'a commencé.
  function entrer(id) {
    let p = plan();
    if (!p.ids.includes(id) && !p.fige) {
      const base = [...p.ids.filter((k) => p.faites[k]), id];
      const { porDia } = reglageMissions();
      p.ids = planifier({ base, porDia: Math.max(porDia, base.length), ajustes: Sync.ajustes(), hechas: hechas(), pts: puntos(), repaso: LECONS[REPASO] || null });
    }
    p.fige = true;
    ecrire(CLE_MISIONES, p);
    return p;
  }
  // La mission est finie : on garde son temps de travail et ses drapeaux ; renvoie la suivante (ou null).
  function missionFaite(id, { trabajo = 0, avisos = [] } = {}) {
    const p = lire(CLE_MISIONES, null) || plan();
    if (p.fecha !== jour()) return null;
    p.faites = p.faites || {};
    p.faites[id] = { trabajo, avisos, fin: new Date().toISOString() };
    if (!p.ids.includes(id)) p.ids.push(id);
    ecrire(CLE_MISIONES, p);
    return p.ids.find((k) => !p.faites[k] && LECONS[k]) || null;
  }
  const prochaine = (p = plan()) => p.ids.find((k) => !p.faites[k]) || null;
  const toutFini = (p = plan()) => !!p.ids.length && p.ids.every((k) => p.faites[k]);
  // Le nom d'une mission pour Dorian : « Inglés » et son sujet court (« La casa »).
  const NOM_MAT = { en: "Inglés", fr: "Francés", ma: "Mates" };
  function nomMission(id) {
    const L = LECONS[id] || {};
    if (id === REPASO || L.repaso) return { mat: "Repaso", sujet: "Lo que costó" };
    const [m, s] = String(L.titre || id).split(" · ");
    return { mat: NOM_MAT[matiereDe(id)] || m, sujet: s || L.sujet || "" };
  }
  // Le résumé pour l'adulte (jamais une note) : nombre de devoirs, temps de travail, et ce qui a été fait trop vite.
  function resumeMissions(p = plan()) {
    const faites = p.ids.filter((k) => p.faites[k]);
    const ms = faites.reduce((s, k) => s + (+p.faites[k].trabajo || 0), 0);
    const mat = (k) => nomMission(k).mat.toLowerCase();
    const rapides = faites.filter((k) => (p.faites[k].avisos || []).includes("rapida")).map(mat);
    const azar = faites.filter((k) => (p.faites[k].avisos || []).includes("azar") && !(p.faites[k].avisos || []).includes("rapida")).map(mat);
    return { n: faites.length, minutos: ms ? Math.max(1, Math.round(ms / 60000)) : 0, rapides: [...new Set(rapides)], azar: [...new Set(azar)] };
  }
  // La barre des missions : ✓ pour les faites, l'actuelle entourée, une manette entre deux, le drapeau d'arrivée au bout.
  const MANETTE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8h10a4 4 0 0 1 4 4.5l-.6 3.6a2.3 2.3 0 0 1-4 1.1L14.6 15H9.4l-1.8 2.2a2.3 2.3 0 0 1-4-1.1L3 12.5A4 4 0 0 1 7 8z"/><path d="M7.5 11v3M6 12.5h3"/></svg>`;
  const DRAPEAU = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/></svg>`;
  function htmlMissions(p, { actuelle = prochaine(p), sujets = false, jeuFait = false } = {}) {
    const fini = toutFini(p);
    const items = p.ids.map((k, i) => {
      const { mat, sujet } = nomMission(k), faite = !!p.faites[k];
      const cls = faite ? " faite" : k === actuelle ? " ici" : "";
      const entre = i < p.ids.length - 1 ? `<span class="mi-jeu${(faite && (jeuFait || p.faites[p.ids[i + 1]])) ? " faite" : ""}" aria-hidden="true">${MANETTE}${sujets ? "<em>un juego</em>" : ""}</span>` : "";
      return `<span class="mi${cls}"><span class="n">${faite ? "✓" : i + 1}</span><span class="t">${mat}${sujets && sujet ? `<small>${sujet}</small>` : ""}</span></span>${entre}`;
    }).join("");
    return `${items}<span class="mi-fin${fini ? " gagne" : ""}" aria-hidden="true">${DRAPEAU}${sujets ? "<em>¡Todo terminado!</em>" : ""}</span>`;
  }

  // Le résumé adulte, en HTML (fin de séance et accueil) : jamais une note.
  function htmlResume(r) {
    const vite = [
      r.rapides.length ? `Muy rápido en ${r.rapides.join(" y ")}` : "",
      r.azar.length ? `Respuestas al azar en ${r.azar.join(" y ")}` : "",
    ].filter(Boolean);
    return `<div class="adulte"><span class="ad-t">Para el adulto</span>
      <span class="ad-l">Deberes hechos <b>${r.n}</b></span>
      ${r.minutos ? `<span class="ad-l">Tiempo de trabajo <b>${r.minutos} min</b></span>` : ""}
      ${vite.length ? `<span class="ad-vite"><span class="ad-pt"></span>${vite.join(". ")}: mirad juntos el cuaderno.</span>` : `<span class="ad-calme">✓ Hecho con calma</span>`}</div>`;
  }

  return { htmlResume, reglageMissions, planifier, plan, entrer, missionFaite, prochaine, toutFini, nomMission, resumeMissions, htmlMissions, DRAPEAU, MANETTE,
    etatLecon, matiereDe, estMelange, etapesRevision, reconstruireRepaso, ICONE, nomEtape, semaine, deuxiemeSeance, matiere, jour, ecart, quand, choisir, leconDuJour, leconRepaso, puntos, rejouables, hechas, commencer, erreur, pause, terminer, recuperer, reprendre, etape, REPASO };
})();
