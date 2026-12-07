// Briques partagées : voix, sons doux, icônes, dessins, leçon Unit 2.

// ---- Voix ----
let VOIX = [];
const chargerVoix = () => { VOIX = speechSynthesis.getVoices(); };
if ("speechSynthesis" in window) { chargerVoix(); speechSynthesis.onvoiceschanged = chargerVoix; }

function dire(texte, langue = "es-ES", vitesse = 0.9) {
  if (!("speechSynthesis" in window)) return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise((ok) => {
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = langue; u.rate = vitesse;
    const base = langue.slice(0, 2);
    u.voice = VOIX.find((v) => v.lang === langue && /Google/.test(v.name))
      || VOIX.find((v) => v.lang === langue) || VOIX.find((v) => v.lang.startsWith(base)) || null;
    u.onend = ok; u.onerror = ok;
    speechSynthesis.speak(u);
    setTimeout(ok, 4000 + texte.length * 90); // filet si la voix ne répond pas
  });
}
// Enchaîne plusieurs phrases : [["La cocina","es-ES"],["kitchen","en-GB",.8]]
async function direSuite(morceaux) { for (const [t, l, v] of morceaux) { await dire(t, l, v); } }

// ---- Sons doux (jamais de son d'échec) ----
let CTX;
const audio = () => (CTX ??= new (window.AudioContext || window.webkitAudioContext)());
function note(f1, f2, duree = .22, volume = .2, type = "sine") {
  try {
    const a = audio(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + duree * .5);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + duree + .02);
  } catch {}
}
const sonBien = () => { note(660, 990); setTimeout(() => note(880, 1320, .25), 110); };
const sonTouche = () => note(500, 620, .12, .12);
const sonPegar = () => { note(220, 160, .18, .25, "triangle"); setTimeout(() => note(990, 1320, .2, .12), 90); };

// ---- Icônes (trait 2.5, bouts ronds) ----
const T = 'fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
const ICONES = {
  hautparleur: `<svg viewBox="0 0 24 24" ${T}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" ${T}><path d="M9 6v12M15 6v12" stroke-width="3.5"/></svg>`,
  oeil: `<svg viewBox="0 0 24 24" ${T}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
  oreille: `<svg viewBox="0 0 24 24" ${T}><path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-5.5 1.5"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1.2-1 1.6-1.5 2.5"/></svg>`,
  question: `<svg viewBox="0 0 24 24" ${T}><path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M10 9a2 2 0 1 1 2.5 2c-.4.2-.5.5-.5 1"/><path d="M12 14.2v.1"/></svg>`,
  lettres: `<svg viewBox="0 0 24 24" ${T}><path d="M3 18 7.5 6 12 18M4.7 13.5h5.6"/><path d="M19.5 11v7M19.5 13.5a2.5 2.5 0 1 0 0 3"/></svg>`,
  duo: `<svg viewBox="0 0 24 24" ${T}><circle cx="8" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.3"/><path d="M2.5 19a5.5 5.5 0 0 1 11 0M13.5 19a4 4 0 0 1 8 0"/></svg>`,
  crayon: `<svg viewBox="0 0 24 24" ${T}><path d="m4 20 1-4L16 5l3 3L8 19z"/><path d="m14 7 3 3"/></svg>`,
  etoile: `<svg viewBox="0 0 24 24" ${T}><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor"/></svg>`,
  lune: `<svg viewBox="0 0 24 24" ${T}><path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/></svg>`,
  croix: `<svg viewBox="0 0 24 24" ${T}><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke-width="3.2"/></svg>`,
  palitos: `<svg viewBox="0 0 24 24" ${T}><path d="M6 4v16M10 4v16M14 4v16M18 4v16"/><path d="M4 12h16" stroke-width="3"/></svg>`,
  calcul: `<svg viewBox="0 0 24 24" ${T}><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12.5h2M12 12.5h0M16 12.5h0M8 16.5h2M14 16.5h2"/></svg>`,
  ok: `<svg viewBox="0 0 24 24" ${T}><path d="m5 12.5 4.5 4.5L19 7.5" stroke-width="3.2"/></svg>`,
  encore: `<svg viewBox="0 0 24 24" ${T}><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/></svg>`,
  main: `<svg viewBox="0 0 48 48"><path d="M17 26V9a3.5 3.5 0 0 1 7 0v12l1-1a3.4 3.4 0 0 1 5 .5l.5.6a3.3 3.3 0 0 1 4.7.9 3.3 3.3 0 0 1 4.8 2.4V33c0 6.5-4.5 11-11 11h-2c-4 0-6.5-1.6-8.7-4.6L12 33a3.4 3.4 0 0 1 5-4.4z" fill="#fff" stroke="#1E2A44" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
};

// ---- Dessins clairs (plats, cernés marine) ----
const D = 'stroke="#1E2A44" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const DESSINS = {
  bedroom: `<svg viewBox="0 0 100 80"><rect x="8" y="22" width="16" height="44" rx="4" fill="#8A5A2E" ${D}/><rect x="20" y="40" width="72" height="18" rx="4" fill="#3F72CF" ${D}/><rect x="24" y="30" width="22" height="12" rx="6" fill="#fff" ${D}/><rect x="46" y="34" width="46" height="10" rx="3" fill="#E0453F" ${D}/><path d="M24 58v10M88 58v10" ${D}/></svg>`,
  bathroom: `<svg viewBox="0 0 100 80"><path d="M10 38h80v8a20 20 0 0 1-20 20H30a20 20 0 0 1-20-20z" fill="#fff" ${D}/><path d="M16 38V18a8 8 0 0 1 16 0" fill="none" ${D}/><rect x="18" y="40" width="64" height="6" fill="#5CC6D6"/><circle cx="60" cy="26" r="6" fill="#DFF5F9" ${D}/><circle cx="72" cy="16" r="4" fill="#DFF5F9" ${D}/><path d="M30 66l-4 8M70 66l4 8" ${D}/></svg>`,
  kitchen: `<svg viewBox="0 0 100 80"><rect x="18" y="30" width="64" height="44" rx="4" fill="#C9CED3" ${D}/><rect x="26" y="48" width="48" height="20" rx="3" fill="#1E2A44"/><circle cx="34" cy="38" r="3" fill="#F08A1C"/><circle cx="66" cy="38" r="3" fill="#F08A1C"/><path d="M36 30v-8h28v8" fill="#E0453F" ${D}/><path d="M64 24h10" ${D}/><path d="M42 16c0-4 4-4 4-8M54 16c0-4 4-4 4-8" fill="none" ${D}/></svg>`,
  "living room": `<svg viewBox="0 0 100 80"><rect x="18" y="24" width="64" height="26" rx="8" fill="#F2B90F" ${D}/><rect x="8" y="38" width="16" height="26" rx="6" fill="#F2B90F" ${D}/><rect x="76" y="38" width="16" height="26" rx="6" fill="#F2B90F" ${D}/><rect x="22" y="46" width="56" height="18" rx="4" fill="#E9A800" ${D}/><path d="M16 64v8M84 64v8" ${D}/></svg>`,
  printemps: `<svg viewBox="0 0 100 80"><path d="M50 74V40" ${D}/><path d="M50 58c-10 0-16-6-18-14 9 0 15 5 18 14zM50 52c8 0 14-5 16-12-8 0-13 4-16 12z" fill="#3BA548" ${D}/><g fill="#F28AB2" ${D}><circle cx="50" cy="16" r="9"/><circle cx="62" cy="24" r="9"/><circle cx="58" cy="37" r="9"/><circle cx="42" cy="37" r="9"/><circle cx="38" cy="24" r="9"/></g><circle cx="50" cy="27" r="7" fill="#F2B90F" ${D}/></svg>`,
  ete: `<svg viewBox="0 0 100 80"><g ${D}><path d="M50 6v10M50 64v10M16 40h10M74 40h10M26 16l7 7M67 57l7 7M74 16l-7 7M33 57l-7 7"/></g><circle cx="50" cy="40" r="17" fill="#F2B90F" ${D}/></svg>`,
  automne: `<svg viewBox="0 0 100 80"><path d="M50 8c14 10 24 22 22 38-2 14-12 22-22 24-10-2-20-10-22-24-2-16 8-28 22-38z" fill="#F08A1C" ${D}/><path d="M50 18v60M50 40l-12-8M50 40l12-8M50 54l-10-7M50 54l10-7" fill="none" ${D}/></svg>`,
  hiver: `<svg viewBox="0 0 100 80"><g fill="none" ${D} stroke="#3F72CF" stroke-width="5"><path d="M50 8v64M22 24l56 32M78 24 22 56"/><path d="M42 12l8 8 8-8M42 68l8-8 8 8M20 34l11 2-3-11M80 46l-11-2 3 11M80 34l-11 2 3-11M20 46l11-2-3 11"/></g></svg>`,
  house: `<svg viewBox="0 0 100 80"><path d="M14 40 50 10l36 30z" fill="#E0453F" ${D}/><rect x="22" y="38" width="56" height="36" fill="#9CC3F5" ${D}/><rect x="44" y="52" width="12" height="22" fill="#8A5A2E" ${D}/><rect x="28" y="46" width="11" height="11" fill="#fff" ${D}/><rect x="61" y="46" width="11" height="11" fill="#fff" ${D}/></svg>`,
  flat: `<svg viewBox="0 0 100 80"><rect x="30" y="4" width="40" height="72" fill="#F08A1C" ${D}/>${[0,1,2,3].map(r=>[0,1,2].map(c=>`<rect x="${35+c*11}" y="${10+r*14}" width="7" height="8" fill="#fff" ${D} stroke-width="2"/>`).join("")).join("")}<rect x="45" y="64" width="10" height="12" fill="#8A5A2E" ${D}/><path d="M8 76h84" ${D}/></svg>`,
  attic: `<svg viewBox="0 0 100 80"><rect x="22" y="38" width="56" height="36" stroke="#9FB0D0" stroke-width="2.5" stroke-linejoin="round" fill="none"/><path d="M14 40 50 8l36 32z" fill="#F2B90F" ${D}/><circle cx="50" cy="26" r="6" fill="#fff" ${D}/><rect x="28" y="30" width="10" height="8" fill="#8A5A2E" ${D}/><rect x="62" y="31" width="9" height="7" fill="#8A5A2E" ${D}/></svg>`,
  cellar: `<svg viewBox="0 0 100 80"><path d="M18 24 50 4l32 20" stroke="#9FB0D0" stroke-width="2.5" stroke-linejoin="round" fill="none"/><rect x="24" y="22" width="52" height="24" stroke="#9FB0D0" stroke-width="2.5" stroke-linejoin="round" fill="none"/><path d="M6 46h88" ${D}/><rect x="22" y="48" width="56" height="28" fill="#8A5A2E" ${D}/><rect x="28" y="52" width="44" height="20" fill="#D7B48A" ${D}/><rect x="33" y="60" width="10" height="12" fill="#8A5A2E" ${D}/><path d="M53 72V60h4v-4h2v4h4v12z" fill="#2E9E57" ${D} stroke-width="2"/></svg>`,
  garage: `<svg viewBox="0 0 100 80"><path d="M10 30 50 14l40 16v44H10z" fill="#C9CED3" ${D}/><rect x="22" y="38" width="56" height="36" fill="#fff" ${D}/><path d="M22 47h56M22 56h56M22 65h56" ${D} stroke-width="2"/></svg>`,
  chimney: `<svg viewBox="0 0 100 80"><path d="M14 44 50 16l36 28" stroke="#9FB0D0" stroke-width="2.5" stroke-linejoin="round" fill="none"/><rect x="22" y="42" width="56" height="34" stroke="#9FB0D0" stroke-width="2.5" stroke-linejoin="round" fill="none"/><rect x="60" y="14" width="14" height="24" fill="#E0453F" ${D}/><rect x="57" y="10" width="20" height="6" fill="#E0453F" ${D}/><path d="M66 6c-4-3 4-5 0-8M74 6c-4-3 4-5 0-8" fill="none" ${D} stroke-width="2.5" transform="translate(0,2)"/></svg>`,
};
// Les couleurs : une tache de peinture (français, 26 nov. 2026).
const COULEURS_FR = { rouge: "#E0453F", bleu: "#2F6FE0", jaune: "#F7D417", vert: "#2E9E57", orange: "#F5871F", rose: "#F59AC2",
  violet: "#8A4FC9", noir: "#1E1E24", blanc: "#FFFFFF", marron: "#8A5A2E", gris: "#9AA1AB" };
for (const [nom, c] of Object.entries(COULEURS_FR)) {
  DESSINS["c-" + nom] = `<svg viewBox="0 0 100 80"><g fill="${c}" ${D}><path d="M50 10c9 0 11 9 19 8s15 6 12 14-1 9 3 15-4 15-12 13-9 7-15 10-15 1-18-5-13-5-16-12 2-12-2-19 7-12 14-13 6-11 15-11z"/><circle cx="85" cy="14" r="5"/><circle cx="15" cy="68" r="6"/><circle cx="88" cy="70" r="4"/></g></svg>`;
}

// Lignes et objets ronds (Geometría, Ficha 1 : tipos de líneas, circunferencia y círculo), 6 déc. 2026.
const LIG = (c) => `fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"`;
Object.assign(DESSINS, {
  "l-recta": `<svg viewBox="0 0 100 80"><path d="M14 66 86 14" ${LIG("#2457C9")}/></svg>`,
  "l-curva": `<svg viewBox="0 0 100 80"><path d="M10 50c14-34 26-34 40 0s26 34 40 0" ${LIG("#3F9BE0")}/></svg>`,
  "l-curva-cerrada": `<svg viewBox="0 0 100 80"><path d="M50 10c26 0 38 14 36 30s-18 30-36 30S12 58 14 40 24 10 50 10z" ${LIG("#2E9E57")}/></svg>`,
  "l-espiral": `<svg viewBox="0 0 100 80"><path d="M50 40c0-6 10-6 10 0 0 10-20 10-20 0 0-16 30-16 30 0 0 22-40 22-40 0" ${LIG("#3F9BE0")}/></svg>`,
  "l-poli": `<svg viewBox="0 0 100 80"><path d="M12 64 30 18 50 64 70 18 88 64" ${LIG("#E0453F")}/></svg>`,
  "l-zeta": `<svg viewBox="0 0 100 80"><path d="M18 14h64L18 66h64" ${LIG("#F08A1C")}/></svg>`,
  "l-poli-cerrada": `<svg viewBox="0 0 100 80"><path d="M50 10 88 68H12z" ${LIG("#8A4FC9")}/></svg>`,
  "l-gota": `<svg viewBox="0 0 100 80"><path d="M50 6c10 20 22 32 22 46a22 22 0 0 1-44 0c0-14 12-26 22-46z" ${LIG("#F2B90F")}/></svg>`,
  "l-ele": `<svg viewBox="0 0 100 80"><path d="M16 10h42v26h28v36H16z" ${LIG("#E0453F")}/></svg>`,
  "o-anillo": `<svg viewBox="0 0 100 80"><ellipse cx="50" cy="46" rx="30" ry="22" fill="none" stroke="#E8B04A" stroke-width="9"/><ellipse cx="50" cy="46" rx="34.5" ry="26.5" fill="none" stroke="#1E2A44" stroke-width="2"/><ellipse cx="50" cy="46" rx="25.5" ry="17.5" fill="none" stroke="#1E2A44" stroke-width="2"/><path d="M42 21l8-12 8 12z" fill="#9CDCF5" ${D} stroke-width="2"/></svg>`,
  "o-aro": `<svg viewBox="0 0 100 80"><circle cx="50" cy="40" r="32" fill="none" stroke="#F2B90F" stroke-width="7"/><circle cx="50" cy="40" r="35.5" fill="none" stroke="#1E2A44" stroke-width="2"/><circle cx="50" cy="40" r="28.5" fill="none" stroke="#1E2A44" stroke-width="2"/></svg>`,
  "o-moneda": `<svg viewBox="0 0 100 80"><circle cx="50" cy="40" r="32" fill="#C9773A" ${D}/><circle cx="50" cy="40" r="25" fill="none" stroke="#8A4B1E" stroke-width="2"/><text x="50" y="52" text-anchor="middle" font-size="32" font-weight="900" fill="#8A4B1E" font-family="sans-serif">5</text></svg>`,
  "o-galleta": `<svg viewBox="0 0 100 80"><circle cx="50" cy="40" r="32" fill="#D9A15B" ${D}/>${[[38, 28], [56, 24], [64, 42], [44, 52], [50, 38], [34, 44], [60, 56], [28, 32], [70, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#8A5A2E"/>`).join("")}</svg>`,
  "o-senal": `<svg viewBox="0 0 100 80"><circle cx="50" cy="40" r="33" fill="#E0453F" ${D}/><rect x="28" y="34" width="44" height="12" rx="2" fill="#fff" ${D} stroke-width="2"/></svg>`,
});

// Unit 2 (fiche du 3 déc. 2026) : hall, dining room et les personnes de « Where's Dad? ».
Object.assign(DESSINS, {
  hall: `<svg viewBox="0 0 100 80"><rect x="8" y="16" width="26" height="58" rx="2" fill="#8A5A2E" ${D}/><circle cx="28" cy="46" r="2.5" fill="#F2B90F" ${D} stroke-width="2"/><rect x="14" y="22" width="14" height="10" rx="2" fill="#9CC3F5" ${D} stroke-width="2"/><path d="M44 74h12v-10h10v-10h10v-10h10v-10h10v40z" fill="#E8B04A" ${D}/><path d="M50 64V44M60 54V34M70 44V24M80 34V14M46 46 92 8" fill="none" ${D}/></svg>`,
  "dining room": `<svg viewBox="0 0 100 80"><path d="M14 30v44M14 52h14v22" fill="none" ${D} stroke-width="4"/><path d="M86 30v44M86 52H72v22" fill="none" ${D} stroke-width="4"/><path d="M24 40h52l-4 12H28z" fill="#E0453F" ${D}/><path d="M34 52v22M66 52v22" ${D} stroke-width="4"/><ellipse cx="40" cy="38" rx="9" ry="3" fill="#fff" ${D} stroke-width="2"/><ellipse cx="60" cy="38" rx="9" ry="3" fill="#fff" ${D} stroke-width="2"/><path d="M50 18c-4 6-4 10 0 12 4-2 4-6 0-12z" fill="#F2B90F" ${D} stroke-width="2"/><rect x="47" y="28" width="6" height="10" fill="#fff" ${D} stroke-width="2"/></svg>`,
});
// Une personne (viewBox 60 × 80) : coiffure, couleur du haut, détails (lunettes, moustache…).
const PEAU = "#F5C9A0";
function personne({ dos = "", coiffe = "", haut, details = "" }) {
  return `<svg viewBox="0 0 60 80">${dos}<path d="M8 80V66c0-8 7-14 16-14h12c9 0 16 6 16 14v14z" fill="${haut}" ${D}/><rect x="25" y="44" width="10" height="10" fill="${PEAU}" ${D} stroke-width="2"/><circle cx="30" cy="32" r="15" fill="${PEAU}" ${D}/>${coiffe}<circle cx="24.5" cy="32" r="2" fill="#1E2A44"/><circle cx="35.5" cy="32" r="2" fill="#1E2A44"/><path d="M25 39q5 4 10 0" fill="none" ${D} stroke-width="2"/>${details}</svg>`;
}
const LUNETTES = `<g fill="none" stroke="#1E2A44" stroke-width="1.4"><circle cx="24.5" cy="32" r="5"/><circle cx="35.5" cy="32" r="5"/><path d="M29.5 32h1M19.5 31l-4-1M40.5 31l4-1"/></g>`;
Object.assign(DESSINS, {
  dad: personne({ haut: "#3F72CF", coiffe: `<path d="M15 31c-1-12 7-18 15-18s16 6 15 18c-3-7-9-9-15-9s-12 2-15 9z" fill="#6B4423" ${D}/>`,
    details: `<path d="M16 35c1 9 7 12 14 12s13-3 14-12c-2 4-5 6-7 6-2-3-5-3-7-3s-5 0-7 3c-2 0-5-2-7-6z" fill="#6B4423" ${D} stroke-width="2"/><path d="M26 40q4 2 8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` }),
  mum: personne({ haut: "#E0453F", dos: `<path d="M13 34c0-15 8-22 17-22s17 7 17 22v24H13z" fill="#6B4423" ${D}/>`,
    coiffe: `<path d="M15 31c1-11 8-16 15-16s14 5 15 16c-6-4-10-6-15-6s-9 2-15 6z" fill="#6B4423" ${D}/>`, details: `<circle cx="15" cy="38" r="2.5" fill="#F2B90F" ${D} stroke-width="1.5"/><circle cx="45" cy="38" r="2.5" fill="#F2B90F" ${D} stroke-width="1.5"/>` }),
  grandad: personne({ haut: "#2E9E57", coiffe: `<path d="M15 34c-1-5 1-9 4-11M45 34c1-5-1-9-4-11" fill="none" stroke="#B8BEC8" stroke-width="6" stroke-linecap="round"/>`,
    details: LUNETTES + `<path d="M24 38q6-4 12 0" fill="none" stroke="#B8BEC8" stroke-width="4" stroke-linecap="round"/>` }),
  granny: personne({ haut: "#8A4FC9", dos: `<circle cx="30" cy="13" r="7" fill="#D5DAE2" ${D}/>`,
    coiffe: `<path d="M15 32c0-11 7-16 15-16s15 5 15 16c-4-6-9-8-15-8s-11 2-15 8z" fill="#D5DAE2" ${D}/>`, details: LUNETTES + `<path d="M20 58q10 6 20 0" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 4" stroke-linecap="round"/>` }),
  boy: personne({ haut: "#E0453F", coiffe: `<path d="M15 31c-1-12 7-18 15-18s16 6 15 18l-3-6-3 3-2-5-3 4-3-5-3 4-3-5-3 5-3-3z" fill="#E8A93A" ${D}/>`,
    details: `<g fill="#D98B5F"><circle cx="21" cy="37" r="1.2"/><circle cx="23.5" cy="39" r="1.2"/><circle cx="39" cy="37" r="1.2"/><circle cx="36.5" cy="39" r="1.2"/></g>` }),
  girl: personne({ haut: "#F59AC2", dos: `<path d="M44 20c8-2 12 6 9 16-1 4-5 6-7 4" fill="#6B4423" ${D}/>`,
    coiffe: `<path d="M15 31c1-11 8-16 15-16s14 5 15 16c-6-5-10-7-15-7s-9 2-15 7z" fill="#6B4423" ${D}/><path d="M42 16l6-5v10zM48 16l6-5v10z" fill="#3F9BE0" ${D} stroke-width="2"/>` }),
  cat: `<svg viewBox="0 0 60 80"><path d="M14 80c0-14 6-26 16-26s16 12 16 26z" fill="#9AA1AB" ${D}/><path d="M46 76c8 0 12-6 10-14" fill="none" ${D} stroke-width="5"/><path d="M14 38 12 14l12 10M46 38l2-24-12 10" fill="#9AA1AB" ${D}/><ellipse cx="30" cy="36" rx="17" ry="15" fill="#9AA1AB" ${D}/><path d="M24 18l4 8M36 18l-4 8" stroke="#1E2A44" stroke-width="2"/><circle cx="24" cy="34" r="2.2" fill="#1E2A44"/><circle cx="36" cy="34" r="2.2" fill="#1E2A44"/><path d="M28 39h4l-2 2zM8 38l12 2M8 44l12-1M52 38l-12 2M52 44l-12-1" fill="#F28AB2" ${D} stroke-width="1.5"/><path d="M22 20l6-6 2 6 2-6 6 6" fill="#1E2A44"/></svg>`,
});
// « dad@kitchen » : la personne dans la pièce (la pièce à gauche, la personne à droite, dans un même cadre).
function dansPiece(cle) {
  const [qui, piece] = cle.split("@");
  const place = (svg, x, w) => svg.replace("<svg ", `<svg x="${x}" y="4" width="${w}" height="72" `);
  return `<svg viewBox="0 0 160 80">${place(DESSINS[piece], 4, 96)}${place(DESSINS[qui], 102, 54)}</svg>`;
}

// Fiche « Practica con el dibujo » (3 déc. 2026) : la maison vue de dehors, et les objets de la vieille maison.
const PALE = 'stroke="#9FB0D0" stroke-width="2.5" stroke-linejoin="round" fill="none"';
const BOUE = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7A4B22"/>`).join("");
const VOITURE = (sale) => `<svg viewBox="0 0 100 80"><path d="M8 58V46c0-4 3-7 7-7h10l10-13h28l12 13h10c4 0 7 3 7 7v12z" fill="#E0453F" ${D}/><path d="M38 30h11v9H30zM55 30h7l8 9H55z" fill="#9CC3F5" ${D} stroke-width="2"/><circle cx="27" cy="60" r="9" fill="#1E2A44"/><circle cx="27" cy="60" r="3.5" fill="#C9CED3"/><circle cx="74" cy="60" r="9" fill="#1E2A44"/><circle cx="74" cy="60" r="3.5" fill="#C9CED3"/>${sale ? BOUE([[14, 52, 3], [20, 46, 2.5], [44, 50, 4], [52, 44, 2.5], [62, 52, 3.5], [86, 48, 3], [40, 34, 2], [90, 54, 2]]) + `<path d="M8 74c6-4 14-4 20 0s14 4 20 0 14-4 20 0 14 4 22 0" fill="none" stroke="#7A4B22" stroke-width="3" stroke-linecap="round"/>` : `<path d="M84 30l3-6 3 6M80 24l2-3M92 24l-2-3" fill="none" stroke="#F2B90F" stroke-width="2.5" stroke-linecap="round"/>`}</svg>`;
Object.assign(DESSINS, {
  roof: `<svg viewBox="0 0 100 80"><rect x="22" y="40" width="56" height="34" ${PALE}/><rect x="44" y="54" width="12" height="20" ${PALE}/><path d="M10 44 50 10l40 34z" fill="#E0453F" ${D}/><path d="M24 34h52M36 24h28" fill="none" stroke="#1E2A44" stroke-width="2"/></svg>`,
  window: `<svg viewBox="0 0 100 80"><rect x="20" y="10" width="60" height="56" rx="3" fill="#9CC3F5" ${D}/><path d="M50 10v56M20 38h60" ${D}/><path d="M28 18l10-0M28 24l6 0" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="14" y="66" width="72" height="7" rx="2" fill="#fff" ${D}/></svg>`,
  door: `<svg viewBox="0 0 100 80"><rect x="30" y="6" width="40" height="68" rx="3" fill="#8A5A2E" ${D}/><rect x="38" y="14" width="24" height="16" rx="2" fill="#9CC3F5" ${D} stroke-width="2"/><rect x="38" y="38" width="24" height="28" rx="2" fill="none" ${D} stroke-width="2"/><circle cx="63" cy="44" r="3" fill="#F2B90F" ${D} stroke-width="2"/><path d="M22 74h56" ${D}/></svg>`,
  garden: `<svg viewBox="0 0 100 80"><path d="M6 30v30M18 30v30M30 30v30M6 28l0-4 0 4M4 36h28M4 50h28" fill="none" ${D} stroke-width="2.5"/><rect x="4" y="56" width="92" height="20" rx="3" fill="#7BC86C" ${D}/>${[[46, 42, "#F28AB2"], [62, 36, "#F2B90F"], [78, 44, "#E0453F"], [88, 34, "#F28AB2"]].map(([x, y, c]) => `<path d="M${x} 58V${y + 6}" ${D} stroke-width="2.5"/><g fill="${c}" ${D} stroke-width="2"><circle cx="${x - 4}" cy="${y}" r="4"/><circle cx="${x + 4}" cy="${y}" r="4"/><circle cx="${x}" cy="${y - 4}" r="4"/><circle cx="${x}" cy="${y + 4}" r="4"/></g><circle cx="${x}" cy="${y}" r="2.5" fill="#F2B90F"/>`).join("")}</svg>`,
  tree: `<svg viewBox="0 0 100 80"><path d="M44 76V48h12v28z" fill="#8A5A2E" ${D}/><path d="M50 4c14 0 22 8 22 16 8 2 12 8 12 15 0 10-9 16-20 16H36c-11 0-20-6-20-16 0-7 4-13 12-15 0-8 8-16 22-16z" fill="#3BA548" ${D}/><circle cx="38" cy="30" r="3" fill="#E0453F"/><circle cx="60" cy="22" r="3" fill="#E0453F"/><circle cx="64" cy="40" r="3" fill="#E0453F"/><path d="M30 76h40" ${D}/></svg>`,
  mirror: `<svg viewBox="0 0 100 80"><ellipse cx="50" cy="40" rx="27" ry="35" fill="#E8B04A" ${D}/><ellipse cx="50" cy="40" rx="20" ry="28" fill="#DFF5F9" ${D}/><path d="M40 24 52 14M40 36l18-16M46 46l14-12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  picture: `<svg viewBox="0 0 100 80"><path d="M38 12 50 4l12 8" fill="none" ${D} stroke-width="2"/><rect x="14" y="12" width="72" height="60" rx="3" fill="#E8B04A" ${D}/><rect x="22" y="20" width="56" height="44" fill="#BFE3FF" ${D} stroke-width="2"/><circle cx="64" cy="31" r="6" fill="#F2B90F" ${D} stroke-width="2"/><path d="M22 64l18-24 12 14 8-8 18 18z" fill="#3BA548" ${D} stroke-width="2"/></svg>`,
  lamp: `<svg viewBox="0 0 100 80"><path d="M30 38h40L60 8H40z" fill="#F2B90F" ${D}/><path d="M50 38v28" ${D} stroke-width="4"/><path d="M34 74c0-6 7-9 16-9s16 3 16 9z" fill="#3F72CF" ${D}/><path d="M22 46l-6 6M78 46l6 6M50 46v6" stroke="#F2B90F" stroke-width="3.5" stroke-linecap="round"/></svg>`,
  car: VOITURE(false),
  "car-dirty": VOITURE(true),
  // old : un vieux fauteuil (rapiécé, ressort qui sort, toile d'araignée), comme sur la fiche.
  old: `<svg viewBox="0 0 100 80"><path d="M2 4l14 0M2 4l12 12M2 4l0 14M5 10l7-1 0 7" fill="none" stroke="#8A97B5" stroke-width="1.5"/><rect x="22" y="14" width="56" height="34" rx="8" fill="#9C8A6E" ${D}/><rect x="12" y="34" width="16" height="32" rx="6" fill="#9C8A6E" ${D}/><rect x="72" y="34" width="16" height="32" rx="6" fill="#9C8A6E" ${D}/><rect x="26" y="46" width="48" height="16" rx="4" fill="#B3A285" ${D}/><path d="M16 66v8M84 66v6" ${D} stroke-width="4"/><rect x="34" y="20" width="14" height="12" fill="#C9773A" ${D} stroke-width="2" stroke-dasharray="3 2"/><path d="M58 48c0-6 6-6 6-1s6 5 6-1" fill="none" stroke="#1E2A44" stroke-width="2"/><path d="M62 18l4 10-3 6" fill="none" stroke="#1E2A44" stroke-width="2"/></svg>`,
  // dirty : une camiseta pleine de boue.
  dirty: `<svg viewBox="0 0 100 80"><path d="M36 8 22 14 8 30l12 9 6-6v41h48V33l6 6 12-9-14-16-14-6c-2 6-7 9-14 9s-12-3-14-9z" fill="#fff" ${D}/>${BOUE([[38, 40, 5], [48, 46, 3], [60, 34, 4], [62, 58, 6], [40, 62, 3.5], [18, 30, 3], [76, 22, 2.5], [52, 26, 2]])}<path d="M84 6c2 3-2 4 0 7M92 10c2 3-2 4 0 7" fill="none" stroke="#7A4B22" stroke-width="2" stroke-linecap="round"/></svg>`,
});
// La grande maison de l'étape « señala » : chaque partie est une zone à toucher (data-z).
const MAISON_ZONES = `<svg viewBox="0 0 320 240" class="maison-z">
  <g class="zone" data-z="garden"><rect x="2" y="190" width="316" height="48" rx="6" fill="#7BC86C" ${D}/>${[[20, 206, "#F28AB2"], [44, 220, "#F2B90F"], [212, 214, "#E0453F"], [300, 222, "#F28AB2"]].map(([x, y, c]) => `<g fill="${c}" ${D} stroke-width="2"><circle cx="${x - 5}" cy="${y}" r="5"/><circle cx="${x + 5}" cy="${y}" r="5"/><circle cx="${x}" cy="${y - 5}" r="5"/><circle cx="${x}" cy="${y + 5}" r="5"/></g><circle cx="${x}" cy="${y}" r="3" fill="#F2B90F"/>`).join("")}</g>
  <rect x="44" y="100" width="164" height="96" fill="#F6E3B4" ${D}/>
  <g class="zone" data-z="chimney"><rect x="154" y="30" width="26" height="54" fill="#B5651D" ${D}/><rect x="149" y="24" width="36" height="10" fill="#B5651D" ${D}/></g>
  <g class="zone" data-z="roof"><path d="M24 108 126 34l102 74z" fill="#E0453F" ${D}/><path d="M48 92h156M76 70h100M104 50h44" fill="none" stroke="#1E2A44" stroke-width="2.5"/></g>
  <g class="zone" data-z="window"><rect x="60" y="118" width="58" height="46" rx="3" fill="#9CC3F5" ${D}/><path d="M89 118v46M60 141h58" ${D}/><rect x="54" y="164" width="70" height="8" rx="2" fill="#fff" ${D}/></g>
  <g class="zone" data-z="door"><rect x="140" y="126" width="46" height="70" rx="3" fill="#8A5A2E" ${D}/><circle cx="178" cy="164" r="4" fill="#F2B90F" ${D} stroke-width="2"/><rect x="149" y="134" width="28" height="16" rx="2" fill="#9CC3F5" ${D} stroke-width="2"/></g>
  <g class="zone" data-z="tree"><path d="M260 198v-86h18v86z" fill="#8A5A2E" ${D}/><path d="M269 46c22 0 34 12 34 26 10 4 14 12 14 22 0 16-14 26-30 26h-36c-16 0-30-10-30-26 0-10 4-18 14-22 0-14 12-26 34-26z" fill="#3BA548" ${D}/></g>
</svg>`;

// Maison en coupe (4 pièces) avec maman dans une pièce.
const PIECES = { bedroom: [10, 24], bathroom: [50, 24], kitchen: [10, 56], "living room": [50, 56] };
const MEUBLE = {
  bedroom: (x, y) => `<rect x="${x+4}" y="${y+18}" width="22" height="9" rx="2" fill="#3F72CF" ${D} stroke-width="2"/><rect x="${x+4}" y="${y+14}" width="8" height="5" rx="2" fill="#fff" ${D} stroke-width="2"/>`,
  bathroom: (x, y) => `<path d="M${x+4} ${y+18}h24v3a6 6 0 0 1-6 6H${x+10}a6 6 0 0 1-6-6z" fill="#fff" ${D} stroke-width="2"/><circle cx="${x+22}" cy="${y+12}" r="2.5" fill="#DFF5F9" ${D} stroke-width="1.5"/>`,
  kitchen: (x, y) => `<rect x="${x+4}" y="${y+12}" width="18" height="16" fill="#C9CED3" ${D} stroke-width="2"/><rect x="${x+7}" y="${y+19}" width="12" height="7" fill="#1E2A44"/>`,
  "living room": (x, y) => `<rect x="${x+4}" y="${y+16}" width="22" height="11" rx="3" fill="#F2B90F" ${D} stroke-width="2"/>`,
};
function casa(ou) {
  const pieces = Object.entries(PIECES).map(([p, [x, y]]) => `<rect x="${x}" y="${y}" width="40" height="32" fill="${p === ou ? "#FFF6D6" : "#fff"}" ${D}/>${MEUBLE[p](x, y)}`).join("");
  const [mx, my] = PIECES[ou] || [0, 0];
  const maman = ou ? `<g transform="translate(${mx + 32},${my + 6})"><circle cx="0" cy="5" r="4.5" fill="#F3C9A5" ${D} stroke-width="2"/><path d="M-4.5 4a4.5 4.5 0 0 1 9 0c0-4-2-6-4.5-6S-4.5 0-4.5 4z" fill="#6B3E1E"/><path d="M0 10l-6 15h12z" fill="#E0453F" ${D} stroke-width="2"/></g>` : "";
  return `<svg viewBox="0 0 100 92"><path d="M4 26 50 4l46 22z" fill="#E0453F" ${D}/>${pieces}${maman}</svg>`;
}

// Un cromo : un mot de dessin ("kitchen") ou un objet {img|texte, nom}.
function cromo(x, { nom = true } = {}) {
  const it = typeof x === "string" ? { img: x, nom: x } : x;
  const el = document.createElement("div");
  el.className = "cromo" + (it.img && it.img.includes("@") ? " en-piece" : "");
  const art = it.casa !== undefined ? casa(it.casa) : it.img ? (it.img.includes("@") ? dansPiece(it.img) : DESSINS[it.img])
    : `<span class="txt${String(it.texte).length > 4 ? " long" : ""}">${it.texte}</span>`;
  el.innerHTML = `<div class="art">${art}</div>${nom && it.nom ? `<b>${it.nom}</b>` : ""}`;
  return el;
}
const melange = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
