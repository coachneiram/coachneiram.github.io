// Vérifications du site statique (node --test tools/*.test.mjs) :
// liens internes et ancres, cartes cadeaux à jour, mentions interdites.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pageCartes, blocOffrir, eventail } from "./cartes.mjs";

const racine = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = ["index.html", "cartes-cadeaux.html"];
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

test("ancres historiques de l'accueil conservées", () => {
  const presentes = ids(lire("index.html"));
  for (const a of ["nav", "top", "trouver", "plateforme", "espace-membres", "outils", "methode", "formules", "services", "f-hebdo", "f-mensuel", "f-ligne", "f-feuvert", "f-consult", "avis", "resultats", "competition", "apropos", "programmes", "appli", "faq", "contact", "reseaux", "parrainage", "offrir", "comparatif"])
    assert.ok(presentes.has(a), `ancre #${a} manquante`);
});

test("les cartes du HTML correspondent à data/cartes.json", () => {
  assert.ok(lire("cartes-cadeaux.html").includes(pageCartes()), "relancer node tools/cartes.mjs");
  assert.ok(lire("cartes-cadeaux.html").includes(eventail()));
  assert.ok(lire("index.html").includes(blocOffrir()));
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

test("le formulaire garde le même service et la même adresse", () => {
  const html = lire("index.html");
  assert.ok(html.includes('action="https://formsubmit.co/coachingbymarien@gmail.com"'));
  assert.ok(html.includes('name="_next" value="https://coachneiram.github.io/merci.html"'));
});

test("plus aucune bibliothèque de défilement tierce", () => {
  const html = lire("index.html");
  assert.ok(!/gsap|ScrollTrigger|lenis/i.test(html));
  assert.ok(!readdirSync(join(racine, "assets/js/vendor")).some((f) => /gsap|lenis|ScrollTrigger/i.test(f)));
});
