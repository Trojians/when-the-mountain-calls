// Local preview server for When the Mountain Calls.
//
//   node serve.ts            -> http://localhost:8080
//   node serve.ts --port 9000
//
// It serves the game/ folder next to this file as plain static files, the
// same way the hosted copy is served, so what plays here plays there.
// Node 22 standard library only; nothing is installed and nothing is
// fetched from the network. This is a desk-side convenience for checking
// the game in a browser, not a server to expose to the internet.

import * as fs from "node:fs";
import * as http from "node:http";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const gameRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "game");

// Content types for everything a small browser game tends to ship. An
// unknown extension still downloads as opaque bytes rather than failing.
const contentTypes = new Map<string, string>([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".md", "text/markdown; charset=utf-8"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".gif", "image/gif"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".ico", "image/x-icon"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
  [".ttf", "font/ttf"],
  [".mp3", "audio/mpeg"],
  [".ogg", "audio/ogg"],
  [".wav", "audio/wav"],
  [".wasm", "application/wasm"],
]);

/** Pick the listen port: --port wins, anything unusable falls back. */
function chosenPort(argv: string[]): number {
  const flagAt = argv.indexOf("--port");
  if (flagAt === -1) return 8080;
  const asked = Number(argv[flagAt + 1]);
  const usable = Number.isInteger(asked) && asked >= 1 && asked <= 65535;
  return usable ? asked : 8080;
}

/**
 * Turn a request path into a file inside game/, or null when it tries to
 * climb out. Directory requests land on their index.html.
 */
function fileForRequest(rawPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  const wanted = decoded.endsWith("/") ? `${decoded}index.html` : decoded;
  const candidate = path.resolve(gameRoot, `.${wanted}`);
  const inside = path.relative(gameRoot, candidate);
  const escapes = inside.startsWith("..") || path.isAbsolute(inside);
  return escapes ? null : candidate;
}

function answer(request: http.IncomingMessage, response: http.ServerResponse): void {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { allow: "GET, HEAD" });
    response.end("method not allowed\n");
    return;
  }
  const pathname = new URL(request.url ?? "/", "http://localhost").pathname;
  const file = fileForRequest(pathname);
  if (file === null) {
    response.writeHead(403);
    response.end("outside game/\n");
    return;
  }
  let size: number;
  try {
    const info = fs.statSync(file);
    if (!info.isFile()) throw new Error("not a file");
    size = info.size;
  } catch {
    response.writeHead(404);
    response.end("not found\n");
    return;
  }
  const type = contentTypes.get(path.extname(file).toLowerCase());
  response.writeHead(200, {
    "content-type": type ?? "application/octet-stream",
    "content-length": size,
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  fs.createReadStream(file).pipe(response);
}

const port = chosenPort(process.argv.slice(2));
http.createServer(answer).listen(port, "127.0.0.1", () => {
  console.log(`When the Mountain Calls: http://localhost:${port}/ (game/ static)`);
});
