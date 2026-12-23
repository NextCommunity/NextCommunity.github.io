const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");

function createScriptHarness(storage) {
  const source = readFileSync(join(root, "src/assets/js/script.js"), "utf8");
  const baseLevels = JSON.parse(
    readFileSync(join(root, "src/_data/levels.json"), "utf8"),
  );

  const docListeners = {};
  const tooltip = { style: {} };
  const levelName = { style: {} };
  const jumpInput = { value: "" };
  const consoleContainer = {
    style: {},
    classList: { add: () => {}, remove: () => {}, contains: () => true },
    querySelector: () => ({ style: {}, addEventListener: () => {} }),
    querySelectorAll: () => [],
  };

  const elements = {
    "matrix-console-container": consoleContainer,
    "matrix-console-output": { style: {}, appendChild: () => {} },
    "level-badge": {
      style: {},
      classList: { add: () => {}, remove: () => {} },
      offsetWidth: 40,
    },
    "tooltip-desc": tooltip,
    "tooltip-rarity": tooltip,
    "level-tooltip": tooltip,
    "level-name": levelName,
    "level-number": {},
    "total-xp-display": {},
    "jump-lvl": jumpInput,
  };

  const windowObj = {
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  const context = {
    window: windowObj,
    LEVELS: baseLevels,
    renderXP: () => {},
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
    console: { log: () => {}, warn: () => {}, error: () => {} },
    setTimeout: () => 0,
    clearTimeout: () => {},
  };

  vm.runInNewContext(source, context);
  for (const cb of docListeners.DOMContentLoaded || []) cb();

  return { context, docListeners, jumpInput, levelName };
}

test("auto-creates random LEVELS after reaching level 1001 and persists them", async () => {
  const storage = new Map([
    ["userLevel", "1000"],
    ["userXP", "0"],
  ]);

  const { context, levelName } = createScriptHarness(storage);
  assert.equal(context.LEVELS.length, 1001);

  // Award enough XP to reach level 1001, then 1003
  await context.addExperience(45);
  assert.equal(storage.get("userLevel"), "1001");
  assert.equal(context.LEVELS.length, 1002);

  const lvl1001 = context.LEVELS[1001];
  assert.equal(lvl1001.level, 1001);
  assert.ok(typeof lvl1001.name === "string" && lvl1001.name.length > 0);
  assert.ok(typeof lvl1001.emoji === "string" && lvl1001.emoji.length > 0);
  assert.match(lvl1001.color, /^#[0-9a-f]{6}$/i);
  assert.ok(
    ["rare", "epic", "legendary", "mythic", "absolute"].includes(lvl1001.rarity),
  );
  assert.equal(levelName.innerText, lvl1001.name);

  await context.addExperience(90);
  assert.equal(storage.get("userLevel"), "1003");
  assert.equal(context.LEVELS.length, 1004);

  const saved = JSON.parse(storage.get("generatedLevels"));
  assert.equal(saved.length, 3);
  assert.deepEqual(saved[0], JSON.parse(JSON.stringify(lvl1001)));

  // Reloading restores the exact same generated levels from localStorage
  const reloaded = createScriptHarness(storage);
  assert.equal(reloaded.context.LEVELS.length, 1004);
  assert.deepEqual(
    JSON.parse(JSON.stringify(reloaded.context.LEVELS[1001])),
    JSON.parse(JSON.stringify(lvl1001)),
  );
});

test("jumpToLevel supports levels beyond 1001", () => {
  const storage = new Map();
  const { context, docListeners, jumpInput } = createScriptHarness(storage);

  jumpInput.value = "1005";
  const jumpBtn = {
    dataset: { action: "jump-level" },
    closest: (sel) => (sel === "[data-action]" ? jumpBtn : null),
  };
  for (const cb of docListeners.click || []) {
    cb({ target: jumpBtn });
  }

  assert.equal(storage.get("userLevel"), "1005");
  assert.equal(context.LEVELS.length, 1006);
  assert.equal(context.LEVELS[1005].level, 1005);
});
