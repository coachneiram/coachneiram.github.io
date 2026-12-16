#!/usr/bin/env node
// Génère le HTML des cartes cadeaux à partir de data/cartes.json (source unique).
// - cartes-cadeaux.html : <!-- hero:debut/fin --> (mise en scène de la carte vedette)
//                         <!-- cartes:debut/fin --> (toutes les fiches, par famille)
// - index.html          : <!-- offrir:debut/fin --> (carte vedette + tuiles de la section Offrir)
// Usage : node tools/cartes.mjs   (sans dépendance)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(racine, "data/cartes.json"), "utf8"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const euros = (n) => n.toLocaleString("fr-FR").replace(/ /g, "&#8239;") + "&nbsp;€";
const lienForm = (carte) => "index.html?carte=" + encodeURIComponent(carte) + "#contact";
const prixMin = (c) => (c.options ? Math.min(...c.options.map((o) => o.prix)) : c.prix);
const remplir = (s, o) => s.replace("{n}", o.n).replace("{label}", o.label || o.n);
const vedette = () => data.cartes.find((c) => c.id === data.vedette_accueil);

const LOGO = '<svg class="cc__logo" viewBox="0 0 52 24" aria-hidden="true"><rect x="0" y="5" width="7" height="14" rx="2"/><rect x="8" y="1" width="7" height="22" rx="2"/><rect x="15" y="10" width="22" height="4" rx="1"/><rect x="37" y="1" width="7" height="22" rx="2"/><rect x="45" y="5" width="7" height="14" rx="2"/></svg>';

/** Visuel « carte physique » (décoratif, masqué aux lecteurs d'écran). */
export function visuel(c, extra = "") {
  const nom = c.options && c.nVisuel !== false
    ? esc(c.nom) + " " + c.options.map((o) => `<span class="gift__n">${o.n}</span>`).join("")
    : esc(c.nom);
  return `<div class="cc${c.theme ? " cc--" + c.theme : ""}${extra}" aria-hidden="true"><span class="cc__brand">${LOGO}<b>Coach Neiram</b></span><span class="cc__chip"></span><span class="cc__label">Carte cadeau</span><span class="cc__name">${nom}</span><span class="cc__meta">${esc(c.meta)}</span><span class="cc__valid">Valable 12 mois</span></div>`;
}

/** Mise en scène du coffret : enveloppe, carte, message de l'offrant, QR code vers la vidéo de bienvenue. */
export function coffret(c) {
  return `<div class="coffret" aria-hidden="true"><div class="coffret__env"><span class="coffret__flap"></span></div><div class="coffret__note"><span class="coffret__to">Pour Julie,</span><span class="coffret__msg">ton message, écrit sur la carte</span></div><div class="coffret__card">${visuel(c, " cc--signature")}</div><div class="coffret__qr"><span class="coffret__code"></span><span>Vidéo de 30 s de Marien, à ton prénom</span></div></div>`;
}

function fiche(c) {
  const t = `g-${c.id}-t`;
  const fin = c.jusquau ? ` data-jusquau="${c.jusquau}"` : "";
  const conds = c.conditions || data.conditions;
  const optStripe = c.options && c.options.every((o) => o.stripe);
  const nomRadio = `n-${c.id}`;
  const nomCarte = (o) => remplir(c.carte, o).replace(/^Carte cadeau : /, "");
  const offrir = (o) => `Offrir · ${euros(o.prix)}<span class="sr-only"> (${esc(nomCarte(o))})</span>`;
  let prix;
  if (c.options) {
    prix = `<fieldset class="seg"><legend class="sr-only">${esc(c.legende || "Choix")}</legend>${c.options
      .map((o, i) => `<label><input type="radio" name="${nomRadio}" value="${o.n}"${i === 0 ? " checked" : ""}${optStripe ? ` data-stripe="${esc(o.stripe)}" data-offrir="${esc(offrir(o))}"` : ""}><span>${esc(o.label || o.n)}</span></label>`)
      .join("")}</fieldset>
      <dl class="gift__rows">${c.options
        .map((o) => {
          const label = remplir(c.carte, o);
          const cta = optStripe ? "" : `<dd><a class="btn btn--yellow btn--block" href="${esc(lienForm(label))}" data-carte="${esc(label)}">${esc(remplir(c.bouton, o))}</a></dd>`;
          return `<div><dt>${esc(o.label || o.n)} <small>${esc(o.detail)}</small></dt><dd class="gift__price">${euros(o.prix)}</dd>${cta}</div>`;
        })
        .join("")}</dl>`;
  } else {
    prix = `<p class="gift__price">${euros(c.prix)}</p>`;
  }
  const sous = `<p class="gift__cond">${esc(c.sousPrix ? c.sousPrix + " · " + conds.slice(1).join(" · ") : conds.join(" · "))}</p>`;
  const pay = c.stripe || optStripe ? "Paiement sécurisé Stripe · carte envoyée sous 24&nbsp;h" : "Je vous recontacte sous 48&nbsp;h avec le lien de paiement sécurisé";
  const bouton = optStripe
    ? `<a class="btn btn--yellow btn--block" href="${esc(c.options[0].stripe)}" rel="noopener" data-stripe-pour="${nomRadio}">${offrir(c.options[0])}</a><p class="gift__pay">${pay}</p>`
    : c.options
      ? `<p class="gift__pay">${pay}</p>`
      : c.stripe
        ? `<a class="btn btn--yellow btn--block" href="${esc(c.stripe)}" rel="noopener">${esc(c.bouton)}</a><p class="gift__pay">${pay}</p>`
        : `<a class="btn btn--yellow btn--block" href="${esc(lienForm(c.carte))}" data-carte="${esc(c.carte)}">${esc(c.bouton)}</a><p class="gift__pay">${pay}</p>`;
  return `<article class="gift${c.options ? " gift--packs" : ""}${c.vedette ? " gift--star" : ""}${c.coffret ? " gift--coffret" : ""} reveal" id="${c.id}" aria-labelledby="${t}"${fin}>
      <div class="gift__stage">${c.coffret ? coffret(c) : visuel(c)}</div>
      <div class="gift__body">
        ${c.vedette ? `<p class="gift__flag">${esc(c.vedette)}</p>` : ""}<h3 class="gift__title" id="${t}">${esc(c.titre)}</h3>
        ${prix}
        ${sous}
        <ul class="gift__list">${c.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
        ${c.precision ? `<p class="gift__note">${esc(c.precision)}</p>` : ""}${c.garantie ? `<p class="gift__guarantee"><strong>Garantie</strong> ${esc(c.garantie)}</p>` : ""}${c.passerelle ? `<p class="gift__note gift__note--bridge${c.passerelleSolo ? " gift__credit--solo" : ""}">${esc(c.passerelle)}</p>` : ""}
        ${bouton}
      </div>
    </article>`;
}

export function pageCartes() {
  return data.familles
    .map((f) => {
      const cartes = data.cartes.filter((c) => c.famille === f.id);
      const fin = f.jusquau ? ` data-jusquau="${f.jusquau}"` : "";
      return `<section class="fam fam--${f.id}" id="${f.id}" aria-labelledby="fam-${f.id}-t"${fin}>
  <div class="wrap">
    <header class="fam__head reveal"><h2 class="h2" id="fam-${f.id}-t">${esc(f.titre)}</h2><p class="lead">${esc(f.chapeau)}</p></header>
    <div class="fam__list">
    ${cartes.map(fiche).join("\n    ")}
    </div>
  </div>
</section>`;
    })
    .join("\n");
}

/** En-tête de la page cartes : la carte vedette mise en scène. */
export function eventail() {
  return coffret(vedette());
}

export function blocOffrir() {
  const v = vedette();
  const tuiles = [];
  for (const f of data.familles.filter((x) => x.tuile)) {
    const min = Math.min(...data.cartes.filter((c) => c.famille === f.id).map(prixMin));
    tuiles.push({ href: `cartes-cadeaux.html#${f.id}`, k: f.tuile.etiquette, t: f.tuile.titre, p: "dès " + euros(min) });
  }
  for (const c of data.cartes.filter((x) => x.tuile)) {
    tuiles.push({ href: `cartes-cadeaux.html#${c.id}`, k: c.tuile.etiquette, t: c.tuile.titre, p: esc(c.tuile.prix).replace(/ €/g, "&nbsp;€"), star: true });
  }
  const saison = data.cartes.filter((c) => c.jusquau);
  const noel = saison
    .map((c) => {
      const [a, m, j] = c.jusquau.split("-");
      return `<p class="season-note" data-jusquau="${c.jusquau}">Pour Noël, la carte ${esc(c.nom)} à ${euros(c.prix)} est en vente jusqu'au ${j}/${m}/${a}. <a href="cartes-cadeaux.html#${c.famille}">Voir la sélection de Noël</a></p>`;
    })
    .join("");
  const variantes = v.options ? v.options.map((o) => `${esc(o.label)} ${euros(o.prix)}`).join(" · ") : euros(v.prix);
  return `<div class="signature reveal">
        <div class="signature__visual">${coffret(v)}</div>
        <div class="signature__body">
          <p class="signature__k">${esc(v.vedette || "La carte signature")}</p>
          <h3 class="signature__t">${esc(v.titre)}</h3>
          <p class="signature__p">${variantes}</p>
          <details class="pli pli--dark" data-large-ouvert>
            <summary>Ce que contient la carte</summary>
            <ul class="gift__list">${v.points.slice(0, 4).map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          </details>
          ${v.garantie ? `<p class="gift__guarantee"><strong>Garantie</strong> ${esc(v.garantie)}</p>` : ""}
          <div class="actions"><a class="btn btn--yellow" href="cartes-cadeaux.html#${v.id}">Découvrir ${esc(v.nom)}</a></div>
        </div>
      </div>
      <ul class="offer-rail" role="list">${tuiles
        .map((t) => `<li><a class="offer-tile${t.star ? " offer-tile--year" : ""}" href="${t.href}"><span class="offer-tile__k">${esc(t.k)}</span><strong>${esc(t.t)}</strong><span class="offer-tile__p">${t.p}</span></a></li>`)
        .join("")}</ul>
      ${noel}`;
}

function injecter(fichier, marque, html) {
  const p = join(racine, fichier);
  const src = readFileSync(p, "utf8");
  const re = new RegExp(`(<!-- ${marque}:debut[^>]*-->)[\\s\\S]*?(<!-- ${marque}:fin -->)`);
  if (!re.test(src)) throw new Error(`Marqueurs ${marque} absents de ${fichier}`);
  writeFileSync(p, src.replace(re, `$1\n${html}\n$2`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  injecter("cartes-cadeaux.html", "cartes", pageCartes());
  injecter("cartes-cadeaux.html", "hero", eventail());
  injecter("index.html", "offrir", blocOffrir());
  console.log("OK : cartes générées depuis data/cartes.json");
}
