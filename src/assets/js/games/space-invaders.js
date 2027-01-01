/* global GameManager, Phaser, XP_SPACE_INVADERS_WIN */
/**
 * space-invaders.js — The classic Space Invaders Easter Egg game.
 *
 * Trigger: 5 clicks on the footer heart (handled by eggs.js).
 * API:     SpaceInvaders.launch()
 *
 * Migrated from eggs.js into its own module so it can be managed by
 * GameManager and lazy-loaded alongside the other mini-games.
 */

// biome-ignore lint/correctness/noUnusedVariables: Used outside this classic script.
const SpaceInvaders = (() => {
  const ALIEN_ROWS = ["👾", "👽", "🛸", "🐙", "👾"];
  const GAME_ID = "space-invaders";
  const BULLET_CLEANUP_BUFFER = 40;
  let _audioContext = null;

  // ─── Public entry-point ──────────────────────────────────────────────────

  /**
   * Lazily loads Phaser then starts the Space Invaders experience.
   * Calling this while an instance is already running restarts it.
   */
  function launch() {
    GameManager.loadPhaser(_init);
  }

  // ─── Initialisation ──────────────────────────────────────────────────────

  function _init() {
    GameManager.destroy(GAME_ID);

    // Full-screen transparent canvas placed over the page
    const canvas = document.createElement("canvas");
    canvas.id = "game-canvas-" + GAME_ID;
    Object.assign(canvas.style, {
      position: "fixed",
      top: "0",
      left: "0",
      width: "100vw",
      height: "100vh",
      zIndex: "10000",
      pointerEvents: "auto",
      background: "#000000",
    });
    document.body.appendChild(canvas);

    const config = {
      type: Phaser.CANVAS,
      canvas: canvas,
      width: window.innerWidth,
      height: window.innerHeight,
      transparent: false,
      backgroundColor: "#000000",
      physics: {
        default: "arcade",
        arcade: { gravity: { y: 0 }, debug: false },
      },
      scene: {
        preload: () => {},
        create: _onCreate,
        update: _onUpdate,
      },
    };

    GameManager.create(GAME_ID, config);
  }

  // ─── Scene callbacks ─────────────────────────────────────────────────────

  function _onCreate() {
    _setupGame(this);
  }

  function _getGridLayout(width) {
    const cols = width < 480 ? 7 : 10;
    const padding = width < 480 ? 28 : 60;
    const usable = Math.max(200, width - padding * 2);
    const spacingX = Math.min(50, Math.floor(usable / cols));
    const startX = Math.max(
      padding,
      Math.floor((width - (cols - 1) * spacingX) / 2),
    );
    return {
      rows: 5,
      cols,
      spacingX,
      spacingY: 45,
      startX,
      startY: 80,
      padding,
    };
  }

  function _isDirectionActive(key, touchActive) {
    return Boolean(touchActive || (key && key.isDown));
  }

  function _updatePlayerVelocity(scene) {
    const cursors = scene.si_cursors || {};
    const left = _isDirectionActive(cursors.left, scene.si_touchLeft);
    const right = _isDirectionActive(cursors.right, scene.si_touchRight);
    const direction = Number(right) - Number(left);
    scene.si_player.body.setVelocityX(direction * 400);
  }

  function _getBullets(scene) {
    return scene.si_bullets?.getChildren?.() || [];
  }

  function _onUpdate() {
    if (!this.si_active || !this.si_player?.body) return;

    _updatePlayerVelocity(this);
    if (this.si_cursors?.space?.isDown || this.si_touchFire) {
      _fireBullet(this);
    }

    const bullets = _getBullets(this);
    bullets.forEach((bullet) => {
      if (!bullet.active) return;
      if (
        bullet.y < -BULLET_CLEANUP_BUFFER ||
        bullet.x < -BULLET_CLEANUP_BUFFER ||
        bullet.x > this.scale.width + BULLET_CLEANUP_BUFFER
      ) {
        bullet.destroy();
      }
    });
  }

  // ─── Game setup ──────────────────────────────────────────────────────────

  function _addTouchControls(scene, width, height) {
    const btnY = height - 68;
    const makeControl = (x, label, onPress, onRelease) => {
      const btn = scene.add
        .text(x, btnY, label, {
          fontSize: "22px",
          padding: { x: 16, y: 10 },
          backgroundColor: "#1e293b",
          fill: "#ffffff",
        })
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true });

      btn.on("pointerdown", onPress);
      btn.on("pointerup", onRelease);
      btn.on("pointerout", onRelease);
      return btn;
    };

    const margin = Math.max(48, Math.min(90, width * 0.14));
    makeControl(
      margin,
      "◀",
      () => {
        scene.si_touchLeft = true;
      },
      () => {
        scene.si_touchLeft = false;
      },
    );
    makeControl(
      margin + 72,
      "▶",
      () => {
        scene.si_touchRight = true;
      },
      () => {
        scene.si_touchRight = false;
      },
    );
    makeControl(
      width - margin,
      "🔥",
      () => {
        scene.si_touchFire = true;
      },
      () => {
        scene.si_touchFire = false;
      },
    );
  }

  function _setupGame(scene) {
    const width = scene.scale.width;
    const height = scene.scale.height;

    scene.si_active = true;
    scene.si_touchLeft = false;
    scene.si_touchRight = false;
    scene.si_touchFire = false;

    // Player rocket
    scene.si_player = scene.add.text(width / 2, height - 120, "🚀", {
      fontSize: "48px",
    });
    scene.physics.add.existing(scene.si_player);
    scene.si_player.body.setCollideWorldBounds(true);

    // Bullet pool
    scene.si_bullets = scene.physics.add.group();

    // Alien grid
    scene.si_aliens = scene.physics.add.group();
    scene.si_lastFired = 0;

    const layout = _getGridLayout(width);
    scene.si_padding = layout.padding;

    for (let y = 0; y < layout.rows; y++) {
      for (let x = 0; x < layout.cols; x++) {
        const alien = scene.add.text(
          x * layout.spacingX + layout.startX,
          y * layout.spacingY + layout.startY,
          ALIEN_ROWS[y],
          { fontSize: "24px" },
        );
        scene.physics.add.existing(alien);
        alien.body.setAllowGravity(false);
        alien.body.setSize(24, 24);
        scene.si_aliens.add(alien);
      }
    }

    // Alien movement timer
    scene.si_alienDirection = 1;
    scene.si_moveTimer = scene.time.addEvent({
      delay: 800,
      callback: _moveAliens,
      callbackScope: scene,
      loop: true,
    });

    // Collision: bullet hits alien
    scene.physics.add.overlap(
      scene.si_bullets,
      scene.si_aliens,
      (bullet, alien) => {
        if (!scene.si_active) return;
        bullet.destroy();
        alien.destroy();
        _playInvaderHitSound();

        if (scene.si_aliens.countActive() === 0) {
          _onVictory(scene);
        }
      },
    );

    scene.si_cursors = scene.input.keyboard.createCursorKeys();

    _addTouchControls(scene, width, height);

    // Top-right close button
    scene.add
      .text(width - 16, 16, "✕ Close", {
        fontSize: "13px",
        fontStyle: "bold",
        fill: "#ffffff",
        backgroundColor: "#1e293b",
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", _cleanup);

    // HUD hint
    scene.add
      .text(
        width / 2,
        height - 20,
        "← → / ◀ ▶ MOVE    SPACE / 🔥 SHOOT    ESC QUIT",
        { fontSize: "12px", fill: "#ffffff", alpha: 0.6 },
      )
      .setOrigin(0.5);

    // ESC to quit
    scene.input.keyboard.once("keydown-ESC", () => {
      _cleanup();
    });
  }

  // ─── Game logic helpers ───────────────────────────────────────────────────

  function _hasAlienReachedEdge(children, direction, padding, maxX) {
    return children.some((alien) => {
      if (!alien.active) return false;
      return (
        (direction === 1 && alien.x > maxX) ||
        (direction === -1 && alien.x < padding)
      );
    });
  }

  function _advanceAliens(children, direction, playerY, hitEdge) {
    let reachedPlayer = false;
    const stepX = hitEdge ? 10 * direction : 25 * direction;
    const stepY = hitEdge ? 40 : 0;

    children.forEach((alien) => {
      if (!alien.active) return;
      alien.x += stepX;
      alien.y += stepY;
      if (hitEdge && alien.y >= playerY - 30) {
        reachedPlayer = true;
      }
    });

    return reachedPlayer;
  }

  /** Called with `callbackScope: scene` so `this` = scene. */
  function _moveAliens() {
    if (!this.si_active) return;

    const padding = this.si_padding || 60;
    const maxX = this.scale.width - padding;
    const children = this.si_aliens.getChildren();
    const hitEdge = _hasAlienReachedEdge(
      children,
      this.si_alienDirection,
      padding,
      maxX,
    );

    if (hitEdge) {
      this.si_alienDirection *= -1;
    }

    const reachedPlayer = _advanceAliens(
      children,
      this.si_alienDirection,
      this.si_player.y,
      hitEdge,
    );
    if (reachedPlayer) {
      _onDefeat(this);
    }
  }

  function _fireBullet(scene) {
    const now = scene.time.now;
    if (now - scene.si_lastFired < 400) return;

    const bullet = scene.add.text(
      scene.si_player.x + scene.si_player.width / 2 - 10,
      scene.si_player.y - 20,
      "🔥",
      { fontSize: "20px" },
    );

    scene.physics.add.existing(bullet);
    scene.si_bullets.add(bullet);
    bullet.body.setAllowGravity(false);
    bullet.body.setVelocityY(-600);
    bullet.body.isCircle = true;

    scene.si_lastFired = now;
  }

  function _playInvaderHitSound() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!_audioContext) {
      _audioContext = new AudioCtx();
    }
    if (_audioContext.state === "suspended") {
      _audioContext.resume().catch(() => {});
    }

    const now = _audioContext.currentTime;
    const oscillator = _audioContext.createOscillator();
    const gainNode = _audioContext.createGain();

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(840, now);
    oscillator.frequency.exponentialRampToValueAtTime(280, now + 0.08);

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    oscillator.connect(gainNode);
    gainNode.connect(_audioContext.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gainNode.disconnect();
    };

    oscillator.start(now);
    oscillator.stop(now + 0.1);
  }

  // ─── Victory / cleanup ────────────────────────────────────────────────────

  function _stopGameplay(scene) {
    scene.si_active = false;
    scene.si_touchLeft = false;
    scene.si_touchRight = false;
    scene.si_touchFire = false;
    if (scene.si_moveTimer) {
      scene.si_moveTimer.remove(false);
    }
    scene.si_player?.body?.setVelocityX(0);
  }

  function _onVictory(scene) {
    if (!scene.si_active) return;
    _stopGameplay(scene);

    const width = scene.scale.width;
    const height = scene.scale.height;

    // Award XP
    GameManager.awardXP(XP_SPACE_INVADERS_WIN);

    // Track wins and check achievement
    const wins = GameManager.incrementStat("space_invaders_wins");
    if (wins === 1) GameManager.grantAchievement("first_blood");

    // Update high score (score = wins × 100)
    GameManager.setHighScore(GAME_ID, wins * 100);

    // Victory overlay
    scene.add
      .text(width / 2, height / 2 - 60, "🎉 INVADERS REPELLED! 🎉", {
        fontSize: "40px",
        fontStyle: "bold",
        fill: "#fbbf24",
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    scene.add
      .text(
        width / 2,
        height / 2 + 10,
        "+" + XP_SPACE_INVADERS_WIN + " XP Earned!",
        {
          fontSize: "28px",
          fill: "#10b981",
          stroke: "#000000",
          strokeThickness: 4,
        },
      )
      .setOrigin(0.5);

    scene.add
      .text(width / 2, height / 2 + 70, "Click anywhere to continue", {
        fontSize: "16px",
        fill: "#ffffff",
        alpha: 0.7,
      })
      .setOrigin(0.5);

    scene.input.once("pointerdown", _cleanup);
  }

  function _onDefeat(scene) {
    if (!scene.si_active) return;
    _stopGameplay(scene);

    const width = scene.scale.width;
    const height = scene.scale.height;

    scene.add
      .text(width / 2, height / 2 - 40, "👽 INVADERS LANDED!", {
        fontSize: "36px",
        fontStyle: "bold",
        fill: "#ef4444",
        stroke: "#000000",
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    scene.add
      .text(
        width / 2,
        height / 2 + 20,
        "Click anywhere or press ESC to close",
        {
          fontSize: "16px",
          fill: "#ffffff",
          alpha: 0.7,
        },
      )
      .setOrigin(0.5);

    scene.input.once("pointerdown", _cleanup);
  }

  function _cleanup() {
    GameManager.destroy(GAME_ID);
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  return { launch: launch };
})();
