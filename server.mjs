// RotationScope local dev server (no dependencies).
// - Serves the static site.
// - Reads .env (if present) and serves /config.generated.js with the Coingecko
//   key injected, so local runs use live pro API access without the key ever
//   being written into a committed file. Without .env, the generated config is
//   empty and the app uses the public API / cached-demo fallback.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

function parseEnv(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

let env = {};
try { env = parseEnv(await readFile(join(root, ".env"), "utf8")); } catch { env = {}; }
const PORT = Number(env.PORT || process.env.PORT || 8080);
const KEY = env.COINGECKO_API_KEY || process.env.COINGECKO_API_KEY || "";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".md": "text/markdown", ".png": "image/png", ".svg": "image/svg+xml" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/config.generated.js") {
    const body = KEY
      ? "window.APP_CONFIG = Object.assign({}, window.APP_CONFIG, { COINGECKO_API_KEY: " + JSON.stringify(KEY) + " });"
      : "/* no key configured */";
    res.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store" });
    res.end(body);
    return;
  }
  const path = normalize(join(root, url.pathname === "/" ? "index.html" : url.pathname));
  if (!path.startsWith(root)) { res.writeHead(403); res.end("forbidden"); return; }
  try {
    const data = await readFile(path);
    res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(PORT, () => console.log("RotationScope dev server on http://localhost:" + PORT + " (API key " + (KEY ? "configured from .env" : "NOT configured — public API / demo fallback") + ")"));
