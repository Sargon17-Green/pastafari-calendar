import { readdir, readFile } from "node:fs/promises";
import { LOCALES } from "../docs/i18n/registry.js";
import { ARTICLE_LOCALES } from "../docs/about/content/registry.js";

const directory = new URL("../verification/about-translations/", import.meta.url);

export function readCandidate(code, file) {
  return readFile(new URL(code + "/" + file, directory), "utf8");
}

export async function candidates() {
  const files = await readdir(directory, { withFileTypes: true });
  const local = files.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  for (const code of local) {
    if (!LOCALES.some((locale) => locale.code === code) || Object.hasOwn(ARTICLE_LOCALES, code)) {
      throw new Error("Unknown or already published candidate " + code);
    }
  }
  return local;
}

// Serve candidates through the actual About loader on a loopback origin.
// No draft asset, route or cache entry is added to the deployed site.
export async function reviewAssets() {
  const assets = new Map();
  const entries = [];
  const optional = [];
  for (const code of await candidates()) {
    const { dir } = LOCALES.find((entry) => entry.code === code);
    const asset = "./content/" + code + ".html?v=review";
    entries.push(JSON.stringify(code) + ": Object.freeze(" + JSON.stringify({ code, dir, asset }) + "),");
    optional.push("./about/" + asset.slice(2), "./about/monster/" + code + ".html");
    assets.set("/about/content/" + code + ".html", await readCandidate(code, "about.html"));
    assets.set("/about/monster/" + code + ".html", await readCandidate(code, "monster.html"));
  }

  async function extend(path, marker, lines) {
    const file = await readFile(new URL("../docs" + path, import.meta.url), "utf8");
    if (file.split(marker).length !== 2) throw new Error("Update the preview rules for " + path);
    assets.set(path, file.replace(marker, () => marker + "\n" + lines.join("\n")));
  }

  await extend("/about/content/registry.js", "export const ARTICLE_LOCALES = Object.freeze({", entries);
  await extend("/sw.js", "const OPTIONAL_ASSETS = Object.freeze([", optional.map((url) => JSON.stringify(url) + ","));
  return assets;
}
