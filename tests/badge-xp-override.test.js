const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

test("clicking BADGE_XP always triggers badge animation and awards XP only once", async () => {
  const source = readFileSync(
    join(__dirname, "../src/assets/js/script.js"),
    "utf8",
  );

  const storage = new Map();
  const docListeners = {};
  const animationEvents = [];
  let reflowCount = 0;

  const badge = {
    style: {},
    classList: {
      remove: (name) => animationEvents.push(`remove:${name}`),
      add: (name) => animationEvents.push(`add:${name}`),
    },
    get offsetWidth() {
      reflowCount += 1;
      return 40;
    },
  };

  const tooltip = { style: {} };
  const levelName = { style: {} };
  const consoleContainer = {
    style: {},
    classList: { add: () => {}, remove: () => {} },
    querySelector: () => ({ style: {}, addEventListener: () => {} }),
    querySelectorAll: () => [],
  };
  const elements = {
    "matrix-console-container": consoleContainer,
    "matrix-console-output": { style: {}, appendChild: () => {} },
    "level-badge": badge,
    "tooltip-desc": tooltip,
    "tooltip-rarity": tooltip,
    "level-tooltip": tooltip,
    "level-name": levelName,
    "level-number": {},
    "total-xp-display": {},
  };

  const badgeButton = {
    dataset: { action: "unlock-secret", secret: "badge_click" },
    closest: (selector) => (selector === "[data-action]" ? badgeButton : null),
  };

  const windowObj = {
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  const context = {
    window: windowObj,
    LEVELS: [
      { level: 0, name: "Newbie", emoji: "🐣", color: "#94a3b8", rarity: "common", description: "Start" },
      { level: 1, name: "Rookie", emoji: "🌱", color: "#22c55e", rarity: "common", description: "Next" },
    ],
    renderXP: () => {},
    showLevelUpToast: () => {},
    matrixConsoleLog: () => {},
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, val) => storage.set(key, String(val)),
    },
    document: {
      documentElement: {
        classList: { add: () => {}, remove: () => {} },
        style: { removeProperty: () => {}, setProperty: () => {} },
      },
      body: {
        style: {},
        classList: { add: () => {}, remove: () => {} },
        appendChild: () => {},
      },
      createElement: () => ({
        style: {},
        classList: { add: () => {}, remove: () => {} },
        remove: () => {},
      }),
      getElementById: (id) => elements[id] || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: (event, cb) => {
        if (!docListeners[event]) docListeners[event] = [];
        docListeners[event].push(cb);
      },
    },
    console: { log: () => {}, error: () => {} },
    setTimeout: () => 0,
    clearTimeout: () => {},
  };
  windowObj.AudioContext = undefined;

  vm.runInNewContext(source, context);
  for (const cb of docListeners.DOMContentLoaded || []) cb();

  const clickHandlers = docListeners.click || [];
  assert.ok(clickHandlers.length > 0, "click handler should be registered");

  const clickBadgeXP = () => {
    for (const cb of clickHandlers) {
      cb({ target: badgeButton });
    }
  };

  // First click: triggers animation and awards XP once (45 XP -> level 1, 0 remainder)
  clickBadgeXP();
  await Promise.resolve();
  assert.equal(storage.get("userLevel"), "1");
  assert.equal(storage.get("userXP"), "0");
  assert.deepEqual(JSON.parse(storage.get("unlockedEggs")), ["secret_badge_click"]);
  assert.ok(animationEvents.includes("add:animate-badge-pop"));
  const firstReflowCount = reflowCount;
  assert.ok(firstReflowCount >= 1);

  // Clear recorded events before second click
  animationEvents.length = 0;

  // Second click: still triggers animation, does NOT award extra XP
  clickBadgeXP();
  assert.equal(storage.get("userLevel"), "1");
  assert.equal(storage.get("userXP"), "0");
  assert.deepEqual(animationEvents, [
    "remove:animate-badge-pop",
    "add:animate-badge-pop",
  ]);
  assert.equal(reflowCount, firstReflowCount + 1);

  // Third click: still triggers animation, still no extra XP
  animationEvents.length = 0;
  clickBadgeXP();
  assert.equal(storage.get("userLevel"), "1");
  assert.equal(storage.get("userXP"), "0");
  assert.deepEqual(animationEvents, [
    "remove:animate-badge-pop",
    "add:animate-badge-pop",
  ]);
  assert.equal(reflowCount, firstReflowCount + 2);
});
