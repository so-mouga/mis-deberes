// Las aventuras de Dorian en el Mundo de Bloques : les histoires du soir (brief : BRIEF-historias.md, idée de Blanca).
// Les histoires sont écrites à l'avance ici. Rien n'est généré dans l'appli.
//
// Une histoire par soir, complète (10 à 15 min, demande de Blanca du 29 nov. 2026) : elle commence et finit le même soir.
// Dorian choisit le cours de l'histoire pas à pas (3 ou 4 choix), et sa fin (au moins 2 fins différentes).
// Les personnages reviennent d'une histoire à l'autre : son compagnon, Brincón, Bruno, sa criatura.
//
// Une histoire = des « pasos » joués dans l'ordre :
//   { t: "D" | "M", txt }      un paragraphe, « Turno de Dorian » ou « Turno de mamá »
//   { tipo: "companero" }      Dorian choisit son compagnon (une seule fois, pour toujours)
//   { tipo: "eleccion", id, pregunta, opciones: [{ v, txt }] }   un choix, mémorisé sous « <id de l'histoire>.<id> »
//   { tipo: "puerta", nombre, rondas: [{ frase, buena, trampa }] } une porte magique : le bon mot parmi une paire piège
// Un paso avec « si: { id: valeur } » n'est joué que sur cette branche. Un « txt » peut être { var: id, valeur: "…" }.
// Dans le texte : {un} (un pulpo / una orca), {comp} (el pulpo), {Comp} (El pulpo), {del}, {al},
// {gesto} (ce que fait ce compagnon quand il a un peu peur, pour rire),
// {nombre} / {Nombre}, {forma}, {color} : la criatura que Dorian a créée (histoire 3), pour toutes les histoires suivantes.
//
// Monde de blocs « le plus proche possible » (Blanca) : pico, mesa de crear, cofres, antorchas, minerais, jour/nuit, refugio,
// inventaire ; criaturas à nous (Brincón, Bruno, la palmera que se ríe) ; aucun nom ni personnage déposé.

const HISTORIAS = {
  titulo: "Las aventuras de Dorian en el Mundo de Bloques",
  capitulos: [
    {
      id: "h1",
      n: 1,
      titulo: "La estrella que se cayó",
      // Les syllabes travaillées (consignes de la maîtresse) : trabadas et mixtas, avec les paires bra/bar et tre/ter.
      silabas: { trabadas: ["bl", "br", "tr", "pr", "cr", "gr", "fl", "pl"], mixtas: ["bar", "es", "ar", "tor", "car"], pares: ["bra/bar", "tre/ter", "pre/per"] },
      maxPalabras: 28,
      magicas: [
        { p: "bloques", s: ["blo", "ques"] },
        { p: "brazo", s: ["bra", "zo"] },
        { p: "barco", s: ["bar", "co"] },
        { p: "estrella", s: ["es", "tre", "lla"] },
      ],
      pasos: [
        { t: "D", txt: "Dorian abre los ojos. ¡Qué raro! La hierba, los árboles, las nubes… todo es de bloques. ¡Hasta su brazo es cuadrado!" },
        { t: "M", txt: "Está en el Mundo de Bloques. Aquí se pica, se construye y se crea. De pronto, un arbusto se mueve: «¡ñam, ñam!». ¿Quién será?" },
        { tipo: "companero", pregunta: "¿Quién sale del arbusto?" },
        { t: "D", txt: "¡Es {comp}! Tiene migas de galleta en la boca. Mira a Dorian y le da la otra mitad. ¡Juntos, de aventura!" },
        { t: "M", txt: "{Comp} le enseña una mesa de crear. Dorian pone tres tablas… ¡y fabrica un pico! Entonces, una estrella cae del cielo. ¡Plof!" },
        { tipo: "eleccion", id: "camino", pregunta: "¿Por dónde van a buscar la estrella?", opciones: [
          { v: "bosque", txt: "Por el bosque, entre los árboles." },
          { v: "rio", txt: "En barco, por el río." },
        ] },
        { si: { camino: "bosque" }, t: "D", txt: "El bosque está oscuro, pero unas flores brillan como antorchas. Dorian pica un bloque de tierra y encuentra un cofre. Dentro: ¡una brújula!" },
        { si: { camino: "rio" }, t: "D", txt: "Dorian rema en el barco con los brazos. {Comp} va delante, de capitán. En el agua flota un cofre. Dentro: ¡una brújula!" },
        { t: "M", txt: "La flecha de la brújula señala una montaña. Allí hay una puerta de piedra con cara. «Buenas noches», dice. «¿Queréis entrar?»" },
        { t: "D", txt: "«¡Sí, por favor!», dice Dorian. «Muy bien», dice la puerta. «Pero antes, una pregunta. Si te equivocas… ¡me río!»" },
        { tipo: "puerta", nombre: "la puerta", pregunta: "Toca la palabra buena.", rondas: [
          { frase: "Por las vías pasa un…", buena: "tren", trampa: "tern" },
          { frase: "Si aciertas, te doy un…", buena: "premio", trampa: "permio" },
        ] },
        { t: "M", txt: "La puerta se ríe tanto que se abre sola. Dentro hay una cueva enorme. En el centro brilla la estrella… ¡y encima duerme un dinosaurio!" },
        { t: "D", txt: "Es un dinosaurio grande, grandísimo. Tiene el cuello largo y la cola larga. Ronca tan fuerte que las piedras tiemblan." },
        { tipo: "eleccion", id: "despertar", pregunta: "¿Cómo lo despiertan?", opciones: [
          { v: "cosquillas", txt: "Le hacen cosquillas con una pluma." },
          { v: "trompeta", txt: "Fabrican una trompeta de hierro." },
        ] },
        { si: { despertar: "cosquillas" }, t: "M", txt: "Dorian le hace cosquillas en la cola con una pluma. El dinosaurio se ríe: «¡Ji, ji, ji!». Se estira… y abre un ojo." },
        { si: { despertar: "trompeta" }, t: "M", txt: "Dorian pone hierro en la mesa de crear y fabrica una trompeta. Sopla: ¡Tururú! El dinosaurio da un salto. Y abre un ojo." },
        { t: "D", txt: "«Perdón, perdón», dice con voz de abuelo. «Me llamo Bruno. Esta estrella me cayó en la cabeza. Os la devuelvo.»" },
        { t: "M", txt: "Dorian coge la estrella con las dos manos. Está tibia y brilla con una luz blanca. Pero… ¿cómo la suben otra vez al cielo?" },
        { tipo: "eleccion", id: "final", pregunta: "¿Cómo devuelven la estrella al cielo?", opciones: [
          { v: "torre", txt: "Construir una torre muy alta." },
          { v: "cohete", txt: "Fabricar un cohete de bloques." },
        ] },
        { si: { final: "torre" }, t: "D", txt: "Dorian, {comp} y Bruno ponen bloque sobre bloque. La torre crece y crece… ¡hasta tocar las nubes! Dorian sube con la estrella." },
        { si: { final: "torre" }, t: "M", txt: "Arriba del todo, Dorian estira el brazo y pega la estrella en el cielo. ¡Clic! Vuelve a brillar. Bruno aplaude con la cola." },
        { si: { final: "cohete" }, t: "D", txt: "Dorian pone carbón, hierro y la estrella en la mesa de crear. ¡Plin! Sale un cohete pequeñito, con una cola de chispas." },
        { si: { final: "cohete" }, t: "M", txt: "El cohete sube, sube y sube… y deja la estrella en su sitio, en el cielo. ¡Vuelve a brillar! Bruno aplaude con la cola." },
        { t: "D", txt: "Dorian se tumba en la hierba, al lado de {comp}. Miran la estrella. Parece que les guiña un ojo. ¡Qué buena aventura!" },
      ],
    },
    {
      id: "h2",
      n: 2,
      titulo: "Brincón no encuentra su casa",
      silabas: { trabadas: ["br", "cr", "dr", "gr", "bl", "tr"], mixtas: ["an", "tor", "cris", "con", "gar"], pares: ["gra/gar", "cro/cor"] },
      maxPalabras: 28,
      magicas: [
        { p: "antorcha", s: ["an", "tor", "cha"] },
        { p: "piedra", s: ["pie", "dra"] },
        { p: "cristal", s: ["cris", "tal"] },
        { p: "Brincón", s: ["Brin", "cón"] },
      ],
      pasos: [
        { t: "D", txt: "Hoy, en el Mundo de Bloques, el sol se esconde muy pronto. «¡Rápido, Dorian!», dice {comp}. «De noche salen criaturas.»" },
        { t: "M", txt: "Dorian pica bloques de piedra y construye un refugio pequeño, con una ventana de cristal. {Comp} pone una antorcha en la pared. ¡Qué calentito!" },
        { t: "D", txt: "De pronto, algo salta. ¡Boing, boing! Un cubo verde los mira por la ventana. {Comp} {gesto}" },
        { t: "M", txt: "Pero el cubo sonríe. Tiene ojos de botón. «¡Hola! Soy Brincón. Me he perdido y tengo un poco de frío. ¿Puedo jugar con vosotros?»" },
        { tipo: "eleccion", id: "jugar", pregunta: "¿Qué hace Dorian?", opciones: [
          { v: "abrir", txt: "Abrir la puerta del refugio." },
          { v: "salir", txt: "Salir a jugar con una antorcha." },
        ] },
        { si: { jugar: "abrir" }, t: "D", txt: "Dorian abre la puerta. Brincón entra de un salto y se sienta al lado de la antorcha. «¡Gracias! ¡Qué refugio tan bonito!»" },
        { si: { jugar: "abrir" }, t: "M", txt: "Juegan a las adivinanzas un buen rato. Brincón se ríe tanto que rebota del suelo al techo. ¡Boing, boing, boing!" },
        { si: { jugar: "salir" }, t: "D", txt: "Dorian sale con una antorcha. Brincón salta a su alrededor. «¡Pilla, pilla!», grita. Y corren entre los árboles de bloques." },
        { si: { jugar: "salir" }, t: "M", txt: "Juegan hasta que la luna está muy alta. Brincón se ríe tanto que rebota de árbol en árbol. ¡Boing, boing, boing!" },
        { t: "D", txt: "Luego, Brincón se pone triste. «Echo de menos a mi familia», dice. «Vive en una cueva de cristal, pero no sé volver.»" },
        { t: "M", txt: "{Comp} tiene una idea: «¡La brújula!». Dorian la saca de su inventario. La flecha gira y gira… y señala una colina." },
        { t: "D", txt: "En la colina hay un cofre enorme, con ojos y boca. «Para pasar, tienes que leer bien», dice el cofre. «Si fallas… ¡me río!»" },
        { tipo: "puerta", nombre: "el cofre", pregunta: "Toca la palabra buena.", rondas: [
          { frase: "La luna es muy…", buena: "grande", trampa: "garnde" },
          { frase: "Para cenar, Brincón come…", buena: "croquetas", trampa: "corquetas" },
        ] },
        { t: "M", txt: "El cofre se abre con una carcajada. Debajo hay unas escaleras que bajan a una cueva. ¡Y la cueva brilla con mil colores!" },
        { t: "D", txt: "Allí están los papás de Brincón: dos cubos verdes, grandes y blanditos. «¡Brincón!», gritan. Y todos saltan de alegría." },
        { t: "M", txt: "La mamá de Brincón les da las gracias. «Os queremos regalar algo», dice. Y les enseña dos regalos. ¿Cuál elegirá Dorian?" },
        { tipo: "eleccion", id: "regalo", pregunta: "¿Qué regalo elige Dorian?", opciones: [
          { v: "cristal", txt: "Un cristal que brilla de noche." },
          { v: "bloque", txt: "Un bloque que salta como Brincón." },
        ] },
        { si: { regalo: "cristal" }, t: "D", txt: "Dorian elige el cristal. En el refugio, su luz es suave, como la de la luna. ¡Ya nunca estará oscuro!" },
        { si: { regalo: "bloque" }, t: "D", txt: "Dorian elige el bloque saltarín. Lo pone en el suelo y… ¡boing! Sube hasta el techo. ¡Ahora salta como Brincón!" },
        { t: "M", txt: "Brincón los acompaña a casa. En la puerta del refugio, abraza a Dorian y a {comp}. «¡Volveré a jugar mañana!», promete." },
        { t: "D", txt: "Dorian y {comp} se meten en la cama de bloques. Fuera, las criaturas de la noche también se van a dormir." },
      ],
    },
    {
      id: "h3",
      n: 3,
      titulo: "El amigo que todavía no existe",
      silabas: { trabadas: ["cr", "dr", "pl", "bl", "tr", "br"], mixtas: ["des", "sier", "pal", "bol", "cons"], pares: ["pla/pal", "bla/bal"] },
      maxPalabras: 28,
      magicas: [
        { p: "crear", s: ["cre", "ar"] },
        { p: "desierto", s: ["de", "sier", "to"] },
        { p: "palmera", s: ["pal", "me", "ra"] },
        { p: "blanco", s: ["blan", "co"] },
      ],
      pasos: [
        { t: "D", txt: "Esta mañana, Bruno, el dinosaurio, llega corriendo. ¡Bum, bum, bum! «¡Dorian! ¡He encontrado algo muy raro en el desierto!»" },
        { t: "M", txt: "Dorian y {comp} se suben al cuello largo de Bruno. Cruzan el desierto, entre cactus de bloques y dunas de arena dorada." },
        { t: "D", txt: "En medio de la arena hay una mesa de crear de oro. Encima hay un cartel: «Aquí nacen los amigos nuevos»." },
        { t: "M", txt: "«Esta mesa es mágica», explica Bruno. «Puedes crear una criatura. Solo tienes que elegir cómo es.» Dorian sonríe. ¡Le encanta crear!" },
        { tipo: "eleccion", id: "forma", pregunta: "¿Cómo es tu criatura?", opciones: [
          { v: "un cubo", txt: "Un cubo que salta." },
          { v: "una bola", txt: "Una bola que rueda." },
          { v: "un dragón pequeñito", txt: "Un dragón pequeñito." },
        ] },
        { tipo: "eleccion", id: "color", pregunta: "¿De qué color es?", opciones: [
          { v: "rojo", txt: "Rojo, como la lava." },
          { v: "azul", txt: "Azul, como el mar." },
          { v: "verde", txt: "Verde, como la hierba." },
        ] },
        { tipo: "eleccion", id: "poder", pregunta: "¿Qué sabe hacer?", opciones: [
          { v: "volar", txt: "Volar muy alto." },
          { v: "brillar", txt: "Brillar en la oscuridad." },
          { v: "crecer", txt: "Hacerse grande, grandísimo." },
        ] },
        { tipo: "eleccion", id: "nombre", pregunta: "¿Cómo se llama?", opciones: [
          { v: "Brisa", txt: "Brisa" },
          { v: "Trasto", txt: "Trasto" },
          { v: "Plof", txt: "Plof" },
        ] },
        { t: "D", txt: "Dorian lo pone todo en la mesa de oro. ¡Plin! Sale {forma} de color {color}. Abre los ojos y dice: «¡Hola! ¡Soy {nombre}!»" },
        { t: "M", txt: { var: "poder",
          volar: "{Nombre} da una vuelta por el cielo, como un pájaro. «¡Sé volar!», grita. «¡Qué pasada!», dice {comp}. Bruno se ríe con su voz de abuelo.",
          brillar: "{Nombre} cierra los ojos y empieza a brillar como una lámpara. «¡Sé brillar!», dice. «¡Qué pasada!», dice {comp}. Bruno se ríe con su voz de abuelo.",
          crecer: "{Nombre} se estira… ¡y se hace tan grande como Bruno! Luego vuelve a su tamaño. «¡Qué pasada!», dice {comp}. Bruno se ríe con su voz de abuelo." } },
        { t: "D", txt: "De repente, sopla un viento fuerte. ¡La arena vuela por todas partes! Bruno se tapa los ojos. Nadie ve el camino." },
        { t: "M", txt: { var: "poder",
          volar: "{Nombre} vuela por encima de la tormenta y encuentra el camino. «¡Seguidme!», grita desde arriba. Y todos salen de la arena.",
          brillar: "{Nombre} brilla como un faro. Con su luz, todos ven el camino. Paso a paso, salen de la tormenta de arena.",
          crecer: "{Nombre} se hace grande, grandísimo, como una pared. El viento choca contra su espalda, y detrás todos están a salvo." } },
        { t: "D", txt: "Cuando el viento se calma, aparece un oasis: agua azul, sombra fresca y una palmera de bloques. ¡La palmera tiene cara!" },
        { tipo: "puerta", nombre: "la palmera", pregunta: "Toca la palabra buena.", rondas: [
          { frase: "En el oasis hay una…", buena: "palmera", trampa: "plamera" },
          { frase: "La nube es de color…", buena: "blanco", trampa: "balnco" },
        ] },
        { t: "M", txt: "La palmera se ríe y deja caer tres cocos de bloques. ¡Toc, toc, toc! Uno para Dorian, uno para {comp} y uno para {nombre}." },
        { t: "D", txt: "Pero Bruno no tiene coco. Pone cara de pena. Dorian mira a {nombre}. ¿Qué pueden hacer?" },
        { tipo: "eleccion", id: "final", pregunta: "¿Qué hace Dorian?", opciones: [
          { v: "compartir", txt: "Compartir los cocos con Bruno." },
          { v: "pedir", txt: "Pedir otro coco a la palmera." },
        ] },
        { si: { final: "compartir" }, t: "M", txt: "Dorian parte su coco en dos y le da la mitad a Bruno. Los demás hacen lo mismo. Bruno se pone tan contento que baila. ¡Bum, bum!" },
        { si: { final: "pedir" }, t: "M", txt: "«Por favor, palmera, ¿nos das otro?», pide Dorian. La palmera se ríe: «¡Claro!». Y cae un coco enorme, del tamaño de Bruno." },
        { t: "D", txt: "Al atardecer, vuelven a casa. {Nombre} se queda a vivir con ellos en el refugio. ¡Ahora la familia es más grande!" },
        { t: "M", txt: "Esa noche, Dorian, {comp} y {nombre} se acurrucan juntos. Fuera brillan las estrellas. «Buenas noches, amigos», susurra Dorian." },
      ],
    },
  ],
};

// Ce que fait chaque compagnon quand il a un peu peur (histoire 2). Pour rire, jamais pour faire peur.
const GESTOS = {
  1: "se tapa las orejas con cuatro brazos. ¡Y aún le sobran cuatro!",
  2: "se tapa los ojos con las aletas.",
  3: "suelta un chorro de agua por la cabeza. ¡Fsss!",
  4: "se esconde en el bolsillo de Dorian.",
  5: "mete la cabeza dentro del caparazón.",
  6: "hace burbujas de los nervios. ¡Blub, blub!",
  7: "empieza a taparse las orejas… muy… muy… despacio.",
  8: "se pone de color gris, como las piedras.",
  9: "se tapa las orejas con sus manos grandes.",
  10: "pone las orejas hacia atrás.",
  11: "se tapa la cara con las patas.",
  12: "se esconde detrás de Dorian. Pero el cuerno se ve.",
  13: "se tapa los ojos con las aletas.",
  14: "se tapa la cara con la cola.",
  15: "se esconde debajo de una piedra.",
  16: "gira la cabeza para no mirar.",
  17: "intenta rugir, pero le sale un «miau».",
  18: "intenta taparse las orejas, pero sus brazos son muy cortos.",
};

// ---- Le texte avec le compagnon ----
function remplir(txt, etat) {
  const a = (typeof ANIMAUX !== "undefined" && etat.companero) ? ANIMAUX.find((x) => x.n === etat.companero.n) : null;
  const es = a ? a.es : "el amigo";
  const fem = /^la /.test(es), nom = es.replace(/^(el|la) /, "");
  const v = {
    un: (fem ? "una " : "un ") + nom,
    comp: es,
    Comp: es[0].toUpperCase() + es.slice(1),
    del: fem ? "de la " + nom : "del " + nom,
    al: fem ? "a la " + nom : "al " + nom,
    gesto: (a && GESTOS[a.n]) || "se esconde detrás de Dorian.",
  };
  // La criatura que Dorian a créée (histoire 3) : elle revient dans les histoires suivantes.
  const T = etat.todas || etat.elecciones || {}, cr = (k) => (T["h3." + k] || {}).v;
  v.nombre = cr("nombre") || "su criatura"; v.Nombre = v.nombre[0].toUpperCase() + v.nombre.slice(1);
  v.forma = cr("forma") || "una criatura"; v.color = cr("color") || "colores";
  return txt.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
}
function texteDuPaso(p, etat) {
  let t = p.txt;
  if (t && typeof t === "object") t = t[(etat.elecciones[t.var] || {}).v] || Object.values(t).find((x) => x !== t.var);
  return remplir(t || "", etat);
}
// Les choix d'une histoire sont rangés sous « h1.camino » : cette vue les présente sans le préfixe, à l'histoire en cours.
function etatHistoire(e, sid) {
  const el = {};
  Object.keys(e.elecciones || {}).forEach((k) => { if (k.indexOf(sid + ".") === 0) el[k.slice(sid.length + 1)] = e.elecciones[k]; });
  return Object.assign({}, e, { elecciones: el, todas: e.elecciones || {} });
}
const pasoActivo = (p, etat) => !p.si || Object.entries(p.si).every(([k, v]) => (etat.elecciones[k] || {}).v === v);

// ---- Les syllabes (espagnol) ----
// Règles de 2º de Primaria : une consonne entre deux voyelles va avec la seconde (ca-sa) ; deux consonnes se séparent
// (bar-co), sauf les « trabadas » de la maîtresse (bl br cl cr dr fl fr gl gr pl pr tr tl) et ch, ll, rr, qu, gu (+e/i).
const TRABADAS = ["bl", "br", "cl", "cr", "dr", "fl", "fr", "gl", "gr", "pl", "pr", "tr", "tl", "kl", "kr"];
const VOY = "aeiouáéíóúü", FORTES = "aeoáéíóú";
function silabas(mot) {
  const w = mot.toLowerCase();
  // Les unités : digraphes d'abord.
  const u = [];
  for (let i = 0; i < w.length;) {
    const d = w.slice(i, i + 2), suiv = w[i + 2] || "";
    if (["ch", "ll", "rr"].includes(d) || ((d === "qu" || d === "gu") && "eiéí".includes(suiv))) { u.push(d); i += 2; continue; }
    u.push(w[i]); i++;
  }
  // y : voyelle en fin de mot ou devant une consonne (hoy, muy) ; consonne devant une voyelle (yo, playa).
  const estV = (k) => {
    const c = u[k];
    if (c === "y") { const s = u[k + 1]; return !s || !VOY.includes(s[0]); }
    return c.length === 1 && VOY.includes(c);
  };
  const noyaux = []; // [début, fin] des groupes vocaliques (diphtongues gardées, hiatus coupés)
  for (let k = 0; k < u.length; k++) {
    if (!estV(k)) continue;
    const prec = noyaux[noyaux.length - 1];
    const voisin = prec && prec[1] === k - 1;
    const h = voisin && FORTES.includes(u[k - 1]) && FORTES.includes(u[k]) && u[k - 1] !== "y";
    if (voisin && !h) prec[1] = k; else noyaux.push([k, k]);
  }
  if (noyaux.length < 2) return [mot];
  const coupes = [];
  for (let j = 0; j < noyaux.length - 1; j++) {
    const a = noyaux[j][1], b = noyaux[j + 1][0], n = b - a - 1; // n consonnes entre deux noyaux
    const groupe = (x, y) => TRABADAS.includes(u[x] + u[y]);
    let c;
    if (n <= 1) c = a + 1;
    else if (n === 2) c = groupe(a + 1, a + 2) ? a + 1 : a + 2;
    else if (n === 3) c = groupe(a + 2, a + 3) ? a + 2 : a + 3;
    else c = a + 3;
    coupes.push(c);
  }
  // On recoupe le mot d'origine (avec ses majuscules) aux mêmes endroits.
  const pos = []; let p = 0;
  u.forEach((x) => { pos.push(p); p += x.length; });
  const res = []; let deb = 0;
  coupes.forEach((c) => { res.push(mot.slice(deb, pos[c])); deb = pos[c]; });
  res.push(mot.slice(deb));
  return res;
}
// Une syllabe que la maîtresse fait travailler : trabada (deux consonnes puis la voyelle) ou mixta (finit par une consonne).
function genreSilaba(s) {
  const x = s.toLowerCase();
  const tr = TRABADAS.includes(x.slice(0, 2));
  const mx = !VOY.includes(x[x.length - 1]) && x[x.length - 1] !== "y" && /[aeiouáéíóú]/.test(x);
  return tr ? "trabada" : mx ? "mixta" : "";
}

// ---- La progression (localStorage « dorian.historias », clé « historias » de la progression du Sheet) ----
// { companero: { n, fecha }, elecciones: { id: { v, fecha } }, leidos: { "1": fecha }, enCurso: { cap, paso, fecha } }
// Fusion entre téléphones (à garder identique dans sync.js et outils/deberes.gs) : le premier choix gagne toujours
// (« como lo ha elegido él, no tiene marcha atrás »), un chapitre lu le reste, le chapitre en cours le plus récent gagne.
function fusionnerHistorias(a, b) {
  a = a || {}; b = b || {};
  const premier = function (x, y) { if (!x) return y; if (!y) return x; return (x.fecha || "") <= (y.fecha || "") ? x : y; };
  const dernier = function (x, y) { if (!x) return y; if (!y) return x; return (x.fecha || "") >= (y.fecha || "") ? x : y; };
  const min = function (x, y) { if (!x) return y; if (!y) return x; return x <= y ? x : y; };
  const elecciones = Object.assign({}, a.elecciones);
  Object.keys(b.elecciones || {}).forEach(function (k) { elecciones[k] = premier(elecciones[k], b.elecciones[k]); });
  const leidos = Object.assign({}, a.leidos);
  Object.keys(b.leidos || {}).forEach(function (k) { leidos[k] = min(leidos[k], b.leidos[k]); });
  const r = { elecciones: elecciones, leidos: leidos };
  const comp = premier(a.companero, b.companero); if (comp) r.companero = comp;
  const cours = dernier(a.enCurso, b.enCurso); if (cours) r.enCurso = cours;
  return r;
}

const Historias = (() => {
  const CLE = "dorian.historias";
  const lire = () => { try { const e = JSON.parse(localStorage.getItem(CLE)) || {}; return { elecciones: {}, leidos: {}, ...e }; } catch { return { elecciones: {}, leidos: {} }; } };
  const ecrire = (e) => { try { localStorage.setItem(CLE, JSON.stringify(e)); } catch {} };
  const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const jourDe = (iso) => iso ? jour(new Date(iso)) : "";
  const envoyer = () => { if (typeof Sync !== "undefined") Sync.synchroniserProgreso(); };

  // L'histoire de ce soir : la première pas encore lue. Une seule par soir : s'il en a déjà fini une aujourd'hui,
  // la suivante attend demain (sauf en test, ?prueba). Les clés « h1 », « h2 »… (les anciennes « 1 », « 2 » des chapitres sont ignorées).
  function chapitreDuSoir(e = lire(), test = false) {
    const prochain = HISTORIAS.capitulos.find((c) => !e.leidos[c.id]);
    const lusAujourdhui = Object.entries(e.leidos).filter(([k, f]) => /^h\d/.test(k) && jourDe(f) === jour()).map(([k]) => k);
    if (!prochain) return { fin: true, lusAujourdhui };
    if (lusAujourdhui.length && !test) return { attendre: prochain, lusAujourdhui };
    return { cap: prochain, lusAujourdhui };
  }
  function choisir(id, v) {
    const e = lire();
    if (e.elecciones[id]) return e; // pas de retour en arrière
    e.elecciones[id] = { v, fecha: new Date().toISOString() };
    ecrire(e); envoyer(); return e;
  }
  function choisirCompagnon(n) {
    const e = lire();
    if (!e.companero) { e.companero = { n, fecha: new Date().toISOString() }; ecrire(e); envoyer(); }
    return e;
  }
  function position(cap, paso) { const e = lire(); e.enCurso = { cap, paso, fecha: new Date().toISOString() }; ecrire(e); }
  function terminer(cap) {
    const e = lire();
    e.leidos[cap] = e.leidos[cap] || new Date().toISOString();
    delete e.enCurso;
    ecrire(e); envoyer(); return e;
  }
  return { lire, ecrire, chapitreDuSoir, choisir, choisirCompagnon, position, terminer, jour, CLE };
})();

if (typeof module !== "undefined") module.exports = { HISTORIAS, GESTOS, silabas, genreSilaba, remplir, texteDuPaso, pasoActivo, etatHistoire, fusionnerHistorias };
