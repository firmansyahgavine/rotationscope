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
3. ~~When the Analyst key lands: switch verification to pro-api endpoints, add the Analyst-only onchain megafilter view (e.g. newest Solana pools filtered by liquidity), and re-capture a fresh snapshot~~ — **DONE 2026-12-07** (pro verification + megafilter view; a fresh fallback snapshot was not re-captured — the bundled demo snapshot remains the labelled 2026-12-07 public capture). See "Update — Analyst key verified + megafilter view" below.
- [x] Record the ≤3-minute demo video (screencast): problem → live dashboard → rotation note → pool confirmation → how to run it from the README. Script in a follow-up file.
- [x] Add 2–4 screenshots/GIFs to the README; final pre-submission check against the listing's "What to submit" list.

## Update — repo + live deploy (2026-12-07, second run)

- **Secret check before push:** no `.env` file exists in the tree; `.env.example` and `config.js` contain empty keys only; `.gitignore` covers `.env` and `config.generated.js`; the staged diff was grepped for key material — clean. Only `.env.example` (empty) was committed.
- **Small fix:** `index.html` loaded `/config.generated.js` with an absolute path, which would 404 noisily on a project-subpath Pages deployment — changed to a relative path (still served correctly by the local dev server). Added an empty `.nojekyll` so Pages serves the tree as-is.
- **Repo created + pushed:** https://github.com/firmansyahgavine/rotationscope (public, `main`, initial commit `adb7335`).
- **Deployed:** GitHub Pages from `main` / root. Live URL: https://firmansyahgavine.github.io/rotationscope/
- **Live verification (headless Chromium render of the Pages URL):** badge read **"LIVE DATA — Coingecko API · captured 2026-12-07T05:54:13.971Z"** — the Pages deployment runs fully client-side in live public-API mode (no server key involved); 11 narrative rows, 10 trending pools, 10 newest pools rendered; rotation note auto-written from live figures; SOL pulse populated. (If the public API rate-limits a visitor, the app falls back to the labelled bundled snapshot, as designed.)
- **Screenshots:** `shots/live-desktop.png` (1280×1000), `shots/live-full.png` (1280×2600), `shots/live-mobile.png` (420×950) — captured from the live Pages URL.
- **Still open:** demo video (≤3 min) — deliberately not part of this run; Analyst-key verification once the key arrives by email; final Superteam submission is the owner's tap from his signed-in session.

## Update — Analyst key verified + megafilter view (2026-12-07, third run)

- **Key received + stored:** the owner placed the Analyst key in `.env` (mode 600, gitignored, never committed — re-verified with `git status` / `git check-ignore` / `git ls-files` before this run's commit; the key value appears in no file, log, or report).
- **Pro endpoints verified directly (2026-12-07T06:29Z):** `GET pro-api.coingecko.com/api/v3/coins/categories` → **200**, real payload (783 categories; tracked ids present with live market caps); `GET /coins/markets?vs_currency=usd&ids=solana` → **200**, real SOL payload. The responses carried **no plan or rate-limit headers** (only standard `x-request-id` / `x-runtime`), so no quota figures are claimed here.
- **Dev-server data path verified live-via-pro:** server booted with `.env` in place (`GET /` → 200; `/config.generated.js` serves the key assignment); `DataService.getDashboard()` run in Node returned **`source: live`** with every Coingecko request hitting `pro-api.coingecko.com` — not the public API, not the demo snapshot (11 categories, SOL, 10 trending + 10 new pools).
- **Megafilter confirmed working and genuinely Analyst-only:** `GET /onchain/pools/megafilter?page=1&networks=solana&reserve_in_usd_min=50000` → **200 with the key** (20 pools, GeckoTerminal-shaped attributes); the same pro-base call **without the key header → 401 "API Key Missing"**; the endpoint is not available on the public base. CoinGecko's docs list megafilter as Analyst-plan-and-above.
- **Analyst view implemented** (the smallest honest version of agent step 3): new `AnalystAdapter` in `js/data.js` calling the megafilter (server-side ≥ $50K reserve floor for Solana, presented newest-first, top 10, reusing the existing pool normaliser); `DataService` fetches it **non-fatally** (failure or no key → `analyst_pools: null`, dashboard unaffected); `index.html` gains an "Analyst view" panel that `js/app.js` renders **only when megafilter data exists**. No-key behaviour verified: adapter resolves `null`, panel stays hidden. The keyless GitHub Pages deployment is unchanged — no key exists there, so the panel never appears on the public site.
- **Re-verified after the change:** `node --check` passed on all JS; dev server serves the updated page/assets; dashboard test re-run → `source: live`, `analyst_pools` = 10 pools, all reserves ≥ $50K, sorted newest-first.
- **Still open:** demo video (≤3 min); README screenshots; final Superteam submission (owner's tap).

## Update — demo video + README screenshots (2026-12-07, fourth run)

- **Demo video DONE:** `demo-video.mp4` — 1:57 (under the 3-minute cap), 1280×720 H.264 + AAC, English narration. Built from the real live-site screenshots (no AI-generated dashboard imagery): title card → slow scroll through the live dashboard (rotation note, narrative share table, trending + newest Solana pools) → mobile view → end card with live-demo and repo links. Narration script kept in the proactivity session folder; figures quoted are the 2026-12-07 capture shown on screen. Video checked frame-by-frame at 0:03 / 0:30 / 1:10 / 1:35 / 1:50.
- **README screenshots DONE:** the three live captures (`shots/live-desktop.png`, `shots/live-full.png`, `shots/live-mobile.png`) are now committed and embedded in the README; the demo-video line links to the committed mp4.
- **Secret check before push:** `.env` is gitignored and was not staged; the staged diff was grepped for key material — clean. The mp4 contains no key.
- **Still open:** final Superteam submission (owner's tap from his signed-in session, before ~16 Dec 06:59 WIB). Everything it needs now exists: public repo, live GitHub Pages demo, demo video, screenshots, README with setup + "How Coingecko API is used".
