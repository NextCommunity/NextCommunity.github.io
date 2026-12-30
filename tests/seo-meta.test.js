const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");

const root = join(__dirname, "..");

test("default Open Graph image is 1200x630 PNG and configured in site metadata", () => {
  const site = require("../src/_data/site.js");
  assert.equal(site.defaultImage, "/assets/img/og-banner.png");
  assert.equal(site.defaultImageWidth, 1200);
  assert.equal(site.defaultImageHeight, 630);

  const png = readFileSync(join(root, "src/assets/img/og-banner.png"));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test("homepage and arcade SEO titles are within optimal 50-60 character range", () => {
  const indexSource = readFileSync(join(root, "src/index.njk"), "utf8");
  const indexTitleMatch = indexSource.match(/^\s*title:\s*"([^"]+)"/m);
  assert.ok(indexTitleMatch, "index.njk should define seo.title");
  assert.ok(
    indexTitleMatch[1].length >= 50 && indexTitleMatch[1].length <= 60,
    `index title length ${indexTitleMatch[1].length} should be 50-60 chars`,
  );
  assert.match(indexSource, /image:\s*"\/assets\/img\/og-banner\.png"/);

  const gamesSource = readFileSync(join(root, "src/games.njk"), "utf8");
  const gamesTitleMatch = gamesSource.match(/^\s*title:\s*"([^"]+)"/m);
  assert.ok(gamesTitleMatch, "games.njk should define seo.title");
  assert.ok(
    gamesTitleMatch[1].length >= 50 && gamesTitleMatch[1].length <= 60,
    `games title length ${gamesTitleMatch[1].length} should be 50-60 chars`,
  );
  assert.match(gamesSource, /image:\s*"\/assets\/img\/og-banner\.png"/);
});

test("seo-meta.njk outputs og:image dimensions, alt text, and twitter:image:alt", () => {
  const seoMeta = readFileSync(join(root, "src/_includes/seo-meta.njk"), "utf8");
  assert.match(seoMeta, /property="og:image:width"/);
  assert.match(seoMeta, /property="og:image:height"/);
  assert.match(seoMeta, /property="og:image:alt"/);
  assert.match(seoMeta, /name="twitter:image:alt"/);
});
