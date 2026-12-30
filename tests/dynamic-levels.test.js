const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = join(__dirname, "..");

const createScriptHarness = (storage) => {
  const source = readFileSync(join(root, "src/assets/js/script.js"), "utf8");
  const baseLevels = JSON.parse(
    readFileSync(join(root, "src/_data/levels.json"), "utf8"),
  );

  const docListeners = {};
  const ignoredCalls = [];
  const noop = (label) => () => ignoredCalls.push(label);

  const createClassListStub = (containsResult = false) => {
    const classes = new Set();
    return {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      contains: () => containsResult,
    };
  };

  const tooltip = { style: {} };
  const levelName = { style: {} };
  const jumpInput = { value: "" };
  const consoleContainer = {
    style: {},
    classList: createClassListStub(true),
    querySelector: () => ({ style: {}, addEventListener: noop("headerMousedown") }),
    querySelectorAll: () => [],
  };

  const elements = {
    "matrix-console-container": consoleContainer,
    "matrix-console-output": { style: {}, appendChild: noop("consoleAppend") },
    "level-badge": {
      style: {},
      classList: createClassListStub(),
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
    addEventListener: noop("windowAddEventListener"),
    removeEventListener: noop("windowRemoveEventListener"),
  };

  const context = {
    window: windowObj,
    LEVELS: baseLevels,
    renderXP: noop("renderXP"),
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
    console: {
      log: noop("consoleLog"),
      warn: noop("consoleWarn"),
      error: noop("consoleError"),
    },
    setTimeout: () => 0,
    clearTimeout: noop("clearTimeout"),
  };

  vm.runInNewContext(source, context);
  for (const cb of docListeners.DOMContentLoaded || []) cb();

  return { context, docListeners, jumpInput, levelName };
};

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
