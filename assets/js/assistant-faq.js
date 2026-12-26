/* =========================================================
   COACH NEIRAM — Assistant : fenêtre et réponses
   Chargé à la demande par assistant.js. Réponses tirées du site
   (index.html, feu-vert.html, cartes-cadeaux.html) et des CGV.
   Le texte saisi n'est jamais injecté en HTML (textContent).
   ========================================================= */
(function () {
  "use strict";
  var api = window.__cna; if (!api || api.open) return;
  var doc = document, html = doc.documentElement, el = api.el, root = api.root;
  var WA = "https://wa.me/33675359069", IG = "https://instagram.com/coachneiram";
  var Q = "quelle-formule.html", H = "index.html";

  // [question, mots-clés, réponse, lien, libellé du lien]
  var FAQ = [
    ["Trouver ma formule", "formule choisir choix laquelle quelle conseil recommande adapte correspond questionnaire quiz", "Réponds à 7 questions en une minute : je te propose la formule qui colle à ton objectif, ton rythme et ton budget, avec une alternative.", Q, "Faire le questionnaire"],
    ["Où ont lieu les séances ?", "lieu adresse salle fitness park brezet clermont situe trouve endroit", "À Fitness Park Clermont Le Brezet, 21 avenue de l'Agriculture, 63100 Clermont-Ferrand, où Marien intervient comme coach indépendant. L'accès à la salle n'est pas compris dans le coaching (sauf les 2 visites de la carte BASE 30). Le coaching en ligne se fait partout en France."],
    ["Comment se passe un suivi ?", "deroule passe fonctionne marche commence premiere analyse etapes", "Tout commence par une Analyse 4 Gestes filmée. Ensuite : tes séances avec Marien, ton programme en autonomie entre les séances, la plateforme (programme, menus, modules, messagerie) et des corrections vidéo sous 24 à 48 h. Un re-test filmé toutes les 12 semaines en Suivi Hebdomadaire, tous les 3 mois en Suivi Mensuel.", H + "#methode", "Voir les 12 semaines"],
    ["Hebdo, mensuel ou en ligne : quelle différence ?", "difference hebdo hebdomadaire mensuel ligne distance comparer compare entre", "Chaque semaine avec moi : 1 séance par semaine en salle et l'appli de suivi, 250\u00a0€ par mois sur 6 mois ou 220\u00a0€ sur 12 mois. Chaque mois avec moi : 1 séance par mois, 210\u00a0€ par mois, 3 mois minimum. Coaching en ligne : à distance, programme personnalisé, corrections vidéo sous 48 h, visio si besoin, 150\u00a0€ par mois, 3 mois minimum.", H + "#prix", "Voir les formules"],
    ["Combien ça coûte ?", "prix tarif tarifs combien coute cout cher euros budget tva", "Les prix sont affichés : Analyse 4 Gestes 80\u00a0€, coaching en ligne 150\u00a0€ par mois, une séance par mois 210\u00a0€ par mois, une séance par semaine 220 ou 250\u00a0€ par mois, 12 semaines pour être autonome 840\u00a0€. Feu Vert : 59\u00a0€ le cycle pour la cohorte fondatrice, 89\u00a0€ ensuite. TVA non applicable.", H + "#prix", "Voir les formules"],
    ["Je débute, c'est pour moi ?", "debute debutant debutante jamais commencer novice zero reprendre reprise niveau", "Oui. La plupart des personnes accompagnées débutent. La formule « 12 semaines pour être autonome » est faite pour ça : une séance par semaine en tête-à-tête pour apprendre à t'entraîner seul en salle. Pour démarrer en petit groupe en ligne, il y a Feu Vert, 59\u00a0€ le cycle pour la cohorte fondatrice.", H + "#f-autonome", "Voir les 12 semaines"],
    ["C'est quoi Feu Vert ?", "feu vert groupe collectif cohorte gestes", "Un coaching 100 % à distance de 6 semaines pour débuter la musculation dans ta salle, en petit groupe : les 8 gestes de base, tes vidéos corrigées en privé, 1 live par semaine. 12 places par cohorte. Liste prioritaire ouverte, sans paiement : la date de démarrage te sera confirmée par e-mail, et la cohorte ouvre à partir de 8 réservations confirmées. 59\u00a0€ le cycle pour la cohorte fondatrice, puis 89\u00a0€.", "feu-vert.html", "Découvrir Feu Vert"],
    ["Qu'est-ce qu'il faut pour commencer ?", "faut besoin commencer demarrer inscrire inscription premier pas appel decouverte", "Un appel découverte offert de 20 minutes, au téléphone ou en visio, sans engagement : tu dis où tu en es, Marien te dit par où commencer. Pour les séances en salle, il te faut un accès à Fitness Park, qui n'est pas compris.", H + "#contact", "Demander mon appel offert"],
    ["L'appli et la plateforme sont-elles comprises ?", "appli application plateforme espace membre inclus compris comprise payant academie messagerie", "Oui. Les 4 formules, ÉLAN, CAP 90 et CAP 365 comprennent la plateforme : programme, menus par objectif, modules de l'Académie, messagerie avec ton coach, communauté. L'Analyse 4 Gestes, BASE 30, DÉCLIC et les packs de séances ouvrent un accès Découverte : messagerie avec Marien, 1er module de chaque parcours et un menu d'exemple, sans la communauté (avec un programme en plus, sauf pour l'Analyse seule). L'appli de suivi (journal, charges, chrono, bilans, retours vidéo) est comprise dans les suivis hebdomadaires : « Chaque semaine avec moi », « 12 semaines pour être autonome », CAP 90 et CAP 365.", H + "#plateforme", "Voir la plateforme"],
    ["Et l'alimentation ?", "alimentation nutrition manger repas menu menus regime diete calories", "Les suivis « Chaque semaine », « Chaque mois » et « En ligne » comprennent des recommandations alimentaires adaptées à ton objectif et des menus par objectif sur la plateforme. Avec « 12 semaines pour être autonome », tu as les menus, sans les recommandations. Ce sont des recommandations, pas un plan de nutrition personnalisé."],
    ["Combien de temps faut-il s'engager ?", "engagement engager minimum duree combien temps resilier resiliation arreter mois contrat", "Suivi Mensuel : 3 mois minimum, puis mois par mois, résiliable avec un mois de préavis. Suivi Hebdomadaire : 6 ou 12 mois, le prix mensuel baisse sur 12 mois. AUTONOME 90 : 12 semaines. Coaching en ligne : 3 mois minimum.", "cgv-coaching.html", "Lire les CGV"],
    ["Et si je dois annuler une séance ?", "annuler annulation reporter report absent empeche malade retard", "Préviens au moins 24 h avant : la séance est reportée sans frais. Moins de 24 h avant, ou si tu ne viens pas, elle est due, sauf force majeure ou motif médical justifié. En Suivi Hebdomadaire 12 mois, tu as 4 semaines de report par an pour tes vacances.", "cgv-coaching.html", "Lire les CGV"],
    ["Comment je paie ?", "payer paye payes paie paiement carte stripe plusieurs fois mensualites regler facture", "Les suivis se paient chaque mois, par paiement récurrent, pendant la durée d'engagement. AUTONOME 90 se paie en une fois ou en 3 mensualités de 280\u00a0€. Les cartes cadeaux se paient en ligne par paiement sécurisé Stripe, ou par lien de paiement envoyé après ta demande.", "cgv-coaching.html", "Lire les CGV"],
    ["Comment réserver ?", "reserver reservation rendez rdv contacter joindre rappeler telephone appeler", "Le plus simple : demande ton appel découverte offert avec le formulaire, ou écris directement à Marien sur WhatsApp ou Instagram. Réponse personnelle sous 48 h.", H + "#contact", "Ouvrir le formulaire"],
    ["Je peux offrir un coaching ?", "offrir cadeau carte cartes noel anniversaire base declic elan cap pack packs", "Oui. La carte BASE 30 (analyse filmée, 30 jours sur la plateforme et re-test à J+30) coûte 139\u00a0€ en solo et 239\u00a0€ en duo. Il existe aussi l'Analyse 4 Gestes (80\u00a0€), des packs de 3, 5 ou 10 séances, ÉLAN, CAP 90, CAP 365 et, jusqu'au 15/01/2027, DÉCLIC à 99\u00a0€. Chaque carte est valable 12 mois.", "cartes-cadeaux.html", "Voir les cartes cadeaux"],
    ["Je peux m'entraîner à deux ?", "deux duo binome ami amie conjoint couple ensemble", "Oui, avec l'option Binôme : un créneau commun, un programme pour chacun, et −30 % par personne. Par exemple 175 ou 155\u00a0€ par mois en hebdo, sur 6 ou 12 mois, 150\u00a0€ en mensuel, 590\u00a0€ par personne pour AUTONOME 90.", H + "#binome", "Voir les prix à deux"],
    ["Les résultats sont-ils garantis ?", "resultat resultats garanti garantie promesse rembourse remboursement kilos", "Non, et personne ne peut te les garantir honnêtement : ils dépendent de ton point de départ et de ta régularité. AUTONOME 90 a une garantie de présence, qui n'est pas une garantie de résultat, et l'Analyse 4 Gestes est remboursée si tu n'as rien appris d'utile."]
  ];

  // Recherche par mots-clés : mot exact 2 points, même racine (6 lettres) 1 point ; « où » compte comme « lieu ».
  function norm(s) { return s.toLowerCase().replace(/\bo[uù]\s+(se|sont|ont|est|faut|aller|trouver)\b/g, " lieu $1").replace(/où/g, " lieu ").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " "); }
  var STOP = " je j tu il on de du des le la les l un une et ou a au aux en est ce c ca pour pas que qui quoi mon ma mes ton ta tes se sur avec dans faire fait peux peut y comment quel quelle vous nous moi toi si bien bon bonjour merci svp ";
  var KEYS = FAQ.map(function (f) { return norm(f[1]).split(" "); });
  function find(text) {
    var words = norm(text).split(/\s+/).filter(function (w) { return w.length > 1 && STOP.indexOf(" " + w + " ") < 0; });
    var best = -1, score = 0;
    KEYS.forEach(function (keys, i) {
      var s = 0;
      words.forEach(function (w) {
        if (keys.indexOf(w) > -1) s += 2;
        else if (w.length > 5 && keys.some(function (k) { return k.length > 5 && k.slice(0, 6) === w.slice(0, 6); })) s += 1;
      });
      if (s > score) { score = s; best = i; }
    });
    return score >= 1 ? best : -1;
  }

  var CSS = ".cna button:focus-visible,.cna a:focus-visible,.cna input:focus-visible{outline:3px solid var(--y);outline-offset:3px}" +
    ".cna-d{position:fixed;inset:0;z-index:70;background:#fff;color:#1d1d1f;display:flex;flex-direction:column;height:100dvh}" +
    "@media(min-width:900px){.cna-d{inset:auto 24px 24px auto;width:390px;height:min(620px,calc(100vh - 48px));border-radius:22px;box-shadow:0 24px 70px rgba(0,0,0,.3);overflow:hidden}}" +
    ".cna-d[hidden]{display:none}" +
    ".cna-h{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 18px;padding-top:calc(12px + env(safe-area-inset-top));background:#000;color:#fff}" +
    ".cna-h p{margin:0;flex:1;font-size:13px;color:#a1a1a6;line-height:1.3}.cna-h strong{display:block;color:#fff;font-size:16px}" +
    ".cna-x{width:48px;height:48px;border-radius:50%;border:0;background:#1d1d1f;color:#fff;font-size:26px;line-height:1;cursor:pointer;flex:none}" +
    ".cna-l{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f5f5f7}" +
    ".cna-m{max-width:88%;padding:11px 14px;border-radius:18px;font-size:15px;line-height:1.45;margin:0;background:#fff;align-self:flex-start;white-space:pre-line;overflow-wrap:anywhere}" +
    ".cna-m.is-me{align-self:flex-end;background:#1d1d1f;color:#fff}" +
    ".cna-m a{display:inline-flex;align-items:center;margin-top:6px;color:#0066cc;font-weight:600;min-height:44px}" +
    ".cna-c{display:flex;flex-wrap:wrap;gap:8px}" +
    ".cna-c button{font:inherit;font-size:14px;min-height:44px;padding:8px 14px;border-radius:999px;border:1.5px solid #8e8e93;background:#fff;color:#1d1d1f;cursor:pointer;text-align:left}" +
    ".cna-c button.is-y{background:var(--y);border-color:var(--y);font-weight:700}" +
    ".cna-k{font-size:13px;color:#6e6e73;margin:2px 0 0}" +
    ".cna-s{display:flex;gap:8px}.cna-s a{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border-radius:999px;font-weight:700;font-size:14px;text-decoration:none;color:#fff;background:#167a42}.cna-s a+a{background:#1d1d1f}.cna-s svg{width:18px;height:18px}" +
    ".cna-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #d2d2d7;background:#fff}" +
    ".cna-f input{flex:1;min-width:0;font:inherit;font-size:16px;min-height:48px;padding:0 14px;border-radius:999px;border:1.5px solid #8e8e93}" +
    ".cna-f button{min-width:48px;min-height:48px;border-radius:999px;border:0;background:#000;color:var(--y);font-weight:700;cursor:pointer;padding:0 16px}" +
    ".cna-o,.cna-o body{overflow:hidden!important}";
  var I_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
  var I_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>';

  var st = el("style"); st.textContent = CSS; doc.head.appendChild(st);
  var d = el("div", "cna-d"); d.hidden = true; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "cna-ti");
  var h = el("div", "cna-h"), hp = el("p"), ti = el("strong", null, "Assistant automatique"); ti.id = "cna-ti";
  hp.appendChild(ti); hp.appendChild(doc.createTextNode("Réponses aux questions fréquentes"));
  var x = el("button", "cna-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Fermer l'assistant");
  h.appendChild(hp); h.appendChild(x);
  var log = el("div", "cna-l"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite");
  var f = el("form", "cna-f"), inp = el("input"), go = el("button", null, "Envoyer");
  inp.type = "text"; inp.maxLength = 200; inp.placeholder = "Écris ta question"; inp.setAttribute("aria-label", "Ta question"); inp.autocomplete = "off"; inp.enterKeyHint = "send";
  go.type = "submit"; f.appendChild(inp); f.appendChild(go);
  d.appendChild(h); d.appendChild(log); d.appendChild(f);
  root.appendChild(d);

  function say(text, me) { var m = el("p", "cna-m" + (me ? " is-me" : ""), text); log.appendChild(m); return m; }
  function contact() {
    var k = el("p", "cna-k", "Une question sur ton suivi ? Écris-moi."), s = el("div", "cna-s");
    [[WA + "?text=" + encodeURIComponent("Bonjour Marien, j'ai une question sur le suivi : "), I_WA, "WhatsApp", "Écrire à Marien sur WhatsApp"], [IG, I_IG, "Instagram", "Écrire à Marien sur Instagram, @coachneiram"]].forEach(function (c) {
      var a = el("a"); a.href = c[0]; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", c[3]); a.innerHTML = c[1]; a.appendChild(doc.createTextNode(c[2])); s.appendChild(a);
    });
    log.appendChild(k); log.appendChild(s);
  }
  function chips(all) {
    var c = el("div", "cna-c");
    FAQ.forEach(function (q, i) {
      if (!all && i > 5) return;
      var t = el("button", i ? "" : "is-y", q[0]); t.type = "button";
      t.addEventListener("click", function () { ask(q[0], i); });
      c.appendChild(t);
    });
    if (!all) { var m = el("button", null, "Autres questions…"); m.type = "button"; m.addEventListener("click", function () { c.remove(); chips(true); end(); }); c.appendChild(m); }
    log.appendChild(c);
  }
  function end() { log.scrollTop = log.scrollHeight; }
  function ask(text, i) {
    say(text, true);
    if (i == null) i = find(text);
    if (i < 0) say("Je n'ai pas de réponse toute prête à cette question. Marien te répond personnellement, sous 48 h.");
    else {
      var q = FAQ[i], m = say(q[2]);
      if (q[3]) { m.appendChild(doc.createElement("br")); var a = el("a", null, q[4] + " →"); a.href = q[3]; m.appendChild(a); }
    }
    contact();
    var more = el("div", "cna-c"), o = el("button", null, "Voir les questions fréquentes"); o.type = "button";
    o.addEventListener("click", function () { more.remove(); chips(true); end(); }); more.appendChild(o); log.appendChild(more);
    end();
  }
  f.addEventListener("submit", function (e) { e.preventDefault(); var v = inp.value.trim(); if (!v) { inp.focus(); return; } inp.value = ""; ask(v); });

  var opener = null, started = false;
  api.open = function (from) {
    opener = from || api.bubble; d.hidden = false; api.isOpen = true; html.classList.add("cna-o");
    if (!started) { started = true; say("Bonjour. Je suis un assistant automatique : je réponds aux questions fréquentes sur le coaching de Marien. Choisis une question ou écris la tienne."); chips(false); }
    x.focus(); end(); api.update();
  };
  function close() { d.hidden = true; api.isOpen = false; html.classList.remove("cna-o"); api.update(); if (opener && opener.focus) opener.focus(); }
  x.addEventListener("click", close);
  d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a"); if (a && !a.target) close(); });
  doc.addEventListener("keydown", function (e) {
    if (d.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") { // focus piégé dans la fenêtre
      var fo = d.querySelectorAll("button,a[href],input"), first = fo[0], last = fo[fo.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.__cnaFind = find; // pour les tests automatisés (lecture seule)
})();
