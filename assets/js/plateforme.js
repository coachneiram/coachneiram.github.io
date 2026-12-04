/* =========================================================
   COACH NEIRAM — Vitrine plateforme, quiz, apparitions,
   barre de lecture. Sans dépendance. Le contenu reste lisible
   sans ce fichier.
   ========================================================= */
(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Barre de lecture ---------- */
  var bar = doc.querySelector(".readbar");
  if (bar) {
    var raf = false;
    var update = function () {
      raf = false;
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ")";
    };
    window.addEventListener("scroll", function () { if (!raf) { raf = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Apparitions au défilement ---------- */
  var reveals = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Vitrines à onglets (téléphone) ---------- */
  doc.querySelectorAll("[data-showcase]").forEach(function (sc) {
    var tabs = Array.prototype.slice.call(sc.querySelectorAll('[role="tab"]'));
    var shots = Array.prototype.slice.call(sc.querySelectorAll("[data-shot]"));
    var DUR = 6000;
    var i = 0, timer = null, visible = false, hovered = false, stopped = reduce;
    sc.style.setProperty("--sc-dur", DUR / 1000 + "s");

    function show(n, focus) {
      i = (n + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var b = t.querySelector(".sc-tab__bar i");
        if (b) { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }
      });
      shots.forEach(function (s, k) {
        s.classList.toggle("is-on", k === i);
        s.setAttribute("aria-hidden", k === i ? "false" : "true");
      });
      if (focus) tabs[i].focus();
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      var play = visible && !hovered && !stopped;
      sc.classList.toggle("is-playing", play);
      if (play) timer = setTimeout(function () { show(i + 1); }, DUR);
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { stopped = true; show(k); });
      t.addEventListener("keydown", function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (e.key === "Home") { e.preventDefault(); stopped = true; show(0, true); }
        else if (e.key === "End") { e.preventDefault(); stopped = true; show(tabs.length - 1, true); }
        else if (d) { e.preventDefault(); stopped = true; show(i + d, true); }
      });
    });
    sc.addEventListener("mouseenter", function () { hovered = true; schedule(); });
    sc.addEventListener("mouseleave", function () { hovered = false; schedule(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; schedule(); }, { threshold: 0.45 }).observe(sc);
    }
    doc.addEventListener("visibilitychange", function () { visible = !doc.hidden && visible; schedule(); });
    show(0);
  });

  /* ---------- Quiz d'orientation ---------- */
  var quiz = doc.querySelector("[data-quiz]");
  if (quiz) {
    var steps = Array.prototype.slice.call(quiz.querySelectorAll(".quiz__step"));
    var result = quiz.querySelector("[data-result]");
    var back = quiz.querySelector(".quiz__back");
    var fill = quiz.querySelector(".quiz__bar span");
    var count = quiz.querySelector("[data-count]");
    var cur = 0;
    var OFFERS = {
      hebdo: { k: "Ta formule", name: "Suivi Hebdomadaire", price: "Dès 220 € / mois", desc: "Une séance par semaine avec moi à Fitness Park Le Brezet, ton programme entre les séances, tes recommandations alimentaires. Plateforme, communauté et appli de suivi incluses.", href: "#f-hebdo", format: "En salle", formule: "Suivi Hebdomadaire — intensif" },
      mensuel: { k: "Ta formule", name: "Suivi Mensuel", price: "210 € / mois, sans engagement", desc: "Une séance par mois pour faire le bilan, corriger ta technique et ajuster ton programme. Tu t'entraînes seul le reste du temps, avec la plateforme et l'appli de suivi.", href: "#f-mensuel", format: "En salle", formule: "Suivi Mensuel — autonomie" },
      ligne: { k: "Ta formule", name: "Coaching en ligne", price: "150 € / mois", desc: "Programme personnalisé, corrections vidéo sous 24 à 48 h, visio chaque semaine si besoin. La même méthode qu'en salle, où que tu sois. Plateforme et appli incluses.", href: "#f-ligne", format: "En ligne", formule: "" },
      feuvert: { k: "Pour démarrer", name: "Feu Vert", price: "59 € le cycle de 6 semaines", desc: "Les 8 gestes de base appris un par un, en petit groupe, avec mes corrections vidéo en privé. Première cohorte le lundi 18 janvier 2027. Plateforme, communauté privée et appli incluses.", href: "feu-vert.html", format: "Feu Vert (débutants, en groupe, en ligne)", formule: "" }
    };
    function val(name) { var c = quiz.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ""; }
    function go(n) {
      cur = n;
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === n); });
      result.hidden = n < steps.length;
      back.hidden = n === 0;
      var pct = Math.min(1, (n + 1) / steps.length) * 100;
      fill.style.width = pct + "%";
      if (count) count.textContent = n < steps.length ? "Question " + (n + 1) + " sur " + steps.length : "Ta recommandation";
    }
    // La réponse du quiz reste visible pendant toute la visite
    var SHORT = { hebdo: "Hebdo", mensuel: "Mensuel", ligne: "En ligne", feuvert: "Feu Vert" };
    function markReco(k) {
      var o = OFFERS[k]; if (!o) return;
      try { sessionStorage.setItem("cn-reco", k); } catch (e) {}
      doc.querySelectorAll(".plan.is-reco").forEach(function (p) { p.classList.remove("is-reco"); });
      var c = doc.querySelector(o.href.charAt(0) === "#" ? o.href : "#f-feuvert");
      if (c) c.classList.add("is-reco");
      var b = doc.querySelector("#mobileCta .btn--yellow");
      if (b) { if (!b.dataset.base) b.dataset.base = b.textContent; b.textContent = "Appel · " + SHORT[k]; }
    }
    try { var saved = sessionStorage.getItem("cn-reco"); if (saved) markReco(saved); } catch (e) {}
    function render() {
      var lieu = val("q-lieu"), rythme = val("q-rythme");
      var key = rythme === "groupe" ? "feuvert" : lieu === "salle" ? (rythme === "mois" ? "mensuel" : "hebdo") : "ligne";
      var o = OFFERS[key];
      markReco(key);
      result.innerHTML =
        '<div class="result-card">' +
        '<p class="result-card__k">' + o.k + "</p>" +
        '<p class="result-card__name">' + o.name + "</p>" +
        '<p class="result-card__price">' + o.price + "</p>" +
        "<p>" + o.desc + "</p>" +
        '<div class="actions"><a class="btn btn--yellow" href="#contact" data-pick>Je demande cette formule</a>' +
        '<a class="btn btn--line" href="' + o.href + '">Voir le détail</a></div>' +
        '<p class="result-card__note">On commence par un appel découverte offert de 20 min, sans engagement.</p></div>' +
        '<button type="button" class="quiz__restart">Recommencer</button>';
      result.querySelector("[data-pick]").addEventListener("click", function () {
        var f = doc.getElementById("format"), fo = doc.getElementById("formule"), ob = doc.getElementById("objectif");
        if (f) { f.value = o.format; f.dispatchEvent(new Event("change")); }
        if (fo) fo.value = o.formule;
        if (ob && val("q-objectif")) ob.value = val("q-objectif");
      });
      result.querySelector(".quiz__restart").addEventListener("click", function () {
        quiz.reset(); go(0); var first = steps[0].querySelector("input"); if (first) first.focus();
      });
      // Liens d'ancre créés après coup : défilement doux comme le reste du site
      result.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener("click", function (e) {
          var t = doc.querySelector(a.getAttribute("href")); if (!t) return;
          e.preventDefault();
          var off = t.closest("#formules") && window.innerWidth < 900 ? 150 : 72;
          var top = t.getBoundingClientRect().top + window.scrollY - off;
          if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.2 }); else window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
        });
      });
    }
    var lastKey = "", byKeyboard = false;
    quiz.addEventListener("keydown", function (e) { lastKey = e.key; byKeyboard = true; });
    quiz.addEventListener("pointerdown", function () { lastKey = ""; byKeyboard = false; });
    function advance(k) {
      setTimeout(function () {
        if (k < steps.length - 1) {
          go(k + 1);
          if (byKeyboard) { var f = steps[k + 1].querySelector("input:checked") || steps[k + 1].querySelector("input"); if (f) f.focus(); }
        } else { render(); go(steps.length); result.focus({ preventScroll: true }); }
      }, reduce ? 0 : 260);
    }
    steps.forEach(function (s, k) {
      s.querySelectorAll("input").forEach(function (inp) {
        // Les flèches du clavier ne font que changer l'option ; Entrée, Espace ou un clic valident.
        inp.addEventListener("click", function () { if (/^Arrow/.test(lastKey)) { lastKey = ""; return; } advance(k); });
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.checked = true; advance(k); } });
      });
    });
    back.addEventListener("click", function () {
      var n = Math.max(0, Math.min(cur, steps.length) - 1); go(n);
      var f = steps[n].querySelector("input:checked") || steps[n].querySelector("input"); if (f) f.focus();
    });
    quiz.addEventListener("submit", function (e) { e.preventDefault(); });
    go(0);
  }
})();
