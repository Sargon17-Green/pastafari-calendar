#!/usr/bin/env node
"use strict";

import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

import { resolveArticleLocale } from "../docs/about/content/registry.js";
import { LOCALES, getLocale, loadLocale, translate } from "../docs/i18n/registry.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const TIMEOUT_MS = 60_000;
const FIXED_QUERY = "t=2461266&v=2461266&c=2461266";
const MIME_TYPES = new Map([
  [".css", "text/css; charset=utf-8"], [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"], [".json", "application/json"],
  [".png", "image/png"], [".svg", "image/svg+xml; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
]);

function contentType(filePath) { return MIME_TYPES.get(path.extname(filePath).toLowerCase()) ?? "application/octet-stream"; }

async function startServer() {
  const server = createServer(async (request, response) => {
    try {
      let pathname = decodeURIComponent(new URL(request.url ?? "/", "http://127.0.0.1").pathname);
      if (pathname === "/" || pathname === "/about/") pathname += "index.html";
      const resolved = path.resolve(DOCS, pathname.replace(/^\/+/, ""));
      const relative = path.relative(DOCS, resolved);
      if (relative.startsWith("..") || path.isAbsolute(relative)) return response.writeHead(403).end("Forbidden");
      const info = await stat(resolved).catch(() => null);
      if (!info?.isFile()) return response.writeHead(404).end("Not found");
      const body = await readFile(resolved);
      response.writeHead(200, { "Content-Type": contentType(resolved), "Content-Length": body.length, "Cache-Control": "no-store" });
      response.end(request.method === "HEAD" ? undefined : body);
    } catch (error) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(String(error?.stack ?? error));
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert(address && typeof address === "object");
  return { baseUrl: `http://127.0.0.1:${address.port}/`, close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())) };
}

function localeFilename(url) {
  const match = new URL(url).pathname.match(/\/i18n\/locales\/([^/]+\.js)$/);
  return match?.[1] ?? null;
}

async function waitForLocale(page, metadata) {
  await page.waitForFunction(({ code, dir }) => (
    document.documentElement.lang === code
    && document.documentElement.dir === dir
    && document.querySelector("#language-selector")?.value === code
  ), { code: metadata.code, dir: metadata.dir }, { timeout: TIMEOUT_MS });
  await page.waitForFunction(() => document.body?.innerText?.length > 100, null, { timeout: TIMEOUT_MS });
}

async function openLocale(page, baseUrl, metadata) {
  const url = new URL(baseUrl);
  url.search = FIXED_QUERY;
  url.searchParams.set("lang", metadata.code);
  await page.goto(url.href, { waitUntil: "domcontentloaded", timeout: TIMEOUT_MS });
  await waitForLocale(page, metadata);
}

// Compare actual DOM bindings to the local source, not to a fallback-merged dictionary.
async function checkBindings(page, source) {
  const mismatches = await page.evaluate((messages) => {
    const errors = [];
    for (const el of document.querySelectorAll("[data-i18n]")) {
      if (el.textContent !== messages[el.dataset.i18n]) errors.push(el.dataset.i18n);
    }
    for (const el of document.querySelectorAll("[data-i18n-attr]")) {
      for (const binding of el.dataset.i18nAttr.split(";").filter(Boolean)) {
        const [attr, key] = binding.split(":").map((value) => value.trim());
        if (el.getAttribute(attr) !== messages[key]) errors.push(key);
      }
    }
    for (const el of document.querySelectorAll("[data-reverse-key]")) {
      if (el.textContent !== messages[el.dataset.reverseKey]) errors.push(el.dataset.reverseKey);
    }
    for (const card of document.querySelectorAll("#calendar-grid .day-card")) {
      const lang = document.documentElement.lang;
      const aria = card.getAttribute("aria-label")?.toLocaleLowerCase(lang);
      const lines = card.querySelectorAll(".day-line");
      if (lines.length !== 3 || [...lines].some((line) => !aria?.includes(line.textContent.toLocaleLowerCase(lang)))) {
        errors.push("date.aria on JDN " + card.dataset.jdn);
        break;
      }
    }
    for (const link of document.querySelectorAll("[data-about-link], [data-back-to-calendar]")) {
      if (new URL(link.href).searchParams.get("lang") !== document.documentElement.lang) errors.push(link.href);
    }
    return errors;
  }, source.messages);
  assert.deepEqual(mismatches, [], source.code + " DOM translation bindings on " + page.url());
}

const outputError = ".reverse-output > .form-error";

async function checkReverseErrors(page, source) {
  await page.waitForSelector("#reverse-basic-solve", { timeout: TIMEOUT_MS });
  const errors = await page.evaluate(() => {
    const editor = document.querySelector('[data-reverse-editor="basic-pastafari"]');
    const solve = document.querySelector("#reverse-basic-solve");
    const messages = [];
    const check = () => {
      solve.click();
      messages.push(document.querySelector(".reverse-output > .form-error").textContent);
    };
    editor.querySelector('[name="year"]').value = "";
    check();
    editor.querySelector('[name="year"]').value = "5000";
    editor.querySelector('[name="dayInMonth"]').value = "1";
    editor.querySelector('[name="dayInCutlet"]').value = "1";
    for (const [index, limit] of document.querySelector(".reverse-limit-grid").querySelectorAll("input").entries()) {
      // The scan limit accepts bigint. The other two limits require safe integers.
      for (const value of index === 1 ? ["0"] : ["0", "9007199254740992"]) {
        limit.value = value;
        check();
      }
      limit.value = "";
    }
    return messages;
  });
  const expected = [source.messages["reverse.error.pastafari"]];
  for (const key of ["maxSolutions", "maxScanned", "timeout"]) {
    const field = source.messages["reverse.options." + key];
    expected.push(translate(source, "reverse.error.limitPositive", { field }));
    if (key !== "maxScanned") expected.push(translate(source, "reverse.error.limitSafeInteger", { field }));
  }
  assert.deepEqual(errors, expected, source.code + " date and limit validation");
  await page.selectOption("#reverse-basic-calculation-mode", "absolute");
  await page.locator(".reverse-calculation-body .reverse-date-fields input[required]").first().fill("");
  await page.locator("#reverse-basic-solve").click();
  assert.equal(await page.locator(outputError).innerText(), source.messages["reverse.error.absoluteDateField"], source.code);
  const inlineError = page.locator(".reverse-calculation-body .reverse-absolute-editor .form-error");
  assert.equal(await inlineError.innerText(), source.messages["reverse.error.absoluteDateField"], source.code);
}

async function checkAbout(page, baseUrl, metadata, source) {
  const article = resolveArticleLocale(metadata.code);
  await page.goto(baseUrl + "about/?lang=" + metadata.code, { waitUntil: "domcontentloaded", timeout: TIMEOUT_MS });
  await waitForLocale(page, metadata);
  await page.waitForSelector('#article-content[aria-busy="false"]', { state: "attached", timeout: TIMEOUT_MS });
  await checkBindings(page, source);
  assert.equal(await page.locator("#article-content").getAttribute("lang"), article.code, metadata.code);
  assert.equal(await page.locator("#article-content").getAttribute("dir"), article.dir, metadata.code);
  assert.equal(await page.locator("#about-language-notice").isVisible(), article.code !== metadata.code, metadata.code);
  assert.equal(await page.locator("#about-load-error").isVisible(), false, metadata.code);
}

async function checkLayout(page, code) {
  for (const [width, height] of [[390, 844], [1440, 1000]]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    assert(overflow <= 1, code + " horizontal overflow at " + width + "px on " + page.url() + " by " + overflow + "px");
  }
}

const server = await startServer();
const browser = await chromium.launch({ headless: true });
try {
  for (const metadata of LOCALES) {
    const { code, dir, support } = metadata;
    const source = await metadata.loader().then((module) => module.default);
    const context = await browser.newContext({ serviceWorkers: "block", locale: "en-US" });
    const page = await context.newPage();
    const pageErrors = [];
    const localeRequests = new Set();
    page.on("pageerror", (error) => pageErrors.push(String(error)));
    page.on("request", (request) => {
      const filename = localeFilename(request.url());
      if (filename) localeRequests.add(filename);
    });
    await openLocale(page, server.baseUrl, metadata);
    await page.waitForSelector("#calendar-grid .day-card", { timeout: TIMEOUT_MS });
    const probe = await page.evaluate(async (code) => {
      const i18n = await import("./i18n/registry.js?v=21-locales");
      const locale = await i18n.loadLocale(code);
      return {
        support: i18n.getLocale(code).support,
        message: i18n.translate(locale, "calendar.today"),
        cutlet: i18n.calendarLabel(locale, "cutlet", 0),
        runtimeNotice: i18n.translate(locale, "location.useDevice"),
        bodyHasUndefined: document.body.innerText.includes("undefined"),
      };
    }, code);
    assert.equal(probe.support, support);
    assert.equal(probe.bodyHasUndefined, false, code);
    for (const value of [probe.message, probe.cutlet, probe.runtimeNotice]) assert(value?.trim(), code);
    if (code === "ky") {
      assert.equal(probe.message, "Бүгүнкү күнгө кайтуу");
      assert.equal(probe.cutlet, "Коло");
      assert.equal(probe.runtimeNotice, "Түзмөктүн жайгашкан жерин колдонуу");
    }
    if (support === "complete") {
      await checkBindings(page, source);
      await checkLayout(page, code);
      await checkReverseErrors(page, source);
      await checkAbout(page, server.baseUrl, metadata, source);
      await checkLayout(page, code);
    }
    assert.deepEqual(pageErrors, [], code);
    const expected = support === "complete" ? [code + ".js"] : [code + ".js", "en.js"];
    assert.deepEqual([...localeRequests].sort(), expected.sort(), code + " locale modules");
    await context.close();
    console.log("[PASS] " + code + " " + support + " " + dir + " locale loading and UI");
  }

  // Exercise a real LTR/RTL transition while validation feedback is visible.
  const page = await browser.newPage({ serviceWorkers: "block" });
  await openLocale(page, server.baseUrl, getLocale("af"));
  await checkReverseErrors(page, await loadLocale("af"));
  await page.selectOption("#language-selector", "he");
  await waitForLocale(page, getLocale("he"));
  const hebrewDateError = (await loadLocale("he")).messages["reverse.error.absoluteDateField"];
  assert.equal(await page.locator(outputError).innerText(), hebrewDateError);
  assert.equal(await page.locator(".reverse-calculation-body .reverse-absolute-editor .form-error").innerText(), hebrewDateError);
  await page.selectOption("#reverse-basic-calculation-mode", "active");
  await page.locator(".reverse-limits").first().locator("summary").click();
  await page.locator(".reverse-limit-grid input").first().fill("0");
  await page.locator("#reverse-basic-solve").click();
  for (const code of ["ar", "he", "ky", "en"]) {
    await page.selectOption("#language-selector", code);
    await waitForLocale(page, getLocale(code));
    const source = await loadLocale(code);
    await checkBindings(page, source);
    assert.equal(await page.locator("#reverse-basic-tab").innerText(), source.messages["reverse.mode.basic"]);
    assert.equal(await page.locator("#reverse-advanced-tab").innerText(), source.messages["reverse.mode.advanced"]);
    assert.equal(await page.locator(outputError).innerText(), translate(source, "reverse.error.limitPositive", {
      field: source.messages["reverse.options.maxSolutions"],
    }), code);
  }
  await page.selectOption("#reverse-basic-calculation-mode", "pastafari");
  await page.selectOption("#language-selector", "fr");
  await waitForLocale(page, getLocale("fr"));
  await checkBindings(page, await loadLocale("fr"));
  // Deliberately unavailable article: the page must display its own translated error.
  await page.route("**/about/content/fr.html*", (route) => route.fulfill({ status: 503, body: "" }));
  await page.goto(server.baseUrl + "about/?lang=fr");
  await page.waitForSelector("#about-load-error", { timeout: TIMEOUT_MS });
  assert.equal(await page.locator("#about-load-error").innerText(), (await loadLocale("fr")).messages["about.loadError"]);
  console.log("[PASS] All locales, selector transitions and article failure");
} finally {
  await browser.close();
  await server.close();
}
