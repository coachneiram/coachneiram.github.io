/* =========================================================
   COACH NEIRAM — Interactions
   1. Points de progression de la méthode 3D
   2. Sélecteur d'engagement du Suivi Hebdomadaire
   3. Carrousels : flèches, barre de progression, glisser à la souris
   4. Visionneuse photo (résultats, compétition, galerie)
   5. Curseur personnalisé (PC uniquement)
   Tout est accessible au clavier ; rien ne casse sans ce fichier.
   ========================================================= */
(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- 0. Haltère 3D : chargé seulement quand la section approche ---------- */
  var m3d = doc.querySelector("[data-m3d]");
  if (m3d && "IntersectionObserver" in window && window.matchMedia("(min-width: 900px)").matches) {
    var io3 = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      io3.disconnect();
      var sc = doc.createElement("script"); sc.type = "module"; sc.src = "assets/js/m3d.js"; doc.body.appendChild(sc);
    }, { rootMargin: "600px" });
    io3.observe(m3d);
  }

  /* ---------- 1. Méthode : points et étape active ---------- */
  var steps = doc.querySelectorAll("[data-steps] .step");
  var dots = doc.querySelectorAll(".m3d__dots li");
  if (steps.length && "IntersectionObserver" in window) {
    var stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = Array.prototype.indexOf.call(steps, e.target);
        dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { stepIO.observe(s); });
    if (dots[0]) dots[0].classList.add("is-on");
  }
  var hint = doc.querySelector(".m3d__hint");
  if (hint && !fine) hint.lastChild.textContent = "Glisse pour le faire tourner";

  /* ---------- 2. Sélecteur d'engagement ---------- */
  var plan = doc.getElementById("f-hebdo");
  var table = plan && plan.querySelector(".rates");
  if (table) {
    var RATES = [{ m: 3, p: 280 }, { m: 6, p: 250 }, { m: 12, p: 220 }];
    var box = el("div", "term");
    var seg = el("div", "term__seg");
    seg.setAttribute("role", "radiogroup");
    seg.setAttribute("aria-label", "Durée d'engagement");
    var price = el("p", "term__price");
    var save = el("p", "term__save");
    save.setAttribute("aria-live", "polite");
    var thumb = el("span", "term__thumb");
    thumb.setAttribute("aria-hidden", "true");
    seg.appendChild(thumb);
    var btns = RATES.map(function (r, i) {
      var b = el("button", "term__opt", r.m + " mois");
      b.type = "button"; b.setAttribute("role", "radio");
      b.addEventListener("click", function () { pick(i, true); });
      b.addEventListener("keydown", function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + RATES.length) % RATES.length, true); btns[(i + d + RATES.length) % RATES.length].focus(); }
      });
      seg.appendChild(b); return b;
    });
    var shown = 280;
    function pick(i, anim) {
      btns.forEach(function (b, k) { b.setAttribute("aria-checked", k === i ? "true" : "false"); b.tabIndex = k === i ? 0 : -1; });
      thumb.style.transform = "translateX(" + (i * 100) + "%)";
      var r = RATES[i], from = shown, to = r.p, t0 = performance.now();
      function step(now) {
        var t = Math.min(1, (now - t0) / 450), k = 1 - Math.pow(1 - t, 3);
        price.innerHTML = Math.round(from + (to - from) * k) + " €<small> / mois</small>";
        if (t < 1) requestAnimationFrame(step); else shown = to;
      }
      if (anim && !reduce) requestAnimationFrame(step); else { price.innerHTML = to + " €<small> / mois</small>"; shown = to; }
      var eco = (RATES[0].p - r.p) * r.m;
      save.textContent = eco > 0 ? "Soit " + eco + " € d'économie sur " + r.m + " mois par rapport à l'engagement 3 mois." : "Engagement le plus court.";
      var cta = plan.querySelector("[data-formule]");
      if (cta) cta.setAttribute("data-engagement", r.m + " mois");
    }
    box.appendChild(seg); box.appendChild(price); box.appendChild(save);
    table.classList.add("sr-only");
    table.parentNode.insertBefore(box, table);
    pick(2, false);
    // Transmet l'engagement choisi au formulaire
    var cta = plan.querySelector("[data-formule]");
    var msg = doc.getElementById("message");
    if (cta && msg) cta.addEventListener("click", function () {
      var eng = cta.getAttribute("data-engagement");
      if (eng && !msg.value) msg.value = "Engagement envisagé : " + eng + ".";
    });
  }

  /* ---------- 3. Carrousels ---------- */
  doc.querySelectorAll(".quotes, .reel, .shelf").forEach(function (rail) {
    var wrap = el("div", "railnav");
    var prev = el("button", "railnav__btn", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>');
    var next = el("button", "railnav__btn", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>');
    prev.type = next.type = "button";
    prev.setAttribute("aria-label", "Précédent"); next.setAttribute("aria-label", "Suivant");
    var track = el("div", "railnav__track"); var fill = el("span", "railnav__fill"); track.appendChild(fill);
    track.setAttribute("aria-hidden", "true");
    wrap.appendChild(track); wrap.appendChild(prev); wrap.appendChild(next);
    rail.parentNode.insertBefore(wrap, rail.nextSibling);
    var hintEl = rail.parentNode.querySelector(".rail-hint"); if (hintEl) hintEl.remove();
    function by(d) { rail.scrollBy({ left: d * rail.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" }); }
    prev.addEventListener("click", function () { by(-1); });
    next.addEventListener("click", function () { by(1); });
    function sync() {
      var max = rail.scrollWidth - rail.clientWidth;
      var p = max > 0 ? rail.scrollLeft / max : 1;
      var vis = max > 0 ? rail.clientWidth / rail.scrollWidth : 1;
      fill.style.width = (vis * 100) + "%";
      fill.style.transform = "translateX(" + (p * (1 / vis - 1) * 100) + "%)";
      prev.disabled = rail.scrollLeft < 4; next.disabled = rail.scrollLeft > max - 4;
      wrap.hidden = max <= 4;
    }
    rail.addEventListener("scroll", function () { requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener("resize", sync); window.addEventListener("load", sync); sync();
    // Glisser à la souris (le tactile défile déjà nativement)
    if (fine) {
      var down = false, sx = 0, sl = 0, moved = false;
      rail.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add("is-drag"); });
      window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; rail.scrollLeft = sl - dx; });
      window.addEventListener("pointerup", function () { if (!down) return; down = false; rail.classList.remove("is-drag"); });
      rail.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      rail.addEventListener("dragstart", function (e) { e.preventDefault(); });
    }
  });

  /* ---------- 4. Visionneuse photo ---------- */
  var groups = [".results", ".reel", ".gallery"];
  var lb = null, lbImg, lbCap, lbCount, items = [], idx = 0, lastFocus = null;
  function buildLightbox() {
    lb = el("div", "lb");
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Visionneuse photo");
    lb.innerHTML = '<button type="button" class="lb__close" aria-label="Fermer">×</button>' +
      '<button type="button" class="lb__nav lb__prev" aria-label="Photo précédente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<figure class="lb__fig"><img alt=""><figcaption><span class="lb__cap"></span><span class="lb__count"></span></figcaption></figure>' +
      '<button type="button" class="lb__nav lb__next" aria-label="Photo suivante"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    doc.body.appendChild(lb);
    lbImg = lb.querySelector("img"); lbCap = lb.querySelector(".lb__cap"); lbCount = lb.querySelector(".lb__count");
    lb.querySelector(".lb__close").addEventListener("click", close);
    lb.querySelector(".lb__prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lb__next").addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(idx - 1);
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "Tab") { // piège de focus
        var f = Array.prototype.filter.call(lb.querySelectorAll("button"), function (b) { return b.offsetParent !== null; }), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Balayage au doigt
    var tx = 0, ty = 0;
    lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
      else if (dy > 90) close();
    }, { passive: true });
  }
  function show(i) {
    idx = (i + items.length) % items.length;
    var img = items[idx];
    lbImg.src = img.getAttribute("data-full") || img.currentSrc || img.src; lbImg.alt = img.alt;
    var cap = img.closest("figure") && img.closest("figure").querySelector("figcaption");
    lbCap.textContent = cap ? Array.prototype.map.call(cap.childNodes, function (n) { return n.textContent.trim(); }).filter(Boolean).join(" · ") : img.alt;
    lbCount.textContent = (idx + 1) + " / " + items.length;
  }
  function open(list, i, viaPointer) {
    if (!lb) buildLightbox();
    items = list; lastFocus = doc.activeElement;
    lb.classList.toggle("lb--single", list.length < 2);
    show(i);
    lb.classList.add("is-open");
    doc.documentElement.classList.add("lb-open");
    if (window.__lenis) window.__lenis.stop();
    lb.querySelector(".lb__close").focus(viaPointer ? { focusVisible: false } : undefined);
  }
  doc.addEventListener("keydown", function (e) { if (lb && lb.classList.contains("is-open") && e.key === "Escape") close(); });
  function close() {
    if (!lb.classList.contains("is-open")) return;
    lb.classList.remove("is-open");
    doc.documentElement.classList.remove("lb-open");
    if (window.__lenis) window.__lenis.start();
    if (lastFocus) lastFocus.focus();
  }
  groups.forEach(function (sel) {
    var g = doc.querySelector(sel); if (!g) return;
    var list = Array.prototype.slice.call(g.querySelectorAll("img"));
    list.forEach(function (img, i) {
      // Un vrai bouton dans chaque figure (accessibilité : nom = texte de l'image)
      var fig = img.closest("figure") || img.parentNode;
      fig.classList.add("zoomable");
      var zb = el("button", "zoom-btn");
      zb.type = "button";
      zb.setAttribute("aria-label", "Agrandir la photo : " + img.alt);
      fig.appendChild(zb);
      zb.addEventListener("click", function (e) { open(list, i, e.detail > 0); });
    });
  });

  /* ---------- 6. Boutique : filtres, effet « coverflow », aperçu ---------- */
  var shelf = doc.querySelector("[data-shelf]");
  if (shelf) {
    var shelfItems = Array.prototype.slice.call(shelf.querySelectorAll(".shelf__item"));
    // Effet coverflow : chaque livre s'oriente selon sa distance au centre
    var cf = 0;
    function flow() {
      cf = 0;
      var r = shelf.getBoundingClientRect(), mid = r.left + r.width / 2;
      shelfItems.forEach(function (it) {
        if (it.hidden) return;
        var b = it.getBoundingClientRect();
        var d = (b.left + b.width / 2 - mid) / b.width; // en largeurs de livre
        var ry = Math.max(-34, Math.min(34, -d * 20)) - 8;
        it.style.setProperty("--cry", ry.toFixed(1) + "deg");
        it.style.setProperty("--csc", (1 - Math.min(Math.abs(d), 2) * 0.05).toFixed(3));
        it.classList.toggle("is-center", Math.abs(d) < 0.5);
      });
    }
    shelf.addEventListener("scroll", function () { if (!cf) cf = requestAnimationFrame(flow); }, { passive: true });
    window.addEventListener("resize", flow);
    // Sur grand écran, on ouvre l'étagère centrée sur le 3e livre : elle est pleine des deux côtés
    function centerOn(i) {
      var vis = shelfItems.filter(function (it) { return !it.hidden; });
      var it = vis[Math.min(i, vis.length - 1)]; if (!it) return;
      shelf.scrollLeft = it.offsetLeft + it.offsetWidth / 2 - shelf.clientWidth / 2;
    }
    if (window.innerWidth >= 900) centerOn(2);
    flow();
    // Filtres
    var chips = doc.querySelectorAll(".shelf-filters .chip");
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        var f = c.getAttribute("data-filter");
        chips.forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
        shelfItems.forEach(function (it) { it.hidden = !(f === "all" || it.getAttribute("data-cat") === f); });
        if (window.innerWidth >= 900) centerOn(1); else shelf.scrollTo({ left: 0, behavior: "auto" });
        requestAnimationFrame(function () { flow(); shelf.dispatchEvent(new Event("scroll")); });
      });
    });
    // Aperçu
    var qv = doc.getElementById("quickview");
    if (qv && typeof qv.showModal === "function") {
      var qvBody = qv.querySelector(".qv__body"), qvImg = qv.querySelector(".qv__media img"), qvBook = qv.querySelector(".book--big"), opener = null;
      function fill(it) {
        var tpl = it.querySelector("template.qv-data");
        qvBody.innerHTML = "";
        qvBody.appendChild(tpl.content.cloneNode(true));
        var src = it.querySelector(".book__cover img");
        qvImg.src = src.currentSrc || src.src;
        qvImg.alt = "Couverture : " + it.querySelector(".shelf__title").textContent;
        var jump = qvBody.querySelector("[data-jump]");
        if (jump) jump.addEventListener("click", function () {
          var target = shelf.querySelector('[data-product="' + jump.getAttribute("data-jump") + '"]');
          if (target) { fill(target); qv.querySelector(".qv__in").scrollTop = 0; qv.querySelector(".qv__close").focus(); }
        });
        qvBody.querySelectorAll('a[href^="#"]').forEach(function (a) {
          a.addEventListener("click", function (e) {
            e.preventDefault(); e.stopPropagation(); opener = null; qv.close();
            var t = doc.querySelector(a.getAttribute("href")); if (!t) return;
            // On attend que la fenêtre ait rendu le défilement de la page (événement « close »)
            setTimeout(function () {
              var y = t.getBoundingClientRect().top + window.scrollY - 52;
              if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
            }, 80);
          });
        });
      }
      shelfItems.forEach(function (it) {
        it.querySelector(".shelf__open").addEventListener("click", function () {
          opener = this; fill(it);
          qv.showModal();
          doc.documentElement.classList.add("lb-open");
          if (window.__lenis) window.__lenis.stop();
          qv.querySelector(".qv__close").focus({ focusVisible: false });
        });
      });
      qv.addEventListener("close", function () {
        doc.documentElement.classList.remove("lb-open");
        if (window.__lenis) window.__lenis.start();
        qv.style.transform = "";
        if (opener) opener.focus({ focusVisible: false });
      });
      qv.querySelector(".qv__close").addEventListener("click", function () { qv.close(); });
      qv.addEventListener("click", function (e) { if (e.target === qv) qv.close(); }); // clic sur le fond
      // Le grand livre suit la souris (PC)
      if (fine) qv.querySelector(".qv__media").addEventListener("pointermove", function (e) {
        var r = this.getBoundingClientRect();
        qvBook.style.setProperty("--ry", (((e.clientX - r.left) / r.width - 0.5) * 40 - 10).toFixed(1) + "deg");
        qvBook.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - 0.5) * 16).toFixed(1) + "deg");
      });
      // Glisser vers le bas pour fermer (téléphone)
      var sy = 0, dy = 0, inner = qv.querySelector(".qv__in");
      qv.addEventListener("touchstart", function (e) { sy = e.touches[0].clientY; dy = 0; }, { passive: true });
      qv.addEventListener("touchmove", function (e) {
        dy = e.touches[0].clientY - sy;
        if (inner.scrollTop <= 0 && dy > 0 && window.innerWidth < 760) qv.style.transform = "translateY(" + dy + "px)";
      }, { passive: true });
      qv.addEventListener("touchend", function () {
        if (inner.scrollTop <= 0 && dy > 110 && window.innerWidth < 760) qv.close();
        else qv.style.transform = "";
      });
    }
  }

  /* ---------- 5. Curseur personnalisé (PC) ---------- */
  if (fine && !reduce) {
    var cur = el("div", "cursor"); cur.setAttribute("aria-hidden", "true");
    var label = el("span", "cursor__label"); cur.appendChild(label);
    doc.body.appendChild(cur);
    var x = -100, y = -100, cx = -100, cy = -100, rafC = 0;
    function loop() {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      rafC = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    }
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY; cur.classList.add("is-on");
      if (!rafC) rafC = requestAnimationFrame(loop);
      var t = e.target.closest ? e.target : null;
      var txt = "";
      if (t && t.closest("[data-m3d]")) txt = "Tourner";
      else if (t && t.closest(".zoomable")) txt = "Voir";
      else if (t && t.closest(".shelf__open")) txt = "Aperçu";
      else if (t && t.closest(".quotes, .reel, .shelf")) txt = "Glisser";
      label.textContent = txt;
      cur.classList.toggle("is-label", !!txt);
      cur.classList.toggle("is-link", !txt && !!(t && t.closest("a, button, label, select, input, textarea, summary, [role=tab]")));
    }, { passive: true });
    doc.addEventListener("pointerleave", function () { cur.classList.remove("is-on"); });
    doc.addEventListener("pointerdown", function () { cur.classList.add("is-down"); });
    doc.addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
  }

  // ---------- Carrousel des écrans de l'appli : glisser, flèches, clavier, points, défilement auto ----------
  (function () {
    var cf = document.querySelector("[data-cf]");
    if (!cf) return;
    var track = cf.querySelector("[data-cf-track]");
    var items = Array.prototype.slice.call(cf.querySelectorAll("[data-cf-item]"));
    var caps = cf.querySelectorAll("[data-cf-cap]");
    var dotsBox = cf.querySelector("[data-cf-dots]");
    var n = items.length, cur = 0, DUR = 5000, timer = null, stopped = reduce, visible = false;
    var small = window.matchMedia("(max-width: 600px)");
    cf.style.setProperty("--cf-dur", DUR + "ms");
    track.tabIndex = 0;
    track.setAttribute("aria-label", "Glisse ou utilise les flèches pour changer d'écran");
    var hint = document.createElement("div"); hint.className = "cf__hint"; hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Glisse';
    cf.appendChild(hint);

    var dots = items.map(function (_, i) {
      var d = document.createElement("button");
      d.type = "button"; d.className = "cf__dot"; d.setAttribute("aria-label", "Écran " + (i + 1));
      d.appendChild(document.createElement("i"));
      d.addEventListener("click", function () { go(i, true); });
      dotsBox.appendChild(d); return d;
    });

    function rel(i) { var r = (i - cur) % n; if (r > n / 2) r -= n; if (r < -n / 2) r += n; return r; }
    function layout(drag) {
      var step = small.matches ? 70 : 92, sc = small.matches ? 0.74 : 0.8;
      items.forEach(function (it, i) {
        var r = rel(i) + (drag || 0), a = Math.abs(r);
        it.style.setProperty("--x", (r * step).toFixed(2));
        it.style.setProperty("--s", (1 - Math.min(a, 2) * (1 - sc) * (a > 1 ? 0.75 : 1)).toFixed(3));
        it.style.setProperty("--o", a > 1.6 ? 0 : 1);
        it.style.setProperty("--z", 10 - Math.round(a * 2));
        var on = rel(i) === 0;
        it.classList.toggle("is-active", on);
        it.setAttribute("aria-hidden", on ? "false" : "true");
      });
      caps.forEach(function (c, i) { c.hidden = i !== cur; });
      dots.forEach(function (d, i) {
        if (i === cur) { d.setAttribute("aria-current", "true"); var k = d.firstChild, c = k.cloneNode(); d.replaceChild(c, k); }
        else d.removeAttribute("aria-current");
      });
    }
    function go(i, user) {
      cur = (i + n) % n; layout();
      if (user) { stop(); cf.classList.remove("show-hint"); }
      else schedule();
    }
    function schedule() { clearTimeout(timer); if (!stopped && visible) timer = setTimeout(function () { go(cur + 1); }, DUR); }
    function stop() { stopped = true; clearTimeout(timer); cf.classList.add("is-stopped"); }

    cf.querySelector("[data-cf-prev]").addEventListener("click", function () { go(cur - 1, true); });
    cf.querySelector("[data-cf-next]").addEventListener("click", function () { go(cur + 1, true); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, true); }
    });
    items.forEach(function (it, i) { it.addEventListener("click", function () { if (!moved && rel(i) !== 0) go(i, true); }); });

    // Glisser au doigt ou à la souris (le défilement vertical de la page reste libre)
    var x0 = 0, y0 = 0, dx = 0, drag = false, moved = false, axis = null, pid = null;
    track.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; drag = true; moved = false; axis = null; pid = e.pointerId;
    });
    track.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== pid) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (!axis && (Math.abs(mx) > 6 || Math.abs(my) > 6)) {
        axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
        if (axis === "x") { track.setPointerCapture(pid); track.classList.add("is-drag"); stop(); cf.classList.remove("show-hint"); }
      }
      if (axis !== "x") return;
      moved = true; dx = mx;
      var w = items[0].offsetWidth || 200;
      layout(Math.max(-1.2, Math.min(1.2, dx / (w * 0.9))));
    });
    function end() {
      if (!drag) return; drag = false; track.classList.remove("is-drag");
      if (axis === "x") {
        var w = items[0].offsetWidth || 200;
        if (Math.abs(dx) > w * 0.18) go(cur + (dx < 0 ? 1 : -1), true); else layout();
      }
      setTimeout(function () { moved = false; }, 0);
    }
    track.addEventListener("pointerup", end);
    track.addEventListener("pointercancel", end);

    // Pause quand on survole ou quand le carrousel n'est pas à l'écran
    cf.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { cf.classList.add("is-paused"); clearTimeout(timer); } });
    cf.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { cf.classList.remove("is-paused"); layout(); schedule(); } });
    cf.addEventListener("focusin", function () { stop(); });
    var hinted = false;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) {
          layout(); schedule();
          if (!hinted && !stopped && small.matches) { hinted = true; cf.classList.add("show-hint"); setTimeout(function () { cf.classList.remove("show-hint"); }, 2600); }
        } else clearTimeout(timer);
      }, { threshold: 0.45 }).observe(cf);
    } else { visible = true; schedule(); }
    if (stopped) cf.classList.add("is-stopped");
    small.addEventListener ? small.addEventListener("change", function () { layout(); }) : 0;
    cur = Math.floor(n / 2); layout();
  })();

  /* ---------- 7. Accueil court : replis, comparatif abrégé sur mobile ---------- */
  (function () {
    var large = window.matchMedia("(min-width: 900px)");
    var plis = doc.querySelectorAll("details[data-large-ouvert]");
    function ouvrirLarge() { if (large.matches) plis.forEach(function (d) { d.open = true; }); }
    ouvrirLarge();
    if (large.addEventListener) large.addEventListener("change", ouvrirLarge);
    // Une ancre qui vise un contenu replié l'ouvre
    function ouvrirCible() {
      var id = location.hash.slice(1), t = id && doc.getElementById(id);
      for (var p = t; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true;
      var cmpRow = t && t.closest && t.closest(".cmp.is-court"); if (cmpRow) montrer(true);
    }
    var cmp = doc.getElementById("comparatif"), btn = cmp && cmp.querySelector(".cmp__all");
    function montrer(tout) {
      cmp.classList.toggle("is-court", !tout);
      btn.setAttribute("aria-expanded", tout ? "true" : "false");
      btn.innerHTML = tout ? "Voir le comparatif abrégé" : "Voir tout le comparatif <small>(" + cmp.querySelectorAll(".cmp__sec").length + " lignes de plus)</small>";
    }
    if (cmp && btn) {
      btn.hidden = false;
      montrer(false);
      btn.addEventListener("click", function () {
        var tout = cmp.classList.contains("is-court");
        montrer(tout);
        if (!tout) cmp.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
      });
    }
    ouvrirCible();
    window.addEventListener("hashchange", ouvrirCible);
  })();
})();
