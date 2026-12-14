# Multilingual About verification

[Issue 33](https://github.com/Sargon17-Green/pastafari-calendar/issues/33) tracks the calendar explanation and the Monster companion. Interface coverage and article coverage are separate. The public registry, website locale list and offline asset list are checked together.

## Acceptance

The owner removed mandatory human approval on 14 December 2026. This applies to the Persian candidate as well. The translations have AI-assisted linguistic review and automated QA. No native-speaker sign-off, manual screen-reader review or WCAG certification is claimed.

The translation sources are the Hebrew [calendar article](https://github.com/Sargon17-Green/pastafari-calendar/blob/c2dbf4f3b125df32c1570590fd1b4493873d9803/docs/about/content/he.html) and [Monster page](https://github.com/Sargon17-Green/pastafari-calendar/blob/c2dbf4f3b125df32c1570590fd1b4493873d9803/docs/about/monster/index.html). The latter includes the 21 editorial responses in the penguin appendix. The older 28-section translations were excluded.

New article pairs covered in this change — fa, fi, fil, fo, fy, gl, gu, ha, hi, hr, ht, hu, hy, id, is, it, ja, jv, ko, lb, lt, lv, mk, ms, nb, nl, nn, pl, pt, ro, ru, sk, sl, so, sq, sr, sv, sw, tr, uk, ur, uz, vi, zh.

## Earlier editions

All 17 previously published translations now include 21 individually numbered editorial notes at the corresponding paragraphs. Sixteen received the missing Newton qualification and eggplant aside. Sixteen received the current birthday rule and H1000 research links. French already included the two Monster passages and the notes. English already included the birthday update. The linked birthday research and technical appendix are separate Hebrew publications.

Every edition, including Hebrew, has an individually cacheable Monster page. The application shell remains at 26 core assets. Translated articles and stories are cached on demand. The checks exercise offline return after opening the relevant pages online.

## Persian integration

The two articles were brought forward from [the Persian branch](https://github.com/Sargon17-Green/pastafari-calendar/tree/1b9d1b5e20f7e71a86d71ed4a1e7469a48775b7e/docs/about). The latest interface translations and scripts remain in use. The shared opening now uses the Monster wording on both pages. The final month label is `ماسه` in both the article and the dictionary. In [the wording review](https://github.com/Sargon17-Green/pastafari-calendar/issues/46), D14 repeats M35's reception of new staff. The note uses `پذیرش کارکنانِ تازه` instead of `استخدام`, which means hiring. Numbered notes and the original section anchors are preserved. Review evidence for older snapshots remains historical.

## Reproduce the checks

Run `node --test test/about*.test.js` for the section structure, 17 cutlets and 47 months, links, equations, numeric checks and editorial note positions. Run `npm run test:about-translations` with the project's Playwright Chromium installed to check keyboard input, accessible names, three viewport widths, language switching and offline reuse after an online visit. Run `npm run test:i18n-support` for the combined site tests.

Verify the distinction between 5,778 days per year and 5,781 possible pairs, the purely lexical fractional tolerances and the different endpoint rules for vessel capacity and the time interval in the spleen entry. Numeric tests compare groups of digits per block across punctuation and order differences. Such tests alone cannot establish a correct translation.

## Catalogue provenance

Display labels come from website locale resources in the stable order of `docs/i18n/calendar-identifiers.js`. The implementation branches below provide comparison material. The source files were verified against each branch's `CANONICAL_NAMES_LOCK.sha256`. Counts are label differences among 64 positions after case folding and NFC normalization. A difference may be a synonym, a spelling choice or a substantive discrepancy.

| Language | Implementation catalogue | Different display strings |
| --- | --- | ---: |
| fil | [PowerShell+Tagalog](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/d2f3cf5cdfb31264672e0c0164e1f8514a5d5890/src/SourceLanguageCatalog.ps1) | 15 |
| gl | [Prolog+Galego](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/ce0367750da8d18070747d42fc18e6cfea4e7b6e/src/source_language_catalog.pl) | 6 |
| gu | [Crystal+ગુજરાતી](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/4d9766c6868deab22c6b805ac2826cf89e343a74/src/source_language_catalog.cr) | 13 |
| hr | [Oz+hrvatski](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/8719ca2b3808851a29b2a3dc256d1bfc3acee689/src/SourceLanguageCatalog.oz) | 6 |
| ht | [Lua+Kreyòl-ayisyen](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/02c0489360fcdd7f3060652ef870c2dbaffb2c0d/src/source_language_catalog.lua) | 18 |
| hu | [Nim+Magyar-nyelv](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/3ad62eb244e5cbe3b9d8bf3fbc83afdffb3a230e/src/source_language_catalog.nim) | 4 |
| hy | [D+Հայերեն](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/c30ad3e71e18f32bdb2f7e9687a031597c79723c/source/pastafari/catalog.d) | 11 |
| is | [Elm+íslensku](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/ef7ca83d986c7c722064af2a5b9cbf609d1020f7/src/Pastafari/SourceLanguageCatalog.elm) | 13 |
| it | [Scala+Italiano](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/c3473080a8f5480ba3a408afdc5ea59a1532cbe8/src/main/scala/pastafari/catalog/SourceLanguageCatalog.scala) | 6 |
| ja | [Q#+日本語の初期基盤を構築](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/cd80c4626d63f65e54898bbf8f96f9bbbe37771b/src/SourceLanguageCatalog.qs) | 9 |
| lt | [Racket+Lietuvių-kalba](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/5b7880c256fbda59b151aee3938e795023a149a2/src/source-language-catalog.rkt) | 12 |
| lv | [Common-Lisp+Latviešu-valoda](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/05786c6a3303eafcb4052d211e40ff5556db56ce/src/source-language-catalog.lisp) | 7 |
| ms | [PHP+Bahasa-Melayu](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/fcaf1674d2c4125b6794fd37312f68d11aa2a8dd/src/SourceLanguageCatalog.php) | 10 |
| nb | [Lean+Norsk](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/504e04bf11fda54bee10d699e4217af63403d2ad/PastafariLean/SourceLanguageCatalog.lean) | 5 |
| nl | [Clojure+Nederlands](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/34dfe8d5f7959fdc29a22d798c78b9fec026040d/src/pastafari/source_language_catalog.clj) | 7 |
| nn | [AWK+nynorsk](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/afea28d96a47e795d489d23fce2ff7a414c44bb7/src/source_language_catalog.awk) | 2 |
| pl | [MATLAB+Polski](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/5576092526460e122b389db888190e78f2402266/src/+pastafari/sourceLanguageCatalog.m) | 7 |
| pt | [Object-Pascal+Português](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/d9e5399bf33aa47c57c3fd57eb9e523169e01638/src/SourceLanguageCatalog.pas) | 9 |
| ro | [J+Română](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/7de1522b740991206181e2bb6a6baf3dfd13c945/src/source_language_catalog.ijs) | 7 |
| sr | [Red+српски](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/944269d78153cbb786d1c96a0a60f1b636cbf594/src/source-language-catalog.red) | 64 |
| sv | [Haxe+Svenska](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/bdc59d288da262e2745bd8d81102410dee95574a/src/pastafari/catalog/SourceLanguageCatalog.hx) | 2 |
| tr | [Python+Türkçe](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/0e4e75886dea4f4c7e0b6e39cce79e1d66f046f4/src/pastafari_calendar/source_language_catalog.py) | 8 |
| uk | [Chapel+Українська-мова](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/765503bcdc4d4d4194c410be8424ef55a45d362f/src/SourceLanguageCatalog.chpl) | 8 |
| ur | [Smalltalk+اردو](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/9afa8dd9da048729ebfd9cbdc98a19695e0c3e37/src/PSTSourceLanguageCatalog.st) | 11 |
| vi | [Elixir+tiếng-Việt](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/748319ac9b83e9c7fa6c0fc85372c858b5e76eb9/lib/pastafari_calendar_elixir_vietnamese/source_language_catalog.ex) | 9 |
| zh | [COBOL+简体中文](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/b1b44fd41701df0c4d1a862ac30f14a44646003e/src/source_language_catalog.cob) | 9 |

At cutlet 8 the Galician implementation says *cana de azucre* (sugar cane). The Hebrew explanation concerns papyrus. The site's *Papiro* and the translated explanation preserve that meaning. The Serbian catalogue is in Cyrillic while the website uses Latin script, accounting for the high number of differences. The Kyrgyz comparison was excluded because the catalogue did not match the digest in its lock file. No implementation catalogue or calendar algorithm has been changed.
