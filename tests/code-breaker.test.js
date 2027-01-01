const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const config = readFileSync(
  join(__dirname, "../src/assets/js/games/config.js"),
  "utf8",
);
const source = readFileSync(
  join(__dirname, "../src/assets/js/games/code-breaker.js"),
  "utf8",
);

// Spawns one tile and returns its text colour and falling speed.
const spawn = (skill, isDark) => {
  // Expose the tile spawner only inside the test VM.
  const spawnTile = vm.runInNewContext(
    `${config}\n${source.replace("return { launch: launch };", "return _spawnTile;")}\nCodeBreaker`,
    {
      document: { documentElement: { classList: { contains: () => isDark } } },
      Phaser: { Math: { Between: (min) => min } },
    },
  );
  let color;
  let speed;
  spawnTile(
    {
      cb_active: true,
      cb_skills: [skill],
      cb_tileSpeed: 180,
      // Like a Phaser physics group, adding a tile resets its speed.
      cb_tiles: {
        add: () => {
          speed = 0;
        },
      },
      textures: { exists: () => true },
      events: { on: () => {} },
      physics: {
        add: {
          image: () => ({
            body: {
              setAllowGravity: () => {},
              setVelocityY: (value) => {
                speed = value;
              },
            },
            setData: () => {},
          }),
        },
      },
      add: {
        text(_x, _y, _value, style) {
          color = style.fill;
          return { setOrigin() {} };
        },
      },
    },
    800,
  );
  return { color, speed };
};

test("tiles keep their speed after joining the group", () => {
  assert.equal(spawn("Python", false).speed, 180);
});

test("absolute skills stay readable on the light background", () => {
  // "Azure" hashes to the absolute rarity, which is white.
  assert.equal(spawn("Azure", false).color, "#1e293b");
  assert.equal(spawn("Azure", true).color, "#ffffff");
});
