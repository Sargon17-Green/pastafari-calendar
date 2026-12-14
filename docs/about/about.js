"use strict";

import {
  loadLocale,
  translate,
} from "../i18n/registry.js?v=22-articles";
import {
  applyDocumentLocale,
  persistLanguage,
  populateLanguageSelector,
  resolveBrowserLocale,
  urlWithLanguage,
} from "../i18n/runtime.js?v=22-articles";
import {
  resolveArticleLocale,
} from "./content/registry.js?v=20261214-reader";
import { synchronizeCanonicalNameSummaries } from "./canonical-names.js?v=20261214-names";

const elements = Object.fromEntries(
  [...document.querySelectorAll("[id]")].map((element) => [element.id, element]),
);

let activeLocale = await loadLocale(resolveBrowserLocale().locale.code);
let activeArticleCode = null;
// Back/Forward can supersede a language change while a module or an article
// is still loading. Only the latest navigation may change the page.
let navigation = 0;

function t(key, values = {}) {
  return translate(activeLocale, key, values);
}

function syncCalendarLinks() {
  for (const link of document.querySelectorAll("[data-back-to-calendar]")) {
    link.href = urlWithLanguage(new URL("../", location.href), activeLocale.code);
  }
}

function applyActiveLocale() {
  applyDocumentLocale(activeLocale);
  populateLanguageSelector(elements["language-selector"], activeLocale.code);
  syncCalendarLinks();
}

async function loadArticleForLocale(localeCode, request = navigation) {
  const articleLocale = resolveArticleLocale(localeCode);
  // Keep a requested translation intact while allowing browser translation of fallback prose.
  const exact = articleLocale.code === activeLocale.code;
  elements["article-content"].translate = !exact;
  elements["article-content"].classList.toggle("notranslate", exact);
  if (articleLocale.code === activeArticleCode && elements["article-content"].childElementCount > 0) {
    synchronizeCanonicalNameSummaries(elements["article-content"], activeLocale);
    updateLanguageNotice(articleLocale.code);
    buildTableOfContents();
    elements["article-content"].setAttribute("aria-busy", "false");
    elements["about-load-error"].hidden = true;
    focusHashTarget();
    return;
  }

  elements["article-content"].setAttribute("aria-busy", "true");
  elements["about-load-error"].hidden = true;

  try {
    const url = new URL(articleLocale.asset, import.meta.url);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const html = await response.text();
    if (request !== navigation) return;
    elements["article-content"].innerHTML = html;
    elements["article-content"].lang = articleLocale.code;
    elements["article-content"].dir = articleLocale.dir;
    synchronizeCanonicalNameSummaries(elements["article-content"], activeLocale);
    activeArticleCode = articleLocale.code;
    updateLanguageNotice(articleLocale.code);
    buildTableOfContents();
    focusHashTarget();
  } catch (error) {
    if (request !== navigation) return;
    activeArticleCode = null;
    console.error(error);
    elements["article-content"].replaceChildren();
    elements["about-load-error"].hidden = false;
    elements["about-load-error"].textContent = t("about.loadError");
    elements["about-toc-list"].replaceChildren();
  } finally {
    if (request === navigation) elements["article-content"].setAttribute("aria-busy", "false");
  }
}

function updateLanguageNotice(articleCode) {
  elements["about-language-notice"].hidden = articleCode === activeLocale.code;
}

function sectionHeading(section) {
  return section.querySelector(":scope > h2, :scope > h3");
}

function buildTableOfContents() {
  const list = elements["about-toc-list"];
  list.replaceChildren();

  const sections = [
    ...elements["article-content"].querySelectorAll("[data-toc-section][id]"),
    elements["site-usage"],
  ];

  for (const section of sections) {
    const heading = sectionHeading(section);
    if (!heading) continue;
    const item = document.createElement("li");
    item.className = `about-toc-level-${section.dataset.tocLevel === "3" ? "3" : "2"}`;
    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.textContent = heading.textContent.trim();
    if (elements["article-content"].contains(section)) {
      link.lang = elements["article-content"].lang;
      link.dir = elements["article-content"].dir;
    }
    item.append(link);
    list.append(item);
  }
}

function focusHashTarget() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const target = document.getElementById(id);
  if (!target) return;
  if (id === "site-usage") elements["site-usage-details"].open = true;
  const containingDetails = target.closest("details");
  if (containingDetails) containingDetails.open = true;
  target.scrollIntoView({ block: "start" });
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

function initializeResponsiveDisclosures() {
  if (matchMedia("(max-width: 860px)").matches) elements["about-toc"].open = false;
}

async function chooseLanguage(code, pushHistory) {
  const request = ++navigation;
  const select = elements["language-selector"];
  select.disabled = true;
  try {
    const locale = await loadLocale(code);
    if (request !== navigation) return;
    if (pushHistory) {
      persistLanguage(locale.code);
      history.pushState({ pastafariAbout: true }, "", urlWithLanguage(location.href, locale.code));
    }
    activeLocale = locale;
    applyActiveLocale();
    await loadArticleForLocale(locale.code, request);
  } catch (error) {
    if (request !== navigation) return;
    console.error(error);
    populateLanguageSelector(select, activeLocale.code);
  } finally {
    if (request === navigation) select.disabled = false;
  }
}

initializeResponsiveDisclosures();
applyActiveLocale();
await loadArticleForLocale(activeLocale.code);

elements["language-selector"].addEventListener("change", (event) => {
  void chooseLanguage(event.currentTarget.value, true);
});

addEventListener("popstate", () => {
  void chooseLanguage(resolveBrowserLocale().locale.code, false);
});

addEventListener("hashchange", focusHashTarget);

if ("serviceWorker" in navigator) {
  const registerServiceWorker = () => navigator.serviceWorker.register("../sw.js").catch(() => {});
  if (document.readyState === "complete") registerServiceWorker();
  else addEventListener("load", registerServiceWorker, { once: true });
}
