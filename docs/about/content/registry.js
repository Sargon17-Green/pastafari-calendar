"use strict";

import { getLocale } from "../../i18n/registry.js?v=22-articles";

export const ARTICLE_FALLBACK_LOCALE = "he";

// These pairs share the same article layout, including all 21 appendix notes.
export const ANNOTATED_TRANSLATIONS = Object.freeze(
  "fa fi fil fo fy gl gu ha hi hr ht hu id is it pt sr".split(" "),
);

export const ARTICLE_LOCALES = Object.freeze({
  he: Object.freeze({
    code: "he",
    dir: "rtl",
    asset: "./content/he.html?v=4-about-polish",
  }),
  en: Object.freeze({
    code: "en",
    dir: "ltr",
    asset: "./content/en.html?v=20261009-approved12",
  }),
  af: Object.freeze({
    code: "af",
    dir: "ltr",
    asset: "./content/af.html?v=20261009-approved12",
  }),
  ar: Object.freeze({
    code: "ar",
    dir: "rtl",
    asset: "./content/ar.html?v=20261009-approved12",
  }),
  az: Object.freeze({
    code: "az",
    dir: "ltr",
    asset: "./content/az.html?v=20261009-approved12",
  }),
  be: Object.freeze({
    code: "be",
    dir: "ltr",
    asset: "./content/be.html?v=20261009-approved12",
  }),
  bg: Object.freeze({
    code: "bg",
    dir: "ltr",
    asset: "./content/bg.html?v=20261009-approved12",
  }),
  bn: Object.freeze({
    code: "bn",
    dir: "ltr",
    asset: "./content/bn.html?v=20261009-approved12",
  }),
  bs: Object.freeze({
    code: "bs",
    dir: "ltr",
    asset: "./content/bs.html?v=20261009-approved12",
  }),
  ca: Object.freeze({
    code: "ca",
    dir: "ltr",
    asset: "./content/ca.html?v=20261009-approved12",
  }),
  cs: Object.freeze({
    code: "cs",
    dir: "ltr",
    asset: "./content/cs.html?v=20261009-approved12",
  }),
  da: Object.freeze({
    code: "da",
    dir: "ltr",
    asset: "./content/da.html?v=20261009-approved12",
  }),
  de: Object.freeze({
    code: "de",
    dir: "ltr",
    asset: "./content/de.html?v=20261009-approved12",
  }),
  el: Object.freeze({
    code: "el",
    dir: "ltr",
    asset: "./content/el.html?v=20261009-approved13",
  }),
  eo: Object.freeze({
    code: "eo",
    dir: "ltr",
    asset: "./content/eo.html?v=20261010-approved14",
  }),
  es: Object.freeze({
    code: "es",
    dir: "ltr",
    asset: "./content/es.html?v=20261010-approved15",
  }),
  et: Object.freeze({
    code: "et",
    dir: "ltr",
    asset: "./content/et.html?v=20261010-approved16",
  }),
  fr: Object.freeze({
    code: "fr",
    dir: "ltr",
    asset: "./content/fr.html?v=20261114-fr17",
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
