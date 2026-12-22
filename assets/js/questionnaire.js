/* =========================================================
   COACH NEIRAM — Questionnaire « Quelle formule pour toi ? »
   Calcul 100 % local : aucune réponse n'est envoyée ni stockée,
   sauf si le visiteur choisit lui-même WhatsApp ou le formulaire.
   Prix et contenus : ceux publiés sur index.html (#prix).
   ========================================================= */
(function () {
  "use strict";
  var doc = document;
  var form = doc.querySelector("[data-qf]");
  if (!form) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var steps = [].slice.call(form.querySelectorAll(".quiz__step"));
  var result = form.querySelector("[data-qf-result]");
  var back = form.querySelector("[data-qf-back]");
  var bar = form.querySelector("[data-qf-bar]");
  var count = form.querySelector("[data-qf-count]");
  var WA = "https://wa.me/33675359069";
  var IG = "https://instagram.com/coachneiram";
  var cur = 0;

  var F = {
    a90: { n: "12 semaines pour être autonome", p: "840\u00a0€ pour 12 semaines (3 × 280\u00a0€)", h: "index.html#f-autonome" },
    h6: { n: "Chaque semaine avec moi · 6 mois", p: "250\u00a0€ / mois", h: "index.html#f-hebdo" },
    h12: { n: "Chaque semaine avec moi · 12 mois", p: "220\u00a0€ / mois", h: "index.html#f-hebdo" },
    mens: { n: "Chaque mois avec moi", p: "210\u00a0€ / mois, 3 mois minimum", h: "index.html#f-mensuel" },
    ligne: { n: "Coaching en ligne", p: "150\u00a0€ / mois, 3 mois minimum", h: "index.html#f-ligne" },
    fv: { n: "Feu Vert", p: "59\u00a0€ le cycle de 6 semaines (cohorte fondatrice, puis 89\u00a0€)", h: "feu-vert.html" },
    a4g: { n: "Analyse 4 Gestes", p: "80\u00a0€, une séance d'1 h", h: "index.html#f-analyse" },
    bin: { n: "Binôme (à deux)", p: "Une séance par mois à 150\u00a0€ / mois par personne, 3 mois minimum", h: "index.html#binome" }
  };
  // Une ligne pour présenter chaque formule quand elle sort en alternative.
  var ALT = {
    a90: "12 semaines en tête-à-tête pour apprendre à t'entraîner seul en salle, avec une garantie de présence.",
    h6: "1 séance par semaine avec moi, l'appli de suivi et ton programme ajusté chaque semaine.",
    h12: "Le tarif le plus bas du suivi hebdo\u00a0: 1 séance par semaine, l'appli de suivi, ton programme ajusté.",
    mens: "1 séance par mois pour le bilan et la technique, la plateforme entre les séances.",
    ligne: "Programme personnalisé, corrections vidéo sous 48 h, visio chaque semaine si besoin.",
    fv: "Les 8 gestes de base en 6 semaines, en petit groupe, en ligne.",
    a4g: "1 h en salle pour tester\u00a0: tes 4 gestes filmés et corrigés, 80\u00a0€ déduits si tu prends ensuite une séance par semaine, sous 15 jours.",
    bin: "Si tu viens à deux\u00a0: un créneau commun, un programme pour chacun, −30\u00a0% par personne. Une séance par mois revient à 150\u00a0€ par mois, une séance par semaine sur 12 mois à 155\u00a0€."
  };
  var LIB = {
    lieu: { salle: "en salle à Clermont-Ferrand", distance: "à distance" },
    objectif: { poids: "perdre du poids", reprise: "reprendre le sport", muscle: "prendre du muscle", force: "devenir plus fort", forme: "retrouver la forme" },
    niveau: { debut: "je débute ou je reprends", parfois: "salle sans régularité", regulier: "entraînement régulier" },
    accomp: { coach: "un coach chaque semaine", point: "je m'entraîne seul, avec un regard expert", groupe: "apprendre les bases en groupe" },
    dispo: { peu: "1 à 2 créneaux par semaine", plus: "3 créneaux ou plus", variable: "emploi du temps variable" },
    budget: { b1: "moins de 100\u00a0€", b2: "autour de 150\u00a0€", b3: "200 à 250\u00a0€", b4: "plus de 250\u00a0€" },
    horizon: { test: "tester d'abord", m3: "3 mois", m6: "6 mois", m12: "un an ou plus" }
  };

  function val(name) { var c = form.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ""; }
  function answers() { var a = {}; for (var k in LIB) a[k] = val(k); return a; }

  // Suivi hebdo : 6 ou 12 mois. Pour 3 mois, la formule est AUTONOME 90 (12 semaines, 3 × 280 €).
  // Sans horizon (« tester d'abord »), le budget choisit l'engagement dont le prix mensuel s'en approche.
  var PRIX_H = { a90: 280, h6: 250, h12: 220 };
  function hebdo(a) {
    if (a.horizon === "m3") return "a90";
    if (a.horizon === "m6") return "h6";
    if (a.horizon === "m12") return "h12";
    return a.budget === "b2" ? "h12" : "h6";
  }

  // Arbre de décision. Renvoie { m: formule conseillée, alt: alternative, why: raison (2 lignes), tip: précision facultative }.
  function reco(a) {
    var r;
    if (a.lieu === "distance") {
      if (a.accomp === "groupe" || (a.niveau === "debut" && a.budget === "b1"))
        r = { m: "fv", alt: "ligne", why: "Tu veux apprendre les bases à distance. Feu Vert t'apprend les 8 gestes de base en 6 semaines, en petit groupe, avec mes corrections vidéo." };
      else {
        // Seule formule individuelle à distance : le coaching en ligne. L'Analyse 4 Gestes reste possible si la personne peut venir une fois en salle.
        r = { m: "ligne", alt: a.niveau === "debut" && a.budget !== "b1" ? "fv" : "a4g", why: a.budget === "b1"
          ? "À distance, le suivi individuel le plus accessible est le coaching en ligne\u00a0: programme personnalisé, corrections vidéo sous 48 h et visio si besoin, pour 150\u00a0€ par mois."
          : a.horizon === "test"
            ? "Tu veux tester avant de t'engager longtemps\u00a0: la durée du coaching en ligne se fixe avec moi avant de commencer. Programme personnalisé et corrections vidéo sous 48 h."
            : "Tu ne peux pas venir à Clermont-Ferrand et tu veux un suivi individuel\u00a0: programme personnalisé, mis à jour selon ta progression, et corrections vidéo sous 48 h." };
        if (r.alt === "a4g") r.altWhy = "Si tu peux venir une fois à Fitness Park Le Brezet\u00a0: 1 h en salle, tes 4 gestes filmés et corrigés, et une fiche de tes 3 priorités pour la suite.";
      }
      return r;
    }
    // En salle
    var suivi, why;
    if (a.accomp === "groupe") {
      return { m: "fv", alt: a.budget === "b1" ? "a4g" : a.budget === "b2" ? "mens" : "a90", why: "Tu veux apprendre les bases en petit groupe. Feu Vert se fait en ligne\u00a0: 6 semaines pour apprendre les 8 gestes de base, en petit groupe, avec mes corrections vidéo." };
    }
    if (a.accomp === "point") {
      if (a.niveau === "debut") { suivi = "a90"; why = "Tu veux t'entraîner seul, mais tu débutes. En 12 semaines, tu apprends à mener seul ta séance à Fitness Park\u00a0: réglages, échauffement, tes 4 gestes, tes charges."; }
      else { suivi = "mens"; why = "Tu t'entraînes déjà et tu veux un regard expert régulier\u00a0: 1 séance par mois pour le bilan et la technique, ton programme en autonomie et la plateforme entre les séances."; }
    } else {
      if (a.niveau === "debut") { suivi = "a90"; why = "Tu débutes ou tu reprends, et tu veux un coach chaque semaine. En 12 semaines, une séance par semaine avec moi, tu apprends à t'entraîner seul et sans te blesser."; }
      else if (a.horizon === "m3") { suivi = "a90"; why = "Tu veux ton coach chaque semaine, sur 3 mois\u00a0: 12 séances en tête-à-tête, tes gestes filmés au début, au milieu et à la fin, et ton programme pour continuer seul ensuite."; }
      else { suivi = hebdo(a); why = "Tu veux ton coach chaque semaine\u00a0: une séance en tête-à-tête à Fitness Park, l'appli de suivi, et ton programme ajusté chaque semaine selon ta progression."; }
    }
    // Autour de 150 € : aucune formule en salle seul à ce prix ; la plus proche est le Suivi Mensuel (210 €), le Binôme en alternative.
    if (a.budget === "b2" && a.horizon !== "test")
      return { m: "mens", alt: "bin", why: "Pour un budget autour de 150\u00a0€, c'est la formule en salle la plus proche\u00a0: 1 séance par mois pour le bilan et la technique, ton programme et la plateforme entre les séances." };
    if (a.budget === "b2") suivi = "mens";
    if (a.budget === "b1" || a.horizon === "test")
      return { m: "a4g", alt: suivi, why: "Pour tester avant de t'engager\u00a0: 1 h en salle, tes 4 gestes filmés et corrigés, une fiche de tes 3 priorités. Les 80\u00a0€ sont déduits si tu prends ensuite une séance par semaine, sous 15 jours." };
    r = { m: suivi, why: why };
    if (suivi === "a90") r.alt = a.horizon === "m12" ? "h12" : "h6";
    else if (suivi === "mens") r.alt = hebdo(a);
    else if (suivi === "h6") r.alt = "h12";
    else r.alt = "mens";
    if (suivi === "mens") r.altWhy = "Pour " + (PRIX_H[r.alt] - 210) + " € de plus par mois, 1 séance chaque semaine au lieu d'une par mois, avec l'appli de suivi.";
    if (a.dispo === "variable" && suivi !== "mens") r.tip = "Ton emploi du temps bouge\u00a0? L'appli te propose des séances de 15, 30 ou 45 minutes quand la semaine déraille.";
    else if (suivi === "h6" && a.budget === "b3") r.tip = "Le prix baisse avec l'engagement\u00a0: 250\u00a0€ par mois sur 6 mois, 220\u00a0€ sur 12 mois.";
    return r;
  }

  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
  var ICON_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>';
  function btn(cls, href, icon, label, aria) {
    var b = el("a", "btn " + cls); b.href = href; b.target = "_blank"; b.rel = "noopener"; if (aria) b.setAttribute("aria-label", aria);
    b.innerHTML = icon; b.appendChild(doc.createTextNode(label)); return b;
  }
  function resume(a) {
    return ["Lieu\u00a0: " + LIB.lieu[a.lieu], "Objectif\u00a0: " + LIB.objectif[a.objectif], "Niveau\u00a0: " + LIB.niveau[a.niveau], "Accompagnement\u00a0: " + LIB.accomp[a.accomp], "Disponibilités\u00a0: " + LIB.dispo[a.dispo], "Budget\u00a0: " + LIB.budget[a.budget], "Horizon\u00a0: " + LIB.horizon[a.horizon]];
  }
  function hidden(f, name, value) { var i = el("input"); i.type = "hidden"; i.name = name; i.value = value; f.appendChild(i); }

  function render() {
    var a = answers(), r = reco(a), m = F[r.m], alt = F[r.alt];
    var lignes = resume(a);
    var msg = "Bonjour Marien, j'ai fait le questionnaire sur ton site.\nFormule conseillée\u00a0: " + m.n + " (" + m.p + ")\nAlternative\u00a0: " + alt.n + "\n" + lignes.join("\n") + "\nOn peut en parler\u00a0?";
    result.textContent = "";
    var box = el("div", "qf-res");

    var card = el("div", "result-card");
    card.appendChild(el("p", "result-card__k", "La formule qui te correspond"));
    card.appendChild(el("p", "result-card__name", m.n));
    card.appendChild(el("p", "result-card__price", m.p));
    card.appendChild(el("p", "result-card__why", r.why));
    if (r.tip) card.appendChild(el("p", "result-card__tip", r.tip));
    var det = el("a", "link", "Voir le détail de la formule"); det.href = m.h; det.style.color = "var(--yellow)";
    var pd = el("p"); pd.appendChild(det); card.appendChild(pd);
    box.appendChild(card);

    var cta = el("div", "qf-cta");
    cta.appendChild(el("p", "qf-note", "On en parle\u00a0? Un appel découverte de 20 min est offert, sans engagement."));
    cta.appendChild(btn("btn--wa", WA + "?text=" + encodeURIComponent(msg), ICON_WA, "Échanger sur WhatsApp", "Échanger sur WhatsApp avec le résultat du questionnaire"));
    cta.appendChild(btn("btn--dark", IG, ICON_IG, "M'écrire sur Instagram", "M'écrire sur Instagram, @coachneiram"));
    box.appendChild(cta);

    var al = el("div", "qf-alt");
    al.appendChild(el("p", "qf-alt__k", "Autre option possible"));
    al.appendChild(el("p", "qf-alt__n", alt.n + " · " + alt.p));
    al.appendChild(el("p", null, r.altWhy || ALT[r.alt]));
    var ad = el("a", "link", "Voir cette formule"); ad.href = alt.h; var pa = el("p"); pa.appendChild(ad); al.appendChild(pa);
    box.appendChild(al);

    // Envoi par le formulaire existant (FormSubmit, même adresse et même page de remerciement que l'accueil)
    var d = el("details", "qf-form");
    d.appendChild(el("summary", null, "Ou laisse ton numéro, je te rappelle"));
    var f = el("form", "qf-form__grid"); f.method = "POST"; f.action = "https://formsubmit.co/coachingbymarien@gmail.com";
    hidden(f, "_subject", "Questionnaire formule - Site Coach Neiram");
    hidden(f, "_next", "https://coachneiram.fr/merci.html");
    hidden(f, "_template", "table");
    hidden(f, "choix", m.n);
    hidden(f, "alternative", alt.n);
    hidden(f, "objectif", LIB.objectif[a.objectif]);
    hidden(f, "questionnaire", lignes.join(" · "));
    var hp = el("input", "hp"); hp.type = "text"; hp.name = "_honey"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true"); f.appendChild(hp);
    var l1 = el("label", null, "Ton prénom"); var i1 = el("input"); i1.type = "text"; i1.name = "prenom"; i1.required = true; i1.autocomplete = "given-name"; l1.appendChild(i1); f.appendChild(l1);
    var l2 = el("label", null, "Ton téléphone"); var i2 = el("input"); i2.type = "tel"; i2.name = "telephone"; i2.required = true; i2.autocomplete = "tel"; i2.inputMode = "tel"; l2.appendChild(i2);
    l2.appendChild(el("small", null, "Pour te rappeler, rien d'autre. N'indique aucune information de santé.")); f.appendChild(l2);
    var s = el("button", "btn btn--yellow", "Envoyer ma demande"); s.type = "submit"; f.appendChild(s);
    var cf = el("p", "qf-note"); cf.appendChild(doc.createTextNode("Ta demande et tes réponses m'arrivent par e-mail. ")); var lc = el("a", "link", "Politique de confidentialité"); lc.href = "confidentialite.html"; cf.appendChild(lc); f.appendChild(cf);
    // Secours : si l'envoi traîne (panne de FormSubmit), la demande part par WhatsApp en un geste
    var sos = el("p", "qf-note", "L'envoi est trop long. "), sl = el("a", "link", "Envoyer ma demande sur WhatsApp"), st;
    sos.hidden = true; sos.setAttribute("role", "status"); sl.rel = "noopener"; sos.appendChild(sl);
    sos.appendChild(doc.createTextNode(" ou appelle le 06\u00a075\u00a035\u00a090\u00a069.")); f.insertBefore(sos, cf);
    f.addEventListener("submit", function () {
      sl.href = WA + "?text=" + encodeURIComponent("Bonjour Marien, j'ai fait le questionnaire.\nPrénom : " + i1.value.trim() + "\nTéléphone : " + i2.value.trim() + "\nFormule : " + m.n);
      clearTimeout(st); st = setTimeout(function () { sos.hidden = false; }, 8000);
    });
    window.addEventListener("pageshow", function () { clearTimeout(st); sos.hidden = true; });
    d.appendChild(f);
    box.appendChild(d);

    var re = el("button", "qf-restart", "Recommencer le questionnaire"); re.type = "button";
    re.addEventListener("click", function () { form.querySelectorAll("input:checked").forEach(function (i) { i.checked = false; }); go(0); var i = steps[0].querySelector("input"); if (i) i.focus(); window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
    box.appendChild(re);
    result.appendChild(box);
  }

  function go(n) {
    cur = n;
    steps.forEach(function (s, k) { s.classList.toggle("is-on", k === n); });
    result.hidden = n < steps.length;
    back.hidden = n === 0;
    bar.style.width = Math.min(1, (n + 1) / steps.length) * 100 + "%";
    count.textContent = n < steps.length ? "Question " + (n + 1) + " sur " + steps.length : "Ta recommandation";
  }
  function top(force) { // garde la question (ou le résultat) sous la barre du haut
    var hd = doc.querySelector(".qf-top"), off = (hd ? hd.getBoundingClientRect().height : 56) + 8;
    var r = form.getBoundingClientRect(), y = r.top + window.scrollY - off;
    if (force || r.top < off || r.top > window.innerHeight * 0.35) window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }
  var lastKey = "", byKeyboard = false;
  form.addEventListener("keydown", function (e) { lastKey = e.key; byKeyboard = true; });
  form.addEventListener("pointerdown", function () { lastKey = ""; byKeyboard = false; });
  function advance(k) {
    setTimeout(function () {
      if (k < steps.length - 1) {
        go(k + 1); top(true);
        var f = steps[k + 1].querySelector("input:checked") || steps[k + 1].querySelector("input");
        if (byKeyboard && f) f.focus({ preventScroll: true });
      } else { render(); go(steps.length); top(true); result.focus({ preventScroll: true }); }
    }, reduce ? 0 : 220);
  }
  steps.forEach(function (s, k) {
    s.querySelectorAll("input").forEach(function (inp) {
      // Flèches : changent l'option ; Entrée, Espace ou un clic : valident.
      inp.addEventListener("click", function () { if (/^Arrow/.test(lastKey)) { lastKey = ""; return; } advance(k); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.checked = true; advance(k); } });
    });
  });
  back.addEventListener("click", function () {
    var n = Math.max(0, Math.min(cur, steps.length) - 1); go(n);
    var f = steps[n].querySelector("input:checked") || steps[n].querySelector("input"); if (f) f.focus();
  });
  go(0);
  // Exposé pour les tests automatisés (lecture seule).
  window.__qfReco = reco;
})();
