// Page /tiktok : ouvre le bon store selon le téléphone et transmet les UTM reçus aux 3 boutons.
// Sans JavaScript, chaque bouton garde un lien valable (l'appli passe par appli.html).
(function () {
  "use strict";
  var recus = new URLSearchParams(location.search), utm = new URLSearchParams();
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (c) {
    if (recus.get(c)) utm.set(c, recus.get(c).slice(0, 100));
  });

  var ua = navigator.userAgent;
  var store = /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "";

  document.querySelectorAll("[data-bouton]").forEach(function (a) {
    var nom = a.dataset.bouton;
    var url = new URL((store && a.dataset[store]) || a.getAttribute("href"), location.href);
    utm.forEach(function (v, c) { url.searchParams.set(c, v); });
    // Google Play ne lit la provenance que dans « referrer » (Play Console, acquisition).
    if (url.hostname === "play.google.com" && utm.toString()) url.searchParams.set("referrer", utm.toString());
    a.href = url.href;
    // gtag n'existe qu'après accord du visiteur (consent.js). GA rattache le clic à la campagne d'arrivée.
    a.addEventListener("click", function () {
      if (typeof window.gtag === "function") window.gtag("event", "clic_tiktok", { bouton: nom, transport_type: "beacon" });
    });
  });
})();
