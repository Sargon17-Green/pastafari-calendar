import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { CUTLETS, MONTHS } from "../docs/i18n/calendar-identifiers.js";
import { LOCALES, loadLocale } from "../docs/i18n/registry.js";
import { ARTICLE_LOCALES } from "../docs/about/content/registry.js";
import {
  canonicalNameGroups,
  synchronizeCanonicalNameSummaries,
} from "../docs/about/canonical-names.js";

function fakeArticle(lengths = [CUTLETS.length, MONTHS.length]) {
  const summaries = lengths.map((count) => Array.from({ length: count }, () => ({
    textContent: "initial",
    dataset: {},
    lang: "",
    dir: "",
    translate: true,
    classList: {
      values: new Set(),
      add(name) { this.values.add(name); },
      contains(name) { return this.values.has(name); },
    },
  })));
  const lists = summaries.map((values) => ({
    querySelectorAll(query) {
      assert.equal(query, ":scope > li > details > summary");
      return values;
    },
  }));
  const section = {
    querySelectorAll(query) {
      assert.equal(query, "ul.about-name-disclosure-list");
      return lists;
    },
  };
  return {
    summaries,
    querySelector(query) {
      assert.equal(query, "#canonical-names");
      return section;
    },
  };
}

test("all registered site languages resolve the 17+47 stable canonical names", async () => {
  assert.ok(LOCALES.length >= 73);
  for (const { code } of LOCALES) {
    const locale = await loadLocale(code);
    const groups = canonicalNameGroups(locale);
    assert.deepEqual(groups.map(({ type }) => type), ["cutlet", "month"], code);
    assert.deepEqual(groups.map(({ names }) => names.length), [17, 47], code);
    assert.deepEqual(groups[0].names.map(({ id }) => id), CUTLETS.map(({ id }) => id), code);
    assert.deepEqual(groups[1].names.map(({ id }) => id), MONTHS.map(({ id }) => id), code);
    for (const { names } of groups) {
      for (const { label } of names) assert.ok(label.trim().length > 0, code);
    }
  }
});

test("the About name disclosures follow the selected locale even on article fallback", async () => {
  for (const code of ["he", "en", "ar", "et", "fa", "ky", "zh"]) {
    const locale = await loadLocale(code);
    const article = fakeArticle();
    assert.equal(synchronizeCanonicalNameSummaries(article, locale), 64);
    const flattened = article.summaries.flat();
    const names = canonicalNameGroups(locale).flatMap(({ names }) => names);
    for (const [index, summary] of flattened.entries()) {
      assert.equal(summary.dataset.canonicalNameId, names[index].id);
      assert.equal(summary.textContent, names[index].label);
      assert.equal(summary.lang, code);
      assert.equal(summary.dir, locale.dir);
      assert.equal(summary.translate, false);
      assert.equal(summary.classList.contains("notranslate"), true);
    }
  }
});

test("malformed name markup is rejected before mutating any summary", async () => {
  const locale = await loadLocale("en");
  const article = fakeArticle([17, 46]);
  assert.throws(() => synchronizeCanonicalNameSummaries(article, locale), /47/);
  assert.ok(article.summaries.flat().every((summary) => summary.textContent === "initial"));
});

test("published About translations and site name dictionaries have identical approved labels", async () => {
  for (const code of Object.keys(ARTICLE_LOCALES)) {
    const html = await readFile(new URL(`../docs/about/content/${code}.html`, import.meta.url), "utf8");
    const labels = [...html.matchAll(/<summary>([^<]*)<\/summary>/g)].map((match) =>
      match[1].replace(/&amp;/g, "&").replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    );
    const locale = await loadLocale(code);
    assert.deepEqual(labels, canonicalNameGroups(locale).flatMap(({ names }) => names.map(({ label }) => label)), code);
  }
});

test("new multilingual About module is included in the offline core and versioned shell", async () => {
  const sw = await readFile(new URL("../docs/sw.js", import.meta.url), "utf8");
  const shell = await readFile(new URL("../docs/about/index.html", import.meta.url), "utf8");
  const about = await readFile(new URL("../docs/about/about.js", import.meta.url), "utf8");
  assert.match(sw, /about\/canonical-names\.js\?v=20261114-translate-guard/);
  assert.match(sw, /about\/about\.js\?v=20261115-fa21/);
  assert.match(shell, /about\.js\?v=20261115-fa21/);
  assert.match(about, /synchronizeCanonicalNameSummaries\(elements\["article-content"\], activeLocale\)/);
});

test("the PWA invalidates stale localized name dictionaries", async () => {
  const registry = await readFile(new URL("../docs/i18n/registry.js", import.meta.url), "utf8");
  const sw = await readFile(new URL("../docs/sw.js", import.meta.url), "utf8");
  const revision = registry.match(/const LOCALE_ASSET_REVISION = "([^"]+)"/)?.[1];
  assert.ok(revision, "the locale asset version must be explicit");
  const importVersions = [...registry.matchAll(/import\("\.\/locales\/[a-z-]+\.js\?v=([^"]+)"\)/g)]
    .map((match) => match[1]);
  assert.equal(importVersions.length, LOCALES.length, "every language must have a versioned import");
  assert.ok(importVersions.every((value) => value === revision), "locale imports must agree on the revision");
  assert.ok(
    sw.includes(`"./i18n/locales/en.js?v=${revision}"`),
    "the offline English core must use the same locale revision",
  );
  assert.match(sw, /const LOCALE_REVISION_SEARCH = /);
  assert.match(sw, /await pruneRuntimeCache\(\)/);
});

test("canonical name catalog order matches the normative Scroll rather than only locale dictionaries", async () => {
  const scroll = await readFile(new URL("../sources/מגילת העיתים.md", import.meta.url), "utf8");

  function orderedScrollNames(heading) {
    const sectionStart = scroll.indexOf(`\n${heading}\n`);
    assert.notEqual(sectionStart, -1, `Missing normative Scroll heading: ${heading}`);
    const section = scroll.slice(sectionStart + heading.length + 2);
    const match = section.match(/^אלה[^\n]*שמות[^\n]*:\s*\n+((?:- [^\n]+(?:\n|$))+)/m);
    assert.ok(match, `Missing ordered name list under ${heading}`);
    return match[1].trim().split("\n").map((line) => {
      assert.match(line, /^- /);
      return line.slice(2).trim();
    });
  }

  assert.deepEqual(
    CUTLETS.map(({ internalName }) => internalName),
    orderedScrollNames("## שמות הקציצות"),
    "cutlet names and ordering must agree with the normative Scroll",
  );
  assert.deepEqual(
    MONTHS.map(({ internalName }) => internalName),
    orderedScrollNames("## שמות החודשים"),
    "month names and ordering must agree with the normative Scroll",
  );

  // Keep the public Hebrew display vocabulary tied to the source, not just
  // the internal identity keys. The About markup follows these locale labels.
  const hebrewLabels = canonicalNameGroups(await loadLocale("he"))
    .map(({ names }) => names.map(({ label }) => label));
  assert.deepEqual(hebrewLabels[0], orderedScrollNames("## שמות הקציצות"),
    "Hebrew cutlet UI labels must match the normative Scroll");
  assert.deepEqual(hebrewLabels[1], orderedScrollNames("## שמות החודשים"),
    "Hebrew month UI labels must match the normative Scroll");
});

test("About year limit honors Scroll footnote 13 and the month-space deduction", async () => {
  const scroll = await readFile(new URL("../sources/מגילת העיתים.md", import.meta.url), "utf8");
  const about = await readFile(new URL("../docs/about/content/he.html", import.meta.url), "utf8");
  const note = scroll.match(/^\[\^13\]:[^\r\n]+/m)?.[0];
  assert.ok(note, "The binding year-limit footnote must exist");
  assert.match(note, /בנוסח הקודם של שורה זו נפלה טעות סופר ונכתב 5,781\./);
  assert.match(scroll, /שאורכה לא יהיה גדול משמונה ושבעים ושבע־מאות וחמשת אלפים ימים\.\[\^13\]/);

  const upper = note.match(/הנוסח הנכון והמחייב הוא ([\d,]+) ימים/);
  const arithmetic = note.match(/([\d,]+)×([\d,]+)=([\d,]+)/);
  assert.ok(upper && arithmetic, "The corrected limit and its multiplication must be explicit");
  const integer = (value) => Number(value.replaceAll(",", ""));
  const limit = integer(upper[1]);
  assert.equal(limit, 5778);
  assert.equal(integer(arithmetic[1]), 6);
  assert.equal(integer(arithmetic[2]), 963);
  assert.equal(integer(arithmetic[1]) * integer(arithmetic[2]), limit);
  assert.equal(integer(arithmetic[3]), limit);

  const year = about.match(/<section[^>]+id="year-structure"[^>]*>[\s\S]*?<\/section>/)?.[0];
  const math = about.match(/<section[^>]+id="calendar-math"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(year && math, "The explanatory sections must exist");
  assert.ok(year.includes("<strong>" + limit.toLocaleString("en-US") + "</strong>"),
    "The article must use the corrected upper bound, not the superseded number");

  assert.match(scroll, /כל חודש יכיל לפחות ארבעה ימים ולא יותר משלושה ועשרים ומאה ימים/);
  const combinations = MONTHS.length * 123;
  assert.equal(combinations, 5781);
  assert.equal(combinations - limit, 3, "The two different 5,7xx quantities must not be conflated");
  assert.ok(math.includes("<strong>" + combinations.toLocaleString("en-US") + "</strong>"));
  assert.match(math, /חסרים לפחות שלושה/);
});
