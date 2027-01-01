const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");

const configSource = readFileSync(
  join(root, "src/assets/js/games/config.js"),
  "utf8",
);
const managerSource = readFileSync(
  join(root, "src/assets/js/games/game-manager.js"),
  "utf8",
);
const spaceInvadersSource = readFileSync(
  join(root, "src/assets/js/games/space-invaders.js"),
  "utf8",
);
const eggsSource = readFileSync(
  join(root, "src/assets/js/eggs.js"),
  "utf8",
);

test("Phaser CDN fallback URL matches bundled Phaser version in package.json", () => {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const declaredPhaser = pkg.dependencies.phaser.replace(/^[\^~]/, "");
  assert.match(configSource, new RegExp(`phaser@${declaredPhaser.replaceAll(".", "\\.")}`));
  assert.match(configSource, /PHASER_LOCAL_BUNDLE_URL\s*=\s*"\/assets\/js\/phaser\.bundle\.js"/);
});

test("GameManager.loadPhaser falls back to CDN when local bundle fails and close cleans up Escape handler", () => {
  const appendedScripts = [];
  const docListeners = new Map();
  const bodyChildren = [];
  const destroyedCalls = [];
  const removedElements = [];

  const context = {
    document: {
      createElement: () => {
        const el = {
          style: {},
          listeners: {},
          addEventListener: (ev, cb) => {
            el.listeners[ev] = cb;
          },
          appendChild: (child) => bodyChildren.push(child),
          remove: () => removedElements.push(el.id || el.src || "node"),
        };
        return el;
      },
      head: {
        appendChild: (script) => appendedScripts.push(script),
      },
      body: {
        appendChild: (el) => bodyChildren.push(el),
      },
      getElementById: (id) => bodyChildren.find((el) => el.id === id) || null,
      addEventListener: (ev, cb) => docListeners.set(ev, cb),
      removeEventListener: (ev, cb) => {
        if (docListeners.get(ev) === cb) docListeners.delete(ev);
      },
    },
  };

  const GameManager = vm.runInNewContext(
    `${configSource}\n${managerSource}\nGameManager`,
    context,
  );

  let loadedCount = 0;
  GameManager.loadPhaser(() => {
    loadedCount += 1;
  });

  // First tries local bundle, then falls back to CDN on error
  assert.equal(appendedScripts.length, 1);
  assert.equal(appendedScripts[0].src, "/assets/js/phaser.bundle.js");
  appendedScripts[0].onerror();

  assert.equal(appendedScripts.length, 2);
  assert.match(appendedScripts[1].src, /cdn\.jsdelivr\.net\/npm\/phaser@4\.3\.0/);
  appendedScripts[1].onload();
  assert.equal(loadedCount, 1);

  // Overlay + instance close removes Escape listener and overlay DOM node
  GameManager.createOverlay("dev-duel");
  assert.ok(docListeners.has("keydown"));
  GameManager.instances["dev-duel"] = {
    destroy: (removeCanvas) => destroyedCalls.push(removeCanvas),
  };

  docListeners.get("keydown")({ key: "Escape" });
  assert.deepEqual(destroyedCalls, [true]);
  assert.equal(docListeners.has("keydown"), false);
  assert.ok(removedElements.includes("game-overlay-dev-duel"));
});

test("SpaceInvaders fits narrow mobile screens and supports touch movement flags", () => {
  const SpaceInvadersHarness = vm.runInNewContext(
    `${spaceInvadersSource.replace(
      "return { launch: launch };",
      "return { _getGridLayout, _updatePlayerVelocity };",
    )}\nSpaceInvaders`,
    {},
  );

  const mobileLayout = SpaceInvadersHarness._getGridLayout(360);
  assert.equal(mobileLayout.cols, 7);
  const rightmostAlienX =
    mobileLayout.startX + (mobileLayout.cols - 1) * mobileLayout.spacingX;
  assert.ok(rightmostAlienX < 360 - mobileLayout.padding + 20);

  let vx = 0;
  const scene = {
    si_cursors: { left: { isDown: false }, right: { isDown: false } },
    si_touchLeft: true,
    si_touchRight: false,
    si_player: {
      body: {
        setVelocityX: (value) => {
          vx = value;
        },
      },
    },
  };

  SpaceInvadersHarness._updatePlayerVelocity(scene);
  assert.equal(vx, -400);

  scene.si_touchLeft = false;
  scene.si_touchRight = true;
  SpaceInvadersHarness._updatePlayerVelocity(scene);
  assert.equal(vx, 400);

  scene.si_touchRight = false;
  SpaceInvadersHarness._updatePlayerVelocity(scene);
  assert.equal(vx, 0);
});

test("eggs.js allows re-launching SpaceInvaders after a game finishes", () => {
  let clickHandler = null;
  let launches = 0;
  const instances = {};

  const heart = {
    style: {},
    innerHTML: "❤️",
    addEventListener: (_ev, cb) => {
      clickHandler = cb;
    },
  };

  vm.runInNewContext(eggsSource, {
    document: { getElementById: () => heart },
    GameManager: { instances },
    SpaceInvaders: {
      launch: () => {
        launches += 1;
        instances["space-invaders"] = { active: true };
      },
    },
  });

  for (let i = 0; i < 5; i++) clickHandler();
  assert.equal(launches, 1);

  // Clicking while active does not double-launch
  clickHandler();
  assert.equal(launches, 1);

  // Once destroyed, 5 clicks launches again
  delete instances["space-invaders"];
  for (let i = 0; i < 5; i++) clickHandler();
  assert.equal(launches, 2);
});
