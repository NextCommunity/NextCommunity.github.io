(function refreshGameStats() {
  // High scores
  var hs = {
    "hs-si": localStorage.getItem("hs_space-invaders"),
    "hs-cb": localStorage.getItem("hs_code-breaker"),
    "hs-dd": localStorage.getItem("hs_dev-duel"),
  };
  Object.keys(hs).forEach(function (id) {
    var el = document.getElementById(id);
    if (el && hs[id]) el.textContent = hs[id];
  });

  // Achievement badges
  var badgeContainer = document.getElementById("achievement-badges");
  if (!badgeContainer) return;
  var earned = {};
  try { earned = JSON.parse(localStorage.getItem("gameAchievements") || "{}"); } catch (_) {}
  var icons = { first_blood: "🩸", code_wizard: "🧙", duelist: "⚔️" };
  var labels = { first_blood: "First Blood", code_wizard: "Code Wizard", duelist: "Duelist" };
  Object.keys(icons).forEach(function (id) {
    if (earned[id]) {
      var badge = document.createElement("span");
      badge.title = labels[id];
      badge.className = "text-sm cursor-help";
      badge.textContent = icons[id];
      badgeContainer.appendChild(badge);
    }
  });
})();
