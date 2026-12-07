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
  } else if (genre === "cruza") {
    // Passer la dizaine (Ficha 5 : 32 − 5, 54 + 8) : un nombre à 2 chiffres ± un chiffre.
    if (op === "+") { const u = hasard(3, 9); a = hasard(1, 8) * 10 + u; b = hasard(11 - u, 9); }
    else { const u = hasard(1, 7); a = hasard(2, 9) * 10 + u; b = hasard(u + 1, 9); }
  } else if (genre === "decenas2") {
    // Ajouter ou enlever des dizaines entières (Ficha 6 : 36 + 40, 94 − 60).
    if (op === "+") { const d = hasard(1, 8); a = d * 10 + hasard(1, 9); b = hasard(1, 9 - d) * 10; }
    else { const d = hasard(3, 9); a = d * 10 + hasard(1, 9); b = hasard(1, d - 1) * 10; }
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
  let n = e.n || 4;
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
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
    const aides = e.genre === "cruza" ? [0, 1].map(() => pisteDizaine(c)) : [
      { svg: () => svgPalitos(plus ? da + db : da, { barres: plus ? 0 : db }), voix: `Las decenas: ${da} ${MOT_OP(c.op)} ${db}.` + (plus ? " Cuenta todos los palitos." : " Cuenta los palitos que no están tachados.") },
      { svg: () => svgPalitos(plus ? ua + ub : ua, { barres: plus ? 0 : ub }), voix: `Las unidades: ${ua} ${MOT_OP(c.op)} ${ub}.` + (plus ? " Cuenta todos los palitos." : " Cuenta los palitos que no están tachados.") },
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
        g.reponse(false, dire(aides[k].voix));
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
    if (rejouer()) liste.push(ph);
  }
}

// ---- Étape « Verifica » : ¿es verdad? Un calcul déjà fait, juste ou faux (faux de 1 ou de 10, comme les erreurs de cahier). ----
async function verifica(e) {
  let n = e.n || 4;
  const vrais = melange(Array.from({ length: n }, (_, i) => i % 2 === 0));
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const c = calculSerie(e.genre || "deux");
    const vrai = vrais[i] ?? Math.random() < .5;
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
    ajoutee: "2026-11-24", // date de publication : l'espace parent montre les nouveautés en premier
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
    ajoutee: "2026-11-28", // date de publication : l'espace parent montre les nouveautés en premier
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

// =====================================================================================================
// Révisions du 6 déc. 2026 (devoirs/2026-12-06-maths) : « Centenas » (Ficha 9, p. 36), « Cálculo mental »
// (Fichas 5 et 6) et « Líneas » (Geometría, Ficha 1). Révision libre, sans examen.
// =====================================================================================================
const nouv = (tag, cls, html = "") => { const x = document.createElement(tag); x.className = cls; x.innerHTML = html; return x; };

// ---- Les nombres en lettres (0 à 999), comme dans ses fichas ----
const UNI_ES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
  "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis",
  "veintisiete", "veintiocho", "veintinueve"];
const DIZ_ES = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
const CEN_ES = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
function enLetras(n) {
  if (n === 100) return "cien";
  const c = Math.floor(n / 100), r = n % 100;
  const fin = r < 30 ? UNI_ES[r] : DIZ_ES[Math.floor(r / 10)] + (r % 10 ? " y " + UNI_ES[r % 10] : "");
  return c ? CEN_ES[c] + (r ? " " + fin : "") : fin;
}
const cifras3 = (n) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
const pluriel = (k, un, plusieurs) => `${k} ${k === 1 ? un : plusieurs}`;
const cduVoix = (n) => { const [c, d, u] = cifras3(n); return `${pluriel(c, "centena", "centenas")}, ${pluriel(d, "decena", "decenas")} y ${pluriel(u, "unidad", "unidades")}`; };
// « 5 C + 8 D + 7 U » lu à voix haute : « 5 centenas más 8 decenas más 7 unidades ».
const voixForme = (t) => t.replace(/(\d+) ([CDU])\b/g, (m, k, l) => pluriel(+k, ...{ C: ["centena", "centenas"], D: ["decena", "decenas"], U: ["unidad", "unidades"] }[l])).replace(/\+/g, "más");
// Un nombre de la fiche : entre 201 et 599, avec des dizaines et des unités différentes (pour que les pièges aient un sens).
function nombre3(min = 201, max = 599) { for (;;) { const n = hasard(min, max); const [, d, u] = cifras3(n); if (d !== u && d && u) return n; } }
// Des nombres qui ressemblent à n : chiffres inversés d'abord (son erreur), puis ±10, ±1.
function parecidos(n, k) {
  const [c, d, u] = cifras3(n);
  const tous = [...new Set([c * 100 + u * 10 + d, n + 10, n - 10, n + 1, n - 1, n + 100, n - 100])].filter((x) => x !== n && x >= 100 && x <= 999);
  return [tous[0], ...melange(tous.slice(1))].slice(0, k);
}

// ---- Dessin : paquets de 100 (ruban vert), de 10 (ruban rouge) et palitos, comme dans la Ficha 9 ----
function svgCentenas(n) {
  const [c, d, u] = cifras3(n);
  const T = 'stroke="#1E2A44" stroke-linejoin="round"';
  let x = 4, out = "";
  for (let i = 0; i < c; i++) {
    out += `<rect x="${x}" y="4" width="40" height="62" rx="12" fill="#F7A845" ${T} stroke-width="2"/>`;
    for (let k = 1; k < 8; k++) out += `<path d="M${x + k * 5} 8v54" stroke="#D9822A" stroke-width="1.2"/>`;
    out += `<path d="M${x} 38q20 -10 40 0v7q-20 -10 -40 0z" fill="#2E9E57" ${T} stroke-width="1.6"/>`;
    x += 48;
  }
  for (let i = 0; i < d; i++) {
    out += `<rect x="${x}" y="8" width="12" height="58" rx="3" fill="#F7A845" ${T} stroke-width="1.6"/><path d="M${x + 4} 10v54M${x + 8} 10v54" stroke="#D9822A" stroke-width="1"/><rect x="${x - 1}" y="34" width="14" height="5" fill="#E0453F" ${T} stroke-width="1.2"/>`;
    x += 16;
  }
  for (let i = 0; i < u; i++) { out += `<rect x="${x}" y="8" width="5" height="58" rx="2" fill="#F7A845" ${T} stroke-width="1.4"/>`; x += 9; }
  return `<svg viewBox="0 0 ${x + 4} 70" role="img" aria-label="${n}">${out}</svg>`;
}

// Choix parmi des tuiles-nombres : renvoie la promesse « fini » (bonne réponse trouvée).
function choixNombres(boutons, bonne, { g, juste, faux }) {
  let finie = false;
  return new Promise((fini) => boutons.forEach((b) => b.addEventListener("click", async () => {
    if (!g.peut() || finie) return;
    if (b === bonne) { finie = true; g.reponse(true); b.classList.add("bonne"); sonBien(); await juste(); await attendre(400); fini(); }
    else { montrer(bonne); g.reponse(false, faux(b)); }
  })));
}
const tuilesNombres = (valeurs, cls = "grille3") => {
  const zone = nouv("div", cls);
  const boutons = valeurs.map((v) => { const b = nouv("button", "carreau nb choix", v); b.dataset.v = v; zone.append(b); return b; });
  return [zone, boutons];
};

// ---- Étape « Centena » : découvrir un nombre (paquets, C / D / U, en lettres) ----
async function mCentena(e) {
  const nums = Array.from({ length: e.n || 2 }, () => nombre3());
  for (const [i, n] of nums.entries()) {
    vider();
    const [c, d, u] = cifras3(n);
    const dessin = nouv("div", "dessin", svgCentenas(n));
    const gros = nouv("button", "gros-nb", n);
    const tab = nouv("div", "cdu", ["C", "D", "U"].map((t, k) => `<div><b>${t}</b><span class="rempli">${[c, d, u][k]}</span></div>`).join(""));
    const mots = nouv("p", "lettres-nb", enLetras(n));
    const suite = bouton("Siguiente"); suite.classList.add("attente", "bas");
    scene.append(dessin, gros, tab, mots, suite);
    const lu = `${enLetras(n)}. ${cduVoix(n)}.`;
    gros.onclick = () => { speechSynthesis.cancel(); dire(enLetras(n), "es-ES", .8); };
    await consigneSuite(e.consigne, () => direSuite([[e.voz || e.consigne, "es-ES"], [lu, "es-ES", .85]]), () => dire(lu, "es-ES", .85), i === 0);
    await attendre(600 * LENT);
    suite.classList.remove("attente");
    await clic(suite); sonTouche();
  }
}

// ---- Étape « Cuenta » : compter les paquets et toucher le bon nombre ----
async function mCuenta(e) {
  let n = e.n || 3;
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const v = nombre3();
    vider();
    const [zone, boutons] = tuilesNombres(melange([v, ...parecidos(v, 2)]));
    scene.append(pointsSerie(n, i), nouv("div", "dessin", svgCentenas(v)), zone);
    const g = garde(boutons);
    g.ouvrir(consigneSuite(e.consigne, () => dire("¿Qué número es? Cuenta los paquetes de cien, los paquetes de diez y los palitos sueltos."), () => dire(e.consigne), i === 0));
    await choixNombres(boutons, boutons.find((b) => +b.dataset.v === v), { g,
      juste: () => dire(`${enLetras(v)}: ${cduVoix(v)}.`, "es-ES", .85),
      faux: () => { rate(e, "mates", "contar centenas"); return dire(`Cuenta otra vez: ${cduVoix(v)}. Es el ${enLetras(v)}.`, "es-ES", .85); } });
  }
}

// ---- Étape « CDU » : taper les centaines, les dizaines puis les unités d'un nombre ----
async function mCdu(e) {
  let n = e.n || 3;
  const NOMS = ["centenas", "decenas", "unidades"], OU = ["La primera cifra", "La cifra del medio", "La última cifra"];
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const v = nombre3();
    const ch = cifras3(v);
    vider();
    const gros = nouv("p", "gros-nb", String(v).split("").map((x) => `<span>${x}</span>`).join(""));
    const tab = nouv("div", "cdu", ["C", "D", "U"].map((t) => `<div><b>${t}</b><span></span></div>`).join(""));
    const cells = [...tab.querySelectorAll("span")], chiffres = [...gros.children];
    const pave = paveChiffres();
    scene.append(pointsSerie(n, i), gros, tab, pave);
    const g = garde([pave]);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([["Escribe las centenas, las decenas y las unidades del número", "es-ES"], [String(v), "es-ES", .85]]), () => dire(String(v), "es-ES", .85), i === 0));
    let k = 0; cells[0].classList.add("suivant");
    await new Promise((fini) => pave.querySelectorAll("button").forEach((b) => b.onclick = async () => {
      if (!g.peut() || k >= 3) return;
      chiffres.forEach((c) => c.classList.remove("vise"));
      if (+b.textContent === ch[k]) {
        g.reponse(true); sonTouche();
        cells[k].textContent = ch[k]; cells[k].classList.remove("suivant"); cells[k].classList.add("rempli");
        k++;
        if (k < 3) cells[k].classList.add("suivant");
        else { sonBien(); await dire(`${v}: ${cduVoix(v)}.`, "es-ES", .85); await attendre(300); fini(); }
      } else {
        rate(e, "mates", "centenas, decenas, unidades");
        chiffres[k].classList.add("vise");
        g.reponse(false, dire(`${OU[k]} son las ${NOMS[k]}: ${ch[k]}.`));
      }
    }));
  }
}

// ---- Étape « Mayor » : ¿cuál es mayor? / ¿cuál es menor? (Ficha 9, ejercicio 3) ----
function pourquoiMayor(a, b) {
  const [x, y] = [cifras3(a), cifras3(b)];
  const k = x.findIndex((v, i) => v !== y[i]);
  const nom = ["centenas", "decenas", "unidades"][k];
  return `${k ? `Las ${["centenas", "decenas"].slice(0, k).join(" y las ")} son iguales. ` : ""}Mira las ${nom}: ${Math.max(x[k], y[k])} es más que ${Math.min(x[k], y[k])}.`;
}
async function mMayor(e) {
  let n = e.n || 4;
  const sens = melange(Array.from({ length: n }, (_, i) => i % 2 === 0));
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const a = nombre3();
    const [c, d, u] = cifras3(a);
    const b = choisir([c * 100 + u * 10 + d, a + choisir([10, -10, 20, -20]), (c === 5 ? c - 1 : c + 1) * 100 + d * 10 + u].filter((x) => x !== a && x >= 100 && x <= 999));
    const mayor = sens[i] ?? Math.random() < .5, bon = mayor ? Math.max(a, b) : Math.min(a, b);
    vider();
    const [zone, boutons] = tuilesNombres(melange([a, b]), "grille2 duo");
    const q = mayor ? "¿Cuál es mayor?" : "¿Cuál es menor?";
    scene.append(pointsSerie(n, i), zone, nouv("p", "note", "Mira primero las centenas, luego las decenas."));
    const g = garde(boutons);
    $("texte").textContent = q;
    redire = () => dire(`${q} ${a} o ${b}.`, "es-ES", .9);
    g.ouvrir(i === 0 ? direSuite([[q, "es-ES"], [`${a} o ${b}.`, "es-ES", .85]]) : dire(`${q} ${a} o ${b}.`, "es-ES", .9));
    const autre = bon === a ? b : a;
    await choixNombres(boutons, boutons.find((x) => +x.dataset.v === bon), { g,
      juste: () => dire(`¡Sí! ${bon} es ${mayor ? "mayor" : "menor"} que ${autre}.`, "es-ES", .9),
      faux: () => { rate(e, "mates", "mayor o menor"); return dire(`${pourquoiMayor(a, b)} ${bon} es ${mayor ? "mayor" : "menor"}.`, "es-ES", .9); } });
  }
}

// ---- Étape « Mismo » : ¿es el mismo número? (p. 36, ejercicio 5 « ¡Repasa! ») ----
function formesDe(n) {
  const [c, d, u] = cifras3(n);
  const justes = [`${c} C + ${d} D + ${u} U`, `${c * 100} + ${d * 10 + u}`, `${c * 100} + ${d * 10} + ${u}`, `${c - 1} C + ${d + 10} D + ${u} U`, `${c} C + ${d - 1} D + ${u + 10} U`]
    .map((t) => ({ t, v: n }));
  const fausses = [
    { t: `${c} C + ${u} D + ${d} U`, v: c * 100 + u * 10 + d },
    { t: `${c * 100} + ${u * 10 + d}`, v: c * 100 + u * 10 + d },
    { t: `${(c - 1) * 100} + ${d * 10 + u}`, v: n - 100 },
    { t: `${c} C + ${d + 1} D + ${u} U`, v: n + 10 },
  ];
  return { justes, fausses };
}
async function mMismo(e) {
  let n = e.n || 4;
  const vrais = melange(Array.from({ length: n }, (_, i) => i % 2 === 0));
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const v = nombre3(), vrai = vrais[i] ?? Math.random() < .5;
    const f = choisir(formesDe(v)[vrai ? "justes" : "fausses"]);
    vider();
    const boutons = nouv("div", "boutons");
    const si = bouton("Sí", "vert"); si.insertAdjacentHTML("afterbegin", ICONES.ok);
    const no = bouton("No", "clair"); no.insertAdjacentHTML("afterbegin", ICONES.croix);
    boutons.append(si, no);
    const carte = nouv("p", "egal-x", f.t);
    scene.append(pointsSerie(n, i), nouv("p", "gros-nb", v), carte, boutons);
    const lu = `${v}. ¿Es lo mismo que ${voixForme(f.t)}?`;
    const g = garde([si, no]);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([["¿Es el mismo número?", "es-ES"], [lu, "es-ES", .85]]), () => dire(lu, "es-ES", .85), i === 0));
    const explique = vrai ? `Sí: ${voixForme(f.t)} es ${v}.` : `No: ${voixForme(f.t)} es ${f.v}, no ${v}.`;
    const bonne = vrai ? si : no;
    let finie = false;
    await new Promise((fini) => [si, no].forEach((b) => b.addEventListener("click", async () => {
      if (!g.peut() || finie) return;
      if (b === bonne) { finie = true; g.reponse(true); sonBien(); carte.insertAdjacentHTML("beforeend", `<small>= ${f.v}</small>`); await dire(explique, "es-ES", .85); await attendre(400); fini(); }
      else { montrer(bonne); rate(e, "mates", "mismo número"); g.reponse(false, dire(explique, "es-ES", .85)); }
    })));
  }
}

// ---- Étape « Oye » : la voix dit un nombre en lettres, il touche le bon ----
async function mOye(e) {
  let n = e.n || 4;
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const v = nombre3();
    vider();
    const otra = bouton("Otra vez", "clair"); otra.insertAdjacentHTML("afterbegin", ICONES.hautparleur); otra.classList.add("otra");
    const [zone, boutons] = tuilesNombres(melange([v, ...parecidos(v, 3)]), "grille2");
    scene.append(pointsSerie(n, i), otra, zone);
    otra.onclick = () => { speechSynthesis.cancel(); dire(enLetras(v), "es-ES", .75); };
    const g = garde(boutons);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([["Escucha el número y tócalo.", "es-ES"], [enLetras(v), "es-ES", .75]]), () => dire(enLetras(v), "es-ES", .75), i === 0));
    await choixNombres(boutons, boutons.find((b) => +b.dataset.v === v), { g,
      juste: () => dire(enLetras(v), "es-ES", .8),
      faux: () => { rate(e, "mates", "oír números"); return dire(`Es el ${enLetras(v)}.`, "es-ES", .8); } });
  }
}

// ---- Cálculo mental : la piste « pasar por la decena » (32 − 5 → 30 → 27) ----
function pisteDizaine(c) {
  const u = c.a % 10;
  const x = c.op === "+" ? 10 - u : u, dz = c.op === "+" ? c.a + x : c.a - x, reste = c.b - x, s = SIGNE_OP(c.op);
  return {
    svg: () => `<p class="pista">${c.a} ${s} ${x} → <b>${dz}</b><br>${dz} ${s} ${reste} → ?</p>`,
    voix: `Primero ${c.op === "+" ? "sube" : "baja"} hasta ${dz}: ${c.a} ${MOT_OP(c.op)} ${x}. Luego, ${dz} ${MOT_OP(c.op)} ${reste}.`,
  };
}

// ---- Étape « Tabla » : ±8 et ±9 avec la tabla numérica (Ficha 5) ----
function calculTabla() {
  for (;;) {
    const plus = Math.random() < .5, b = choisir([8, 9]), a = hasard(21, 79), u = a % 10;
    const ok = plus ? u >= (b === 8 ? 3 : 2) : u >= 1 && u <= 8;
    if (ok) return { op: plus ? "+" : "-", a, b, r: plus ? a + b : a - b };
  }
}
async function mTabla(e) {
  let n = e.n || 4;
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const c = calculTabla(), plus = c.op === "+", pas = plus ? c.a + 10 : c.a - 10, k = 10 - c.b;
    const regle = `${plus ? "Baja" : "Sube"} una casilla y ${plus ? "retrocede" : "avanza"} ${k === 2 ? "dos" : "una"}`;
    const debut = Math.min(61, Math.max(1, Math.floor((Math.min(c.a, c.r) - 1) / 10) * 10 + 1 - (Math.max(c.a, c.r) > 70 ? 10 : 0)));
    vider();
    const tabla = nouv("div", "tabla");
    const cases = Array.from({ length: 40 }, (_, j) => { const b = nouv("button", "", debut + j); b.dataset.v = debut + j; if (debut + j === c.a) b.classList.add("dep"); tabla.append(b); return b; });
    const ligne = nouv("p", "calcul", `<span>${c.a}</span><span class="op">${SIGNE_OP(c.op)}</span><span>${c.b}</span><span>=</span><span class="cases-r"><span class="suivant"></span></span>`);
    scene.append(pointsSerie(n, i), tabla, ligne, nouv("p", "note", "Toca la casilla del resultado."));
    const lu = `${enMots(c)}. ${regle}.`;
    const g = garde(cases);
    $("texte").textContent = `${c.a} ${SIGNE_OP(c.op)} ${c.b}: ${plus ? "baja" : "sube"} y ${plus ? "retrocede" : "avanza"} ${k}`;
    redire = () => dire(lu, "es-ES", .85);
    g.ouvrir(i === 0 ? direSuite([["Calcula con la tabla de números.", "es-ES"], [lu, "es-ES", .85]]) : dire(lu, "es-ES", .85));
    const bonne = cases.find((b) => +b.dataset.v === c.r);
    let finie = false;
    await new Promise((fini) => cases.forEach((b) => b.addEventListener("click", async () => {
      if (!g.peut() || finie) return;
      if (b === bonne) {
        finie = true; g.reponse(true); b.classList.add("bonne"); sonBien();
        const r = ligne.querySelector(".cases-r span"); r.textContent = c.r; r.className = "rempli";
        await dire(`${enMots(c)}, igual a ${c.r}.`, "es-ES", .9); await attendre(400); fini();
      } else {
        rate(e, "mates", "tabla numérica");
        cases.find((x) => +x.dataset.v === pas).classList.add("pas");
        montrer(bonne);
        g.reponse(false, dire(`${plus ? "Baja" : "Sube"} una casilla: ${pas}. ${plus ? "Retrocede" : "Avanza"} ${k === 2 ? "dos" : "una"}: ${c.r}.`, "es-ES", .85));
      }
    })));
  }
}

// ---- Étape « Operacion » : ¿qué hay que hacer? De 63 à 55, c'est − 8 (Ficha 5, ejercicio 2) ----
async function mOperacion(e) {
  let n = e.n || 4;
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    const plus = Math.random() < .5, b = choisir([8, 9]), a = plus ? hasard(21, 89 - b) : hasard(21 + b, 95), r = plus ? a + b : a - b;
    const s = (p, x) => `${p ? "+" : "−"} ${x}`;
    const bonneT = s(plus, b), options = melange([bonneT, s(!plus, b), s(plus, b === 8 ? 9 : 8)]);
    vider();
    const chaine = nouv("div", "crayons", `<span class="c">${a}</span>→<span class="q">?</span>→<span class="c">${r}</span>`);
    const [zone, boutons] = tuilesNombres(options);
    scene.append(pointsSerie(n, i), chaine, zone);
    const lu = `De ${a} a ${r}.`;
    const g = garde(boutons);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([["¿Qué hay que hacer para ir de un número al otro?", "es-ES"], [lu, "es-ES", .85]]), () => dire(lu, "es-ES", .85), i === 0));
    const explique = `De ${a} a ${r} ${plus ? "sube: es una suma" : "baja: es una resta"}. ${a} ${plus ? "más" : "menos"} ${b} es ${r}.`;
    await choixNombres(boutons, boutons.find((x) => x.dataset.v === bonneT), { g,
      juste: () => { chaine.querySelector(".q").textContent = bonneT; return dire(explique, "es-ES", .9); },
      faux: () => { rate(e, "mates", "qué operación"); return dire(explique, "es-ES", .9); } });
  }
}

// ---- Étape « Cien » : ¿cuánto falta para 100? D'abord jusqu'à la dizaine, puis jusqu'à 100 (Ficha 6) ----
async function mCien(e) {
  let n = e.n || 3;
  for (let i = 0; i < n; n += rejouer() ? 1 : 0, i++) { // une question ratée revient (moteur.js, « Rejeu »)
    let a; do a = hasard(11, 89); while (a % 10 === 0);
    const x = 10 - (a % 10), dz = a + x, y = 100 - dz, tot = 100 - a;
    vider();
    const fl = `<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M2 6h34l-5-4m5 4-5 4" fill="none" stroke="#2457C9" stroke-width="2.5"/></svg>`;
    const saut = nouv("div", "saut", `<span>${a}</span><span class="bond">+<i></i>${fl}</span><span>${dz}</span><span class="bond">+<i></i><i></i>${fl}</span><span>100</span>`);
    const faltan = nouv("p", "faltan", `Faltan <span class="cases-r"><span></span><span></span></span>`);
    faltan.style.visibility = "hidden";
    const pave = paveChiffres();
    scene.append(pointsSerie(n, i), saut, faltan, pave);
    const cells = [...saut.querySelectorAll("i"), ...faltan.querySelectorAll(".cases-r span")];
    const chiffres = [x, Math.floor(y / 10), 0, Math.floor(tot / 10), tot % 10], phase = [0, 1, 1, 2, 2];
    const TXT = [`De ${a} a ${dz}`, `De ${dz} a 100`, `Faltan ${x} + ${y}`];
    const VOIX = [`¿Cuánto falta de ${a} a ${dz}?`, `¿Y de ${dz} a 100?`, `Ahora suma: ${x} más ${y}. ¿Cuánto falta de ${a} a 100?`];
    const AIDE = [`Cuenta: ${Array.from({ length: x }, (_, j) => a + j + 1).join(", ")}. Son ${x}.`, `Cuenta de diez en diez: ${Array.from({ length: y / 10 }, (_, j) => dz + 10 * (j + 1)).join(", ")}. Son ${y}.`, `${x} más ${y} es ${tot}.`];
    const g = garde([pave]);
    const dirPhase = (p, premiere) => { $("texte").textContent = TXT[p]; redire = () => direSuite([["¿Cuánto falta para llegar a 100?", "es-ES"], [VOIX[p], "es-ES", .85]]); return premiere ? redire() : dire(VOIX[p], "es-ES", .85); };
    g.ouvrir(dirPhase(0, i === 0));
    let k = 0; cells[0].classList.add("suivant");
    await new Promise((fini) => pave.querySelectorAll("button").forEach((b) => b.onclick = async () => {
      if (!g.peut() || k >= 5) return;
      if (+b.textContent === chiffres[k]) {
        g.reponse(true); sonTouche();
        cells[k].textContent = chiffres[k]; cells[k].classList.remove("suivant"); cells[k].classList.add("rempli");
        k++;
        if (k === 5) { sonBien(); await dire(`Para llegar de ${a} a 100 faltan ${tot}.`, "es-ES", .85); await attendre(400); fini(); return; }
        cells[k].classList.add("suivant");
        if (phase[k] !== phase[k - 1]) { if (phase[k] === 2) faltan.style.visibility = ""; sonBien(); dirPhase(phase[k], false); }
      } else {
        rate(e, "mates", "complementos a 100");
        g.reponse(false, dire(AIDE[phase[k]], "es-ES", .85));
      }
    }));
  }
}

// ---- Étape « Clasifica » : une image, deux gros boutons (abierta / cerrada, circunferencia / círculo) ----
async function mClasifica(e) {
  const liste = melange(e.items).slice(0, e.n || 4);
  for (const [i, it] of liste.entries()) {
    vider();
    const dessin = nouv("div", "dessin grand-dessin", DESSINS[it.img]);
    const nom = it.nom ? nouv("p", "lettres-nb", it.nom) : null;
    const boutons = nouv("div", "boutons");
    const bs = e.choix.map((t, k) => { const b = nouv("button", "gros clair", t); b.dataset.k = k; boutons.append(b); return b; });
    scene.append(...[pointsSerie(liste.length, i), dessin, nom, boutons].filter(Boolean));
    const lu = it.nom ? `${it.nom}.` : "";
    const g = garde(bs);
    g.ouvrir(consigneSuite(e.consigne, () => direSuite([[e.voz || e.consigne, "es-ES"], [lu, "es-ES", .9]]), () => (lu ? dire(lu, "es-ES", .9) : dire(e.consigne)), i === 0));
    const bonne = bs[it.bonne];
    let finie = false;
    await new Promise((fini) => bs.forEach((b) => b.addEventListener("click", async () => {
      if (!g.peut() || finie) return;
      if (b === bonne) { finie = true; g.reponse(true); b.classList.remove("clair"); b.classList.add("vert"); sonBien(); await dire(it.pourquoi); await attendre(400); fini(); }
      else { montrer(bonne); rate(e, "mates", e.clave || "clasificar"); g.reponse(false, dire(it.pourquoi)); }
    })));
    if (rejouer()) liste.push(it);
  }
}

// ---- Étape « Interior » : toucher l'intérieur (ou l'extérieur) d'une ligne fermée (Geometría, ejercicio 2) ----
const FORMES = {
  L: "M16 10h42v26h28v36H16z",
  triangle: "M50 8 88 72H12z",
  gota: "M50 6C62 30 74 42 74 54a24 24 0 0 1-48 0c0-12 12-24 24-48z",
  nube: "M26 62a14 14 0 0 1 0-28 18 18 0 0 1 32-12 16 16 0 0 1 20 14 13 13 0 0 1-2 26z",
};
async function mInterior(e) {
  const file = [...e.questions];
  for (const [i, q] of file.entries()) {
    vider();
    const coul = choisir(["#E0453F", "#2457C9", "#8A4FC9", "#2E9E57"]);
    const zone = nouv("div", "dessin interieur", `<svg viewBox="0 0 100 80"><rect class="ext" x="0" y="0" width="100" height="80" rx="8" fill="#fff"/><path class="int" d="${FORMES[q.forme]}" fill="#fff" stroke="${coul}" stroke-width="5" stroke-linejoin="round"/></svg>`);
    const note = nouv("p", "note", "El interior está dentro de la línea cerrada. Fuera está el exterior.");
    scene.append(pointsSerie(file.length, i), zone, note);
    const ext = zone.querySelector(".ext"), int = zone.querySelector(".int");
    const cible = q.cible === "exterior" ? ext : int;
    const texte = q.cible === "exterior" ? "Toca el exterior" : "Toca el interior";
    const g = garde([zone]);
    g.ouvrir(consigneSuite(texte, () => dire(q.cible === "exterior" ? "Toca el exterior: fuera de la línea." : "Toca el interior: dentro de la línea."), () => dire(texte), i === 0));
    $("texte").textContent = texte;
    let finie = false;
    await new Promise((fini) => [ext, int].forEach((x) => x.addEventListener("click", async () => {
      if (!g.peut() || finie) return;
      if (x === cible) {
        finie = true; g.reponse(true); sonBien();
        x.setAttribute("fill", q.cible === "exterior" ? "#FFE9A8" : coul + "55");
        await dire(q.cible === "exterior" ? "¡Sí! Eso es el exterior." : "¡Sí! Eso es el interior."); await attendre(500); fini();
      } else {
        rate(e, "mates", "interior y exterior");
        cible.animate([{ fill: "#fff" }, { fill: "#FFE9A8" }, { fill: "#fff" }], { duration: 1200, iterations: 2 });
        g.reponse(false, dire(q.cible === "exterior" ? "Eso está dentro: es el interior. El exterior está fuera." : "Eso está fuera: es el exterior. El interior está dentro."));
      }
    })));
    if (rejouer()) file.push(q);
  }
}

// ---- Les trois révisions (nombres nouveaux à chaque ouverture, sans examen) ----
(function () {
  const ecrire = [nombre3(201, 299), nombre3(301, 499), nombre3(501, 599)]; // (pas de melange() ici : papas.html ne charge pas commun.js)
  LECONS["ma-centenas"] = {
    titre: "Mates · Centenas",
    ajoutee: "2026-12-06", // date de publication : l'espace parent montre les nouveautés en premier
    court: "Mates · centenas",
    sujet: "Números hasta el 599 (repaso)",
    langue: "es-ES",
    cromos: [],
    etapes: [
      { type: "centena", n: 2, consigne: "Mira el número", voz: "Mira: paquetes de cien, paquetes de diez y palitos sueltos." },
      { type: "cuenta", n: 3, consigne: "¿Qué número es?" },
      { type: "cdu", n: 3, consigne: "Centenas, decenas y unidades" },
      { type: "mayor", n: 4 },
      { type: "mismo", n: 4, consigne: "¿Es el mismo número?" },
      { type: "oye", n: 4, consigne: "Escucha y toca" },
      { type: "cuaderno", corrige: true, consigne: "En tu cuaderno", note: "Escribe cada número en letras.",
        voz: "Escribe estos tres números en letras en tu cuaderno.", items: ecrire.map((v) => ({ texte: String(v), nom: enLetras(v) })) },
    ],
  };
})();
(function () {
  const t = calculTabla(), c1 = calculSerie("cruza"), c2 = calculSerie("decenas2");
  let a; do a = hasard(11, 89); while (a % 10 === 0);
  const ops = [t, c1, c2].map((c) => ({ texte: `${c.a} ${SIGNE_OP(c.op)} ${c.b} =`, nom: String(c.r) }));
  LECONS["ma-mental"] = {
    titre: "Mates · Cálculo mental",
    ajoutee: "2026-12-06", // date de publication : l'espace parent montre les nouveautés en premier
    court: "Mates · mental",
    sujet: "Pasar la decena, decenas, llegar a 100 (repaso)",
    langue: "es-ES",
    cromos: [],
    etapes: [
      { type: "tabla", n: 4 },
      { type: "serie", genre: "cruza", n: 4, consigne: "Calcula", voz: "Calcula. Cuidado: pasas a otra decena." },
      { type: "serie", genre: "decenas2", n: 4, consigne: "Calcula con decenas", voz: "Ahora solo cambian las decenas." },
      { type: "operacion", n: 4, consigne: "¿Qué hay que hacer?" },
      { type: "cien", n: 3 },
      { type: "verifica", genre: "cruza", n: 4, consigne: "¿Es verdad?" },
      { type: "cuaderno", corrige: true, consigne: "En tu cuaderno", note: "Calcula de cabeza y escribe el resultado.",
        voz: "Copia estas operaciones en tu cuaderno y escribe el resultado.", items: [...ops, { texte: `${a} + ? = 100`, nom: String(100 - a) }] },
    ],
  };
})();
LECONS["ma-lineas"] = {
  titre: "Mates · Líneas",
  ajoutee: "2026-12-06", // date de publication : l'espace parent montre les nouveautés en premier
  court: "Mates · líneas",
  sujet: "Tipos de líneas, circunferencia y círculo (repaso)",
  langue: "es-ES",
  cromos: [],
  etapes: [
    { type: "descubre", consigne: "Mira y escucha", items: [
      { img: "l-recta", nom: "línea recta", es: "derecha, como con la regla", voz: "línea recta" },
      { img: "l-curva", nom: "línea curva abierta", es: "se dobla y tiene dos puntas", voz: "línea curva abierta" },
      { img: "l-curva-cerrada", nom: "línea curva cerrada", es: "se dobla y no tiene puntas", voz: "línea curva cerrada" },
      { img: "l-poli", nom: "línea poligonal abierta", es: "trozos rectos y dos puntas", voz: "línea poligonal abierta" },
      { img: "l-poli-cerrada", nom: "línea poligonal cerrada", es: "trozos rectos, sin puntas", voz: "línea poligonal cerrada" },
    ] },
    { type: "toca", n: 4, consigne: "Toca la línea", items: [
      { img: "l-recta", voz: "línea recta" }, { img: "l-curva", voz: "línea curva abierta" }, { img: "l-curva-cerrada", voz: "línea curva cerrada" },
      { img: "l-poli", voz: "línea poligonal abierta" }, { img: "l-poli-cerrada", voz: "línea poligonal cerrada" },
    ] },
    { type: "clasifica", n: 4, consigne: "¿Abierta o cerrada?", clave: "abierta o cerrada", choix: ["Abierta", "Cerrada"], items: [
      { img: "l-curva", bonne: 0, pourquoi: "Tiene dos puntas: es abierta." },
      { img: "l-espiral", bonne: 0, pourquoi: "La espiral tiene una punta dentro y otra fuera: es abierta." },
      { img: "l-poli", bonne: 0, pourquoi: "Tiene dos puntas: es abierta." },
      { img: "l-zeta", bonne: 0, pourquoi: "Tiene dos puntas: es abierta." },
      { img: "l-curva-cerrada", bonne: 1, pourquoi: "No tiene puntas: es cerrada." },
      { img: "l-poli-cerrada", bonne: 1, pourquoi: "No tiene puntas: es cerrada." },
      { img: "l-gota", bonne: 1, pourquoi: "No tiene puntas: es cerrada." },
      { img: "l-ele", bonne: 1, pourquoi: "No tiene puntas: es cerrada." },
    ] },
    { type: "interior", questions: [{ forme: "L", cible: "interior" }, { forme: "triangle", cible: "exterior" }, { forme: "gota", cible: "interior" }] },
    { type: "clasifica", n: 4, consigne: "¿Circunferencia o círculo?", voz: "¿Circunferencia o círculo? La circunferencia es solo el borde. El círculo está todo lleno.",
      clave: "circunferencia o círculo", choix: ["Circunferencia<small>solo el borde</small>", "Círculo<small>todo lleno</small>"], items: [
      { img: "o-anillo", nom: "un anillo", bonne: 0, pourquoi: "El anillo es solo el borde: es una circunferencia." },
      { img: "o-aro", nom: "un aro", bonne: 0, pourquoi: "El aro es solo el borde: es una circunferencia." },
      { img: "o-moneda", nom: "una moneda", bonne: 1, pourquoi: "La moneda está toda llena: es un círculo." },
      { img: "o-galleta", nom: "una galleta", bonne: 1, pourquoi: "La galleta está toda llena: es un círculo." },
      { img: "o-senal", nom: "una señal", bonne: 1, pourquoi: "La señal está toda llena: es un círculo." },
    ] },
    { type: "papa", questions: [
      { q: "¿Puedes dibujar una circunferencia con una regla?", r: "No, la regla hace líneas rectas." },
      { q: "¿Puedes colorear el interior de una línea abierta?", r: "No, una línea abierta no tiene interior." },
    ] },
    { type: "cuaderno", consigne: "En tu cuaderno", note: "Busca un vaso y dibuja alrededor.",
      voz: "Busca un vaso. Dibuja su borde: es una circunferencia. Dibuja otra y píntala por dentro: es un círculo.",
      items: [{ img: "o-aro", nom: "circun\u00ADferencia" }, { img: "o-moneda", nom: "círculo" }] },
  ],
};
