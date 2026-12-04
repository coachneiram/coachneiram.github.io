/* =========================================================
   COACH NEIRAM — Comportements et mouvement (refonte 2026)
   Le site reste entièrement lisible sans ce fichier.
   Un seul moment orchestré : l'ouverture (photo qui se pose
   en cadre, seconde ligne du titre qui s'allume), plus la
   séquence de la méthode. Rien d'autre ne bouge tout seul.
   ========================================================= */
(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Année */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Menu mobile */
  var burger = doc.getElementById("burger");
  var menu = doc.getElementById("menu");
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
  if (menu) menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && doc.body.classList.contains("menu-open")) { setMenu(false); burger.focus(); } });

  /* CTA mobile : visible une fois l'ouverture passée, masqué sur le formulaire */
  var mobileCta = doc.getElementById("mobileCta");
  var contact = doc.getElementById("contact");
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (!mobileCta) return;
    var y = window.scrollY;
    var onForm = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.6 && contact.getBoundingClientRect().bottom > 0;
    mobileCta.classList.toggle("is-visible", y > window.innerHeight * 1.2 && !onForm);
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Les boutons d'une formule pré-remplissent le formulaire */
  var fFormat = doc.getElementById("format");
  var fFormule = doc.getElementById("formule");
  var champFormule = doc.getElementById("champ-formule");
  function syncFormule() {
    if (!champFormule || !fFormat) return;
    champFormule.hidden = fFormat.value !== "En salle";
  }
  doc.querySelectorAll("[data-format]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (fFormat) fFormat.value = btn.getAttribute("data-format");
      if (fFormule) fFormule.value = btn.getAttribute("data-formule") || "";
      syncFormule();
    });
  });
  if (fFormat) { fFormat.addEventListener("change", syncFormule); syncFormule(); }

  /* Ancres : défilement doux sous la barre */
  doc.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = doc.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 52;
      if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.2 });
      else window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  });

  /* Rail d'avis au clavier */
  doc.querySelectorAll("[data-rail]").forEach(function (rail) {
    rail.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      rail.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * rail.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    });
  });

  if (reduce) return;

  window.addEventListener("load", function () {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    doc.documentElement.classList.add("js-motion");

    /* Défilement doux (Lenis), synchronisé avec ScrollTrigger */
    if (window.Lenis) {
      var lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true });
      window.__lenis = lenis;
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    /* Ouverture : la photo plein écran se pose en cadre arrondi,
       la seconde ligne du titre s'allume. */
    var stage = doc.querySelector("[data-hero]");
    if (stage) {
      var frame = stage.querySelector("[data-hero-frame]");
      var img = stage.querySelector("[data-hero-img]");
      var l2 = stage.querySelector("[data-hero-l2]");
      var inset = window.innerWidth < 700 ? 4 : 7;

      // Texte visible dès le premier affichage (pas d'opacité à 0 : le contenu principal s'affiche tout de suite)
      /* L'entrée du texte est faite en CSS (immédiate, sans attendre le chargement des scripts) */

      var tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top top", end: "bottom bottom", scrub: 0.6 }
      });
      tl.to(frame, { clipPath: "inset(" + inset + "% " + inset + "% " + inset + "% " + inset + "% round 32px)", ease: "none" }, 0)
        .to(img, { scale: 1, ease: "none" }, 0)
                .to(".hero__hint", { opacity: 0, duration: 0.15 }, 0);
    }

    /* Méthode : l'étape au centre de l'écran s'allume (bureau) */
    var steps = doc.querySelectorAll("[data-steps] .step");
    steps.forEach(function (step) {
      ST.create({
        trigger: step, start: "top 60%", end: "bottom 40%",
        toggleClass: { targets: step, className: "is-on" }
      });
    });

    ST.refresh();
  });
})();
