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
  const ignoredCalls = [];
  const noop = (label) => () => ignoredCalls.push(label);
  let reflowCount = 0;

  const createClassListStub = () => {
    const classes = new Set();
    return {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    };
  };

  const badge = {
    style: {},
    classList: {
      remove: (name) => animationEvents.push(`remove:${name}`),
      add: (name) => animationEvents.push(`add:${name}`),
    },
    getBoundingClientRect: () => {
      reflowCount += 1;
      return { width: 40 };
    },
  };

  const tooltip = { style: {} };
  const levelName = { style: {} };
  const consoleContainer = {
    style: {},
    classList: createClassListStub(),
    querySelector: () => ({ style: {}, addEventListener: noop("headerMousedown") }),
    querySelectorAll: () => [],
  };
  const elements = {
    "matrix-console-container": consoleContainer,
    "matrix-console-output": { style: {}, appendChild: noop("consoleAppend") },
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
    addEventListener: noop("windowAddEventListener"),
    removeEventListener: noop("windowRemoveEventListener"),
  };

  const context = {
    window: windowObj,
    LEVELS: [
      { level: 0, name: "Newbie", emoji: "🐣", color: "#94a3b8", rarity: "common", description: "Start" },
      { level: 1, name: "Rookie", emoji: "🌱", color: "#22c55e", rarity: "common", description: "Next" },
    ],
    renderXP: noop("renderXP"),
    showLevelUpToast: noop("showLevelUpToast"),
    matrixConsoleLog: noop("matrixConsoleLog"),
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, val) => storage.set(key, String(val)),
    },
    document: {
      documentElement: {
        classList: createClassListStub(),
        style: {
          removeProperty: noop("removeProperty"),
          setProperty: noop("setProperty"),
        },
      },
      body: {
        style: {},
        classList: createClassListStub(),
        appendChild: noop("bodyAppendChild"),
      },
      createElement: () => ({
        style: {},
        classList: createClassListStub(),
        remove: noop("elementRemove"),
      }),
      getElementById: (id) => elements[id] || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: (event, cb) => {
        if (!docListeners[event]) docListeners[event] = [];
        docListeners[event].push(cb);
      },
    },
    console: { log: noop("consoleLog"), error: noop("consoleError") },
    setTimeout: () => 0,
    clearTimeout: noop("clearTimeout"),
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
