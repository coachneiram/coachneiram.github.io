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
    // Pas de défilement automatique sur téléphone (design.md § 2.3)
    var i = 0, timer = null, visible = false, hovered = false, stopped = reduce || window.matchMedia("(max-width: 899px)").matches;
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

    /* Le téléphone devient une vraie appli : barre d'état, barre d'onglets,
       glisser pour changer d'écran, effet au toucher, notification qui arrive. */
    var screen = sc.querySelector(".phone__screen");
    var isApp = shots[0] && shots[0].id.indexOf("app-") === 0;
    var LAB = tabs.every(function (t) { return t.getAttribute("data-dock"); })
      ? tabs.map(function (t) { return t.getAttribute("data-dock"); })
      : isApp ? ["Journal", "Séances", "Sommeil", "Bilan"] : ["Accueil", "Messages", "Progrès", "Modules", "Victoires"];
    var ICO = {
      Accueil: "M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z",
      Messages: "M4 5h16v11H9l-5 4z",
      "Progrès": "M4 18l5-6 4 3 7-9",
      Modules: "M5 5h6v14H5zM13 5h6v14h-6z",
      "Académie": "M3 9l9-5 9 5-9 5zM7 11v5c0 1.5 2.5 3 5 3s5-1.5 5-3v-5",
      Victoires: "M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 20h8M5 5H3v2a3 3 0 0 0 3 3M19 5h2v2a3 3 0 0 1-3 3",
      Journal: "M6 4h12v16H6zM9 8h6M9 12h6M9 16h4",
      "Séances": "M3 10v4M6 8v8M18 8v8M21 10v4M6 12h12",
      Sommeil: "M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z",
      Bilan: "M5 20V10M10 20V4M15 20v-7M20 20v-11"
    };
    if (screen && !screen.querySelector(".pa-dock")) {
      screen.classList.add("pa");
      var bar = doc.createElement("div"); bar.className = "pa-status"; bar.setAttribute("aria-hidden", "true");
      bar.innerHTML = '<span>9:41</span><span class="pa-status__r"><i></i><i></i><i></i><b></b></span>';
      screen.appendChild(bar);
      var dock = doc.createElement("div"); dock.className = "pa-dock"; dock.setAttribute("aria-hidden", "true");
      LAB.forEach(function (l, k) {
        var b = doc.createElement("button"); b.type = "button"; b.tabIndex = -1;
        b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="' + ICO[l] + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + l + "</span>";
        b.addEventListener("click", function (e) { e.stopPropagation(); stopped = true; go(k); });
        dock.appendChild(b);
      });
      screen.appendChild(dock);
      var hint = doc.createElement("div"); hint.className = "pa-hint"; hint.setAttribute("aria-hidden", "true");
      hint.textContent = "Touche et glisse, comme dans l'appli";
      sc.querySelector(".showcase__device").appendChild(hint);

      // Changement d'écran avec un sens (glissé vers la gauche ou la droite)
      var go = function (n) {
        var j = (n + shots.length) % shots.length; if (j === i) return;
        var dir = (j > i) ? 1 : -1;
        screen.style.setProperty("--dir", dir);
        shots.forEach(function (s) { s.classList.remove("is-out"); });
        shots[i].classList.add("is-out");
        show(j);
        sc.classList.add("pa-used");
      };
      var paintDock = function () { Array.prototype.forEach.call(dock.children, function (b, k) { b.classList.toggle("is-on", k === i); }); };
      var mo = new MutationObserver(paintDock); shots.forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ["class"] }); }); paintDock();
      tabs.forEach(function (t, k) { t.addEventListener("click", function () { screen.style.setProperty("--dir", k >= i ? 1 : -1); }, true); });

      // Glisser au doigt ou à la souris dans l'écran
      var x0 = 0, y0 = 0, axis = null, down = false, pid = null;
      screen.addEventListener("pointerdown", function (e) { if (e.button) return; down = true; axis = null; x0 = e.clientX; y0 = e.clientY; pid = e.pointerId; });
      screen.addEventListener("pointermove", function (e) {
        if (!down || e.pointerId !== pid) return;
        var dx = e.clientX - x0, dy = e.clientY - y0;
        if (!axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"; if (axis === "x") screen.setPointerCapture(pid); }
      });
      screen.addEventListener("pointerup", function (e) {
        if (!down) return; down = false;
        var dx = e.clientX - x0;
        if (axis === "x" && Math.abs(dx) > 40) { stopped = true; go(i + (dx < 0 ? 1 : -1)); return; }
        if (!axis) {
          // Effet au toucher, comme une vraie appli
          var r = screen.getBoundingClientRect(), rp = doc.createElement("span");
          rp.className = "pa-ripple"; rp.style.left = (e.clientX - r.left) + "px"; rp.style.top = (e.clientY - r.top) + "px";
          screen.appendChild(rp); setTimeout(function () { rp.remove(); }, 650);
        }
      });
      screen.addEventListener("pointercancel", function () { down = false; });

      // Notification qui arrive une fois, quand le téléphone est à l'écran
      var NOTE = isApp
        ? { who: "Coach Neiram", txt: "Il te reste 410 kcal pour finir ta journée. Une idée de repas ?", to: 0 }
        : { who: "Marien · Coach", txt: "Top pour le squat à 80 kg 🔥 On ajoute 2 séries de gainage.", to: Math.max(0, LAB.indexOf("Messages")) };
      var note = doc.createElement("button"); note.type = "button"; note.className = "pa-note"; note.tabIndex = -1; note.setAttribute("aria-hidden", "true");
      note.innerHTML = '<span class="pa-note__ic">N</span><span><b>' + NOTE.who + "</b><em>maintenant</em><br>" + NOTE.txt + "</span>";
      screen.appendChild(note);
      note.addEventListener("click", function (e) { e.stopPropagation(); note.classList.remove("is-in"); stopped = true; go(NOTE.to); });
      var noted = false;
      if (!reduce && "IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting || noted) return; noted = true;
          setTimeout(function () { note.classList.add("is-in"); setTimeout(function () { note.classList.remove("is-in"); }, 6000); }, 2500);
        }, { threshold: 0.6 }).observe(screen);
      }
    }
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
      hebdo: { k: "Ta formule", name: "Suivi Hebdomadaire", price: "Dès 220 € / mois", desc: "Une séance par semaine avec moi à Fitness Park Le Brezet, ton programme entre les séances, tes recommandations alimentaires. La plateforme et l'appli de suivi, pour ajuster ton programme chaque semaine.", href: "#f-hebdo", format: "En salle", formule: "Suivi Hebdomadaire — intensif" },
      mensuel: { k: "Ta formule", name: "Suivi Mensuel", price: "210 € / mois, 3 mois minimum", desc: "Une séance par mois pour faire le bilan, corriger ta technique et ajuster ton programme. Tu t'entraînes seul le reste du temps, avec la plateforme : programme, menus, modules et messagerie.", href: "#f-mensuel", format: "En salle", formule: "Suivi Mensuel — autonomie" },
      ligne: { k: "Ta formule", name: "Coaching en ligne", price: "150 € / mois", desc: "Programme personnalisé, corrections vidéo par la messagerie sous 48 h, visio chaque semaine si besoin. La même méthode qu'en salle, où que tu sois. Plateforme incluse.", href: "#f-ligne", format: "En ligne", formule: "" },
      feuvert: { k: "Pour démarrer", name: "Feu Vert", price: "59 € le cycle de 6 semaines", desc: "Les 8 gestes de base appris un par un, en petit groupe, avec mes corrections vidéo en privé. Première cohorte le lundi 18 janvier 2027. Programme et communauté privée de ta cohorte inclus.", href: "feu-vert.html", format: "Feu Vert (débutants, en groupe, en ligne)", formule: "" }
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
        '<div class="actions"><a class="btn btn--yellow" href="#contact" data-pick>Demander mon appel offert</a>' +
        '<a class="btn btn--line" href="' + o.href + '">Voir le détail</a></div>' +
        '<p class="result-card__note">On commence par un appel découverte offert de 20 min, sans engagement.</p></div>' +
        '<button type="button" class="quiz__restart">Recommencer</button>';
      result.querySelector("[data-pick]").addEventListener("click", function () {
        var f = doc.getElementById("format"), fo = doc.getElementById("formule"), ob = doc.getElementById("objectif");
        if (f) { f.value = o.format; f.dispatchEvent(new Event("change")); }
        if (fo) fo.value = o.formule;
        var qo = val("q-objectif"); if (qo) { var r = doc.querySelector('input[name="objectif"][value="' + qo + '"]'); if (r) r.checked = true; }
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
