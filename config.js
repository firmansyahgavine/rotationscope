// RotationScope runtime config (static hosting).
// Leave COINGECKO_API_KEY empty to use the public Coingecko API (rate-limited);
// the app falls back to the bundled cached snapshot if live calls fail.
// For local development with a key, prefer .env + `node server.mjs` — the dev
// server injects the key via /config.generated.js so the key never sits in a
// committed file. NEVER commit a real key.
window.APP_CONFIG = {
  COINGECKO_API_KEY: "",
  CG_PUBLIC_BASE: "https://api.coingecko.com/api/v3",
  CG_PRO_BASE: "https://pro-api.coingecko.com/api/v3",
  GT_BASE: "https://api.geckoterminal.com/api/v2"
};
