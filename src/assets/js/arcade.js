document.addEventListener("DOMContentLoaded", function () {
  // Populate high scores
  var scores = {
    "space-invaders": document.getElementById("hs-space-invaders"),
    "code-breaker": document.getElementById("hs-code-breaker"),
    "dev-duel": document.getElementById("hs-dev-duel"),
  };
  try {
    Object.keys(scores).forEach(function (id) {
      var val = parseInt(localStorage.getItem("hs_" + id)) || 0;
      if (scores[id]) scores[id].textContent = val > 0 ? val : "—";
    });
  } catch (_) {}

  // Populate achievements
  var achievements = {};
  try {
    achievements = JSON.parse(localStorage.getItem("gameAchievements") || "{}");
  } catch (_) {}

  document.querySelectorAll(".achievement-card").forEach(function (card) {
    var id = card.dataset.id;
    var statusEl = card.querySelector(".achievement-status");
    if (achievements[id]) {
      card.classList.add("border-accent");
      card.style.opacity = "1";
      if (statusEl) {
        statusEl.textContent = "Earned ✓";
        statusEl.style.color = "var(--accent)";
      }
    } else {
      card.style.opacity = "0.5";
    }
  });
});
