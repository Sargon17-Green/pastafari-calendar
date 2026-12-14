# Reading the proposed About translations

These are unpublished translations for [issue 33](https://github.com/Sargon17-Green/pastafari-calendar/issues/33). Each directory contains a complete article fragment and its matching standalone Monster page. Only the local preview server mounts these files at their intended URLs. The deployed site continues to resolve missing articles to Hebrew with a localized notice.

The source is the Hebrew [calendar article](https://github.com/Sargon17-Green/pastafari-calendar/blob/c2dbf4f3b125df32c1570590fd1b4493873d9803/docs/about/content/he.html) and [Monster page](https://github.com/Sargon17-Green/pastafari-calendar/blob/c2dbf4f3b125df32c1570590fd1b4493873d9803/docs/about/monster/index.html). The latter includes the 21 editorial responses in the penguin appendix. Translations were made directly from Hebrew with AI assistance. All candidates remain open for independent language review and human accessibility testing.

## Review

From a checkout with the project dependencies installed, run `npm run preview:about` and open one of the printed local URLs. Select the language, review the 64 name explanations in order and follow the link to the Monster page. Expand the last section to read the 13 subsections and the numbered editorial responses. Stop the server with Ctrl+C.

Run `node --test test/about-translations.test.js` for source structure and labels. With Playwright Chromium installed, `npm run test:about-candidates` also tests real keyboard input, accessible names, three viewport widths, language switching and offline reuse after an online visit. The preview adds draft routes to a loopback copy of the registry and service worker in memory. These tests do not establish semantic equivalence, human proofreading or screen reader acceptance.

For each language, check that 5,778 is the maximum year length and 5,781 counts possible pairs. The fractional tolerances apply only to names. Check the capacity and time conditions under the spleen entry, the distinction between a calculation day and the requested day, and the difference between admitting new staff and hiring them in the human resources section of the appendix.

## Catalogue provenance

The display labels come from the website's locale resources in the stable order of `docs/i18n/calendar-identifiers.js`. The separate implementation branches below provide comparison material. Each referenced source was verified against its branch's `CANONICAL_NAMES_LOCK.sha256`. Values below count label differences among 64 positions after case folding and NFC normalization. A difference may be a synonym, a spelling choice or a substantive discrepancy.

| Language | Implementation catalogue | Different display strings |
| --- | --- | ---: |
| fil | [PowerShell+Tagalog](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/d2f3cf5cdfb31264672e0c0164e1f8514a5d5890/src/SourceLanguageCatalog.ps1) | 15 |
| gl | [Prolog+Galego](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/ce0367750da8d18070747d42fc18e6cfea4e7b6e/src/source_language_catalog.pl) | 6 |
| it | [Scala+Italiano](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/c3473080a8f5480ba3a408afdc5ea59a1532cbe8/src/main/scala/pastafari/catalog/SourceLanguageCatalog.scala) | 6 |

At cutlet 8 the Galician implementation says *cana de azucre* (sugar cane). The Hebrew explanation concerns papyrus. The website's *Papiro* and the translated explanation preserve that meaning. No corresponding branch catalogue was identified for Finnish, Faroese or West Frisian in the branch search. No implementation catalogue has been edited.

The separate [Persian candidate](https://github.com/Sargon17-Green/pastafari-calendar/pull/41) remains under [its own review](https://github.com/Sargon17-Green/pastafari-calendar/issues/42). Its version of the final month name agrees with its own UI change to `ماسه`. Copying only its HTML onto the current main branch would reintroduce a mismatch with `شن`. In [the open wording review](https://github.com/Sargon17-Green/pastafari-calendar/issues/46), the Hebrew note D14 repeats M35's reception of new staff. A suggested rendering for independent review is `پذیرش کارکنان تازه` in place of `استخدام`, which means hiring. The Persian files and review decisions remain unchanged.
