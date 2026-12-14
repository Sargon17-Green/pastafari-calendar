"use strict";

import { LOCALES } from "../../i18n/registry.js?v=22-articles";

export const ARTICLE_FALLBACK_LOCALE = "he";
const readers = LOCALES.filter(({ code }) => !["ka", "kk", "ky", "mr", "ne", "pa", "ta", "te", "th", "yo", "zu"].includes(code));
export const ARTICLE_LOCALES = Object.freeze(Object.fromEntries(
  readers.map(({ code, dir }) => [code, Object.freeze({
    code,
    dir,
    asset: `./content/${code}.html?v=20261214-reader`,
    monster: `./monster/${code === "he" ? "index" : code}.html?v=20261214-reader`,
  })]),
));

export function resolveArticleLocale(code) {
  return ARTICLE_LOCALES[Object.hasOwn(ARTICLE_LOCALES, code) ? code : ARTICLE_FALLBACK_LOCALE];
}
