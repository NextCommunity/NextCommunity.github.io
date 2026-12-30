const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const runScript = (name, context) => {
  const source = readFileSync(join(__dirname, "../src/assets/js", name), "utf8");
  vm.runInNewContext(source, context);
};

test("game stats and arcade show stored scores and earned achievements", () => {
  const badges = [];
  const elements = {
    "hs-si": {},
    "hs-cb": {},
    "hs-dd": {},
    "achievement-badges": { appendChild: (badge) => badges.push(badge) },
    "hs-space-invaders": {},
    "hs-code-breaker": {},
    "hs-dev-duel": {},
  };
  const status = { style: {} };
  const classes = [];
  const card = {
    dataset: { id: "first_blood" },
    style: {},
    classList: { add: (name) => classes.push(name) },
    querySelector: () => status,
  };
  let onReady = null;
  const context = {
    document: {
      getElementById: (id) => elements[id],
      createElement: () => ({}),
      addEventListener: (_event, callback) => { onReady = callback; },
      querySelectorAll: () => [card],
    },
    localStorage: {
      getItem: (key) => ({
        "hs_space-invaders": "42",
        gameAchievements: '{"first_blood":true}',
      })[key] ?? null,
    },
  };
  runScript("game-stats.js", context);
  runScript("arcade.js", context);
  onReady();
  assert.equal(elements["hs-si"].textContent, "42");
  assert.equal(elements["hs-space-invaders"].textContent, 42);
  assert.equal(elements["hs-code-breaker"].textContent, "—");
  assert.equal(badges[0].title, "First Blood");
  assert.deepEqual(classes, ["border-accent"]);
  assert.equal(status.textContent, "Earned ✓");
});

test("game stats show scores and report malformed achievements", () => {
  const elements = {
    "hs-si": {},
    "hs-cb": {},
    "hs-dd": {},
    "achievement-badges": { appendChild: () => assert.fail("unexpected badge") },
  };
  const errors = [];
  runScript("game-stats.js", {
    document: { getElementById: (id) => elements[id] },
    localStorage: { getItem: (key) => key === "gameAchievements" ? "invalid" : "10" },
    console: { error: (...args) => errors.push(args) },
  });
  assert.equal(elements["hs-si"].textContent, "10");
  assert.equal(errors.length, 1);
  assert.match(errors[0][0], /achievements/);
});

test("arcade reports storage errors and still displays locked achievements", () => {
  let onReady = null;
  const errors = [];
  const card = {
    dataset: { id: "first_blood" },
    style: {},
    querySelector: () => ({}),
  };
  runScript("arcade.js", {
    document: {
      addEventListener: (_event, callback) => { onReady = callback; },
      getElementById: () => ({}),
      querySelectorAll: () => [card],
    },
    localStorage: { getItem: () => { throw new Error("storage blocked"); } },
    console: { error: (...args) => errors.push(args) },
  });
  onReady();
  assert.equal(errors.length, 2);
  assert.match(errors[0][0], /high scores/);
  assert.match(errors[1][0], /achievements/);
  assert.equal(card.style.opacity, "0.5");
});

test("skill tags use event listeners instead of inline handlers", () => {
  const template = readFileSync(join(__dirname, "../src/_includes/skills-list.njk"), "utf8");
  const script = readFileSync(join(__dirname, "../src/assets/js/script.js"), "utf8");
  assert.doesNotMatch(template, /\son[a-z]+\s*=/i);
  assert.match(script, /tag\.addEventListener\("mouseenter", createFloatingXP\)/);
});

test("profile script keeps helpers private while exposing profile data and copying email", async () => {
  let click = null;
  let copied = null;
  const clearedTimeouts = [];
  const label = {};
  const button = {
    addEventListener: (_event, callback) => { click = callback; },
    getAttribute: () => "dev@example.test",
    querySelector: () => label,
  };
  const window = {};
  const context = {
    window,
    document: {
      querySelector: () => button,
      getElementById: () => ({ dataset: { name: "Dev", skills: "JS  CSS" } }),
    },
    navigator: { clipboard: { writeText: (text) => { copied = text; return Promise.resolve(); } } },
    setTimeout: () => 1,
    clearTimeout: (id) => clearedTimeouts.push(id),
  };
  runScript("profile.js", context);
  assert.equal(window.PROFILE_NAME, "Dev");
  assert.deepEqual(Array.from(window.PROFILE_SKILLS), ["JS", "CSS"]);
  assert.equal(Object.hasOwn(context, "copyToClipboard"), false);
  click.call(button);
  await Promise.resolve();
  assert.equal(copied, "dev@example.test");
  assert.equal(label.innerText, "Copied!");
  assert.equal(clearedTimeouts.length, 1);
});
