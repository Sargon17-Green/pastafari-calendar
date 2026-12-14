# Multilingual About verification

[Issue 33](https://github.com/Sargon17-Green/pastafari-calendar/issues/33) tracks the calendar explanation and the Monster companion. Interface coverage and article coverage are separate. The public registry, website locale list and offline asset list are checked together.

## Acceptance

The owner removed mandatory human approval on 14 December 2026. This applies to the Persian candidate as well. The translations have AI-assisted linguistic review and automated QA. No native-speaker sign-off, manual screen-reader review or WCAG certification is claimed.

The translation sources are the Hebrew [calendar article](https://github.com/Sargon17-Green/pastafari-calendar/blob/c2dbf4f3b125df32c1570590fd1b4493873d9803/docs/about/content/he.html) and [Monster page](https://github.com/Sargon17-Green/pastafari-calendar/blob/c2dbf4f3b125df32c1570590fd1b4493873d9803/docs/about/monster/index.html). The latter includes the 21 editorial responses in the penguin appendix. The older 28-section translations were excluded.

New article pairs covered in this change — fa, fi, fil, fo, fy, gl, gu, ha, hi, hr, ht, hu, id, is, it, pt, sr.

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
| it | [Scala+Italiano](https://github.com/Sargon17-Green/Pastafarian-Calendar/blob/c3473080a8f5480ba3a408afdc5ea59a1532cbe8/src/main/scala/pastafari/catalog/SourceLanguageCatalog.scala) | 6 |

At cutlet 8 the Galician implementation says *cana de azucre* (sugar cane). The Hebrew explanation concerns papyrus. The site's *Papiro* and the translated explanation preserve that meaning. No implementation catalogue or calendar algorithm has been changed.
