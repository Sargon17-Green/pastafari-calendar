"use strict";

import { getLocale } from "../../i18n/registry.js?v=22-articles";

export const ARTICLE_FALLBACK_LOCALE = "he";

// These pairs share the same article layout, including all 21 appendix notes.
export const ANNOTATED_TRANSLATIONS = Object.freeze(
  "fa fi fil fo fy gl gu ha hi hr ht hu id is it ja jv lb mk ms nb nl nn pt ro ru sk sr sv tr uk ur vi zh".split(" "),
);

export const ARTICLE_LOCALES = Object.freeze({
  he: Object.freeze({
    code: "he",
    dir: "rtl",
    asset: "./content/he.html?v=20261214-reader",
  }),
  en: Object.freeze({
    code: "en",
    dir: "ltr",
    asset: "./content/en.html?v=20261214-reader",
  }),
  af: Object.freeze({
    code: "af",
    dir: "ltr",
    asset: "./content/af.html?v=20261214-reader",
  }),
  ar: Object.freeze({
    code: "ar",
    dir: "rtl",
    asset: "./content/ar.html?v=20261214-reader",
  }),
  az: Object.freeze({
    code: "az",
    dir: "ltr",
    asset: "./content/az.html?v=20261214-reader",
  }),
  be: Object.freeze({
    code: "be",
    dir: "ltr",
    asset: "./content/be.html?v=20261214-reader",
  }),
  bg: Object.freeze({
    code: "bg",
    dir: "ltr",
    asset: "./content/bg.html?v=20261214-reader",
  }),
  bn: Object.freeze({
    code: "bn",
    dir: "ltr",
    asset: "./content/bn.html?v=20261214-reader",
  }),
  bs: Object.freeze({
    code: "bs",
    dir: "ltr",
    asset: "./content/bs.html?v=20261214-reader",
  }),
  ca: Object.freeze({
    code: "ca",
    dir: "ltr",
    asset: "./content/ca.html?v=20261214-reader",
  }),
  cs: Object.freeze({
    code: "cs",
    dir: "ltr",
    asset: "./content/cs.html?v=20261214-reader",
  }),
  da: Object.freeze({
    code: "da",
    dir: "ltr",
    asset: "./content/da.html?v=20261214-reader",
  }),
  de: Object.freeze({
    code: "de",
    dir: "ltr",
    asset: "./content/de.html?v=20261214-reader",
  }),
  el: Object.freeze({
    code: "el",
    dir: "ltr",
    asset: "./content/el.html?v=20261214-reader",
  }),
  eo: Object.freeze({
    code: "eo",
    dir: "ltr",
    asset: "./content/eo.html?v=20261214-reader",
  }),
  es: Object.freeze({
    code: "es",
    dir: "ltr",
    asset: "./content/es.html?v=20261214-reader",
  }),
  et: Object.freeze({
    code: "et",
    dir: "ltr",
    asset: "./content/et.html?v=20261214-reader",
  }),
  fr: Object.freeze({
    code: "fr",
    dir: "ltr",
    asset: "./content/fr.html?v=20261214-reader",
  }),
  ...Object.fromEntries(ANNOTATED_TRANSLATIONS.map((code) => [
    code, Object.freeze({
      code,
      dir: getLocale(code).dir,
      asset: `./content/${code}.html?v=20261214-reader`,
    }),
  ])),
});

export function resolveArticleLocale(code) {
  return ARTICLE_LOCALES[Object.hasOwn(ARTICLE_LOCALES, code) ? code : ARTICLE_FALLBACK_LOCALE];
}
