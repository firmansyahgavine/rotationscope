# BUILDLOG — RotationScope

## Status at v1 (2026-12-07)

**Concept (picked from the listing's suggested ideas):** Narrative rotation tracker (idea #2), sharpened for Solana and paired with an on-chain confirmation layer. Rationale: (1) the auto-written rotation note is an original, quotable insight — the kind of output this track says it rewards ("would people share it?"); (2) Coingecko data is visibly at work — category market caps drive every number on the page, and GeckoTerminal pool data confirms or contradicts the narrative move; (3) it is honestly buildable as a static site — both APIs are keyless/CORS-friendly today, and the Analyst key drops into the same adapter later.

**Done:**
- [x] Listing read in full; prizes, judging lens, eligibility and submission requirements extracted.
- [x] Access-form inspected (Tally, `tally.so/r/4arjxO`): asks email, name, optional X handle, **Superteam Earn profile link**, optional GitHub URL, country of residence. No Coingecko account creation, no project-description field, no terms checkbox in the extracted form. **Not submitted by the agent** — see "Owner steps" below.
- [x] Real data captured from Coingecko public API + GeckoTerminal (2026-12-07T05:14Z), raw JSON kept in `data/captures/`; demo snapshot generated from those captures only (no invented numbers).
- [x] Static app v1: adapter layer (live CoinGecko / GeckoTerminal / demo fallback), insight engine (share, 24h momentum, rotation deltas vs previous snapshot, auto-written note), SOL pulse, trending + new Solana pool tables, live/demo source badge.
- [x] Dev server (`server.mjs`, zero dependencies) serving the site and injecting the API key from `.env`; `.env.example` contains no real key.
- [x] README with setup, "How Coingecko API is used", "How Solana is used", attribution; demo-video and live-link marked TODO.

**Verified locally (2026-12-07):**
- Node syntax check on all JS files.
- Insight engine exercised in Node against the bundled real snapshot: shares sum to 100%, rotation note generated.
- Dev server booted; `/`, JS assets and `/config.generated.js` fetched over HTTP (with and without a dummy key in `.env`).
- Live Coingecko `/coins/categories`, `/coins/markets` (SOL) and GeckoTerminal Solana pool endpoints confirmed reachable keyless from this machine at capture time.

## Next steps

**Owner (gavine) steps:**
1. **Claim the Analyst API key before 12 Dec, 23:59 UTC** — open https://tally.so/r/4arjxO and fill: email `gavinefirman@gmail.com`, name `Gavin Firmans`, X handle `@gavinbosquet` (optional), **Superteam Earn profile link (copy the exact URL from your signed-in Superteam account — it was not verifiable agent-side)**, GitHub `https://github.com/firmansyahgavine` (optional), country `Indonesia`. If the form shows extra questions not visible in the agent's read (e.g. a track picker), choose the Analytics, Data & Media track. The key arrives by email; paste it into `.env` locally (never commit it).
2. Final Superteam submission from his signed-in session before the deadline (~16 Dec 06:59 WIB), once the live link + demo video exist.
3. Optional build-in-public X posts (his phone), tagging @coingecko_api and @superteam.

**Agent steps (next runs):**
1. ~~Create the public GitHub repo once v1 is solid and push~~ — **DONE 2026-12-07**: https://github.com/firmansyahgavine/rotationscope (see "Update — repo + live deploy" below).
2. ~~Deploy the static site (GitHub Pages or similar) and fill the live-demo link in the README~~ — **DONE 2026-12-07**: https://firmansyahgavine.github.io/rotationscope/ (GitHub Pages from `main`); README live-demo link filled.
3. When the Analyst key lands: switch verification to pro-api endpoints, add the Analyst-only onchain megafilter view (e.g. newest Solana pools filtered by liquidity), and re-capture a fresh snapshot.
4. Record the ≤3-minute demo video (screencast): problem → live dashboard → rotation note → pool confirmation → how to run it from the README. Script in a follow-up file.
5. Add 2–4 screenshots/GIFs to the README; final pre-submission check against the listing's "What to submit" list.

## Update — repo + live deploy (2026-12-07, second run)

- **Secret check before push:** no `.env` file exists in the tree; `.env.example` and `config.js` contain empty keys only; `.gitignore` covers `.env` and `config.generated.js`; the staged diff was grepped for key material — clean. Only `.env.example` (empty) was committed.
- **Small fix:** `index.html` loaded `/config.generated.js` with an absolute path, which would 404 noisily on a project-subpath Pages deployment — changed to a relative path (still served correctly by the local dev server). Added an empty `.nojekyll` so Pages serves the tree as-is.
- **Repo created + pushed:** https://github.com/firmansyahgavine/rotationscope (public, `main`, initial commit `adb7335`).
- **Deployed:** GitHub Pages from `main` / root. Live URL: https://firmansyahgavine.github.io/rotationscope/
- **Live verification (headless Chromium render of the Pages URL):** badge read **"LIVE DATA — Coingecko API · captured 2026-12-07T05:54:13.971Z"** — the Pages deployment runs fully client-side in live public-API mode (no server key involved); 11 narrative rows, 10 trending pools, 10 newest pools rendered; rotation note auto-written from live figures; SOL pulse populated. (If the public API rate-limits a visitor, the app falls back to the labelled bundled snapshot, as designed.)
- **Screenshots:** `shots/live-desktop.png` (1280×1000), `shots/live-full.png` (1280×2600), `shots/live-mobile.png` (420×950) — captured from the live Pages URL.
- **Still open:** demo video (≤3 min) — deliberately not part of this run; Analyst-key verification once the key arrives by email; final Superteam submission is the owner's tap from his signed-in session.
