(function refreshGameStats() {
  // High scores
  const hs = {
    "hs-si": localStorage.getItem("hs_space-invaders"),
    "hs-cb": localStorage.getItem("hs_code-breaker"),
    "hs-dd": localStorage.getItem("hs_dev-duel"),
  };
  Object.keys(hs).forEach((id) => {
    const el = document.getElementById(id);
    if (el && hs[id]) el.textContent = hs[id];
  });

  // Achievement badges
  const badgeContainer = document.getElementById("achievement-badges");
  if (!badgeContainer) return;
  let earned = {};
  try {
    earned = JSON.parse(localStorage.getItem("gameAchievements") || "{}");
  } catch (error) {
    console.error("Failed to load game achievements:", error);
  }
  const icons = { first_blood: "🩸", code_wizard: "🧙", duelist: "⚔️" };
  const labels = {
    first_blood: "First Blood",
    code_wizard: "Code Wizard",
    duelist: "Duelist",
  };
  Object.keys(icons).forEach((id) => {
    if (earned[id]) {
      const badge = document.createElement("span");
      badge.title = labels[id];
      badge.className = "text-sm cursor-help";
      badge.textContent = icons[id];
      badgeContainer.appendChild(badge);
    }
  });
})();
