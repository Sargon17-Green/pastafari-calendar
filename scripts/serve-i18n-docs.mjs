import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const MIME_TYPES = new Map([
  [".css", "text/css; charset=utf-8"], [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"], [".json", "application/json"],
  [".png", "image/png"], [".svg", "image/svg+xml; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
]);

function contentType(filePath) { return MIME_TYPES.get(path.extname(filePath).toLowerCase()) ?? "application/octet-stream"; }

export async function startServer(previews = new Map()) {
  const server = createServer(async (request, response) => {
    try {
      let pathname = decodeURIComponent(new URL(request.url ?? "/", "http://127.0.0.1").pathname);
      if (pathname === "/" || pathname === "/about/") pathname += "index.html";
      const resolved = path.resolve(DOCS, pathname.replace(/^\/+/, ""));
      const relative = path.relative(DOCS, resolved);
      if (relative.startsWith("..") || path.isAbsolute(relative)) return response.writeHead(403).end("Forbidden");
      let body = previews.get(pathname);
      if (body === undefined) {
        const info = await stat(resolved).catch(() => null);
        if (!info?.isFile()) return response.writeHead(404).end("Not found");
        body = await readFile(resolved);
      }
      response.writeHead(200, { "Content-Type": contentType(resolved), "Content-Length": Buffer.byteLength(body), "Cache-Control": "no-store" });
      response.end(request.method === "HEAD" ? undefined : body);
    } catch (error) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(String(error?.stack ?? error));
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  assert(address && typeof address === "object");
  return { baseUrl: `http://127.0.0.1:${address.port}/`, close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())) };
}
