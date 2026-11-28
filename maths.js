// Maths : palitos (dizaines/unités) et problèmes de suma/resta, calqués sur ses fichas Santillana.
// Chargé après lecons.js et avant moteur.js.

const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const du = (n) => { const d = Math.floor(n / 10), u = n % 10; return `${d} ${d === 1 ? "decena" : "decenas"} y ${u} ${u === 1 ? "unidad" : "unidades"}`; };
const choisir = (t) => t[Math.floor(Math.random() * t.length)];

// ---- Nombres à 2 chiffres, sans retenue ----
function nombresSuma() {
  const ud = hasard(1, 8), ub = hasard(0, 9 - ud), dd = hasard(1, 7), db = hasard(1, 9 - dd);
  return [dd * 10 + ud, db * 10 + ub];
}
function nombresResta() {
  const ua = hasard(1, 9), ub = hasard(0, ua), da = hasard(3, 9), db = hasard(1, da - 1);
  return [da * 10 + ua, db * 10 + ub];
}

// ---- Les histoires (données en rouge, question en bleu) ----
const HISTOIRES = [
  { op: "-", f: (a, b) => [["Micaela tenía "], [`${a} pegatinas`, "d"], [". Ha regalado algunas y ahora "], [`le quedan ${b}`, "d"], [". "], ["¿Cuántas pegatinas ha regalado?", "q"]], sol: "Ha regalado", unite: "pegatinas" },
  { op: "-", f: (a, b) => [["En la granja había "], [`${a} gallinas`, "d"], [". "], [`${b} se han ido`, "d"], [" al gallinero. "], ["¿Cuántas gallinas quedan fuera?", "q"]], sol: "Quedan fuera", unite: "gallinas" },
  { op: "-", f: (a, b) => [["Los pintores compraron "], [`${a} botes`, "d"], [" de pintura. "], [`Han utilizado ${b}`, "d"], [". "], ["¿Cuántos botes quedan sin abrir?", "q"]], sol: "Quedan sin abrir", unite: "botes" },
  { op: "+", f: (a, b) => [["En el mar hay "], [`${a} delfines`, "d"], [". "], [`Llegan ${b} delfines`, "d"], [" más. "], ["¿Cuántos delfines hay en total?", "q"]], sol: "En total hay", unite: "delfines" },
  { op: "+", f: (a, b) => [["Dorian tiene "], [`${a} cromos`, "d"], [". Hoy "], [`gana ${b} cromos`, "d"], [" más. "], ["¿Cuántos cromos tiene ahora?", "q"]], sol: "Ahora tiene", unite: "cromos" },
  { op: "+", f: (a, b) => [["En un árbol hay "], [`${a} pájaros`, "d"], [". "], [`Llegan ${b} pájaros`, "d"], [" más. "], ["¿Cuántos pájaros hay ahora?", "q"]], sol: "Ahora hay", unite: "pájaros" },
];

function nouveauProbleme(op) {
  const h = choisir(HISTOIRES.filter((x) => x.op === op));
  const [a, b] = op === "+" ? nombresSuma() : nombresResta();
  return { op, a, b, r: op === "+" ? a + b : a - b, segments: h.f(a, b), sol: h.sol, unite: h.unite };
}

// ---- Dessin des palitos : paquets de 10 attachés + bâtonnets seuls ----
function svgPalitos(n, { barres = 0 } = {}) {
  const d = Math.floor(n / 10), u = n % 10;
  let x = 4, out = "";
  const baton = (bx, barre) => `<rect x="${bx}" y="6" width="5" height="52" rx="2" fill="#F2B90F" stroke="#1E2A44" stroke-width="1.6"/>` +
    (barre ? `<path d="M${bx - 4} 52 ${bx + 9} 12" stroke="#E0453F" stroke-width="3.5" stroke-linecap="round"/>` : "");
  for (let i = 0; i < d; i++) {
    for (let k = 0; k < 10; k++) out += `<rect x="${x + k * 3}" y="6" width="4" height="52" rx="1.5" fill="#F2B90F" stroke="#1E2A44" stroke-width="1.2"/>`;
    out += `<rect x="${x - 2}" y="27" width="35" height="8" rx="2" fill="#E0453F" stroke="#1E2A44" stroke-width="1.4"/>`;
    x += 44;
  }
  for (let k = 0; k < u; k++) { out += baton(x, k >= u - barres); x += 10; }
  const w = Math.max(x + 4, 60);
  return `<svg class="palitos" viewBox="0 0 ${w} 64" style="width:${Math.min(w * 1.6, 340)}px">${out}</svg>`;
}

// ---- Étape « Palitos » ----
async function palitos(e) {
  let dejaLu = false;
  for (const q of e.questions) {
    vider();
    if (q.mode === "lire") {
      const zone = document.createElement("div"); zone.className = "zone-palitos"; zone.innerHTML = svgPalitos(q.n);
      const liste = document.createElement("div"); liste.className = "mots";
      const d = Math.floor(q.n / 10), u = q.n % 10;
      const opts = melange([q.n, u * 10 + d === q.n ? q.n + 1 : u * 10 + d, q.n + (d < 9 ? 10 : -10)]);
      const boutons = opts.map((o) => { const b = document.createElement("button"); b.className = "mot"; b.textContent = o; liste.append(b); return b; });
      scene.append(zone, liste);
      const g = garde(boutons);
      g.ouvrir(consigneSuite("¿Qué número es?", () => dire("¿Qué número es? Cada paquete tiene diez palitos."),
        () => dire("¿Qué número es?"), !dejaLu)); dejaLu = true;
      const bonne = boutons.find((b) => +b.textContent === q.n);
      let finie = false;
      await new Promise((fini) => boutons.forEach((b) => b.addEventListener("click", async () => {
        if (!g.peut() || finie) return;
        if (b === bonne) { finie = true; g.reponse(true); b.classList.add("bonne"); sonBien(); await dire(`¡Sí! ${du(q.n)}: ${q.n}.`); await attendre(300); fini(); }
        else { montrer(bonne); rate(e, "mates", "palitos"); g.reponse(false, dire(`Cuenta los paquetes: ${d} decenas. Y los palitos sueltos: ${u} unidades.`)); }
      })));
    } else {
      // Construire le nombre avec des paquets et des bâtonnets.
      let n = 0;
      const zone = document.createElement("div"); zone.className = "zone-palitos";
      const compte = document.createElement("p"); compte.className = "compte-palitos";
      const touches = document.createElement("div"); touches.className = "touches-palitos";
      const mk = (txt, v) => { const b = document.createElement("button"); b.className = "tp"; b.textContent = txt; b.addEventListener("click", () => maj(v)); touches.append(b); return b; };
      mk("+ paquete", 10); mk("+ palito", 1); mk("− paquete", -10); mk("− palito", -1);
      const listo = bouton("¡Listo!", "vert"); listo.style.marginTop = "auto";
      scene.append(zone, compte, touches, listo);
      function maj(v) { n = Math.max(0, Math.min(99, n + v)); sonTouche(); zone.innerHTML = n ? svgPalitos(n) : ""; compte.textContent = du(n).replace(" y ", " · "); }
      maj(0);
      consigne(`Haz el número ${q.n}`, () => dire(`Haz el número ${q.n} con paquetes de diez y palitos sueltos.`));
      for (;;) {
        await clic(listo);
        if (n === q.n) { sonBien(); await dire(`¡Perfecto! ${q.n}: ${du(q.n)}.`); break; }
        rate(e, "mates", "palitos");
        await dire(n < q.n ? `Te faltan. Tienes ${n}, queremos ${q.n}.` : `Te has pasado un poco. Tienes ${n}, queremos ${q.n}.`);
      }
    }
  }
}

// ---- Étape « Problema » : 5 temps, comme la ficha ----
async function problema(e) {
  for (const p of e.problemes) {
    await pbEscucha(p);
    await pbSubraya(p);
    await pbRazona(p);
    await pbOperacion(p);
    await pbColumnas(p);
    await pbSolucion(p);
  }
}

function texteProbleme(p, cliquable = false) {
  const t = document.createElement("p"); t.className = "probleme";
  p.segments.forEach(([txt, role]) => {
    const s = document.createElement("span");
    s.className = "seg"; s.textContent = txt; if (role) s.dataset.role = role;
    if (cliquable) { s.tabIndex = 0; s.setAttribute("role", "button"); s.style.cursor = "pointer"; }
    t.append(s);
  });
  return t;
}

async function pbEscucha(p) {
  vider();
  const t = texteProbleme(p);
  const suite = bouton("Siguiente"); suite.style.marginTop = "auto";
  scene.append(t, suite);
  const segs = [...t.children];
  const lire = async () => { for (const s of segs) { s.classList.add("lu"); await dire(s.textContent); s.classList.remove("lu"); } };
  consigne("Escucha el problema", lire);
  await clic(suite); sonTouche();
}

async function pbSubraya(p) {
  vider();
  const t = texteProbleme(p, true);
  scene.append(t);
  const datos = [...t.querySelectorAll('[data-role="d"]')], pregunta = t.querySelector('[data-role="q"]');
  await consigne("Toca los datos: se ponen rojos", () => dire("Toca los datos, los números del problema. Se ponen rojos."));
  let ratés = 0;
  await new Promise((fini) => [...t.children].forEach((s) => s.addEventListener("click", () => {
    if (s.dataset.role === "d" && !s.classList.contains("rouge")) {
      s.classList.add("rouge"); sonTouche();
      if (datos.every((d) => d.classList.contains("rouge"))) fini();
    } else if (s.dataset.role !== "d") {
      ratés++; dire("Busca los números.");
      if (ratés >= 2) datos.filter((d) => !d.classList.contains("rouge")).forEach((d) => { d.classList.remove("montre"); void d.offsetWidth; d.classList.add("montre"); });
    }
  })));
  sonBien();
  await consigne("Ahora toca la pregunta: se pone azul", () => dire("¡Muy bien! Ahora toca la pregunta. Se pone azul."));
  await new Promise((fini) => [...t.children].forEach((s) => s.addEventListener("click", () => {
    if (s === pregunta) { s.classList.add("bleu"); sonBien(); fini(); }
    else if (s.dataset.role !== "d") { dire("La pregunta termina con un signo de interrogación."); pregunta.classList.remove("montre"); void pregunta.offsetWidth; pregunta.classList.add("montre"); }
  })));
  await attendre(700);
}

// « tipo » : le type d'erreur noté dans le suivi (« total/diferencia », « sumar/restar »).
async function choixDeux(q, voix, a, b, bonneTxt, aide, tipo) {
  const qt = document.createElement("p"); qt.className = "question"; qt.textContent = q;
  const liste = document.createElement("div"); liste.className = "mots deux";
  const boutons = [a, b].map((o) => { const x = document.createElement("button"); x.className = "mot"; x.textContent = o; liste.append(x); return x; });
  scene.append(qt, liste);
  const g = garde(boutons);
  g.ouvrir(dire(voix));
  const bonne = boutons.find((x) => x.textContent === bonneTxt);
  let finie = false;
  await new Promise((fini) => boutons.forEach((x) => x.addEventListener("click", async () => {
    if (!g.peut() || finie) return;
    if (x === bonne) { finie = true; g.reponse(true); x.classList.add("bonne"); sonBien(); await attendre(500); fini(); }
    else { montrer(bonne); if (tipo) rate(null, "mates", tipo); g.reponse(false, dire(aide)); }
  })));
}

async function pbRazona(p) {
  vider();
  scene.append(texteProbleme(p));
  scene.querySelectorAll('[data-role="d"]').forEach((s) => s.classList.add("rouge"));
  scene.querySelector('[data-role="q"]').classList.add("bleu");
  const mas = p.op === "+";
  const aide = mas ? "Piensa: al final, ¿hay más o menos? Hay más: es el total." : "Piensa: al final, ¿hay más o menos? Hay menos: es la diferencia.";
  consigne("Razonamiento", () => dire("Razonamiento. Hay que calcular… ¿el total o la diferencia?"));
  await choixDeux("Hay que calcular…", "Hay que calcular… ¿el total, o la diferencia?", "el total", "la diferencia", mas ? "el total" : "la diferencia", aide, "total/diferencia");
  scene.querySelector(".question").remove(); scene.querySelector(".mots").remove();
  await choixDeux("Hay que…", "Hay que… ¿sumar o restar?", "sumar", "restar", mas ? "sumar" : "restar", mas ? "El total: hay que sumar." : "La diferencia: hay que restar.", "sumar/restar");
}

async function pbOperacion(p) {
  vider();
  scene.append(texteProbleme(p));
  scene.querySelectorAll('[data-role="d"]').forEach((s) => s.classList.add("rouge"));
  const bonne = p.op === "+" ? `${p.a} + ${p.b}` : `${p.a} − ${p.b}`;
  const autre = p.op === "+" ? `${p.a} − ${p.b}` : `${p.a} + ${p.b}`;
  const [x, y] = melange([bonne, autre]);
  consigne("Rodea la operación", () => dire("¿Qué operación resuelve el problema?"));
  await choixDeux("¿Qué operación es?", "¿Qué operación resuelve el problema?", x, y, bonne, p.op === "+" ? "Hay que sumar: el signo más." : "Hay que restar: el signo menos.", "sumar/restar");
}

// Calcul en colonnes : unités d'abord, puis dizaines.
async function pbColumnas(p) {
  vider();
  const s = p.op === "+" ? "+" : "−";
  const da = Math.floor(p.a / 10), ua = p.a % 10, db = Math.floor(p.b / 10), ub = p.b % 10;
  const ur = p.op === "+" ? ua + ub : ua - ub, dr = p.op === "+" ? da + db : da - db;
  const g = document.createElement("div"); g.className = "colonnes";
  g.innerHTML = `<span></span><span class="tete">D</span><span class="tete">U</span>
    <span></span><span>${da}</span><span>${ua}</span>
    <span class="signe">${s}</span><span>${db}</span><span>${ub}</span>
    <span></span><span class="res" id="resD"></span><span class="res" id="resU"></span>`;
  const aide = document.createElement("div"); aide.className = "aide-palitos";
  const pave = document.createElement("div"); pave.className = "pave";
  for (let i = 0; i <= 9; i++) { const b = document.createElement("button"); b.textContent = i; pave.append(b); }
  scene.append(g, aide, pave);
  const etapes = [
    { cel: "#resU", tipo: "unidades", bon: ur, voix: `Primero las unidades: ${ua} ${p.op === "+" ? "más" : "menos"} ${ub}.`, txt: "Primero las unidades", aide: () => svgPalitos(p.op === "+" ? ua + ub : ua, { barres: p.op === "+" ? 0 : ub }) },
    { cel: "#resD", tipo: "decenas", bon: dr, voix: `Ahora las decenas: ${da} ${p.op === "+" ? "más" : "menos"} ${db}.`, txt: "Ahora las decenas", aide: () => svgPalitos(p.op === "+" ? da + db : da, { barres: p.op === "+" ? 0 : db }) },
  ];
  for (const et of etapes) {
    const cel = g.querySelector(et.cel); cel.classList.add("suivant");
    const gp = garde([pave]);
    gp.ouvrir(consigne(et.txt, () => dire(et.voix)));
    let ratés = 0, finie = false;
    await new Promise((fini) => pave.querySelectorAll("button").forEach((b) => b.onclick = async () => {
      if (!gp.peut() || finie) return;
      if (+b.textContent === et.bon) { finie = true; gp.reponse(true); cel.textContent = et.bon; cel.classList.remove("suivant"); cel.classList.add("rempli"); aide.innerHTML = ""; sonBien(); await attendre(400); fini(); }
      else { ratés++; rate(null, "mates", et.tipo); aide.innerHTML = et.aide(); gp.reponse(false, dire(p.op === "+" ? "Cuenta todos los palitos." : "Cuenta los palitos que no están tachados.")); }
    }));
  }
  await dire(`${p.a} ${p.op === "+" ? "más" : "menos"} ${p.b}, igual a ${p.r}.`);
}

async function pbSolucion(p) {
  vider();
  scene.append(texteProbleme(p));
  const phrase = document.createElement("p"); phrase.className = "question"; phrase.innerHTML = `${p.sol} <span class="trou-sol">?</span> ${p.unite}.`;
  const liste = document.createElement("div"); liste.className = "mots";
  const faux = p.op === "+" ? Math.abs(p.a - p.b) : p.a + p.b;
  const boutons = melange([p.r, faux, p.r + 10]).map((o) => { const b = document.createElement("button"); b.className = "mot"; b.textContent = o; liste.append(b); return b; });
  scene.append(phrase, liste);
  const g = garde(boutons);
  g.ouvrir(consigne("Solución", () => dire(`Solución. ${p.sol}… ¿cuántos ${p.unite}?`)));
  const bonne = boutons.find((b) => +b.textContent === p.r);
  let finie = false;
  await new Promise((fini) => boutons.forEach((b) => b.addEventListener("click", async () => {
    if (!g.peut() || finie) return;
    if (b === bonne) {
      finie = true; g.reponse(true); b.classList.add("bonne"); phrase.querySelector(".trou-sol").textContent = p.r; sonBien(); await dire(`${p.sol} ${p.r} ${p.unite}.`); await attendre(400); fini(); }
    else { montrer(bonne); g.reponse(false, dire(`Mira la operación: el resultado es ${p.r}.`)); }
  })));
}

// ---------- Révision « Cálculo » (28 nov. 2026) : séries de calculs, sans retenue ----------
const MOT_OP = (op) => (op === "+" ? "más" : "menos");
const SIGNE_OP = (op) => (op === "+" ? "+" : "−");
// genre : « unites » (32 + 5), « dizaines » (40 + 30), « deux » (57 − 24). Jamais de retenue, jamais de résultat à 1 chiffre.
function calculSerie(genre) {
  const op = Math.random() < .5 ? "+" : "-";
  let a, b;
  if (genre === "unites") {
    const d = hasard(1, 8);
    if (op === "+") { const u = hasard(0, 7); a = d * 10 + u; b = hasard(1, 9 - u); }
    else { const u = hasard(2, 9); a = d * 10 + u; b = hasard(1, u); }
  } else if (genre === "dizaines") {
    if (op === "+") { const x = hasard(1, 8); a = x * 10; b = hasard(1, 9 - x) * 10; }
    else { const x = hasard(3, 9); a = x * 10; b = hasard(1, x - 1) * 10; }
  } else [a, b] = op === "+" ? nombresSuma() : nombresResta();
  return { op, a, b, r: op === "+" ? a + b : a - b };
}
const enMots = (c) => `${c.a} ${MOT_OP(c.op)} ${c.b}`;
function pointsSerie(n, i) {
  const p = document.createElement("div"); p.className = "points"; p.setAttribute("aria-hidden", "true");
  p.innerHTML = Array.from({ length: n }, (_, k) => `<i class="${k < i ? "fait" : k === i ? "ici" : ""}"></i>`).join("");
  return p;
}
function paveChiffres() {
  const pave = document.createElement("div"); pave.className = "pave";
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach((i) => { const b = document.createElement("button"); b.textContent = i; pave.append(b); });
  return pave;
}

// ---- Étape « Serie » : n calculs en ligne ; il tape les dizaines puis les unités. Une erreur montre les palitos. ----
async function serie(e) {
  const n = e.n || 4;
  for (let i = 0; i < n; i++) {
    const c = calculSerie(e.genre);
    vider();
    const ligne = document.createElement("div"); ligne.className = "calcul";
    ligne.innerHTML = `<span>${c.a}</span><span class="op">${SIGNE_OP(c.op)}</span><span>${c.b}</span><span>=</span><span class="cases-r"><span></span><span></span></span>`;
    const cells = [...ligne.querySelectorAll(".cases-r span")];
    const aide = document.createElement("div"); aide.className = "aide-palitos";
    const pave = paveChiffres();
    scene.append(pointsSerie(n, i), ligne, aide, pave);
    const chiffres = [Math.floor(c.r / 10), c.r % 10];
    const [da, ua, db, ub] = [Math.floor(c.a / 10), c.a % 10, Math.floor(c.b / 10), c.b % 10];
    const plus = c.op === "+";
    const aides = [
      { svg: () => svgPalitos(plus ? da + db : da, { barres: plus ? 0 : db }), voix: `Las decenas: ${da} ${MOT_OP(c.op)} ${db}.` },
      { svg: () => svgPalitos(plus ? ua + ub : ua, { barres: plus ? 0 : ub }), voix: `Las unidades: ${ua} ${MOT_OP(c.op)} ${ub}.` },
    ];
    const g = garde([pave]);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([[e.voz || e.consigne, "es-ES"], [enMots(c), "es-ES", .85]]), () => dire(enMots(c), "es-ES", .85), i === 0));
    let k = 0; cells[0].classList.add("suivant");
    await new Promise((fini) => pave.querySelectorAll("button").forEach((b) => b.onclick = async () => {
      if (!g.peut() || k >= 2) return;
      if (+b.textContent === chiffres[k]) {
        g.reponse(true); sonTouche();
        cells[k].textContent = b.textContent; cells[k].classList.remove("suivant"); cells[k].classList.add("rempli"); aide.innerHTML = "";
        k++;
        if (k < 2) cells[k].classList.add("suivant");
        else { sonBien(); await dire(`${enMots(c)}, igual a ${c.r}.`); await attendre(300); fini(); }
      } else {
        rate(e, "mates", e.genre || "calculo");
        aide.innerHTML = aides[k].svg();
        g.reponse(false, dire(aides[k].voix + (plus ? " Cuenta todos los palitos." : " Cuenta los palitos que no están tachados.")));
      }
    }));
  }
}

// ---- Étape « Signo » : ¿suma o resta ? Le mot-clé est souligné (entre *étoiles* dans le texte). ----
const PHRASES_SIGNE = [
  { t: "Dorian tenía 35 cromos. *Regala* 12 a su amigo. ¿Cuántos le quedan?", op: "-", pourquoi: "Regala: al final tiene menos. Es una resta." },
  { t: "En el autobús hay 24 niños. *Suben* 13 más. ¿Cuántos hay ahora?", op: "+", pourquoi: "Suben más niños: al final hay más. Es una suma." },
  { t: "Mamá compra 46 manzanas. Se *comen* 21. ¿Cuántas quedan?", op: "-", pourquoi: "Se comen manzanas: quedan menos. Es una resta." },
  { t: "Dorian tiene 32 canicas. Su abuela le *da* 15 más. ¿Cuántas tiene?", op: "+", pourquoi: "Le dan más canicas: al final tiene más. Es una suma." },
  { t: "En el árbol hay 58 pájaros. *Se van* 23. ¿Cuántos quedan?", op: "-", pourquoi: "Se van pájaros: quedan menos. Es una resta." },
  { t: "En la clase hay 12 niñas y 14 niños. ¿Cuántos hay *en total*?", op: "+", pourquoi: "En total: juntamos todo. Es una suma." },
  { t: "Pedro tenía 67 euros. *Gasta* 25. ¿Cuánto dinero le queda?", op: "-", pourquoi: "Gasta dinero: le queda menos. Es una resta." },
  { t: "En la granja hay 41 gallinas. *Llegan* 16 más. ¿Cuántas hay ahora?", op: "+", pourquoi: "Llegan más gallinas: al final hay más. Es una suma." },
];
async function signo(e) {
  const choix = [...melange(PHRASES_SIGNE.filter((x) => x.op === "+")).slice(0, 2), ...melange(PHRASES_SIGNE.filter((x) => x.op === "-")).slice(0, 2)];
  const liste = melange(choix).slice(0, e.n || 4);
  for (const [i, ph] of liste.entries()) {
    vider();
    const t = document.createElement("p"); t.className = "phrase"; t.innerHTML = ph.t.replace(/\*(.+?)\*/g, "<b>$1</b>");
    const zone = document.createElement("div"); zone.className = "signes";
    zone.innerHTML = `<button data-op="+" aria-label="Sumar">+<small>sumar</small></button><button data-op="-" aria-label="Restar">−<small>restar</small></button>`;
    const boutons = [...zone.children];
    scene.append(pointsSerie(liste.length, i), t, zone);
    const texte = ph.t.replace(/\*/g, "");
    const g = garde(boutons);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([["¿Suma o resta? Escucha.", "es-ES"], [texte, "es-ES", .85]]), () => dire(texte, "es-ES", .85), i === 0));
    const bonne = boutons.find((b) => b.dataset.op === ph.op);
    let finie = false;
    await new Promise((fini) => boutons.forEach((b) => b.addEventListener("click", async () => {
      if (!g.peut() || finie) return;
      if (b === bonne) { finie = true; g.reponse(true); b.classList.add("bonne"); sonBien(); await dire(ph.pourquoi); await attendre(300); fini(); }
      else { montrer(bonne); rate(e, "mates", "sumar/restar"); g.reponse(false, dire(ph.pourquoi)); }
    })));
  }
}

// ---- Étape « Verifica » : ¿es verdad? Un calcul déjà fait, juste ou faux (faux de 1 ou de 10, comme les erreurs de cahier). ----
async function verifica(e) {
  const n = e.n || 4;
  const vrais = melange(Array.from({ length: n }, (_, i) => i % 2 === 0));
  for (let i = 0; i < n; i++) {
    const c = calculSerie("deux");
    const vrai = vrais[i];
    let montre = c.r;
    if (!vrai) { const ecarts = [10, -10, 1, -1].filter((x) => c.r + x >= 10 && c.r + x <= 99); montre = c.r + choisir(ecarts); }
    vider();
    const eg = document.createElement("p"); eg.className = "egal";
    eg.innerHTML = `${c.a} ${SIGNE_OP(c.op)} ${c.b} = <span class="res-v">${montre}</span>`;
    const boutons = document.createElement("div"); boutons.className = "boutons";
    const si = bouton("Sí", "vert"); si.insertAdjacentHTML("afterbegin", ICONES.ok);
    const no = bouton("No", "clair"); no.insertAdjacentHTML("afterbegin", ICONES.croix);
    boutons.append(si, no);
    scene.append(pointsSerie(n, i), eg, boutons);
    const lu = `${enMots(c)}, igual a ${montre}`;
    const g = garde([si, no]);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([["¿Es verdad?", "es-ES"], [lu, "es-ES", .85]]), () => dire(lu, "es-ES", .85), i === 0));
    const bonne = vrai ? si : no;
    const corriger = () => { if (!vrai) { const r = eg.querySelector(".res-v"); r.textContent = c.r; r.classList.add("corrige"); } };
    let finie = false;
    await new Promise((fini) => [si, no].forEach((b) => b.addEventListener("click", async () => {
      if (!g.peut() || finie) return;
      if (b === bonne) { finie = true; g.reponse(true); sonBien(); corriger(); await dire(vrai ? `¡Sí! ${enMots(c)} es ${c.r}.` : `¡Bien visto! No es ${montre}: ${enMots(c)} es ${c.r}.`); await attendre(400); fini(); }
      else { montrer(bonne); rate(e, "mates", "verdad"); g.reponse(false, dire(vrai ? `Sí es verdad: ${enMots(c)} es ${c.r}.` : `Mira bien: ${enMots(c)} es ${c.r}, no ${montre}.`)); }
    })));
  }
}

// ---- Étape « Columnas » : n calculs posés (l'écran des problèmes : unités, puis dizaines). ----
async function columnas(e) {
  for (let i = 0; i < (e.n || 3); i++) await pbColumnas(calculSerie("deux"));
}

// ---- La leçon de maths (nouvelle à chaque ouverture) ----
(function () {
  const p1 = nouveauProbleme("-"), p2 = nouveauProbleme("+");
  const n1 = hasard(21, 89), n2 = hasard(21, 89);
  const sym = (p) => (p.op === "+" ? "+" : "−");
  LECONS["ma-problemas"] = {
    titre: "Mates · Problemas",
    court: "Mates",
    sujet: "Sumas y restas · palitos",
    langue: "es-ES",
    cromos: [],
    etapes: [
      { type: "palitos", questions: [{ mode: "lire", n: n1 }, { mode: "hacer", n: n2 }] },
      { type: "problema", problemes: [p1, p2] },
      { type: "papa", questions: [
        { q: `Pregunta a Dorian: en el problema de ${p1.unite}, ¿por qué hay que restar?`, r: "Porque al final hay menos." },
        { q: `¿Cuántas decenas y unidades tiene el ${p1.a}?`, r: du(p1.a) },
      ] },
      { type: "cuaderno", consigne: "Escribe en tu cuaderno", voz: "Copia las dos operaciones en tu cuaderno, en columnas, como en la ficha.",
        items: [p1, p2].map((p) => ({ nom: `${p.a} ${sym(p)} ${p.b} = ${p.r}` })) },
    ],
  };
})();

// ---- La révision « Cálculo » (nouvelle à chaque ouverture, sans examen : à cocher quand on veut) ----
(function () {
  const cahier = Array.from({ length: 4 }, (_, i) => calculSerie("deux")).map((c) => ({ texte: `${c.a} ${SIGNE_OP(c.op)} ${c.b} =`, nom: String(c.r) }));
  LECONS["ma-calculo"] = {
    titre: "Mates · Cálculo",
    court: "Mates · cálculo",
    sujet: "Sumas y restas sin llevar (repaso)",
    langue: "es-ES",
    cromos: [],
    etapes: [
      { type: "serie", genre: "unites", n: 4, consigne: "Calcula", voz: "Calcula. Solo cambian las unidades." },
      { type: "serie", genre: "dizaines", n: 4, consigne: "Calcula con decenas", voz: "Ahora con decenas: paquetes de diez." },
      { type: "serie", genre: "deux", n: 4, consigne: "Calcula", voz: "Ahora con números de dos cifras." },
      { type: "signo", n: 4, consigne: "¿Suma o resta?" },
      { type: "verifica", n: 4, consigne: "¿Es verdad?" },
      { type: "columnas", n: 2 },
      { type: "cuaderno", corrige: true, consigne: "En tu cuaderno", voz: "Copia estas cuatro operaciones en tu cuaderno, en columnas, y resuélvelas.", items: cahier },
    ],
  };
})();
