/* =========================================================
   COACH NEIRAM — Assistant automatique (questions fréquentes)
   Fichier léger chargé sur chaque page : la bulle et sa visibilité.
   La fenêtre et les réponses (assistant-faq.js) ne se chargent
   qu'au premier clic (ou au survol / focus de la bulle).
   Réponses écrites à l'avance, tirées du site. Aucune IA, aucun
   service externe, rien n'est envoyé ni stocké côté serveur.
   Mobile : la bulle se range dans la barre d'action quand elle
   existe, s'efface au défilement vers le bas, sur le pied de page,
   quand un champ a le focus ou quand elle couvrirait un bouton,
   un lien ou une ligne de texte.
   ========================================================= */
(function () {
  "use strict";
  var doc = document, html = doc.documentElement;
  if (/quelle-formule\.html$/.test(location.pathname)) return; // le questionnaire a ses propres boutons
  var me = doc.currentScript, SRC = me && me.src ? me.src.replace(/assistant(\.min)?\.js(\?.*)?$/, "assistant-faq$1.js") : "assets/js/assistant-faq.min.js";
  var mobile = matchMedia("(max-width: 899px)");

  var CSS = ".cna{--y:#ffd60a;font-family:Inter,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".cna-b{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:45;width:56px;height:56px;border-radius:50%;border:2px solid var(--y);background:#000;color:var(--y);box-shadow:0 8px 24px rgba(0,0,0,.28);cursor:pointer;display:grid;place-items:center;transition:transform .3s cubic-bezier(.22,1,.36,1),opacity .25s}" +
    ".cna-b svg{width:26px;height:26px}.cna-b:focus-visible,.cna-in:focus-visible{outline:3px solid var(--y);outline-offset:3px}" +
    ".cna-b.is-off{transform:translateY(calc(100% + 40px));opacity:0;pointer-events:none}" +
    ".cna-t{position:fixed;right:80px;bottom:calc(28px + env(safe-area-inset-bottom));z-index:45;margin:0;background:#fff;color:#1d1d1f;font-size:14px;font-weight:600;padding:8px 12px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.16);transition:opacity .3s}" +
    "@media(max-width:899px){.cna-b{width:48px;height:48px;right:12px}.cna-b svg{width:22px;height:22px}.cna-t{right:68px;bottom:calc(24px + env(safe-area-inset-bottom))}}" +
    ".cna-t[hidden]{display:none}" +
    ".mobile-cta .cna-in{flex:0 0 44px;width:44px;height:44px;min-height:44px;align-self:center;border-radius:50%;border:1.5px solid #fff;background:transparent;color:#ffd60a;display:grid;place-items:center;cursor:pointer;padding:0}.cna-in svg{width:20px;height:20px}" +
    "@media(min-width:900px){.mobile-cta .cna-in{display:none}}@media(max-width:399px){.mobile-cta .btn{white-space:nowrap;padding-inline:.7rem}}" +
    "@media(prefers-reduced-motion:reduce){.cna-b,.cna-t{transition:none}}";
  var BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.8 2 11.5c0 2.4 1.2 4.6 3.1 6.1L4.5 21l3.8-1.9c1.2.4 2.4.6 3.7.6 5.5 0 10-3.8 10-8.5S17.5 3 12 3Zm-1 12.5v-2h2v2h-2Zm2.6-5.3c-.4.5-.9.8-1.1 1.1-.2.3-.3.6-.3 1.2h-1.6c0-.9.2-1.5.5-1.9.3-.4.8-.8 1.1-1.1.3-.3.4-.6.4-.9 0-.6-.5-1-1.1-1-.6 0-1.1.4-1.2 1.1L8.8 9.4C9.1 8 10.3 7 11.9 7c1.7 0 2.9 1.1 2.9 2.4 0 .3-.1.6-.2.8-.2.4-.6.7-1 1Z"/></svg>';
  var LABEL = "Ouvrir l'assistant : questions fréquentes";

  function el(t, c, txt) { var e = doc.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }
  var st = el("style"); st.textContent = CSS; doc.head.appendChild(st);
  var root = el("div", "cna");
  var b = el("button", "cna-b"); b.type = "button"; b.innerHTML = BUBBLE; b.setAttribute("aria-label", LABEL); b.setAttribute("aria-haspopup", "dialog");
  var tag = el("p", "cna-t", "Une question ?"); tag.hidden = true; tag.setAttribute("aria-hidden", "true");
  root.appendChild(tag); root.appendChild(b); doc.body.appendChild(root);

  // Chargement de la fenêtre à la demande
  var api = window.__cna = { root: root, bubble: b, el: el, update: function () { update(); }, isOpen: false };
  var loading = null, queued = null;
  function load() {
    if (loading) return;
    loading = el("script"); loading.src = SRC; loading.async = true;
    loading.onload = function () { if (queued) { api.open(queued); queued = null; } };
    loading.onerror = function () { queued = null; loading = null; location.href = "index.html#faq"; };
    doc.head.appendChild(loading);
  }
  function open(from) { hideTag(); if (api.open) api.open(from); else { queued = from; load(); } }
  b.addEventListener("click", function () { open(b); });
  ["pointerenter", "touchstart", "focus"].forEach(function (ev) { b.addEventListener(ev, load, { passive: true, once: true }); });
  doc.querySelectorAll("[data-assistant-open]").forEach(function (t) { t.addEventListener("click", function (e) { e.preventDefault(); open(t); }); });

  // Sur l'accueil, en mobile : bouton rangé dans la barre d'action, pas de bulle flottante.
  var bar = doc.getElementById("mobileCta");
  if (bar) { var ib = el("button", "cna-in"); ib.type = "button"; ib.innerHTML = BUBBLE; ib.setAttribute("aria-label", LABEL); ib.addEventListener("click", function () { open(ib); }); bar.appendChild(ib); }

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
    var off = docked || down || footerOn || focusIn || covering || api.isOpen;
    var lift = docked ? 0 : fixedBar();
    b.style.bottom = lift ? "calc(" + (lift + 12) + "px + env(safe-area-inset-bottom))" : "";
    tag.style.bottom = lift ? (lift + 24) + "px" : "";
    b.classList.toggle("is-off", !!off);
    if (off) hideTag();
  }
  // La bulle couvrirait-elle un bouton, un lien, un champ ou une ligne de texte ? On la range.
  var range = doc.createRange();
  function onText(n, x, y) {
    for (var c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 3 || !/\S/.test(c.nodeValue)) continue;
      range.selectNodeContents(c);
      var rs = range.getClientRects();
      for (var i = 0; i < rs.length; i++) if (x >= rs[i].left - 4 && x <= rs[i].right + 4 && y >= rs[i].top - 2 && y <= rs[i].bottom + 2) return true;
    }
    return false;
  }
  function cover() {
    covering = false;
    if (bar && mobile.matches) return update();
    var sz = mobile.matches ? 48 : 56, mr = mobile.matches ? 12 : 16, lift = fixedBar(), bot = innerHeight - (lift ? lift + 12 : 16);
    var l = innerWidth - mr - sz, t = bot - sz, pts = [];
    for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) pts.push([l + 2 + i * (sz - 4) / 4, t + 2 + j * (sz - 4) / 4]);
    b.style.visibility = "hidden";
    for (var k = 0; k < pts.length && !covering; k++) {
      var n = doc.elementFromPoint(pts[k][0], pts[k][1]);
      if (!n || root.contains(n)) continue;
      if (n.closest("a,button,input,select,textarea,label,summary,[role=tab]") || onText(n, pts[k][0], pts[k][1])) covering = true;
    }
    b.style.visibility = "";
    update();
  }
  addEventListener("scroll", function () {
    var y = scrollY; if (Math.abs(y - lastY) > 6) { down = y > lastY && y > 120; lastY = y; update(); }
    clearTimeout(idle); idle = setTimeout(cover, 160);
  }, { passive: true });
  addEventListener("resize", function () { update(); cover(); });
  doc.addEventListener("focusin", function (e) { var t = e.target; focusIn = !root.contains(t) && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName); update(); });
  doc.addEventListener("focusout", function () { focusIn = false; setTimeout(update, 50); });
  if (mobile.addEventListener) mobile.addEventListener("change", function () { update(); cover(); });
  cover();
  addEventListener("load", cover);
  setTimeout(function () { cover(); showTagOnce(); }, 2500);
})();
