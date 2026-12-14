import assert from "node:assert/strict";
import { chromium } from "playwright";
import { ARTICLE_LOCALES } from "../docs/about/content/registry.js";
import { startServer } from "./serve-i18n-docs.mjs";
import { canonicalNameGroups } from "../docs/about/canonical-names.js";
import { loadLocale } from "../docs/i18n/registry.js";

async function checkLayout(page, code) {
  for (const [width, height] of [[320, 720], [390, 844], [1280, 900]]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    assert(overflow <= 1, code + " overflow at " + width + "px by " + overflow + "px on " + page.url());
  }
}

async function checkDisclosures(page, selector, expected) {
  const controls = page.locator(selector);
  const labels = await controls.allTextContents();
  assert.equal(labels.length, expected);
  const session = await page.context().newCDPSession(page);
  const { nodes } = await session.send("Accessibility.getFullAXTree");
  await session.detach();
  const exposed = nodes.filter((node) => node.role?.value === "DisclosureTriangle")
    .map((node) => node.name?.value?.trim());
  for (const label of labels) assert(exposed.includes(label.trim()), "Missing accessible name " + label);

  // Use real keyboard events on every control. Leave all panels open for reflow.
  for (const element of await controls.elementHandles()) {
    await element.focus();
    await page.keyboard.press("Enter");
    assert(await element.evaluate((el) => el.parentElement.open && document.activeElement === el));
    await page.keyboard.press("Space");
    assert(await element.evaluate((el) => !el.parentElement.open && document.activeElement === el));
    await element.evaluate((el) => { el.parentElement.open = true; });
  }
}

async function checkArticle(page, baseUrl, code) {
  const locale = await loadLocale(code);
  const about = baseUrl + "about/?lang=" + code + "#canonical-names";
  const monster = baseUrl + "about/monster/" + (code === "he" ? "index" : code) + ".html?v=20261214-reader";
  const loaded = '#article-content[aria-busy="false"][lang="' + code + '"]';
  const names = canonicalNameGroups(locale).flatMap(({ names }) => names.map(({ id, label }) => [id, label]));
  await page.goto(about);
  await page.waitForSelector(loaded);
  assert.equal(await page.evaluate(() => document.activeElement.id), "canonical-names");
  assert.equal(await page.locator("#about-toc-list a").count(), 16);
  assert.equal(await page.locator("#article-content").getAttribute("translate"), "no");
  assert.equal(await page.locator("#about-language-notice").isVisible(), false);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.lang, document.documentElement.dir,
    document.querySelector("#article-content").dir]), [code, locale.dir, locale.dir]);
  const summaries = "#canonical-names summary";
  assert.deepEqual(await page.locator(summaries).evaluateAll((els) =>
    els.map((el) => [el.dataset.canonicalNameId, el.textContent])), names);
  await checkDisclosures(page, summaries, 64);
  await checkLayout(page, code);

  await page.locator("#about-the-monster a").click();
  await page.waitForURL(monster);
  assert.deepEqual(await page.evaluate(() => [document.documentElement.lang.split("-")[0], document.documentElement.dir]),
    [code, locale.dir]);
  assert.equal(await page.locator(".level2").count(), 26);
  assert.equal(await page.locator(".level3").count(), 13);
  const appendix = page.locator(".penguin-appendix > summary");
  await appendix.press("Enter");
  await checkDisclosures(page, ".penguin-note > summary", 21);
  await checkLayout(page, code);
  await appendix.press("Space");
  assert.equal(await page.locator(".penguin-appendix[open]").count(), 0);

  await page.context().setOffline(true);
  try {
    await page.reload();
    assert.equal(await page.locator(".penguin-note").count(), 21);
    await page.locator("a.guide-link").click();
    await page.waitForURL(baseUrl + "about/?lang=" + code);
    await page.waitForSelector(loaded);
    assert.equal(await page.locator(summaries).count(), 64);
    const other = code === "he" ? "en" : "he";
    await page.selectOption("#language-selector", other);
    await page.waitForSelector('#article-content[lang="' + other + '"][aria-busy="false"]');
    await page.selectOption("#language-selector", code);
    await page.waitForSelector(loaded);
    assert.equal(await page.locator("#about-load-error").isVisible(), false);
  } finally {
    await page.context().setOffline(false);
  }
}

async function checkLanguages(browser, baseUrl, codes) {
  // Each page gets its own service worker and offline state.
  const page = await browser.newPage();
  try {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(baseUrl + "about/?lang=he");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.reload();
    await page.waitForSelector('#article-content[lang="he"][aria-busy="false"]');
    // Hebrew switches to English offline. English UI is core, but its article
    // must be read online first just like every other optional translation.
    await page.selectOption("#language-selector", "en");
    await page.waitForSelector('#article-content[lang="en"][aria-busy="false"]');
    for (const code of codes) {
      await checkArticle(page, baseUrl, code);
      assert.deepEqual(errors, [], code);
      console.log("[PASS] " + code + " About and Monster, 85 disclosures, reflow, navigation and offline reuse");
    }
  } finally {
    await page.close();
  }
}

async function checkNavigation(browser, baseUrl) {
  const page = await browser.newPage({ serviceWorkers: "block" });
  try {
    for (const code of ["ar", "fa", "ur", "ja"]) {
      const fragment = "#" + encodeURIComponent("תחילת-הבריאה");
      await page.goto(baseUrl + "about/monster/?lang=" + code + fragment);
      await page.waitForURL(baseUrl + "about/monster/" + code + ".html?v=20261214-reader" + fragment);
      assert.equal(await page.locator("section:target").count(), 1);
    }

    // Navigate back with a translation in flight, then deliver either a stale
    // success or a stale failure. Neither may replace the restored article.
    const original = baseUrl + "about/?lang=en#canonical-names";
    const delayed = "**/about/content/fa.html*";
    for (const status of [200, 503]) {
      await page.goto(original);
      const ready = 'html[lang="en"] #article-content[lang="en"][aria-busy="false"]';
      await page.waitForSelector(ready);
      let hold;
      const pending = new Promise((resolve) => { hold = resolve; });
      await page.route(delayed, hold, { times: 1 });
      await page.selectOption("#language-selector", "fa");
      const route = await pending;
      const response = await route.fetch();
      await page.goBack();
      await page.waitForURL(original);
      await page.waitForSelector(ready);
      const received = page.waitForResponse(delayed);
      await route.fulfill({ response, status });
      await (await received).finished();
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert.equal(await page.locator(ready).count(), 1);
      assert.equal(await page.locator("#language-selector").inputValue(), "en");
      assert.equal(await page.locator("#about-load-error").isVisible(), false);
      assert.match(await page.locator("#about-the-monster a").getAttribute("href"), /\/monster\/en\.html\?/);
      assert.equal(await page.locator("#canonical-names summary").count(), 64);
    }
    console.log("[PASS] Monster language redirects with fragments and in-flight Back navigation");
  } finally {
    await page.close();
  }
}

const browser = await chromium.launch();
try {
  const server = await startServer();
  try {
    await checkNavigation(browser, server.baseUrl);
    const codes = Object.keys(ARTICLE_LOCALES);
    await Promise.all([0, 1].map((lane) =>
      checkLanguages(browser, server.baseUrl, codes.filter((_, i) => i % 2 === lane))));
  } finally {
    await server.close();
  }
} finally {
  await browser.close();
}
