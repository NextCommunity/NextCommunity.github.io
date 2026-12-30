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
  join(__dirname, "../src/assets/js/games/dev-duel.js"),
  "utf8",
);

// Expose the card renderer only inside the test VM.
const drawCard = vm.runInNewContext(
  `${config}\n${source.replace("return { launch: launch };", "return _drawCard;")}\nDevDuel`,
);

const render = (name, role, lineHeight, isDark, width = 160) => {
  const rows = [];
  const graphics = {
    fillStyle: test.mock.fn(),
    lineStyle: test.mock.fn(),
    fillRoundedRect: test.mock.fn(),
    strokeRoundedRect: test.mock.fn(),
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
  const theme = { isDark, text: "#123" };
  drawCard(scene, { name, role, skills }, 5, width / 2, 100, theme, width);
  for (const method of Object.values(graphics)) {
    assert.equal(method.mock.callCount(), 1);
  }
  return rows;
};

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

test("narrow Duel cards keep the Max Base profile inside the borders", () => {
  const name = "Seyyed Ali Mohammadiyeh (Max Base)";
  const rows = render(name, "Software engineer", 14, true, 132);
  assert.equal(rows.length, 8);
  assert.ok(rows[0].lines[1].endsWith("…"));
  assert.equal(rows[2].lines.length, 1);
  assert.equal(rows[2].lines[0], "⚡ PWR: 5");
  let bottom = 0;
  for (const row of rows) {
    assert.ok(row.y > bottom);
    assert.ok(row.lines.every((line) => line.length * 8 <= 116));
    bottom = row.y + row.height * row.scale;
    assert.ok(bottom <= 192.001);
  }
});
