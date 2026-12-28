const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = readFileSync(
  join(__dirname, "../src/assets/js/games/dev-duel.js"),
  "utf8",
);

// Expose the card renderer only inside the test VM.
const drawCard = vm.runInNewContext(
  source.replace("return { launch: launch };", "return _drawCard;") + "\nDevDuel",
  { skillRarity: () => "common", RARITY_COLORS: {} },
);

function render(name, role, lineHeight, isDark) {
  const rows = [];
  const graphics = {
    fillStyle() {},
    lineStyle() {},
    fillRoundedRect() {},
    strokeRoundedRect() {},
  };
  // Stand in for Phaser with fixed-width glyphs and controllable font metrics.
  const add = {
    graphics: () => graphics,
    text(x, y, value, style) {
      const row = {
        style,
        context: { measureText: (s) => ({ width: s.length * 8 }) },
        setOrigin: () => row,
        setWordWrapWidth(width, advanced) {
          this.columns = advanced ? Math.floor(width / 8) : Infinity;
        },
        getWrappedText(s) {
          const lines = [];
          for (let i = 0; i < s.length; i += this.columns) {
            lines.push(s.slice(i, i + this.columns));
          }
          return lines;
        },
        setText(lines) {
          this.lines = lines;
          this.height = lines.length * lineHeight;
        },
        setScale(scale) {
          this.scale = scale;
        },
      };
      rows.push(row);
      return row;
    },
  };
  const scene = { add, cameras: { main: { zoom: 2 } } };
  const skills = ["Rust", "Go", "CSS", "Python", "X".repeat(60)];
  drawCard(scene, { name, role, skills }, 5, 80, 100, { isDark, text: "#123" });
  return rows;
}

test("short Duel labels keep their original positions", () => {
  const rows = render("Alice", "Developer", 12, true);
  assert.deepEqual(rows.map((row) => row.y), [18, 40, 65, 92, 110, 128, 146, 164]);
  assert.equal(rows[0].lines[0], "Alice");
});

test("wrapped Duel labels leave room for power and all five skills", () => {
  const rows = render("A".repeat(80), "Long role ".repeat(10), 20, false);
  assert.equal(rows.length, 8);
  assert.equal(rows[0].lines.length, 2);
  assert.equal(rows[1].lines.length, 2);
  assert.equal(rows[2].lines[0], "⚡ PWR: 5");
  assert.ok(rows[7].lines[0].endsWith("…"));
  let bottom = 0;
  for (const row of rows) {
    assert.equal(row.style.resolution, 2);
    assert.ok(row.y > bottom);
    assert.ok(row.lines.every((line) => line.length * 8 <= 144));
    bottom = row.y + row.height * row.scale;
  }
  assert.ok(bottom <= 192.001);
});
