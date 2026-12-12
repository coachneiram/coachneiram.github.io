/* =========================================================
   COACH NEIRAM — Script maison (remplace GSAP, ScrollTrigger et Lenis)
   Défilement natif, IntersectionObserver, aucune dépendance.
   Commun à l'accueil et à cartes-cadeaux.html. Le site reste lisible sans lui.
   ========================================================= */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function once(els, fn, opts) {
    if (!els.length) return;
    if (!hasIO || reduce) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, opts || { rootMargin: "0px 0px -10% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  root.classList.add("is-ready");
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Cartes à variantes : le bouton de paiement suit l'option choisie (sans JS : option par défaut) */
  $$("[data-stripe-pour]").forEach(function (btn) {
    $$('input[name="' + btn.getAttribute("data-stripe-pour") + '"]').forEach(function (r) {
      r.addEventListener("change", function () {
        if (!r.checked) return;
        btn.href = r.getAttribute("data-stripe");
        btn.innerHTML = r.getAttribute("data-offrir");
      });
    });
  });

  /* Offres saisonnières : masquées le lendemain de leur date de fin (data-jusquau="AAAA-MM-JJ") */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  $$("[data-jusquau]").forEach(function (el) {
    var p = el.getAttribute("data-jusquau").split("-");
    if (today > new Date(+p[0], +p[1] - 1, +p[2])) el.hidden = true;
  });

  /* Apparitions (une fois), halo du comparatif, reflet des cartes cadeaux */
  once($$(".reveal, .cmp, .gift, .fan"), function (el) { el.classList.add("is-in"); });

  /* Compteurs : la valeur finale est déjà dans le HTML */
  once($$("[data-count-to]"), function (el) {
    var to = +el.getAttribute("data-count-to"), t0 = null;
    if (reduce || !to) return;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 800);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step); else el.textContent = to;
    }
    requestAnimationFrame(step);
  }, { threshold: 0.6 });

  /* Menu mobile */
  var burger = doc.getElementById("burger"), menu = doc.getElementById("menu");
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    doc.body.classList.toggle("menu-open", open);
    doc.body.style.overflow = open ? "hidden" : "";
    if (open) menu.removeAttribute("inert"); else menu.setAttribute("inert", "");
    ["contenu", "mobileCta"].forEach(function (id) { var n = doc.getElementById(id); if (n) n.inert = open; });
    var ft = doc.querySelector("footer"); if (ft) ft.inert = open;
  }
  if (burger) burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  if (menu) $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && doc.body.classList.contains("menu-open")) { setMenu(false); burger.focus(); } });

  /* Barre d'action mobile : après l'accueil, masquée sur le formulaire */
  var cta = doc.getElementById("mobileCta"), contact = doc.getElementById("contact"), ticking = false;
  function onScroll() {
    ticking = false;
    if (!cta) return;
    var r = contact && contact.getBoundingClientRect();
    var onForm = r && r.top < window.innerHeight * 0.6 && r.bottom > 0;
    var vis = window.scrollY > window.innerHeight * 0.9 && !onForm;
    cta.classList.toggle("is-visible", vis);
    doc.body.classList.toggle("cta-on", vis);
  }
  if (cta) { window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll(); }

  /* Navigation : section en cours */
  if (hasIO) {
    var map = {};
    $$('.nav__links a[href^="#"], #menu a[href^="#"]').forEach(function (a) { (map[a.hash] = map[a.hash] || []).push(a); });
    var navIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(map).forEach(function (h) { map[h].forEach(function (a) { if (h === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (h) { var s = doc.querySelector(h); if (s) navIO.observe(s); });
  }

  /* Quiz replié : une ancre #trouver l'ouvre */
  function openTarget(hash) {
    var t = hash && hash.length > 1 && doc.getElementById(hash.slice(1));
    if (t && t.tagName === "DETAILS") t.open = true;
  }
  doc.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) openTarget(a.getAttribute("href")); }, true);
  window.addEventListener("hashchange", function () { openTarget(location.hash); });
  openTarget(location.hash);

  /* Formulaire : formule ou carte préremplie (boutons, ou ?carte=… dans l'URL) */
  var form = doc.querySelector("[data-form]");
  if (form) {
    form.noValidate = true; // validation en JS, avec un message en clair (sans JS : validation native)
    var fFormat = doc.getElementById("format"), fFormule = doc.getElementById("formule"), champ = doc.getElementById("champ-formule");
    var choix = doc.getElementById("choix"), box = form.querySelector("[data-choice]"), boxName = form.querySelector("[data-choice-name]");
    var submit = form.querySelector("[data-submit]"), base = submit.textContent, err = form.querySelector("[data-form-error]");
    var sync = function () { if (champ && fFormat) champ.hidden = fFormat.value !== "En salle"; };
    var setChoice = function (name, isCard) {
      choix.value = name || "";
      box.hidden = !name;
      boxName.textContent = name || "";
      submit.textContent = isCard ? "Commander cette carte" : base;
      if (isCard) { var r = form.querySelector('input[name="objectif"][value="Offrir une carte cadeau"]'); if (r) r.checked = true; }
    };
    $$("[data-format], [data-choix]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (fFormat && b.hasAttribute("data-format")) fFormat.value = b.getAttribute("data-format");
        if (fFormule) fFormule.value = b.getAttribute("data-formule") || "";
        sync();
        if (b.hasAttribute("data-choix")) setChoice(b.getAttribute("data-choix"), false);
      });
    });
    form.querySelector("[data-choice-clear]").addEventListener("click", function () {
      setChoice("", false); if (fFormat) fFormat.value = ""; if (fFormule) fFormule.value = ""; sync();
      var first = form.querySelector("#prenom"); if (first) first.focus();
    });
    if (fFormat) { fFormat.addEventListener("change", sync); sync(); }
    var carte = null;
    try { carte = new URLSearchParams(location.search).get("carte"); } catch (e) {}
    if (carte) setChoice(carte.slice(0, 80), true);

    /* Message d'erreur en clair, sans bloquer l'envoi natif */
    form.addEventListener("submit", function (e) {
      var manque = [];
      $$("[data-manque]", form).forEach(function (f) {
        var ok = f.type === "radio" ? !!form.querySelector('input[name="' + f.name + '"]:checked') : f.value.trim() !== "";
        f.setAttribute("aria-invalid", ok ? "false" : "true");
        if (!ok) manque.push(f.getAttribute("data-manque"));
      });
      if (manque.length) {
        e.preventDefault();
        err.textContent = "Il manque ton " + manque.join(", ton ") + " pour que je puisse te rappeler.";
        err.hidden = false;
        var f = form.querySelector('[aria-invalid="true"]'); if (f) f.focus();
      } else err.hidden = true;
    });
  }

  /* Rails horizontaux au clavier */
  $$("[data-rail]").forEach(function (rail) {
    rail.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      rail.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * rail.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    });
  });

  /* Cartes cadeaux : légère inclinaison 3D à la souris seulement */
  if (fine && !reduce) {
    $$(".gift__stage, .fan").forEach(function (st) {
      st.addEventListener("pointermove", function (e) {
        var r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        st.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
        st.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        st.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(1) + "%");
        st.classList.add("is-tilt");
      });
      st.addEventListener("pointerleave", function () { st.classList.remove("is-tilt"); });
    });
  }
})();
