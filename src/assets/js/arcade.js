document.addEventListener("DOMContentLoaded", () => {
  // Populate high scores
  const scores = {
    "space-invaders": document.getElementById("hs-space-invaders"),
    "code-breaker": document.getElementById("hs-code-breaker"),
    "dev-duel": document.getElementById("hs-dev-duel"),
  };
  try {
    Object.keys(scores).forEach((id) => {
      const val = parseInt(localStorage.getItem(`hs_${id}`)) || 0;
      if (scores[id]) scores[id].textContent = val > 0 ? val : "—";
    });
  } catch (error) {
    console.error("Failed to load high scores:", error);
  }

  // Populate achievements
  let achievements = {};
  try {
    achievements = JSON.parse(localStorage.getItem("gameAchievements") || "{}");
  } catch (error) {
    console.error("Failed to load game achievements:", error);
  }

  document.querySelectorAll(".achievement-card").forEach((card) => {
    const id = card.dataset.id;
    const statusEl = card.querySelector(".achievement-status");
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
