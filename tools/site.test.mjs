// Vérifications du site statique (node --test tools/*.test.mjs) :
// liens internes et ancres, cartes cadeaux à jour, mentions interdites.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pageCartes, eventail } from "./cartes.mjs";

const racine = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = ["index.html", "programmes.html", "parrainage.html", "appli.html", "cartes-cadeaux.html", "quelle-formule.html", "coaching-sportif-en-ligne.html", "avis.html", "retractation.html", "labo.html", "quel-poids-debuter-musculation.html"];
const lire = (f) => readFileSync(join(racine, f), "utf8");
const sansCommentaires = (h) => h.replace(/<!--[\s\S]*?-->/g, "");

function ids(html) {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

test("liens internes et ancres des pages refaites", () => {
  const erreurs = [];
  for (const page of PAGES) {
    const html = sansCommentaires(lire(page));
    const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g), ...html.matchAll(/\s(?:srcset|imagesrcset)="([^"]+)"/g)]
      .flatMap((m) => (m[0].includes("srcset") ? m[1].split(",").map((s) => s.trim().split(/\s+/)[0]) : [m[1]]));
    for (const ref of refs) {
      if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
      const [chemin, ancre] = ref.split("#");
      const fichier = (chemin.split("?")[0] || page).replace(/\/$/, "/index.html");
      const cible = join(racine, fichier === "./" ? "index.html" : fichier);
      if (!existsSync(cible) || statSync(cible).isDirectory() && !existsSync(join(cible, "index.html"))) { erreurs.push(`${page} → ${ref} (fichier absent)`); continue; }
      if (ancre && fichier.endsWith(".html") && !ids(lire(fichier === "./" ? "index.html" : fichier)).has(ancre)) erreurs.push(`${page} → ${ref} (ancre absente)`);
    }
  }
  assert.deepEqual(erreurs, []);
});

test("ancres historiques de l'accueil conservées (ancre présente ou renvoi dans accueil.js)", () => {
  const presentes = ids(lire("index.html")), js = lire("assets/site/accueil.js");
  for (const a of ["nav", "top", "trouver", "plateforme", "espace-membres", "outils", "methode", "formules", "services", "f-autonome", "f-hebdo", "f-mensuel", "f-ligne", "f-analyse", "f-feuvert", "binome", "avis", "resultats", "competition", "apropos", "programmes", "appli", "faq", "contact", "demande", "reseaux", "parrainage", "invitee", "offrir", "comparatif"])
    assert.ok(presentes.has(a) || new RegExp(`[{,]'?${a}'?:'`).test(js), `ancre #${a} manquante`);
});

test("les cartes du HTML correspondent à data/cartes.json", () => {
  assert.ok(lire("cartes-cadeaux.html").includes(pageCartes()), "relancer node tools/cartes.mjs");
  assert.ok(lire("cartes-cadeaux.html").includes(eventail()));
});

test("chaque lien Stripe publié vient de data/cartes.json", () => {
  const json = lire("data/cartes.json");
  const connus = new Set([...json.matchAll(/https:\/\/buy\.stripe\.com\/[\w]+/g)].map((m) => m[0]));
  assert.ok(connus.size >= 8, "liens Stripe attendus dans data/cartes.json");
  for (const page of PAGES)
    for (const m of lire(page).matchAll(/https:\/\/buy\.stripe\.com\/[\w]+/g)) assert.ok(connus.has(m[0]), `${page} : ${m[0]} absent de data/cartes.json`);
});

test("les cartes à variantes payées par Stripe ont un bouton qui suit le sélecteur", () => {
  const html = lire("cartes-cadeaux.html");
  const data = JSON.parse(lire("data/cartes.json"));
  for (const c of data.cartes.filter((x) => x.options && x.options.every((o) => o.stripe))) {
    const i = html.indexOf(`id="${c.id}"`), j = html.indexOf("</article>", i), fiche = html.slice(i, j);
    assert.ok(fiche.includes(`data-stripe-pour="n-${c.id}" `) || fiche.includes(`data-stripe-pour="n-${c.id}"`), `${c.id} : bouton unique absent`);
    assert.ok(fiche.includes(`href="${c.options[0].stripe}"`), `${c.id} : le bouton doit pointer vers l'option par défaut`);
    for (const o of c.options) assert.ok(fiche.includes(`data-stripe="${o.stripe}"`), `${c.id} ${o.n} : lien absent du sélecteur`);
    assert.ok(fiche.includes("Paiement sécurisé Stripe · carte envoyée sous 24"), `${c.id} : mention de paiement`);
    assert.ok(!fiche.includes("Je vous recontacte sous 48"), `${c.id} : ancienne mention`);
  }
});

test("mentions interdites absentes du texte publié", () => {
  for (const page of PAGES) {
    const visible = sansCommentaires(lire(page)).toLowerCase();
    assert.ok(!/cr[eé]neau prot[eé]g[eé]/.test(visible), `${page} : Créneau Protégé`);
    assert.ok(!/\b(unique|uniques|exclusif|exclusive|diagnostic)\b/.test(visible), `${page} : mot interdit (unique, exclusif, diagnostic)`);
    assert.ok(!visible.includes("[à confirmer]") && !visible.includes("[à définir]") && !visible.includes("à vérifier]"), `${page} : marqueur non résolu`);
    assert.ok(!/<s>|<del>|line-through/.test(sansCommentaires(lire(page))), `${page} : prix barré`);
  }
});

test("les demandes partent vers la plateforme, plus vers FormSubmit", () => {
  const html = lire("index.html");
  assert.ok(html.includes('data-demande="msg" method="POST" action="https://coach-neiram-os.pelissier-marien.workers.dev/api/site/demande"'));
  for (const p of ["index.html", "quelle-formule.html", "coaching-sportif-en-ligne.html"]) {
    assert.match(lire(p), /<script src="assets\/js\/demande\.js" defer><\/script>/, p);
    assert.match(lire(p), /connect-src 'self' https:\/\/coach-neiram-os\.pelissier-marien\.workers\.dev/, p);
  }
  for (const f of ["index.html", "quelle-formule.html", "confidentialite.html", "assets/js/questionnaire.min.js", "assets/js/demande.js"]) assert.doesNotMatch(lire(f).replace(/form-action[^;]*;/g, ""), /formsubmit/i, f);
});

test("plus aucune bibliothèque de défilement tierce", () => {
  const html = lire("index.html");
  assert.ok(!/gsap|ScrollTrigger|lenis/i.test(html));
  assert.ok(!readdirSync(join(racine, "assets/js/vendor")).some((f) => /gsap|lenis|ScrollTrigger/i.test(f)));
});

// Feu Vert sur la plateforme (12/12/2026) : plus d'appli, places annoncées sans faux compteur, CGV datée avec archive.
test("Feu Vert : programme sur la plateforme, « 12 places par cohorte », accès par formule", () => {
  const h = sansCommentaires(lire("feu-vert.html"));
  const visible = h.replace(/<script[\s\S]*?<\/script>/g, "");
  assert.doesNotMatch(visible, /places? restantes?/i, "aucun compteur de places non calculé");
  assert.doesNotMatch(visible, /class="js-places/, "plus de compteur");
  assert.ok((visible.match(/12 places par cohorte/g) || []).length >= 3);
  assert.doesNotMatch(visible, /dans (mon|l')application|l'application de coaching/i, "le programme n'est plus dans l'appli");
  assert.match(visible, /animation 3D/);
  for (const t of ["DÉCOUVERTE", "ESSENTIEL", "PREMIUM", "Menus personnalisés", "Replays de tous les lives"]) assert.ok(visible.includes(t), t);
});

test("CGV Feu Vert : nouvelle version datée, ancienne version archivée et liée", () => {
  const cgv = lire("cgv-feu-vert.html"), arch = lire("cgv-feu-vert-2026-11.html");
  assert.match(cgv, /Une commande déjà payée reste régie par les conditions acceptées lors du paiement/);
  assert.match(cgv, /href="cgv-feu-vert-2026-12-12\.html"/);
  assert.match(cgv, /href="cgv-feu-vert-2026-11\.html"/);
  assert.match(cgv, /Aucune application de suivi n'est fournie avec Feu Vert/);
  assert.match(arch, /Version 1\.3 — en vigueur à compter du 18 novembre 2026/);
  assert.match(arch, /href="cgv-feu-vert\.html"/);
  assert.match(arch, /<meta name="robots" content="noindex">/);
});

// Questionnaire et assistant (16/12/2026, demande de Marien)
test("questionnaire : 7 questions fermées, aucune question de santé, liens de contact", () => {
  const h = sansCommentaires(lire("quelle-formule.html"));
  assert.equal((h.match(/class="quiz__step/g) || []).length, 7);
  assert.doesNotMatch(h.replace(/Aucune question de santé/g, ""), /sant[ée]|douleur|blessure|m[ée]dical|traitement|poids actuel|taille/i);
  assert.match(h, /href="https:\/\/wa\.me\/33675359069"/);
  assert.match(h, /href="https:\/\/instagram\.com\/coachneiram"/);
  assert.match(h, /src="assets\/js\/questionnaire\.min\.js" defer/);
  const js = lire("assets/js/questionnaire.js");
  assert.ok(js.includes('f.action = "https://coach-neiram-os.pelissier-marien.workers.dev/api/site/demande"'));
});

test("assistant présent sur les pages coaching, liens WhatsApp et Instagram avec rel=noopener", () => {
  for (const p of ["cartes-cadeaux.html", "feu-vert.html", "pack-mental.html", "merci.html", "mentions-legales.html", "confidentialite.html", "cgv-coaching.html", "cgv-feu-vert.html"])
    assert.match(lire(p), /<script src="assets\/js\/assistant\.min\.js" defer><\/script>/, p);
  const html = lire("index.html");
  for (const m of html.matchAll(/<a [^>]*href="https:\/\/(wa\.me|instagram\.com)[^"]*"[^>]*>/g)) assert.match(m[0], /rel="noopener"/, m[0]);
  for (const f of ["assets/js/assistant.js", "assets/js/assistant-faq.js"])
    assert.doesNotMatch(lire(f), /innerHTML = (?!BUBBLE|c\[1\])/, `${f} : innerHTML seulement pour les icônes fixes`);
  // La bulle est légère ; la fenêtre et les réponses se chargent au premier clic.
  assert.ok(lire("assets/js/assistant.min.js").length < 8000, "assistant.min.js trop lourd");
  assert.ok(existsSync(join(racine, "assets/js/assistant-faq.min.js")), "assistant-faq.min.js manquant (sh build.sh)");
});

// Relecture QA du 16/12/2026 : prix et règles identiques partout (référence : CGV et page d'offre).
test("assistant et questionnaire : prix alignés sur les pages d'offre et les CGV", () => {
  const faq = lire("assets/js/assistant-faq.js"), qf = lire("assets/js/questionnaire.js"), cgv = lire("cgv-coaching.html");
  for (const t of ["250 € par mois sur 6 mois ou 220 € sur 12 mois", "210 € par mois", "150 € par mois", "840 €", "139 €", "239 €", "590 €", "89 €"]) assert.ok(faq.replace(/\\u00a0/g, " ").includes(t), `assistant : ${t}`);
  assert.match(faq.replace(/\\u00a0/g, " "), /59 € le cycle pour la cohorte fondatrice/);
  assert.match(qf.replace(/\\u00a0/g, " "), /59 € le cycle de 6 semaines \(cohorte fondatrice/);
  for (const t of ["250 € ou 220 € par mois", "210 € par mois", "150 € par mois", "840 € (3 × 280 €)"]) assert.ok(cgv.includes(t), `CGV : ${t}`);
  assert.match(lire("feu-vert.html"), /1 cycle de 6 semaines<span class="s">sans engagement<\/span><\/span><span class="p">89&nbsp;€/);
});

test("questionnaire : l'engagement proposé ne dépasse jamais l'horizon choisi", () => {
  const src = lire("assets/js/questionnaire.js");
  const corps = src.slice(src.indexOf("var PRIX_H"), src.indexOf("function el("));
  const reco = new Function(corps + "; return reco;")();
  const L = { lieu: ["salle", "distance"], objectif: ["poids", "forme"], niveau: ["debut", "parfois", "regulier"], accomp: ["coach", "point", "groupe"], dispo: ["peu", "plus", "variable"], budget: ["b1", "b2", "b3", "b4"], horizon: ["test", "m3", "m6", "m12"] };
  const MOIS = { a90: 3, h6: 6, h12: 12 }, MAX = { m3: 3, m6: 6, m12: 12 };
  const combos = Object.entries(L).reduce((acc, [k, vs]) => acc.flatMap((a) => vs.map((v) => ({ ...a, [k]: v }))), [{}]);
  for (const a of combos) {
    const r = reco(a);
    assert.ok(r.m && r.alt && r.why && r.m !== r.alt, JSON.stringify(a));
    if (MAX[a.horizon] && MOIS[r.m]) assert.ok(MOIS[r.m] <= MAX[a.horizon], `${JSON.stringify(a)} → ${r.m}`);
    if (a.lieu === "distance") assert.ok(["ligne", "fv"].includes(r.m), `${JSON.stringify(a)} → ${r.m}`);
  }
});

test("questionnaire : 4 320 combinaisons, aucun résultat vide, aucune offre retirée (16/12/2026)", () => {
  const src = lire("assets/js/questionnaire.js");
  assert.doesNotMatch(src, /revue de programme|domicile|f-consult/i);
  const F = new Function(src.slice(src.indexOf("var F = {"), src.indexOf("var LIB")) + "; return { F, ALT };")();
  const reco = new Function(src.slice(src.indexOf("var PRIX_H"), src.indexOf("function el(")) + "; return reco;")();
  const L = { lieu: ["salle", "distance"], objectif: ["poids", "reprise", "muscle", "force", "forme"], niveau: ["debut", "parfois", "regulier"], accomp: ["coach", "point", "groupe"], dispo: ["peu", "plus", "variable"], budget: ["b1", "b2", "b3", "b4"], horizon: ["test", "m3", "m6", "m12"] };
  const combos = Object.entries(L).reduce((acc, [k, vs]) => acc.flatMap((a) => vs.map((v) => ({ ...a, [k]: v }))), [{}]);
  assert.equal(combos.length, 4320);
  for (const a of combos) {
    const r = reco(a), k = JSON.stringify(a);
    const m = F.F[r.m], alt = F.F[r.alt];
    assert.ok(m && alt && r.why && r.m !== r.alt && (r.altWhy || F.ALT[r.alt]), k);
    const texte = [m.n, m.p, alt.n, alt.p, r.why, r.tip || "", r.altWhy || F.ALT[r.alt]].join(" ");
    assert.doesNotMatch(texte, /revue de programme|domicile|undefined|NaN/i, k);
    // À distance, moins de 100 € (hors débutant ou groupe → Feu Vert) : coaching en ligne, Analyse 4 Gestes en alternative.
    if (a.lieu === "distance" && a.budget === "b1" && a.niveau !== "debut" && a.accomp !== "groupe") assert.deepEqual([r.m, r.alt], ["ligne", "a4g"], k);
    // En salle, autour de 150 € (hors groupe et « tester d'abord ») : Suivi Mensuel, Binôme en alternative.
    if (a.lieu === "salle" && a.budget === "b2" && a.accomp !== "groupe" && a.horizon !== "test") assert.deepEqual([r.m, r.alt], ["mens", "bin"], k);
  }
});

test("site public : Revue de programme et coaching à domicile retirés (décision du 16/12/2026)", () => {
  for (const p of ["index.html", "quelle-formule.html", "assets/js/assistant-faq.js", "assets/js/questionnaire.js", "assets/js/assistant-faq.min.js", "assets/js/questionnaire.min.js"]) assert.doesNotMatch(lire(p), /revue de programme|domicile|f-consult/i, p);
});

test("pages légales : cibles tactiles de 44 px, liens externes à jour", () => {
  for (const p of ["mentions-legales.html", "confidentialite.html"]) assert.match(lire(p), /\.legal__back \{[^}]*min-height: 44px/, p);
  assert.match(lire("confidentialite.html"), /Questionnaire « Quelle formule pour toi \? »/);
  assert.doesNotMatch(lire("black-friday.html"), /buy\.stripe\.com/, "offre Black Friday terminée : plus de lien de paiement");
});

// Les pages chargent les .min.js : une source corrigée sans relancer build.sh laissait l'ancienne date en ligne (#56, 16/12/2026).
test("Feu Vert : aucune date de cohorte annoncée, sources et scripts minifiés", () => {
  for (const f of ["index.html", "feu-vert.html", "cgv-feu-vert.html", "quelle-formule.html",
    ...["plateforme", "questionnaire", "assistant", "assistant-faq"].flatMap(n => [`assets/js/${n}.js`, `assets/js/${n}.min.js`])])
    assert.doesNotMatch(lire(f), /18 janvier 2027|fondatrice de janvier 2027/, f);
});

// Refonte du 22/12/2026 : domaine, option hebdo 3 mois retirée, offres en pause absentes.
test("refonte : adresses sur coachneiram.fr, sans script en ligne, engagement hebdo 6 ou 12 mois", () => {
  for (const p of ["index.html", "programmes.html", "parrainage.html", "appli.html", "debuter-musculation-clermont-ferrand.html", "coach-perte-de-poids-clermont-ferrand.html", "tarifs-coach-sportif-clermont-ferrand.html"]) {
    const h = lire(p);
    assert.match(h, new RegExp(`rel="canonical" href="https://coachneiram\\.fr/${p === "index.html" ? "" : p.replace(".", "\\.")}"`), p);
    assert.doesNotMatch(h, /coachneiram\.github\.io(?!\/feu-vert\.html)/, p);
    assert.doesNotMatch(h, /<script>/, `${p} : script en ligne bloqué par la CSP`);
    assert.match(h, /data-consent-reopen/, p);
  }
  for (const f of ["index.html", "cgv-coaching.html", "assets/js/questionnaire.js", "assets/js/assistant-faq.js", "assets/js/questionnaire.min.js", "assets/js/assistant-faq.min.js"])
    assert.doesNotMatch(lire(f), /3, 6 (ou|et) 12|Hebdo(madaire)? · 3 mois|195/, f);
});

test("pages Google : titre et H1 uniques, liées depuis l'accueil et dans le sitemap", () => {
  const vus = new Set();
  for (const p of ["debuter-musculation-clermont-ferrand.html", "coach-perte-de-poids-clermont-ferrand.html", "tarifs-coach-sportif-clermont-ferrand.html"]) {
    const h = lire(p), titre = h.match(/<title>(.*?)<\/title>/)[1];
    assert.equal(h.match(/<h1/g).length, 1, p);
    assert.ok(titre.length <= 65 && !vus.has(titre), p);
    vus.add(titre);
    assert.ok(lire("index.html").includes(`href="${p}"`), p);
    assert.ok(lire("sitemap.xml").includes(`https://coachneiram.fr/${p}`), p);
    for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
  }
});

// Décision de Marien du 22/12/2026 : l'impayé suspend aussi les accès ; la version précédente du même jour reste consultable.
test("CGV coaching : 1re et 2e éditions du 22/12/2026 archivées, chaîne des versions", () => {
  const cgv = lire("cgv-coaching.html"), e2 = lire("cgv-coaching-2026-12-22-edition-2.html"), e1 = lire("cgv-coaching-2026-12-22-edition-1.html"), v12 = lire("cgv-coaching-2026-12-12.html");
  const nouvelle = "Un impayé non régularisé 8 jours après une relance écrite, envoyée par e-mail, suspend les séances ainsi que l'accès à la plateforme et à l'application, jusqu'à régularisation.";
  const ancienne = "Un impayé non régularisé 8 jours après une relance écrite suspend les séances jusqu'à régularisation.";
  for (const c of [cgv, e2]) assert.ok(c.includes(nouvelle) && !c.includes(ancienne));
  assert.match(e2, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(e2, /rel="canonical"/);
  for (const a of [e1, v12]) {
    assert.ok(a.includes(ancienne) && !a.includes(nouvelle));
    assert.match(a, /<meta name="robots" content="noindex">/);
    assert.doesNotMatch(a, /rel="canonical"/);
  }
  assert.match(cgv, /Version du 29\/12\/2026, applicable/);
  assert.match(cgv, /href="cgv-coaching-2026-12-22-edition-2\.html"/);
  assert.match(e2, /Version du 22\/12\/2026, 2e édition, archivée/);
  assert.match(e2, /href="cgv-coaching\.html"/);
  assert.match(cgv, /href="cgv-coaching-2026-12-22-edition-1\.html"/);
  assert.match(cgv, /href="cgv-coaching-2026-12-12\.html"/);
  assert.match(e1, /Version du 22\/12\/2026, 1re édition, archivée/);
  assert.match(e1, /href="cgv-coaching-2026-12-22-edition-2\.html"/);
  assert.match(v12, /href="cgv-coaching-2026-12-22-edition-1\.html"/);
  // Hors en-tête de version, seule la phrase de l'article 5.4 change entre les deux éditions du 22/12, puis seul l'article 4.2 le 26/12.
  const corps = (h) => h.slice(h.indexOf("<h1>"));
  assert.equal(corps(e2).replace(nouvelle, ancienne), corps(e1));
  const sans42 = (h) => corps(h).split("\n").filter((l) => !l.startsWith("<p>4.2. "));
  const v26 = lire("cgv-coaching-2026-12-26.html");
  assert.deepEqual(sans42(v26), sans42(e2));
  assert.match(v26, /<meta name="robots" content="noindex">/); assert.match(v26, /href="cgv-coaching\.html"/); assert.match(cgv, /href="cgv-coaching-2026-12-26\.html"/);
  // Le 29/12, ajout du Labo : en dehors des lignes qui le nomment, seuls le titre, les lignes de l'Accès plateforme et le 10.3 (abonnements ajoutés) changent
  const lignes = new Set(corps(cgv).split("\n"));
  assert.deepEqual(corps(v26).split("\n").filter((l) => !lignes.has(l) && !/Accès plateforme|^<p>9 bis\.1|^<h1>|^- un suivi, AUTONOME 90/.test(l)), []);
  assert.doesNotMatch(lire("sitemap.xml"), /cgv-coaching-2026/);
});

// Accès réels : src/gestes.mjs de coach-neiram-os (GST_ACCES, GST_NIVEAU_FORMULE). Découverte = ni menus de la semaine, ni communauté.
test("packs et cartes Découverte : ni menus personnalisés ni communauté promis, accès de 12 mois pour les packs", () => {
  const cartes = JSON.parse(lire("data/cartes.json")).cartes;
  for (const c of cartes.filter((x) => ["base30", "seance", "declic"].includes(x.id))) assert.doesNotMatch(JSON.stringify(c), /menus|communaut/i, c.id);
  const pack = cartes.find((c) => c.id === "packs").precision;
  assert.match(pack, /12 mois/);
  assert.match(pack, /un menu d'exemple\. Les menus de la semaine et la communauté s'ouvrent avec un suivi\./);
  assert.doesNotMatch(pack, /6 mois|menus par objectif/);
  const cgv = lire("cgv-coaching.html");
  assert.match(cgv, /il ne comprend ni les menus personnalisés, ni la communauté/);
  assert.doesNotMatch(cgv, /il dure 6 mois à compter de la première séance/);
  for (const f of ["assets/js/assistant-faq.js", "assets/js/assistant-faq.min.js"]) assert.doesNotMatch(lire(f), /comprise dans toutes les formules|Chaque formule comprend/);
});

test("MieuxMonArgent : éditeur nommé, ancre de confidentialité, noindex, aucun envoi", () => {
  const mma = lire("mieuxmonargent/index.html"), conf = lire("confidentialite.html");
  assert.ok(ids(conf).has("mieuxmonargent") && ids(conf).has("droits"));
  assert.match(mma, /href="\.\.\/confidentialite\.html#mieuxmonargent"/);
  assert.match(mma, /Éditeur pendant les tests : Marien Pelissier, entrepreneur individuel/);
  assert.match(mma, /<meta name="robots" content="noindex, nofollow">/);
  // Ce que la politique affirme : ni envoi, ni cookie, ni script ou ressource externe.
  assert.doesNotMatch(mma, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|document\.cookie|<form|<script[^>]*\ssrc=|<(?:link|img|iframe)\b|https?:\/\//i);
});

// 25/12/2026 : prix lisibles sans JavaScript, téléphone cliquable, menu sur téléphone, page du coaching en ligne
test("prix écrits dans la page identiques à ceux d'accueil.js", () => {
  const h = lire("index.html"), P = new Function("return " + /const PRIX=(\{.*\});/.exec(lire("assets/site/accueil.js"))[1])();
  const vu = (n) => new RegExp(`id="p${n}">(\\d+) € / mois<small>`).exec(h)[1];
  assert.deepEqual([1, 2, 3, 4].map(vu).map(Number), [P.a90[0] / 3, P.hebdo[12][0], P.mensuel[0], P.ligne]);
  const l = lire("coaching-sportif-en-ligne.html"); assert.ok(l.replace(/\u00a0/g, " ").includes(`${P.ligne} € par mois`) && l.includes(`"price": "${P.ligne}"`));
});
test("menu du téléphone, numéro cliquable et données structurées valides", () => {
  for (const p of readdirSync(racine).filter((f) => f.endsWith(".html") && lire(f).includes('<nav aria-label="Menu">'))) {
    const h = lire(p); assert.match(h, /<details class="mn">/, p); assert.match(h, /assets\/js\/menu\.js/, p); assert.match(h, /href="tel:\+33675359069"/, p);
    for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  }
});
test("cartes cadeaux : plus de délai de Noël dépassé", () => assert.doesNotMatch(sansCommentaires(lire("cartes-cadeaux.html")), /24\/12|20\/12|Spécial Noël/));
test("coaching en ligne : formulaire sur la page, formule déjà choisie, visio décrite comme dans les CGV", () => {
  const h = lire("coaching-sportif-en-ligne.html"), champs = (x) => [...x.matchAll(/ name="([a-z_]+)"/g)].map((m) => m[1]).filter((n) => !/^(viewport|description|theme|referrer|author|robots|twitter)/.test(n));
  assert.match(h, /name="choix" id="choix" value="Coaching en ligne"/); const forme = (f) => champs(/<form id="f"[\s\S]*?<\/form>/.exec(lire(f))[0]); assert.deepEqual(forme("coaching-sportif-en-ligne.html"), forme("index.html"));
  for (const f of ["index.html", "coaching-sportif-en-ligne.html", "assets/js/assistant-faq.js", "assets/js/assistant-faq.min.js", "assets/js/plateforme.js", "assets/js/plateforme.min.js", "assets/js/questionnaire.js", "assets/js/questionnaire.min.js"]) assert.doesNotMatch(lire(f).replace(/\u00a0|\\u00a0/g, " "), /visio chaque semaine/i, f);
});

test("pile d'avis 3D : les textes viennent de la page et restent lisibles sans 3D", () => {
  for (const [f, n] of [["index.html", 7], ["avis.html", 39]]) {
    const h = lire(f); assert.match(h, /class="pile"/); assert.match(h, /three\.min\.js" defer><\/script>[\s\S]*avis3d\.js" defer/); assert.match(h, /data-scene/); assert.match(h, /data-choix/);
    assert.equal((h.match(/<figure><blockquote>/g) || []).length, n, f); assert.equal((h.match(/<figcaption>[^<,]+, [^<]*20\d\d<\/figcaption>/g) || []).length, n, f);
  }
  assert.doesNotMatch(lire("assets/site/avis3d.js"), /innerHTML\s*=\s*[^'"]*\.q\b/);
});

// Code de la consommation L221-21 et D221-5 : fonctionnalité visible, directe, avec étape de confirmation (28/12/2026)
test("rétractation en ligne : lien sur chaque page de vente, formulaire complet, sans script", () => {
  for (const p of ["index.html", "cartes-cadeaux.html", "programmes.html", "pack-mental.html", "feu-vert.html", "quelle-formule.html", "coaching-sportif-en-ligne.html", "tarifs-coach-sportif-clermont-ferrand.html", "debuter-musculation-clermont-ferrand.html", "coach-perte-de-poids-clermont-ferrand.html", "parrainage.html", "appli.html", "avis.html", "cgv-coaching.html", "cgv-feu-vert.html"])
    assert.match(sansCommentaires(lire(p)), /<a href="(https:\/\/coachneiram\.fr\/)?retractation\.html">Renoncer au contrat ici<\/a>/, p);
  const h = lire("retractation.html");
  assert.match(h, /method="POST" action="https:\/\/coach-neiram-os\.pelissier-marien\.workers\.dev\/api\/site\/retractation"/);
  assert.match(h, /form-action https:\/\/coach-neiram-os\.pelissier-marien\.workers\.dev;/);
  for (const n of ["prenom", "nom", "contrat", "email"]) assert.match(h, new RegExp(`name="${n}"[^>]* required`), n);
  assert.match(h, /<button type="submit">Confirmer la rétractation<\/button>/);
  assert.match(lire("confidentialite.html"), /id="retractation"/);
});

// Le Labo Neiram (29/12/2026) : page alignée sur les CGV et sur la formule « labo » de coach-neiram-os.
test("Le Labo : prix, exclusions et résiliation affichés ; invitation transmise au paiement ; fermé tant qu'il n'y a pas de lien Stripe", () => {
  const h = lire("labo.html").replace(/\u00a0/g, " "), js = lire("assets/site/labo.js"), cgv = lire("cgv-coaching.html");
  for (const x of ["20 € par mois", "Prochain prélèvement", "Ce que tu n'as pas", "bouton « Résilier »", "41 leçons"]) assert.ok(h.includes(x), x);
  assert.equal((h.match(/<li><b>Mois \d+<\/b>/g) || []).length, 12);
  assert.ok(cgv.includes("Article 9 ter — Abonnement « Le Labo Neiram »") && cgv.includes("pour 20 € par mois, aux modules généraux"));
  assert.match(js, /client_reference_id/);
  const ouvert = /href="https:\/\/buy\.stripe\.com/.test(h);
  assert.equal(/content="noindex"/.test(h), !ouvert, "indexée seulement une fois ouverte"); assert.equal(h.includes("ouvrent bientôt"), !ouvert);
});

// Page du lien en bio TikTok (30/12/2026, demande de Muse, Issue 466 de neiram-business-os)
test("tiktok/ : 3 boutons dans l'ordre, prix de data/cartes.json, aucun prix Premium, liens existants", () => {
  const h = lire("tiktok/index.html"), appli = lire("appli.html");
  assert.deepEqual([...h.matchAll(/data-bouton="(\w+)"/g)].map((m) => m[1]), ["app", "base30", "instagram"]);
  const base30 = JSON.parse(lire("data/cartes.json")).cartes.find((c) => c.id === "base30");
  assert.deepEqual([...h.matchAll(/(\d+(?:,\d+)?)(?:&nbsp;| )€/g)].map((m) => Number(m[1].replace(",", "."))), base30.options.map((o) => o.prix));
  for (const [, u] of h.matchAll(/data-(?:ios|android)="([^"]+)"/g)) assert.ok(appli.includes(`href="${u}"`), u);
  for (const [, ref] of h.matchAll(/\s(?:href|src)="(\.\.\/[^"]+)"/g)) {
    const [f, ancre] = ref.slice(3).split("#");
    assert.ok(existsSync(join(racine, f)), ref);
    if (ancre) assert.ok(ids(lire(f)).has(ancre), ref);
  }
  for (const [, f] of h.matchAll(/url\(\.\.\/([^)]+)\)/g)) assert.ok(existsSync(join(racine, f)), f);
  assert.doesNotMatch(h, /domicile|<script>/i);
  assert.match(h, /data-consent-reopen/);
});
