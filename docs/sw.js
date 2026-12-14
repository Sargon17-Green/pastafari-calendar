"use strict";

const VERSION = "pastafari-static-pwa-reader-20261214";
const CORE_CACHE = `${VERSION}-core`;
const RUNTIME_CACHE = "pastafari-runtime-assets";
const CACHE_PREFIX = "pastafari-static-";

// Core application shell. English is the only locale resource installed eagerly,
// because it is the runtime fallback when no supported preference is selected.
const CORE_ASSETS = [
  "./index.html",
  "./about/index.html",
  "./about/about.js?v=20261214-reader",
  "./about/canonical-names.js?v=20261214-names",
  "./about/content/registry.js?v=20261214-reader",
  "./about/content/he.html?v=20261214-reader",
  "./styles.css?v=17-article-reflow",
  "./app.js?v=26-articles",
  "./reverse-ui.js?v=22-articles",
  "./reverse-search-controller.js",
  "./calendar-input-conventions.js?v=9-calendar-input-conventions",
  "./calendar-converters.js?v=9-canonical-names",
  "./chinese-calendrica-detour.js",
  "./observer-location.js?v=10-venus-day-boundary",
  "./venus-day-boundary.js?v=10-venus-day-boundary",
  "./engine/pastafari-diagnostics.js",
  "./engine/pastafari-calendar-fast.js",
  // The forward Worker uses a revisioned URL so an older controlling Service
  // Worker cannot satisfy a new Worker with stale engine bytes. Keep the
  // unrevisioned entry above for reverse/constraints imports and offline use.
  "./engine/pastafari-calendar-fast.js?v=10-worker-recovery",
  "./engine/pastafari-fast-worker.js?v=10-worker-recovery",
  "./engine/pastafari-constraints-client.js",
  "./engine/pastafari-constraints.js",
  "./engine/pastafari-reverse-worker.js",
  "./i18n/calendar-identifiers.js?v=9-canonical-names",
  "./i18n/registry.js?v=22-articles",
  "./i18n/runtime.js?v=22-articles",
  "./i18n/locales/en.js?v=22-articles"
];

const OPTIONAL_ASSETS = Object.freeze([
  "./manifest.webmanifest?v=11-locales",
  "./icons/icon.svg?v=9-canonical-names",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./about/monster/index.html?v=20261214-reader",
  "./about/content/en.html?v=20261214-reader",
  "./about/monster/en.html?v=20261214-reader",
  "./about/content/af.html?v=20261214-reader",
  "./about/monster/af.html?v=20261214-reader",
  "./about/content/ar.html?v=20261214-reader",
  "./about/monster/ar.html?v=20261214-reader",
  "./about/content/az.html?v=20261214-reader",
  "./about/monster/az.html?v=20261214-reader",
  "./about/content/be.html?v=20261214-reader",
  "./about/monster/be.html?v=20261214-reader",
  "./about/content/bg.html?v=20261214-reader",
  "./about/monster/bg.html?v=20261214-reader",
  "./about/content/bn.html?v=20261214-reader",
  "./about/monster/bn.html?v=20261214-reader",
  "./about/content/bs.html?v=20261214-reader",
  "./about/monster/bs.html?v=20261214-reader",
  "./about/content/ca.html?v=20261214-reader",
  "./about/monster/ca.html?v=20261214-reader",
  "./about/content/cs.html?v=20261214-reader",
  "./about/monster/cs.html?v=20261214-reader",
  "./about/content/da.html?v=20261214-reader",
  "./about/monster/da.html?v=20261214-reader",
  "./about/content/de.html?v=20261214-reader",
  "./about/monster/de.html?v=20261214-reader",
  "./about/content/el.html?v=20261214-reader",
  "./about/monster/el.html?v=20261214-reader",
  "./about/content/eo.html?v=20261214-reader",
  "./about/monster/eo.html?v=20261214-reader",
  "./about/content/es.html?v=20261214-reader",
  "./about/monster/es.html?v=20261214-reader",
  "./about/content/et.html?v=20261214-reader",
  "./about/monster/et.html?v=20261214-reader",
  "./about/content/fa.html?v=20261214-reader",
  "./about/monster/fa.html?v=20261214-reader",
  "./about/content/fi.html?v=20261214-reader",
  "./about/monster/fi.html?v=20261214-reader",
  "./about/content/fil.html?v=20261214-reader",
  "./about/monster/fil.html?v=20261214-reader",
  "./about/content/fo.html?v=20261214-reader",
  "./about/monster/fo.html?v=20261214-reader",
  "./about/content/fr.html?v=20261214-reader",
  "./about/monster/fr.html?v=20261214-reader",
  "./about/content/fy.html?v=20261214-reader",
  "./about/monster/fy.html?v=20261214-reader",
  "./about/content/gl.html?v=20261214-reader",
  "./about/monster/gl.html?v=20261214-reader",
  "./about/content/gu.html?v=20261214-reader",
  "./about/monster/gu.html?v=20261214-reader",
  "./about/content/ha.html?v=20261214-reader",
  "./about/monster/ha.html?v=20261214-reader",
  "./about/content/hi.html?v=20261214-reader",
  "./about/monster/hi.html?v=20261214-reader",
  "./about/content/hr.html?v=20261214-reader",
  "./about/monster/hr.html?v=20261214-reader",
  "./about/content/ht.html?v=20261214-reader",
  "./about/monster/ht.html?v=20261214-reader",
  "./about/content/hu.html?v=20261214-reader",
  "./about/monster/hu.html?v=20261214-reader",
  "./about/content/hy.html?v=20261214-reader",
  "./about/monster/hy.html?v=20261214-reader",
  "./about/content/id.html?v=20261214-reader",
  "./about/monster/id.html?v=20261214-reader",
  "./about/content/is.html?v=20261214-reader",
  "./about/monster/is.html?v=20261214-reader",
  "./about/content/it.html?v=20261214-reader",
  "./about/monster/it.html?v=20261214-reader",
  "./about/content/ja.html?v=20261214-reader",
  "./about/monster/ja.html?v=20261214-reader",
  "./about/content/jv.html?v=20261214-reader",
  "./about/monster/jv.html?v=20261214-reader",
  "./about/content/ko.html?v=20261214-reader",
  "./about/monster/ko.html?v=20261214-reader",
  "./about/content/lb.html?v=20261214-reader",
  "./about/monster/lb.html?v=20261214-reader",
  "./about/content/lt.html?v=20261214-reader",
  "./about/monster/lt.html?v=20261214-reader",
  "./about/content/lv.html?v=20261214-reader",
  "./about/monster/lv.html?v=20261214-reader",
  "./about/content/mk.html?v=20261214-reader",
  "./about/monster/mk.html?v=20261214-reader",
  "./about/content/ms.html?v=20261214-reader",
  "./about/monster/ms.html?v=20261214-reader",
  "./about/content/nb.html?v=20261214-reader",
  "./about/monster/nb.html?v=20261214-reader",
  "./about/content/nl.html?v=20261214-reader",
  "./about/monster/nl.html?v=20261214-reader",
  "./about/content/nn.html?v=20261214-reader",
  "./about/monster/nn.html?v=20261214-reader",
  "./about/content/pl.html?v=20261214-reader",
  "./about/monster/pl.html?v=20261214-reader",
  "./about/content/pt.html?v=20261214-reader",
  "./about/monster/pt.html?v=20261214-reader",
  "./about/content/ro.html?v=20261214-reader",
  "./about/monster/ro.html?v=20261214-reader",
  "./about/content/ru.html?v=20261214-reader",
  "./about/monster/ru.html?v=20261214-reader",
  "./about/content/sk.html?v=20261214-reader",
  "./about/monster/sk.html?v=20261214-reader",
  "./about/content/sl.html?v=20261214-reader",
  "./about/monster/sl.html?v=20261214-reader",
  "./about/content/so.html?v=20261214-reader",
  "./about/monster/so.html?v=20261214-reader",
  "./about/content/sq.html?v=20261214-reader",
  "./about/monster/sq.html?v=20261214-reader",
  "./about/content/sr.html?v=20261214-reader",
  "./about/monster/sr.html?v=20261214-reader",
  "./about/content/sv.html?v=20261214-reader",
  "./about/monster/sv.html?v=20261214-reader",
  "./about/content/sw.html?v=20261214-reader",
  "./about/monster/sw.html?v=20261214-reader",
  "./about/content/tr.html?v=20261214-reader",
  "./about/monster/tr.html?v=20261214-reader",
  "./about/content/uk.html?v=20261214-reader",
  "./about/monster/uk.html?v=20261214-reader",
  "./about/content/ur.html?v=20261214-reader",
  "./about/monster/ur.html?v=20261214-reader",
  "./about/content/uz.html?v=20261214-reader",
  "./about/monster/uz.html?v=20261214-reader",
  "./about/content/vi.html?v=20261214-reader",
  "./about/monster/vi.html?v=20261214-reader",
  "./about/content/zh.html?v=20261214-reader",
  "./about/monster/zh.html?v=20261214-reader",
]);
const OPTIONAL_LOCALE_PATH = /^\/i18n\/locales\/[A-Za-z0-9-]+\.js$/;
const SCOPE_URL = new URL(self.registration.scope);
const scoped = (path) => new URL(path, SCOPE_URL).href;
const ENGLISH_LOCALE_ASSET = CORE_ASSETS.find((path) => path.startsWith("./i18n/locales/en.js?"));
if (!ENGLISH_LOCALE_ASSET) throw new Error("English fallback locale is missing from CORE_ASSETS.");
const LOCALE_REVISION_SEARCH = new URL(scoped(ENGLISH_LOCALE_ASSET)).search;

// Core cache entries intentionally use private synthetic keys rather than the
// public request URLs. This prevents an older active Service Worker that uses
// global caches.match() from seeing a partially populated cache while a new
// version is still installing.
const CORE_ENTRIES = Object.freeze(CORE_ASSETS.map((path, index) => Object.freeze({
  path,
  url: scoped(path),
  cacheKey: scoped(`./__pwa_core__/${index}`),
})));
const CORE_BY_URL = new Map(CORE_ENTRIES.map((entry) => [entry.url, entry]));
const CORE_COMPLETE_KEY = scoped("./__pwa_core__/complete");
const OPTIONAL_BY_URL = new Map(OPTIONAL_ASSETS.map((path) => [scoped(path), path]));

function scopeRelativePath(url) {
  if (url.origin !== SCOPE_URL.origin || !url.pathname.startsWith(SCOPE_URL.pathname)) return null;
  return `/${url.pathname.slice(SCOPE_URL.pathname.length)}`;
}

function expectedContentType(pathname) {
  if (pathname.endsWith(".html")) return /^(?:text\/html|application\/xhtml\+xml)$/i;
  if (pathname.endsWith(".css")) return /^text\/css$/i;
  if (pathname.endsWith(".js")) return /^(?:text|application)\/(?:java|ecma)script$/i;
  if (pathname.endsWith(".webmanifest")) return /^(?:application\/(?:manifest\+json|json)|text\/json)$/i;
  if (pathname.endsWith(".svg")) return /^image\/svg\+xml$/i;
  if (pathname.endsWith(".png")) return /^image\/png$/i;
  return null;
}

function validateAssetResponse(response, expectedUrl, label) {
  if (!response || !response.ok) {
    throw new Error(`Failed to cache ${label}: HTTP ${response?.status ?? "no response"}`);
  }
  if (response.type === "opaque") throw new Error(`Refusing opaque response for ${label}.`);
  if (response.redirected) throw new Error(`Refusing redirected response for ${label}.`);

  const finalUrl = new URL(response.url);
  if (finalUrl.origin !== SCOPE_URL.origin || finalUrl.href !== expectedUrl) {
    throw new Error(`Unexpected response URL for ${label}: ${response.url}`);
  }

  const expectedType = expectedContentType(finalUrl.pathname);
  if (expectedType) {
    const contentType = response.headers.get("content-type")?.split(";", 1)[0].trim() ?? "";
    if (!expectedType.test(contentType)) {
      throw new Error(`Unexpected Content-Type for ${label}: ${contentType || "missing"}`);
    }
  }
  return response;
}

function isOptionalLocaleRequest(url) {
  const relativePath = scopeRelativePath(url);
  return relativePath !== null
    && OPTIONAL_LOCALE_PATH.test(relativePath)
    && url.search === LOCALE_REVISION_SEARCH;
}

async function coreResponse(entry, request = null) {
  const cache = await caches.open(CORE_CACHE);
  const cached = await cache.match(entry.cacheKey);
  if (cached) return cached;

  const networkRequest = request ?? new Request(entry.url, { cache: "reload" });
  const response = await fetch(networkRequest);
  return validateAssetResponse(response, entry.url, entry.path);
}

async function runtimeResponse(request, url, label) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const response = validateAssetResponse(await fetch(request), url.href, label);
    await cache.put(request, response.clone());
    return response;
  } catch (error) {
    console.warn(`Optional asset was not cached: ${url.pathname}`, error);
    throw error;
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    // A complete cache with the same VERSION means sw.js changed without a
    // cache-version bump. Refuse to overwrite a cache that an older active
    // worker may still be serving. An unmarked cache is only failed-install
    // residue and is safe to discard before retrying.
    if ((await caches.keys()).includes(CORE_CACHE)) {
      const existing = await caches.open(CORE_CACHE);
      if (await existing.match(CORE_COMPLETE_KEY)) {
        throw new Error(`Core cache ${CORE_CACHE} already exists; bump VERSION before changing sw.js.`);
      }
      await caches.delete(CORE_CACHE);
    }

    const cache = await caches.open(CORE_CACHE);
    try {
      // Consume each response into CacheStorage as soon as it arrives. Holding
      // every unread response body until all fetches finish can exhaust a
      // browser's per-origin connection pool and leave installation stuck.
      await Promise.all(CORE_ENTRIES.map(async (entry) => {
        const request = new Request(entry.url, { cache: "reload" });
        const response = validateAssetResponse(await fetch(request), entry.url, entry.path);
        await cache.put(entry.cacheKey, response);
      }));
      const missing = [];
      for (const { cacheKey, path } of CORE_ENTRIES) {
        if (!(await cache.match(cacheKey))) missing.push(path);
      }
      if (missing.length > 0) throw new Error(`Core precache verification failed: ${missing.join(", ")}`);
      await cache.put(CORE_COMPLETE_KEY, new Response(VERSION, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      }));
    } catch (error) {
      await caches.delete(CORE_CACHE);
      throw error;
    }

    await self.skipWaiting();
  })());
});

async function migrateCompatibleRuntimeEntries(cacheNames) {
  const runtime = await caches.open(RUNTIME_CACHE);
  for (const cacheName of cacheNames) {
    if (cacheName === CORE_CACHE || cacheName === RUNTIME_CACHE) continue;
    const cache = await caches.open(cacheName);
    for (const request of await cache.keys()) {
      const url = new URL(request.url);
      if (CORE_BY_URL.has(url.href)) continue;
      if (!OPTIONAL_BY_URL.has(url.href) && !isOptionalLocaleRequest(url)) continue;
      const response = await cache.match(request);
      if (!response) continue;
      try {
        validateAssetResponse(response, url.href, url.pathname);
        await runtime.put(request, response);
      } catch (error) {
        console.warn(`Skipping incompatible cached optional asset: ${url.pathname}`, error);
      }
    }
  }
}

async function pruneRuntimeCache() {
  const runtime = await caches.open(RUNTIME_CACHE);
  for (const request of await runtime.keys()) {
    const url = new URL(request.url);
    const currentOptional = OPTIONAL_BY_URL.has(url.href) || isOptionalLocaleRequest(url);
    if (!currentOptional || CORE_BY_URL.has(url.href)) await runtime.delete(request);
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const oldStaticCaches = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CORE_CACHE);

    // The previous implementation stored on-demand locales in its static cache.
    // Preserve only compatible, explicitly runtime-cacheable entries before cleanup.
    await migrateCompatibleRuntimeEntries(oldStaticCaches);
    await pruneRuntimeCache();
    await Promise.all(oldStaticCaches.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

function navigationFallbackEntry(url) {
  const relativePath = scopeRelativePath(url);
  if (relativePath === "/about" || relativePath === "/about/" || relativePath === "/about/index.html") {
    return CORE_BY_URL.get(scoped("./about/index.html"));
  }
  return CORE_BY_URL.get(scoped("./index.html"));
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== SCOPE_URL.origin) return;

  if (event.request.mode === "navigate") {
    const approvedTranslation = OPTIONAL_BY_URL.get(url.href);
    if (approvedTranslation) {
      event.respondWith(runtimeResponse(event.request, url, approvedTranslation));
      return;
    }
    event.respondWith(fetch(event.request).catch(async () => {
      const fallbackEntry = navigationFallbackEntry(url);
      return fallbackEntry
        ? (await coreResponse(fallbackEntry) ?? new Response("", { status: 503 }))
        : new Response("", { status: 503 });
    }));
    return;
  }

  const coreEntry = CORE_BY_URL.get(url.href);
  if (coreEntry) {
    event.respondWith(coreResponse(coreEntry, event.request));
    return;
  }

  const optionalAsset = OPTIONAL_BY_URL.get(url.href);
  if (optionalAsset) {
    event.respondWith(runtimeResponse(event.request, url, optionalAsset));
    return;
  }

  if (isOptionalLocaleRequest(url)) {
    event.respondWith(runtimeResponse(event.request, url, url.pathname));
    return;
  }

  // Other requests remain network-only. In particular, arbitrary same-origin
  // GETs, navigation query variants, failed responses, and third-party assets
  // are never admitted to Cache Storage by this worker.
  event.respondWith(fetch(event.request));
});
