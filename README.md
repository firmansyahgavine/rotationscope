# RotationScope — Solana Narrative Rotation Tracker

**Live demo:** https://firmansyahgavine.github.io/rotationscope/
**Demo video (1:57, ≤3 min):** [demo-video.mp4](https://github.com/firmansyahgavine/rotationscope/blob/main/demo-video.mp4) — English narration, screencast of the live dashboard (rotation note, narrative table, on-chain pool confirmation, mobile view).

Which Solana narratives are gaining market share this week — and is on-chain pool activity confirming the move? RotationScope tracks 11 narratives that dominate Solana's on-chain economy (AI & AI Agents, DePIN, RWA, Memecoins, DeFi, DEX, Perps, Liquid Staking, Gaming, Payments, Oracles), computes each one's share of the tracked narrative market cap, ranks 24h momentum, measures share rotation against the previous snapshot, and auto-writes a short "rotation note" a reader can share. A Solana pool panel (trending + newest pools) provides the on-chain confirmation layer.

Built from scratch during the hackathon (December 2026) for the **Coingecko API × Superteam Solana Hackathon — Long Tail: Analytics, Data & Media track**. This is a new project, not a pre-existing one.

## Screenshots

![RotationScope dashboard — live data, rotation note and narrative table](shots/live-desktop.png)
![RotationScope dashboard — full page, including trending and newest Solana pools](shots/live-full.png)
![RotationScope on mobile](shots/live-mobile.png)

## Setup

No build step, no dependencies.

**Option A — static hosting (public API / demo fallback):**
Serve the folder with any static server, e.g.

```bash
npx serve .
# or
python3 -m http.server 8080
```

Open the page. With no API key configured, the app calls the public Coingecko API (rate-limited) and, if a live call fails, falls back to a clearly labelled cached snapshot (a real Coingecko capture bundled in `js/demo-data.js`, with its capture timestamp shown in the UI).

**Option B — local dev server with your API key (recommended for judging):**

```bash
cp .env.example .env   # then paste your Coingecko API key into .env
node server.mjs        # http://localhost:8080
```

The dev server injects the key at runtime via `/config.generated.js`; the key is never written into a committed file. `.env` is git-ignored. Never commit API keys.

## How Coingecko API is used

Data is the product here, via a small adapter layer (`js/data.js`):

- **CoinGecko `/coins/categories`** — market cap, 24h market-cap change, 24h volume and top-3 coins for the 11 tracked narrative categories. These numbers drive the share math, momentum ranking and rotation deltas.
- **CoinGecko `/coins/markets` (SOL)** — SOL price, 24h/7d change and market cap for the "SOL pulse" panel.
- **GeckoTerminal API (CoinGecko's on-chain API)** — Solana trending pools and newest pools (volume, liquidity/reserve, creation time) as the on-chain confirmation layer.
- With an Analyst key configured, the adapters automatically switch to `pro-api.coingecko.com` and send the `x-cg-pro-api-key` header. The Analyst key also unlocks an extra panel (visible on the local dev server, where the key lives): the **CoinGecko Onchain Megafilter** — an Analyst-plan-only endpoint — showing the newest Solana pools filtered server-side to ≥ $50K reserve. Without a key the panel simply doesn't appear; the public site is unaffected.
- **Fallback:** if any live call fails, `DemoAdapter` serves the bundled snapshot — a *real* capture from the Coingecko public API and GeckoTerminal taken on 2026-12-07 (raw captures kept in `data/captures/`), always labelled in the UI as a cached snapshot with its timestamp. No simulated or fabricated numbers anywhere.

Data provided by [CoinGecko](https://www.coingecko.com) and [GeckoTerminal](https://www.geckoterminal.com), attributed in the app footer and here, per CoinGecko's attribution guide.

## How Solana is used

- The tracked universe is Solana's narrative economy: the categories selected are the sectors that dominate Solana on-chain activity, and each narrative row shows its top coins.
- The confirmation layer is **Solana on-chain data**: live trending and newest Solana DEX pools from CoinGecko's onchain API (network `solana`), so a narrative move can be checked against actual Solana pool volume and liquidity.
- SOL itself is tracked as the ecosystem's pulse (price, momentum, market cap).
- Roadmap (BUILDLOG.md): Solana wallet connect to personalise the tracked narrative watchlist, and a "share this rotation note" Solana Action/Blink.

## Project layout

```
index.html        the dashboard (single static page)
config.js         runtime config for static hosting (no secrets)
server.mjs        dependency-free local dev server; injects the key from .env
js/data.js        adapters (live CoinGecko, GeckoTerminal, demo) + insight engine
js/demo-data.js   bundled real captured snapshot (fallback only, labelled in UI)
js/app.js         rendering
data/captures/    raw API captures the demo snapshot was generated from
.env.example      COINGECKO_API_KEY= / PORT= (no real keys)
BUILDLOG.md       build status, verification, next steps
```

## Notes for judges

- The insight engine (share, rotation deltas, auto-written note) is pure and unit-checkable: `node -e "const rs=require('./js/data.js'); ..."` — see BUILDLOG.md for the verification that was run.
- Rotation deltas need two snapshots: the app stores one snapshot per visit in the browser and compares against the previous one (or the bundled baseline capture).
