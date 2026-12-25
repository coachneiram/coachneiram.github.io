// Menu du téléphone (<details class="mn">) : se ferme après un choix, avec Échap ou en touchant ailleurs. Sans JavaScript, il s'ouvre et se ferme quand même.
(function () {
  "use strict";
  var m = document.querySelector("details.mn");
  if (!m) return;
  document.addEventListener("click", function (e) { if (m.open && (!m.contains(e.target) || e.target.closest(".mn a"))) m.open = false; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && m.open) { m.open = false; m.querySelector("summary").focus(); } });
})();
