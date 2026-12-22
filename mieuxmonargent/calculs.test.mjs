// Tests des calculs de MieuxMonArgent (node --test mieuxmonargent/calculs.test.mjs).
// Les fonctions pures sont lues dans le bloc <script id="mma-calculs"> de index.html.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const bloc = /<script id="mma-calculs">([\s\S]*?)<\/script>/.exec(html);
assert.ok(bloc, "bloc mma-calculs introuvable");
const ctx = {};
vm.runInNewContext(bloc[1] + "\nthis.C = MMA_CALCULS;", ctx);
const C = ctx.C;
const solde = (r, j) => r.jours.find((d) => d.jour === j).solde;

test("projection #479 : le 12, solde 630 €, échéances 14/18/23, paie le 28 → −20 € le 23", () => {
  const r = C.projection({
    solde: 630, annee: 2026, mois: 12, jour: 12, jourPaie: 28, netPaie: 1800,
    factures: [{ montant: 145, jour: 14 }, { montant: 85, jour: 18 }, { montant: 420, jour: 23 }],
  });
  assert.equal(solde(r, 14), 485);
  assert.equal(solde(r, 18), 400);
  assert.equal(solde(r, 23), -20);
  assert.equal(r.minSolde, -20);
  assert.deepEqual({ ...r.dateMin }, { annee: 2026, mois: 12, jour: 23 });
  assert.deepEqual([...r.negatifs.map((d) => d.jour)], [23, 24, 25, 26, 27]);
  assert.equal(r.prochainePaie.jour, 28);
  assert.equal(r.prochainePaie.solde, 1780);
  assert.equal(r.jours.length, 16); // du 13 au 28 inclus
});

test("projection : paie déjà passée ce mois → jusqu'à la paie du mois suivant", () => {
  const r = C.projection({ solde: 100, annee: 2026, mois: 12, jour: 29, jourPaie: 28, netPaie: 1000,
    factures: [{ montant: 150, jour: 2 }] });
  assert.deepEqual([r.prochainePaie.annee, r.prochainePaie.mois, r.prochainePaie.jour], [2027, 1, 28]);
  assert.equal(r.minSolde, -50);
  assert.equal(r.negatifs[0].jour, 2);
});

test("février 28 jours : paie et échéance le 31 → le 28 ; mois de 30 jours → le 30", () => {
  assert.equal(C.joursDansMois(2027, 2), 28);
  assert.equal(C.joursDansMois(2028, 2), 29);
  assert.equal(C.jourEffectif(31, 2027, 2), 28);
  assert.equal(C.jourEffectif(31, 2027, 4), 30);
  const r = C.projection({ solde: 200, annee: 2027, mois: 2, jour: 20, jourPaie: 31, netPaie: 1500,
    factures: [{ montant: 300, jour: 31 }, { montant: 50, jour: 30 }] });
  assert.deepEqual([r.prochainePaie.mois, r.prochainePaie.jour], [2, 28]);
  assert.equal(r.jours.length, 8); // du 21 au 28 inclus
  assert.equal(r.prochainePaie.solde, 200 - 300 - 50 + 1500);
  assert.equal(r.minSolde, 200); // paie et échéances le même jour : solde de fin de journée
});

test("enveloppes : 49,03 € à 50/30/20 → somme exacte 49,03 €", () => {
  const e = C.repartir(49.03, [50, 30, 20]);
  assert.deepEqual([...e], [24.52, 14.71, 9.8]);
  assert.equal(Math.round(e.reduce((s, x) => s + x, 0) * 100), 4903);
});

test("enveloppes : somme exacte et aucun montant négatif sur une grille de cas", () => {
  for (let c = 0; c <= 20000; c += 7) {
    for (const parts of [[50, 30, 20], [35, 35, 30], [55, 45, 0], [5, 90, 5], [100, 0, 0], [0, 0, 100]]) {
      const e = C.repartir(c / 100, parts).map((x) => Math.round(x * 100));
      assert.equal(e[0] + e[1] + e[2], c);
      assert.ok(e.every((x) => x >= 0));
    }
  }
});
