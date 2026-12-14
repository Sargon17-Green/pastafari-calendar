import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { canonicalNameGroups } from "../docs/about/canonical-names.js";
import { ANNOTATED_TRANSLATIONS, ARTICLE_LOCALES, resolveArticleLocale } from "../docs/about/content/registry.js";
import { LOCALES, loadLocale } from "../docs/i18n/registry.js";

const read = (file) => readFile(new URL("../docs/" + file, import.meta.url), "utf8");
const master = await read("about/content/he.html");
const story = await read("about/monster/index.html");
const worker = await read("sw.js");
const capture = (s, re) => Array.from(s.matchAll(re), ([, value]) => value);
const markup = (s) => s.match(/<\/?[a-z][^>]*>/g);
const visible = (s) => s.replace(/<[^>]*>/g, " ").trim();
const allIds = (s) => capture(s, /\bid="([^"]+)"/g);

// Compare digits per paragraph. Group separators, decimal punctuation and word
// order vary, but 5,781 possible pairs and the 5,778-day ceiling must stay apart.
function numbers(s) {
  const normalized = visible(s)
    .replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    .replace(/[০-৯]/g, (digit) => "০১২৩৪৫৬৭৮৯".indexOf(digit))
    .replace(/[٠-٩]/g, (digit) => "٠١٢٣٤٥٦٧٨٩".indexOf(digit))
    .replaceAll("петнадесетата", "15")
    .replaceAll("osmnáctý", "18")
    .replaceAll("čtrnáctkrát", "14")
    .replaceAll("patnáctý", "15")
    .replaceAll("هجدهمین", "18")
    .replaceAll("پانزدهم", "15");
  const tokens = normalized.match(/\d+(?:[.,٬٫\u202f\u00a0 ]\d+)*/g) ?? [];
  return tokens.map((n) => n.replace(/\D/g, "")).sort();
}

function blocks(s) {
  return Array.from(s.matchAll(/<(p|h[123]|li|dt|dd|title)\b[^>]*>(?!\s*<details\b)([\s\S]*?)<\/\1>/g),
    (match) => match[2]);
}

function compareText(source, target, name) {
  const original = blocks(source);
  const translated = blocks(target);
  assert.equal(translated.length, original.length, name);
  for (const [index, text] of translated.entries()) {
    const label = name + " block " + (index + 1);
    assert.match(visible(text), /\p{Letter}/u, label);
    assert.doesNotMatch(visible(text), /[\uFFFD\p{Script=Hebrew}]|\b(?:TODO|FIXME|undefined)\b/u, label);
    const expected = numbers(original[index]);
    // In these editions the two anchor dates spell out the month numerically.
    if (["ja", "zh", "ko", "vi"].includes(name) && source === master) {
      if (expected.includes("41222")) expected.push("12");
      if (expected.includes("763")) expected.push("6", "6");
    }
    // French refers back to year 5000 with “Cette année”. The Czech and
    // Bulgarian Monster use a percentage sign for “one hundred percent”.
    if (name === "fr" && source === master && index === 19 && text.includes("Cette année")) {
      assert.deepEqual(expected, ["5000", "5000"]);
      expected.pop();
    }
    if (["cs", "bg"].includes(name) && source === story && index === 28) {
      assert.match(text, /100\s*%/);
      expected.push("100");
    }
    assert.deepEqual(numbers(text), expected.sort(), label);
  }
}

test("each UI locale has an explicit published article or a Hebrew fallback", () => {
  const published = Object.keys(ARTICLE_LOCALES);
  assert.ok(published.every((code) => LOCALES.some((locale) => locale.code === code)));
  for (const { code, dir } of LOCALES) {
    const article = resolveArticleLocale(code);
    if (published.includes(code)) {
      assert.deepEqual([article.code, article.dir], [code, dir]);
      assert.ok(article.asset.startsWith("./content/" + code + ".html?"), code);
      assert.ok(worker.includes('"./about/' + article.asset.slice(2) + '"'), code);
    } else {
      assert.equal(article.code, "he", code);
      assert.ok(!worker.includes("/content/" + code + ".html"), code);
      assert.ok(!worker.includes("/monster/" + code + ".html"), code);
    }
  }
});

function notePositions(s) {
  const positions = [];
  let paragraphs = 0;
  for (const [tag] of s.matchAll(/<p>|<details class="penguin-note">/g)) {
    if (tag === "<p>") paragraphs++;
    else positions.push(paragraphs);
  }
  return positions;
}

for (const code of Object.keys(ARTICLE_LOCALES).filter((code) => code !== "he")) {
  // Earlier editions use independently formatted HTML and localized openings.
  const parallelMarkup = ANNOTATED_TRANSLATIONS.includes(code);
  test(code + " About preserves the source, labels, formulas, numbers and links", async () => {
    const about = await read("about/content/" + code + ".html");
    const locale = await loadLocale(code);
    const labels = canonicalNameGroups(locale).flatMap((group) => group.names.map(({ label }) => label));
    const summaries = capture(about, /<summary>([^<]*)<\/summary>/g);
    assert.deepEqual(summaries.map((s) => s.replaceAll("&amp;", "&")), labels);
    assert.equal(summaries.length, 64);
    assert.deepEqual(allIds(about), allIds(master));
    assert.equal(allIds(about).length, 16);
    const href = 'href="./monster/' + code + '.html?v=20261214-reader"';
    assert.ok(about.includes(href));
    assert.deepEqual(capture(about, /href="(\.\/birthdays\/[^"]*)"/g),
      ["./birthdays/", "./birthdays/", "./birthdays/technical.html"]);
    if (parallelMarkup) {
      const template = master.replace('href="./monster/index.html?v=20261214-reader"', href + ' hreflang="' + code + '"');
      assert.deepEqual(markup(about), markup(template));
    }
    const formulas = (s) => capture(s, /<code>(.*?)<\/code>/g).filter((value) => value !== "x");
    assert.deepEqual(formulas(about), formulas(master));
    compareText(master, about, code);
  });

  test(code + " Monster preserves 39 anchors, 21 ordered notes and the return link", async () => {
    const monster = await read("about/monster/" + code + ".html");
    const { dir } = await loadLocale(code);
    const template = story.replace(/<script type="module">[\s\S]*?<\/script>/, "")
      .replace('lang="he" dir="rtl"', 'lang="' + code + '" dir="' + dir + '"')
      .replace('href="../?lang=he"', 'href="../?lang=' + code + '"')
      .replace('href="../../styles.css"', 'href="../../styles.css?v=17-article-reflow"');
    const guard = '<meta name="google" content="notranslate">';
    assert.ok(monster.includes(guard));
    assert.doesNotMatch(monster, /noindex/i);
    assert.ok(monster.includes('href="../?lang=' + code + '"'));
    assert.ok(monster.includes('href="../../styles.css?v=17-article-reflow"'));
    if (parallelMarkup) assert.deepEqual(markup(monster.replace(guard, "")), markup(template));
    assert.deepEqual(notePositions(monster), notePositions(story));
    assert.equal((monster.match(/class="penguin-appendix"/g) ?? []).length, 1);
    assert.deepEqual(allIds(monster), allIds(story));
    assert.equal(allIds(monster).length, 39);
    const notes = capture(monster, /<details class="penguin-note"><summary>([^<]+)<\/summary>/g);
    assert.equal(notes.length, 21);
    assert.equal(new Set(notes).size, 21);
    for (const [index, note] of notes.entries()) {
      assert.match(note, /\p{Letter}/u);
      const number = code === "fa" ? (index + 1).toLocaleString("fa-IR") : String(index + 1);
      assert.ok(note.endsWith(" " + number), note);
    }
    const about = await read("about/content/" + code + ".html");
    const opening = about.slice(about.indexOf('id="about-the-monster"'));
    const paragraphs = (s) => capture(s, /<p>([\s\S]*?)<\/p>/g).slice(0, 2);
    if (parallelMarkup) assert.deepEqual(paragraphs(monster), paragraphs(opening), "Shared introduction");
    assert.equal(capture(monster, /<title>(.*?)<\/title>/g)[0], capture(monster, /<h1>(.*?)<\/h1>/g)[0]);
    compareText(story, monster, code);
  });
}


test("the Persian note retains the staff onboarding subject of the main paragraph", async () => {
  const story = await read("about/monster/fa.html");
  assert.match(story, /کارکنانِ تازه را بپذیرد/);
  assert.match(story, /یادداشت ۱۴<\/summary><div class="penguin-note-content"><p>پذیرش کارکنانِ تازه،/);
});
