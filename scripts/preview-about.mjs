import { candidates, reviewAssets } from "./about-candidates.mjs";
import { startServer } from "./serve-i18n-docs.mjs";

const server = await startServer(await reviewAssets());
console.log("Unpublished About translations for local review");
for (const code of await candidates()) console.log(server.baseUrl + "about/?lang=" + code);
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => server.close());
