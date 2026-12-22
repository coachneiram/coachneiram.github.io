// Demandes d'appel (22/12/2026) : le formulaire part vers la plateforme Coach Neiram, qui l'enregistre et prévient Marien.
// Concerne tout <form data-demande="classe du message">. Sans JavaScript, le navigateur poste le formulaire directement.
// Refus, panne ou plus de 10 s d'attente : le visiteur garde sa demande et peut l'envoyer par WhatsApp en un geste.
(function () {
  "use strict";
  var WA = "https://wa.me/33675359069?text=";
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f.matches || !f.matches("form[data-demande]")) return;
    e.preventDefault();
    var b = f.querySelector("[type=submit]"), m = f.querySelector("[data-etat]"), d = new URLSearchParams(new FormData(f));
    if (b.disabled) return;
    if (!m) {
      m = document.createElement("p"); m.className = f.getAttribute("data-demande"); m.setAttribute("data-etat", ""); m.setAttribute("role", "status");
      b.insertAdjacentElement("afterend", m);
    }
    m.hidden = true;
    var libelle = b.textContent;
    b.disabled = true; b.setAttribute("aria-busy", "true"); b.textContent = "Envoi en cours…";
    var fini = function () { b.disabled = false; b.removeAttribute("aria-busy"); b.textContent = libelle; };
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 10000);
    fetch(f.action, { method: "POST", body: d, signal: stop.signal }).then(function (r) {
      return r.json().then(function (j) { if (j && j.ok === true) return; throw { texte: r.status < 500 && j && j.error }; });
    }).then(function () { location.href = "merci.html"; }).catch(function (x) {
      fini();
      var v = function (k) { return String(d.get(k) || "").trim(); }, a = document.createElement("a");
      var champs = [["Prénom", "prenom"], ["Téléphone", "telephone"], ["Objectif", "objectif"], ["Formule", "choix"], ["De la part de", "parrainage"]];
      a.href = WA + encodeURIComponent(["Bonjour Marien, je voudrais mon appel offert."].concat(champs.filter(function (c) { return v(c[1]); }).map(function (c) { return c[0] + " : " + v(c[1]); })).join("\n"));
      a.rel = "noopener"; a.style.color = "inherit"; a.style.textDecoration = "underline"; a.textContent = "Envoyer ma demande sur WhatsApp";
      m.textContent = (x && x.texte || "Ta demande n'est pas partie.") + " ";
      m.append(a, " ou appelle le 06\u00a075\u00a035\u00a090\u00a069.");
      m.hidden = false; m.scrollIntoView({ block: "center" });
    }).finally(function () { clearTimeout(t); });
  });
  // Retour arrière depuis la page de remerciement : le bouton redevient actif
  addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });
})();
