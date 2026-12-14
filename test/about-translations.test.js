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
    assert.deepEqual(numbers(text), numbers(original[index]), label);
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

for (const code of ANNOTATED_TRANSLATIONS) {
  test(code + " About preserves the source, labels, formulas, numbers and links", async () => {
    const about = await read("about/content/" + code + ".html");
    const locale = await loadLocale(code);
    const labels = canonicalNameGroups(locale).flatMap((group) => group.names.map(({ label }) => label));
    const summaries = capture(about, /<summary>([^<]*)<\/summary>/g);
    assert.deepEqual(summaries.map((s) => s.replaceAll("&amp;", "&")), labels);
    assert.equal(summaries.length, 64);
    assert.deepEqual(allIds(about), allIds(master));
    assert.equal(allIds(about).length, 16);
    const template = master.replace('href="./monster/"', 'href="./monster/' + code + '.html" hreflang="' + code + '"');
    assert.deepEqual(markup(about), markup(template));
    assert.deepEqual(capture(about, /<code>(.*?)<\/code>/g), capture(master, /<code>(.*?)<\/code>/g));
    compareText(master, about, code);
  });

  test(code + " Monster preserves 39 anchors, 21 ordered notes and the return link", async () => {
    const monster = await read("about/monster/" + code + ".html");
    const { dir } = await loadLocale(code);
    const template = story.replace(/<script type="module">[\s\S]*?<\/script>/, "")
      .replace('lang="he" dir="rtl"', 'lang="' + code + '" dir="' + dir + '"')
      .replace('href="../"', 'href="../?lang=' + code + '"')
      .replace('href="../../styles.css"', 'href="../../styles.css?v=16-about-polish"');
    const guard = '<meta name="google" content="notranslate">';
    assert.ok(monster.includes(guard));
    assert.doesNotMatch(monster, /noindex/i);
    assert.deepEqual(markup(monster.replace(guard, "")), markup(template));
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
    assert.deepEqual(paragraphs(monster), paragraphs(opening), "Shared introduction");
    assert.equal(capture(monster, /<title>(.*?)<\/title>/g)[0], capture(monster, /<h1>(.*?)<\/h1>/g)[0]);
    compareText(story, monster, code);
  });
}


test("the Persian note retains the staff onboarding subject of the main paragraph", async () => {
  const story = await read("about/monster/fa.html");
  assert.match(story, /کارکنانِ تازه را بپذیرد/);
  assert.match(story, /یادداشت ۱۴<\/summary><div class="penguin-note-content"><p>پذیرش کارکنانِ تازه،/);
});
