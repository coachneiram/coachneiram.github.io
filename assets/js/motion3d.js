/* =========================================================
   COACH NEIRAM — Motion design & 3D
   Principes : ease-out franc, durées courtes pour l'interface,
   transform/opacity uniquement, interruptible, aucune
   animation si l'utilisateur demande moins de mouvement.
   ========================================================= */
(function () {
  "use strict";
  var doc = document;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Interactions au pointeur (sans GSAP) ---------- */
  if (fine) {
    // Cartes inclinables
    doc.querySelectorAll(".plan, .result, .product").forEach(function (el) {
      el.setAttribute("data-tilt", "");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(1000px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-4px)";
        el.style.boxShadow = "0 30px 60px rgba(0,0,0,.14)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; el.style.boxShadow = ""; });
    });
    // Téléphones des vitrines : suivent le pointeur
    doc.querySelectorAll("[data-showcase]").forEach(function (sc) {
      var ph = sc.querySelector(".phone");
      if (!ph) return;
      sc.addEventListener("pointermove", function (e) {
        var r = sc.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        ph.style.transform = "rotateY(" + (x * 14).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg)";
      });
      sc.addEventListener("pointerleave", function () { ph.style.transform = ""; });
    });
    // Boutons magnétiques
    doc.querySelectorAll(".btn--yellow").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
    // Lueur qui suit le pointeur
    var plat = doc.querySelector(".platform");
    if (plat) plat.addEventListener("pointermove", function (e) {
      var r = plat.getBoundingClientRect();
      plat.style.setProperty("--mx", (e.clientX - r.left) + "px");
      plat.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }

  /* ---------- Séquences au défilement (GSAP) ---------- */
  window.addEventListener("load", function () {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    doc.documentElement.classList.add("js-motion");
    var phone = window.matchMedia("(max-width: 899px)").matches;

    // Titres : chaque ligne monte depuis un masque
    doc.querySelectorAll("main .h2").forEach(function (h) {
      if (phone || h.querySelector("a, .ln")) return;
      var parts = h.innerHTML.split(/<br\s*\/?>/i);
      h.innerHTML = parts.map(function (p) { return '<span class="ln"><span>' + p.trim() + "</span></span>"; }).join("");
      gsap.from(h.querySelectorAll(".ln > span"), {
        yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08,
        scrollTrigger: { trigger: h, start: "top 88%", once: true }
      });
    });

    // Chiffres clés : comptage
    doc.querySelectorAll(".proof__v").forEach(function (el) {
      var txt = el.textContent;
      // Pas de comptage sur téléphone ni pour une note (on ne doit jamais lire une note fausse)
      if (phone || /★|,\d★/.test(txt)) return;
      var m = txt.match(/(\d+(?:,\d+)?)/);
      if (!m) return;
      var target = parseFloat(m[1].replace(",", "."));
      var dec = (m[1].split(",")[1] || "").length;
      var o = { v: 0 };
      var render = function () { el.textContent = txt.replace(m[1], o.v.toFixed(dec).replace(".", ",")); };
      // Le vrai chiffre reste dans la page tant que le compteur n'a pas démarré (robots, aperçus).
      ST.create({ trigger: el, start: "top 85%", once: true, onEnter: function () {
        gsap.to(o, { v: target, duration: 1.4, ease: "power3.out", onUpdate: render, onComplete: function () { el.textContent = txt; } });
      } });
    });

    // Sur téléphone, aucune animation liée au défilement image par image (fluidité) :
    // l'éventail est déjà ouvert en CSS, les écrans et photos restent fixes.
    var mobile = window.matchMedia("(max-width: 899px)").matches;

    // Éventail de téléphones : empilés, puis ils s'ouvrent en 3D
    var deck = null; // ancien éventail remplacé par le carrousel [data-cf]
    if (deck && !mobile) {
      var L = deck.querySelector('[data-deck-card="l"]'), C = deck.querySelector('[data-deck-card="c"]'), R = deck.querySelector('[data-deck-card="r"]');
      // Les trois téléphones partent groupés au centre et s'ouvrent côte à côte au défilement
      var tl = gsap.timeline({ scrollTrigger: { trigger: deck, start: "top 85%", end: "center 50%", scrub: 0.8 } });
      tl.fromTo(deck.querySelector(".deck__stage"), { y: 50 }, { y: 0, ease: "none" }, 0)
        .fromTo(L, { xPercent: 55, yPercent: 4, opacity: 0.4 }, { xPercent: 0, yPercent: 0, opacity: 1, ease: "none" }, 0)
        .fromTo(R, { xPercent: -55, yPercent: 4, opacity: 0.4 }, { xPercent: 0, yPercent: 0, opacity: 1, ease: "none" }, 0);
      // Flottement léger, puis parallaxe au pointeur
      gsap.to(C, { yPercent: -2, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      if (fine) {
        var stage = deck.querySelector(".deck__stage");
        var rx = gsap.quickTo(stage, "rotationY", { duration: 0.8, ease: "power3.out" });
        deck.addEventListener("pointermove", function (e) {
          var r = deck.getBoundingClientRect();
          rx(((e.clientX - r.left) / r.width - 0.5) * 0);
        });
        deck.addEventListener("pointerleave", function () { rx(0); });
      }
    }

    // Téléphones des vitrines : bascule 3D à l'entrée
    if (!mobile) doc.querySelectorAll(".showcase__device").forEach(function (d) {
      gsap.fromTo(d, { rotateX: 24, y: 80, opacity: 0.2 }, {
        rotateX: 0, y: 0, opacity: 1, ease: "none",
        scrollTrigger: { trigger: d, start: "top 95%", end: "top 45%", scrub: 0.6 }
      });
    });

    // Écran d'ordinateur : il se redresse comme un capot qu'on ouvre
    var br = doc.querySelector("[data-tilt-in]");
    if (br && !mobile) gsap.fromTo(br, { rotateX: 34, scale: 0.9, y: 40 }, {
      rotateX: 0, scale: 1, y: 0, ease: "none",
      scrollTrigger: { trigger: br, start: "top 95%", end: "top 40%", scrub: 0.6 }
    });

    // Résultats et galerie : légère parallaxe
    if (!mobile) doc.querySelectorAll(".result img, .gallery img, .about__photo img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    // Cartes de formules : arrivée en cascade
    doc.querySelectorAll(".plans, .groupe").forEach(function (g) {
      var cards = g.querySelectorAll(".plan");
      if (phone || !cards.length) return;
      gsap.from(cards, { y: 50, opacity: 0, rotateX: 8, duration: 0.9, ease: "expo.out", stagger: 0.1,
        scrollTrigger: { trigger: g, start: "top 82%", once: true }, clearProps: "transform,opacity" });
    });

    ST.refresh();
  });
})();
