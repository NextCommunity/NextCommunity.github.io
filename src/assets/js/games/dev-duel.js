/**
 * dev-duel.js — Developer Card Battle Mini-Game.
 *
 * Two developer cards from the homepage grid face off in a Phaser battle
 * scene. Each card's power is calculated from the rarity weights of its
 * skill tags. The card with the higher total power wins; equal power is a draw.
 *
 * Launch:   DevDuel.launch(challengerData, opponentData)
 *
 * Each data object: { name, role, skills: string[] }
 *
 * Theme-aware: reads the current dark/light mode at startup.
 */

/* global RARITY_COLORS, skillRarity, _XP_DEV_DUEL_PLAY */
const DevDuel = (() => {
  const GAME_ID = "dev-duel";

  // ─── Public entry-point ──────────────────────────────────────────────────

  /**
   * @param {{ name:string, role:string, skills:string[] }} challenger
   * @param {{ name:string, role:string, skills:string[] }} opponent
   */
  function launch(challenger, opponent) {
    GameManager.loadPhaser(() => {
      _init(challenger, opponent);
    });
  }

  // ─── Initialisation ──────────────────────────────────────────────────────

  function _init(challenger, opponent) {
    const theme = getGameTheme();
    const W = Math.min(window.innerWidth, 900);
    const H = Math.min(window.innerHeight, 520);

    // Destroy any previous game instance BEFORE building the new overlay so
    // that GameManager.destroy() (which removes "#game-canvas-{id}") doesn't
    // rip out the canvas wrapper we are about to create.
    GameManager.destroy(GAME_ID);
    GameManager.destroyOverlay(GAME_ID);

    const overlay = GameManager.createOverlay(GAME_ID);

    const titleBar = document.createElement("div");
    titleBar.style.cssText =
      "color:#fff;font-size:0.85rem;font-weight:900;text-transform:uppercase;" +
      "letter-spacing:0.15em;margin-bottom:0.5rem;opacity:0.8;";
    titleBar.textContent = "⚔️ DEVELOPER DUEL";
    overlay.appendChild(titleBar);

    // Canvas container — intentionally has NO id matching "game-canvas-{GAME_ID}"
    // to avoid being removed by a subsequent GameManager.destroy() call before
    // Phaser has a chance to mount inside it.
    const canvasWrap = document.createElement("div");
    overlay.appendChild(canvasWrap);

    // Draw extra pixels on HiDPI screens while keeping the same CSS size.
    const density = window.devicePixelRatio > 1 ? 2 : 1;
    const config = {
      type: Phaser.AUTO,
      width: W * density,
      height: H * density,
      zoom: 1 / density,
      backgroundColor: theme.isDark ? "#0f172a" : "#e2e8f0",
      parent: canvasWrap,
      scene: {
        create() {
          this.cameras.main.setZoom(density).centerOn(W / 2, H / 2);
          _onSceneCreate(this, challenger, opponent, theme, W, H);
        },
      },
    };

    // Register the instance directly so destroy() can still clean it up,
    // but skip the internal destroy() pre-call (already done above).
    const instance = new Phaser.Game(config);
    GameManager.instances[GAME_ID] = instance;
  }

  // ─── Scene ───────────────────────────────────────────────────────────────

  function _onSceneCreate(scene, challenger, opponent, theme, W, H) {
    const cPower = _calcPower(challenger.skills);
    const oPower = _calcPower(opponent.skills);

    // Title
    scene.add
      .text(W / 2, 20, "⚔️ DEVELOPER DUEL", {
        resolution: scene.cameras.main.zoom,
        fontSize: "20px",
        fontStyle: "bold",
        fill: "#fbbf24",
      })
      .setOrigin(0.5, 0);

    // Leave room for the outer borders and the VS label on narrow screens.
    const cardW = Math.min(160, W * 0.44 - 8);
    _drawCard(scene, challenger, cPower, W * 0.22, H / 2 - 20, theme, cardW);
    _drawCard(scene, opponent, oPower, W * 0.78, H / 2 - 20, theme, cardW);

    // VS label
    scene.add
      .text(W / 2, H / 2 - 20, "VS", {
        resolution: scene.cameras.main.zoom,
        fontSize: `${Math.min(42, Math.floor(W * 0.08))}px`,
        fontStyle: "bold",
        fill: "#ef4444",
        stroke: "#000",
        strokeThickness: 6,
        alpha: 0.9,
      })
      .setOrigin(0.5);

    // Reserve space after each bar for the numeric score.
    const barWidth = Math.min(W * 0.44, W * 0.46 - 22);
    _drawPowerBar(
      scene,
      challenger.name,
      cPower,
      W * 0.02,
      H - 90,
      barWidth,
      theme,
    );
    _drawPowerBar(
      scene,
      opponent.name,
      oPower,
      W * 0.54,
      H - 90,
      barWidth,
      theme,
    );

    // Animate the battle after a short delay
    scene.time.delayedCall(800, () => {
      _animateBattle(scene, challenger, opponent, cPower, oPower, W, H);
    });

    scene.input?.keyboard?.once("keydown-ESC", _cleanup);
  }

  function _fitLabel(label, value, width, limit) {
    label.setWordWrapWidth(width, true);
    const lines = label.getWrappedText(value.trim());
    if (lines.length > limit) {
      lines.length = limit;
      const last = Array.from(lines[limit - 1]);
      while (
        last.length &&
        label.context.measureText(`${last.join("")}…`).width > width
      ) {
        last.pop();
      }
      lines[limit - 1] = `${last.join("")}…`;
    }
    label.setWordWrapWidth(0);
    label.setText(lines);
  }

  function _addSkillRows(addRow, skills, theme) {
    (skills || []).slice(0, 5).forEach((skill, i) => {
      const color = RARITY_COLORS[skillRarity(skill)] || "#94a3b8";
      addRow(skill, 92 + i * 18, 1, {
        fontSize: "10px",
        fill: !theme.isDark && color === "#ffffff" ? theme.text : color,
        fontStyle: "bold",
      });
    });
  }

  function _drawCard(scene, dev, power, cx, cy, theme, cardW) {
    const cardH = 200;
    const x = cx - cardW / 2;
    const y = cy - cardH / 2;

    const colors = theme.isDark
      ? { background: 0x1e293b, role: "#38bdf8", power: "#fbbf24" }
      : { background: 0xffffff, role: "#0369a1", power: "#92400e" };

    // Card background
    const gfx = scene.add.graphics();
    gfx.fillStyle(colors.background, 1);
    gfx.lineStyle(2, 0x38bdf8, 0.8);
    gfx.fillRoundedRect(x, y, cardW, cardH, 12);
    gfx.strokeRoundedRect(x, y, cardW, cardH, 12);

    // Measure with Phaser's actual font. Reserve two lines each for the
    // name and role, and one per skill, including unbroken strings.
    const width = cardW - 16;
    const rows = [];
    let nextTop = 0;
    function addRow(value, top, limit, style) {
      const label = scene.add
        .text(cx, 0, "", {
          resolution: scene.cameras.main.zoom,
          align: "center",
          ...style,
        })
        .setOrigin(0.5, 0);
      _fitLabel(label, value, width, limit);
      label.y = Math.max(top, nextTop);
      nextTop = label.y + label.height + 4;
      rows.push(label);
    }

    addRow(dev.name || "Developer", 18, 2, {
      fontSize: "13px",
      fontStyle: "bold",
      fill: theme.text,
    });
    if (dev.role) {
      addRow(dev.role, 40, 2, {
        fontSize: "9px",
        fill: colors.role,
      });
    }
    addRow(`⚡ PWR: ${power}`, 65, 1, {
      fontSize: "15px",
      fontStyle: "bold",
      fill: colors.power,
    });
    _addSkillRows(addRow, dev.skills, theme);

    // Keep the original spacing unless the last row needs more room.
    const last = rows.at(-1);
    const scale = Math.min(1, (cardH - 8) / (last.y + last.height));
    for (const row of rows) {
      row.y = y + row.y * scale;
      row.setScale(scale);
    }
  }

  function _drawPowerBar(scene, label, power, x, y, maxW, theme) {
    const totalPossible = 120; // rough max
    const barW = Math.min((power / totalPossible) * maxW, maxW);

    const name = scene.add.text(x, y, "", {
      resolution: scene.cameras.main.zoom,
      fontSize: "9px",
      fill: theme.muted,
      fontStyle: "bold",
    });

    _fitLabel(name, label || "Developer", maxW, 1);

    // Bar background
    const bgGfx = scene.add.graphics();
    bgGfx.fillStyle(0x1e293b, 0.6);
    bgGfx.fillRoundedRect(x, y + 14, maxW, 10, 3);

    // Bar fill
    const fillGfx = scene.add.graphics();
    fillGfx.fillStyle(0x38bdf8, 1);
    fillGfx.fillRoundedRect(x, y + 14, 0, 10, 3);

    // Animate bar fill
    scene.tweens.add({
      targets: { w: 0 },
      w: barW,
      duration: 800,
      ease: "Power2",
      onUpdate: (_tween, target) => {
        fillGfx.clear();
        fillGfx.fillStyle(0x38bdf8, 1);
        fillGfx.fillRoundedRect(x, y + 14, target.w, 10, 3);
      },
    });

    scene.add.text(x + maxW + 4, y + 14, power, {
      resolution: scene.cameras.main.zoom,
      fontSize: "9px",
      fill: "#fbbf24",
      fontStyle: "bold",
    });
  }

  // ─── Battle animation ─────────────────────────────────────────────────────

  function _animateBattle(scene, challenger, opponent, cPower, oPower, W, H) {
    // Flash attacks back and forth
    let round = 0;
    const maxRounds = 5;

    const attackFlash = () => {
      if (round >= maxRounds) {
        scene.time.delayedCall(400, () => {
          _showResult(scene, challenger, opponent, cPower, oPower, W, H);
        });
        return;
      }

      round++;
      const fromLeft = round % 2 === 1;
      const startX = fromLeft ? W * 0.22 : W * 0.78;
      const endX = fromLeft ? W * 0.78 : W * 0.22;

      const bolt = scene.add
        .text(startX, H / 2 - 20, "⚡", { fontSize: "28px" })
        .setOrigin(0.5);

      scene.tweens.add({
        targets: bolt,
        x: endX,
        duration: 350,
        ease: "Power2",
        onComplete: () => {
          bolt.destroy();
          scene.cameras.main.shake(120, 0.008);
          scene.time.delayedCall(200, attackFlash);
        },
      });
    };

    attackFlash();
  }

  // ─── Result screen ────────────────────────────────────────────────────────

  function _resultText(challenger, opponent, cPower, oPower) {
    if (cPower === oPower) {
      return {
        banner: "🤝 DRAW",
        name: "No winner",
        summary: `Both have ${cPower} power`,
      };
    }
    const winner = cPower > oPower ? challenger : opponent;
    return {
      banner: "🏆 WINNER",
      name: winner.name || "Developer",
      summary: `Power advantage: +${Math.abs(cPower - oPower)} pts`,
    };
  }

  function _showResult(scene, challenger, opponent, cPower, oPower, W, H) {
    // Dim overlay
    const dimGfx = scene.add.graphics();
    dimGfx.fillStyle(0x000000, 0.6);
    dimGfx.fillRect(0, 0, W, H);

    // Award XP for playing (all players earn this) and track stats
    GameManager.awardXP(_XP_DEV_DUEL_PLAY);
    const duels = GameManager.incrementStat("dev_duel_plays");
    if (duels >= 5) GameManager.grantAchievement("duelist");
    GameManager.setHighScore(GAME_ID, Math.max(cPower, oPower));

    // Result banner
    const result = _resultText(challenger, opponent, cPower, oPower);
    scene.add
      .text(W / 2, H / 2 - 70, result.banner, {
        resolution: scene.cameras.main.zoom,
        fontSize: "16px",
        fill: "#fbbf24",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    const winner = scene.add
      .text(W / 2, H / 2 - 40, result.name, {
        resolution: scene.cameras.main.zoom,
        fontSize: "30px",
        align: "center",
        fontStyle: "bold",
        fill: "#ffffff",
        stroke: "#000",
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    if (winner.width > W - 16) {
      winner.setFontSize(17);
      _fitLabel(winner, result.name, W - 16, 2);
      winner.y += 8;
    }

    scene.add
      .text(W / 2, H / 2 + 5, result.summary, {
        resolution: scene.cameras.main.zoom,
        fontSize: "14px",
        fill: "#94a3b8",
      })
      .setOrigin(0.5);

    scene.add
      .text(W / 2, H / 2 + 35, `+${_XP_DEV_DUEL_PLAY} XP for playing!`, {
        resolution: scene.cameras.main.zoom,
        fontSize: "18px",
        fill: "#10b981",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    scene.add
      .text(W / 2, H / 2 + 75, "Click to close", {
        resolution: scene.cameras.main.zoom,
        fontSize: "12px",
        fill: "#ffffff",
        alpha: 0.5,
      })
      .setOrigin(0.5);

    scene.input.once("pointerdown", _cleanup);
    scene.input.keyboard.once("keydown-ESC", _cleanup);
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  /**
   * Sums rarity weights for each skill. Higher rarity → higher power.
   */
  function _calcPower(skills) {
    if (!skills || skills.length === 0) return 1;
    return skills.reduce((total, skill) => {
      const rarity = skillRarity(skill);
      return total + (RARITY_WEIGHTS[rarity] || 1);
    }, 0);
  }

  function _cleanup() {
    GameManager.close(GAME_ID);
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  return { launch: launch };
})();

// ─── Homepage Integration ─────────────────────────────────────────────────────

/**
 * Reads a developer card's data from its DOM element.
 * Called by the "Duel" button click handlers in index.njk.
 *
 * @param {HTMLElement} cardEl  The .user-card element.
 * @returns {{ name:string, role:string, skills:string[] }}
 */
function getCardData(cardEl) {
  return {
    name: (cardEl.dataset.name || "").trim(),
    role: (cardEl.dataset.role || "").trim(),
    skills: (cardEl.dataset.skills || "").trim().split(/\s+/).filter(Boolean),
  };
}

/**
 * Triggered when the player clicks "Duel" on a homepage developer card.
 * Picks a random *different* card as the opponent and launches the duel.
 *
 * @param {HTMLElement} challengerCard  The card element that was clicked.
 */
// biome-ignore lint/correctness/noUnusedVariables: Used outside this classic script.
function startDuelFromCard(challengerCard) {
  const allCards = Array.from(
    document.querySelectorAll(".user-card[data-name]"),
  );
  const others = allCards.filter((c) => c !== challengerCard);

  if (others.length === 0) return;

  const opponent = others[Math.floor(Math.random() * others.length)];
  DevDuel.launch(getCardData(challengerCard), getCardData(opponent));
}
