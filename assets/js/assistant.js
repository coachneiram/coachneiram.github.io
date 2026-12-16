/* =========================================================
   COACH NEIRAM — Assistant automatique (questions fréquentes)
   Réponses écrites à l'avance, tirées du site. Aucune IA, aucun
   service externe, rien n'est envoyé ni stocké côté serveur.
   Le texte saisi n'est jamais injecté en HTML (textContent).
   Mobile : la bulle se range dans la barre d'action quand elle
   existe, s'efface au défilement vers le bas, sur le pied de page,
   quand un champ a le focus ou quand elle couvrirait un bouton.
   ========================================================= */
(function () {
  "use strict";
  var doc = document, html = doc.documentElement;
  if (/quelle-formule\.html$/.test(location.pathname)) return; // le questionnaire a ses propres boutons
  var WA = "https://wa.me/33675359069", IG = "https://instagram.com/coachneiram";
  var mobile = matchMedia("(max-width: 899px)");
  var Q = "quelle-formule.html", H = "index.html";

  // [question, mots-clés, réponse, lien, libellé du lien]
  var FAQ = [
    ["Trouver ma formule", "formule choisir choix laquelle quelle conseil recommande adapte correspond questionnaire quiz", "Réponds à 7 questions en une minute\u00a0: je te propose la formule qui colle à ton objectif, ton rythme et ton budget, avec une alternative.", Q, "Faire le questionnaire"],
    ["Où ont lieu les séances\u00a0?", "ou lieu adresse salle fitness park brezet clermont situe trouve", "À Fitness Park Clermont Le Brezet, 21 avenue de l'Agriculture, 63100 Clermont-Ferrand, où Marien intervient comme coach indépendant. L'accès à la salle n'est pas compris dans le coaching (sauf les 2 visites de la carte BASE 30). Le coaching en ligne se fait partout en France."],
    ["Comment se passe un suivi\u00a0?", "deroule passe fonctionne marche suivi commence premiere analyse etapes", "Tout commence par une Analyse 4 Gestes filmée. Ensuite\u00a0: tes séances avec Marien, ton programme en autonomie entre les séances, la plateforme (programme, menus, modules, messagerie) et des corrections vidéo sous 24 à 48 h. Un re-test filmé tous les 3 mois en suivi hebdo et mensuel.", H + "#pourquoi", "Pourquoi un suivi"],
    ["Hebdo, mensuel ou en ligne\u00a0: quelle différence\u00a0?", "difference hebdo hebdomadaire mensuel ligne distance comparer compare entre", "Suivi Hebdomadaire\u00a0: 1 séance par semaine en salle et l'appli de suivi, 280, 250 ou 220 € par mois selon l'engagement de 3, 6 ou 12 mois. Suivi Mensuel\u00a0: 1 séance par mois, 210 € par mois, 3 mois minimum. Coaching en ligne\u00a0: à distance, programme personnalisé, corrections vidéo sous 48 h, visio chaque semaine si besoin, 150 € par mois.", H + "#comparatif", "Voir le comparatif"],
    ["Combien ça coûte\u00a0?", "prix tarif tarifs combien coute cout cher euros budget", "Les prix sont affichés\u00a0: Feu Vert 59 € le cycle, Analyse 4 Gestes 80 €, coaching en ligne 150 € par mois, Suivi Mensuel 210 € par mois, Suivi Hebdomadaire de 220 à 280 € par mois, AUTONOME 90 840 € pour 12 semaines. TVA non applicable.", H + "#formules", "Voir les formules"],
    ["Je débute, c'est pour moi\u00a0?", "debute debutant debutante jamais commencer novice zero reprendre reprise niveau", "Oui. La plupart des personnes accompagnées débutent. AUTONOME 90 est fait pour ça\u00a0: 12 semaines en tête-à-tête pour apprendre à t'entraîner seul en salle. Pour démarrer en petit groupe en ligne, il y a Feu Vert, dès 59 €.", H + "#f-autonome", "Voir AUTONOME 90"],
    ["Qu'est-ce qu'il faut pour commencer\u00a0?", "faut besoin commencer demarrer inscrire inscription premier pas appel decouverte", "Un appel découverte offert de 20 minutes, au téléphone ou en visio, sans engagement\u00a0: tu dis où tu en es, Marien te dit par où commencer. Pour les séances en salle, il te faut un accès à Fitness Park, qui n'est pas compris.", H + "#demande", "Demander mon appel offert"],
    ["L'appli et la plateforme sont-elles comprises\u00a0?", "appli application plateforme espace membre inclus compris comprise payant academie messagerie", "Oui. La plateforme est comprise dans toutes les formules\u00a0: programme, menus par objectif, modules de l'Académie, messagerie avec ton coach, communauté. L'appli de suivi (journal, charges, chrono, bilans, retours vidéo) est comprise dans les suivis hebdomadaires et AUTONOME 90.", H + "#plateforme", "Voir la plateforme"],
    ["Et l'alimentation\u00a0?", "alimentation nutrition manger repas menu menus regime diete calories", "Chaque formule comprend des recommandations alimentaires adaptées à ton objectif et des menus par objectif sur la plateforme. Ce sont des recommandations, pas un plan de nutrition personnalisé."],
    ["Combien de temps faut-il s'engager\u00a0?", "engagement engager minimum duree combien temps resilier mois contrat", "Suivi Mensuel\u00a0: 3 mois minimum. Suivi Hebdomadaire\u00a0: 3, 6 ou 12 mois, plus l'engagement est long, plus le prix mensuel baisse. AUTONOME 90\u00a0: 12 semaines. Pour le coaching en ligne, on en parle à l'appel découverte."],
    ["Comment je paie\u00a0?", "payer paye payes paie paiement carte stripe plusieurs fois mensualites regler facture", "Les suivis se paient chaque mois, par paiement récurrent, pendant la durée d'engagement. AUTONOME 90 se paie en une fois ou en 3 mensualités de 280 €. Les cartes cadeaux se paient en ligne par paiement sécurisé Stripe.", "cgv-coaching.html", "Lire les CGV"],
    ["Comment réserver\u00a0?", "reserver reservation rendez rdv contacter joindre rappeler telephone appeler", "Le plus simple\u00a0: demande ton appel découverte offert avec le formulaire, ou écris directement à Marien sur WhatsApp ou Instagram. Réponse personnelle sous 48 h.", H + "#demande", "Ouvrir le formulaire"],
    ["Je peux offrir un coaching\u00a0?", "offrir cadeau carte cartes noel anniversaire base 30", "Oui. La carte BASE 30 (analyse filmée, 30 jours sur la plateforme et re-test à J+30) coûte 139 € en solo et 239 € en duo. Il existe aussi des séances, des packs et des suivis en carte cadeau, valables 12 mois.", "cartes-cadeaux.html", "Voir les cartes cadeaux"],
    ["Je peux m'entraîner à deux\u00a0?", "deux duo binome ami amie conjoint couple ensemble", "Oui, avec l'option Binôme\u00a0: un créneau commun, un programme pour chacun, et −30 % par personne. Par exemple 195, 175 ou 155 € par mois en hebdo selon l'engagement, 150 € en mensuel.", H + "#binome", "Voir l'option Binôme"],
    ["Les résultats sont-ils garantis\u00a0?", "resultat resultats garanti garantie promesse rembourse kilos", "Non, et personne ne peut te les garantir honnêtement\u00a0: ils dépendent de ton point de départ et de ta régularité. AUTONOME 90 a une garantie de présence, qui n'est pas une garantie de résultat, et l'Analyse 4 Gestes est remboursée si tu n'as rien appris d'utile."]
  ];

  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " "); }
  var STOP = " je j tu il on de du des le la les l un une et ou a au aux en est ce c ca pour pas que qui quoi mon ma mes ton ta tes se sur avec dans faire fait peux peut est il y comment quel quelle vous nous moi toi si bien bon bonjour merci svp est-ce ";
  function find(text) {
    var words = norm(text).split(/\s+/).filter(function (w) { return w.length > 1 && STOP.indexOf(" " + w + " ") < 0; });
    var best = -1, score = 0;
    FAQ.forEach(function (f, i) {
      var keys = (" " + norm(f[1]) + " "), s = 0;
      words.forEach(function (w) { if (keys.indexOf(" " + w + " ") > -1) s += 2; else if (w.length > 4 && keys.indexOf(" " + w.slice(0, 5)) > -1) s += 1; });
      if (s > score) { score = s; best = i; }
    });
    return score >= 2 ? best : -1;
  }

  var CSS = ".cna{--y:#ffd60a;font-family:Inter,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".cna-b{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:45;width:56px;height:56px;border-radius:50%;border:2px solid var(--y);background:#000;color:var(--y);box-shadow:0 8px 24px rgba(0,0,0,.28);cursor:pointer;display:grid;place-items:center;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .25s}" +
    ".cna-b svg{width:26px;height:26px}.cna-b:focus-visible,.cna button:focus-visible,.cna a:focus-visible,.cna input:focus-visible{outline:3px solid var(--y);outline-offset:3px}" +
    ".cna-b.is-off{transform:translateY(calc(100% + 40px));opacity:0;pointer-events:none}" +
    ".cna-t{position:fixed;right:80px;bottom:calc(28px + env(safe-area-inset-bottom));z-index:45;background:#fff;color:#1d1d1f;font-size:14px;font-weight:600;padding:8px 12px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.16);transition:opacity .3s}" +
    "@media(max-width:899px){.cna-b{width:48px;height:48px;right:12px}.cna-b svg{width:22px;height:22px}.cna-t{right:68px;bottom:calc(24px + env(safe-area-inset-bottom))}}" +
    ".cna-d{position:fixed;inset:0;z-index:70;background:#fff;color:#1d1d1f;display:flex;flex-direction:column;height:100dvh}" +
    "@media(min-width:900px){.cna-d{inset:auto 24px 24px auto;width:390px;height:min(620px,calc(100vh - 48px));border-radius:22px;box-shadow:0 24px 70px rgba(0,0,0,.3);overflow:hidden}}" +
    ".cna-d[hidden],.cna-t[hidden]{display:none}" +
    ".cna-h{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 18px;padding-top:calc(12px + env(safe-area-inset-top));background:#000;color:#fff}" +
    ".cna-h p{margin:0;flex:1;font-size:13px;color:#a1a1a6;line-height:1.3}.cna-h strong{display:block;color:#fff;font-size:16px}" +
    ".cna-x{width:48px;height:48px;border-radius:50%;border:0;background:#1d1d1f;color:#fff;font-size:26px;line-height:1;cursor:pointer;flex:none}" +
    ".cna-l{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px;display:flex;flex-direction:column;gap:10px;background:#f5f5f7}" +
    ".cna-m{max-width:88%;padding:11px 14px;border-radius:18px;font-size:15px;line-height:1.45;margin:0;background:#fff;align-self:flex-start;white-space:pre-line}" +
    ".cna-m.is-me{align-self:flex-end;background:#1d1d1f;color:#fff}" +
    ".cna-m a{display:inline-block;margin-top:8px;color:#0066cc;font-weight:600;min-height:24px}" +
    ".cna-c{display:flex;flex-wrap:wrap;gap:8px}" +
    ".cna-c button{font:inherit;font-size:14px;min-height:44px;padding:8px 14px;border-radius:999px;border:1.5px solid #d2d2d7;background:#fff;color:#1d1d1f;cursor:pointer;text-align:left}" +
    ".cna-c button.is-y{background:var(--y);border-color:var(--y);font-weight:700}" +
    ".cna-k{font-size:13px;color:#6e6e73;margin:2px 0 0}" +
    ".cna-s{display:flex;gap:8px}.cna-s a{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;border-radius:999px;font-weight:700;font-size:14px;text-decoration:none;color:#fff;background:#167a42}.cna-s a+a{background:#1d1d1f}.cna-s svg{width:18px;height:18px}" +
    ".cna-f{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #d2d2d7;background:#fff}" +
    ".cna-f input{flex:1;min-width:0;font:inherit;font-size:16px;min-height:48px;padding:0 14px;border-radius:999px;border:1.5px solid #d2d2d7}" +
    ".cna-f button{min-width:48px;min-height:48px;border-radius:999px;border:0;background:#000;color:var(--y);font-weight:700;cursor:pointer;padding:0 16px}" +
    ".cna-o{overflow:hidden!important}.cna-o body{overflow:hidden!important}" +
    ".mobile-cta .cna-in{flex:0 0 44px;width:44px;height:44px;min-height:44px;align-self:center;border-radius:50%;border:1.5px solid #fff;background:transparent;color:#ffd60a;display:grid;place-items:center;cursor:pointer;padding:0}.cna-in svg{width:20px;height:20px}" +
    "@media(min-width:900px){.mobile-cta .cna-in{display:none}}@media(max-width:399px){.mobile-cta .btn{white-space:nowrap;padding-inline:.7rem}}" +
    "@media(prefers-reduced-motion:reduce){.cna-b,.cna-t{transition:none}}";

  var BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.8 2 11.5c0 2.4 1.2 4.6 3.1 6.1L4.5 21l3.8-1.9c1.2.4 2.4.6 3.7.6 5.5 0 10-3.8 10-8.5S17.5 3 12 3Zm-1 12.5v-2h2v2h-2Zm2.6-5.3c-.4.5-.9.8-1.1 1.1-.2.3-.3.6-.3 1.2h-1.6c0-.9.2-1.5.5-1.9.3-.4.8-.8 1.1-1.1.3-.3.4-.6.4-.9 0-.6-.5-1-1.1-1-.6 0-1.1.4-1.2 1.1L8.8 9.4C9.1 8 10.3 7 11.9 7c1.7 0 2.9 1.1 2.9 2.4 0 .3-.1.6-.2.8-.2.4-.6.7-1 1Z"/></svg>';
  var I_WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>';
  var I_IG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  function el(t, c, txt) { var e = doc.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var st = el("style"); st.textContent = CSS; doc.head.appendChild(st);

  var root = el("div", "cna");
  var b = el("button", "cna-b"); b.type = "button"; b.innerHTML = BUBBLE;
  b.setAttribute("aria-label", "Ouvrir l'assistant\u00a0: questions fréquentes"); b.setAttribute("aria-haspopup", "dialog");
  var tag = el("p", "cna-t", "Une question\u00a0?"); tag.hidden = true; tag.setAttribute("aria-hidden", "true");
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
  root.appendChild(tag); root.appendChild(b); root.appendChild(d);
  doc.body.appendChild(root);

  function say(text, me) { var m = el("p", "cna-m" + (me ? " is-me" : ""), text); log.appendChild(m); return m; }
  function contact() {
    var k = el("p", "cna-k", "Une question sur ton suivi\u00a0? Écris-moi."), s = el("div", "cna-s");
    [[WA + "?text=" + encodeURIComponent("Bonjour Marien, j'ai une question sur le suivi\u00a0: "), I_WA, "WhatsApp", "Écrire à Marien sur WhatsApp"], [IG, I_IG, "Instagram", "Écrire à Marien sur Instagram, @coachneiram"]].forEach(function (c) {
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
    if (i < 0) {
      say("Je n'ai pas de réponse toute prête à cette question. Marien te répond personnellement, sous 48 h.");
    } else {
      var q = FAQ[i], m = say(q[2]);
      if (q[3]) { m.appendChild(doc.createElement("br")); var a = el("a", null, q[4] + " →"); a.href = q[3]; m.appendChild(a); }
    }
    contact();
    var more = el("div", "cna-c"), o = el("button", null, "Voir les questions fréquentes"); o.type = "button";
    o.addEventListener("click", function () { more.remove(); chips(true); end(); }); more.appendChild(o); log.appendChild(more);
    end();
  }
  f.addEventListener("submit", function (e) { e.preventDefault(); var v = inp.value.trim(); if (!v) return; inp.value = ""; ask(v); });

  var opener = null, started = false;
  function open(from) {
    opener = from || b; d.hidden = false; html.classList.add("cna-o"); hideTag();
    if (!started) { started = true; say("Bonjour. Je suis un assistant automatique\u00a0: je réponds aux questions fréquentes sur le coaching de Marien. Choisis une question ou écris la tienne."); chips(false); }
    x.focus(); end(); update();
  }
  function close() { d.hidden = true; html.classList.remove("cna-o"); update(); if (opener && opener.focus) opener.focus(); }
  b.addEventListener("click", function () { open(b); });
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
  doc.querySelectorAll("[data-assistant-open]").forEach(function (t) { t.addEventListener("click", function (e) { e.preventDefault(); open(t); }); });

  // Sur l'accueil, en mobile : bouton rangé dans la barre d'action, pas de bulle flottante.
  var bar = doc.getElementById("mobileCta");
  if (bar) { var ib = el("button", "cna-in"); ib.type = "button"; ib.innerHTML = BUBBLE; ib.setAttribute("aria-label", "Ouvrir l'assistant\u00a0: questions fréquentes"); ib.addEventListener("click", function () { open(ib); }); bar.appendChild(ib); }

  // Étiquette « Une question ? » : une seule fois par session, jamais de fenêtre ouverte d'office.
  var tagTimer;
  function hideTag() { tag.hidden = true; clearTimeout(tagTimer); }
  function showTagOnce() {
    var seen = "1"; try { seen = sessionStorage.getItem("cna-tag"); sessionStorage.setItem("cna-tag", "1"); } catch (e) {}
    if (seen || b.classList.contains("is-off")) return;
    tag.hidden = false; tagTimer = setTimeout(hideTag, 5000);
  }

  // Visibilité de la bulle flottante
  var lastY = scrollY, down = false, footerOn = false, focusIn = false, covering = false, idle;
  var foot = doc.querySelector("footer");
  if (foot && "IntersectionObserver" in window) new IntersectionObserver(function (en) { footerOn = en[0].isIntersecting; update(); }).observe(foot);
  function fixedBar() { // barre fixe visible en bas (barre d'action, bandeau cookies, barre d'inscription)
    var list = doc.querySelectorAll("#mobileCta.is-visible,.consent.is-open,.sticky"), top = innerHeight;
    list.forEach(function (n) { var r = n.getBoundingClientRect(), cs = getComputedStyle(n); if (cs.position === "fixed" && cs.visibility !== "hidden" && cs.display !== "none" && r.top < innerHeight - 2 && r.height) top = Math.min(top, r.top); });
    return innerHeight - top;
  }
  function update() {
    var docked = bar && mobile.matches;
    var off = docked || down || footerOn || focusIn || covering || !d.hidden;
    var lift = docked ? 0 : fixedBar();
    b.style.bottom = lift ? "calc(" + (lift + 12) + "px + env(safe-area-inset-bottom))" : "";
    tag.style.bottom = lift ? (lift + 24) + "px" : "";
    b.classList.toggle("is-off", off);
    if (off) hideTag();
  }
  function cover() { // la bulle couvrirait-elle un bouton ou un lien ? on la range.
    covering = false;
    if (b.classList.contains("is-off") && (down || footerOn || focusIn)) return;
    if (bar && mobile.matches) return;
    var sz = mobile.matches ? 48 : 56, mr = mobile.matches ? 12 : 16, lift = fixedBar(), bot = innerHeight - (lift ? lift + 12 : 16);
    var r = { left: innerWidth - mr - sz, right: innerWidth - mr, top: bot - sz, bottom: bot, width: sz, height: sz };
    var pts = [[r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4], [r.left + r.width / 2, r.top + r.height / 2]];
    b.style.visibility = "hidden";
    for (var i = 0; i < pts.length && !covering; i++) {
      var t = doc.elementFromPoint(pts[i][0], pts[i][1]);
      if (t && t.closest && t.closest("a,button,input,select,textarea,label,summary,[role=tab]") && !root.contains(t)) covering = true;
    }
    b.style.visibility = "";
    update();
  }
  addEventListener("scroll", function () {
    var y = scrollY; if (Math.abs(y - lastY) > 6) { down = y > lastY && y > 120; lastY = y; update(); }
    clearTimeout(idle); idle = setTimeout(cover, 180);
  }, { passive: true });
  addEventListener("resize", function () { update(); cover(); });
  doc.addEventListener("focusin", function (e) { var t = e.target; focusIn = !root.contains(t) && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName); update(); });
  doc.addEventListener("focusout", function () { focusIn = false; setTimeout(update, 50); });
  if (mobile.addEventListener) mobile.addEventListener("change", update);
  update();
  setTimeout(function () { cover(); showTagOnce(); }, 2500);
})();
