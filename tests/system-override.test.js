const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const read = (path) => readFileSync(join(__dirname, "..", path), "utf8");

test("System Override shows the XP each game button awards", () => {
  const script = read("src/assets/js/script.js");
  const panel = read("src/_includes/system-override.njk");

  for (const name of [
    "XP_SPACE_INVADERS_WIN",
    "_XP_CODE_BREAKER_WIN",
    "_XP_DEV_DUEL_PLAY",
  ]) {
    const [, xp] = script.match(new RegExp(`const ${name} = (\\d+);`));
    assert.ok(panel.includes(`+{{ ${name} or ${xp} }}`), name);
  }
});
