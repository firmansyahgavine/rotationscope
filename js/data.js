// RotationScope — data layer.
// Clean adapter design:
//   LiveCoingeckoAdapter  -> real Coingecko API calls (pro base + key header when a key is configured, else public API)
//   GeckoTerminalAdapter  -> Coingecko's onchain API (GeckoTerminal), Solana network pools, no key needed
//   AnalystAdapter        -> Coingecko Pro-only onchain megafilter (Analyst plan), active only when a key is configured
//   DemoAdapter           -> bundled REAL captured snapshot (js/demo-data.js), used only when live calls fail, always labelled
//   DataService           -> tries live first, falls back to demo; manages the snapshot store for rotation deltas
//   InsightEngine         -> pure math: narrative share, rotation deltas, momentum leaders, auto-written note
(function (global) {
  "use strict";

  // Narratives that dominate Solana's on-chain economy. Ids are Coingecko category ids.
  var TRACKED = [
    { id: "artificial-intelligence", label: "AI & AI Agents" },
    { id: "depin", label: "DePIN" },
    { id: "real-world-assets-rwa", label: "RWA / Tokenized Assets" },
    { id: "meme-token", label: "Memecoins" },
    { id: "decentralized-finance-defi", label: "DeFi" },
    { id: "decentralized-exchange", label: "DEX" },
    { id: "decentralized-derivatives", label: "Perps & Derivatives" },
    { id: "liquid-staking-tokens", label: "Liquid Staking" },
    { id: "gaming", label: "Gaming" },
    { id: "payment-solutions", label: "Payments" },
    { id: "oracle", label: "Oracles" }
  ];

  function cfg() {
    return global.APP_CONFIG || { COINGECKO_API_KEY: "", CG_PUBLIC_BASE: "https://api.coingecko.com/api/v3", CG_PRO_BASE: "https://pro-api.coingecko.com/api/v3", GT_BASE: "https://api.geckoterminal.com/api/v2" };
  }

  function normalizeCategory(raw, label) {
    return {
      id: raw.id,
      name: label || raw.name,
      market_cap: raw.market_cap || 0,
      market_cap_change_24h: raw.market_cap_change_24h || 0,
      volume_24h: raw.volume_24h || 0,
      top_3_coins_id: raw.top_3_coins_id || []
    };
  }

  // ---------- Live Coingecko adapter ----------
  function LiveCoingeckoAdapter() {}
  LiveCoingeckoAdapter.prototype.fetchCategories = function () {
    var c = cfg();
    var hasKey = !!c.COINGECKO_API_KEY;
    var base = hasKey ? c.CG_PRO_BASE : c.CG_PUBLIC_BASE;
    var headers = { Accept: "application/json" };
    if (hasKey) headers["x-cg-pro-api-key"] = c.COINGECKO_API_KEY;
    return fetch(base + "/coins/categories", { headers: headers })
      .then(function (r) { if (!r.ok) throw new Error("Coingecko categories HTTP " + r.status); return r.json(); })
      .then(function (all) {
        return TRACKED.map(function (t) {
          var raw = all.find(function (x) { return x.id === t.id; });
          if (!raw) throw new Error("category missing: " + t.id);
          return normalizeCategory(raw, t.label);
        });
      });
  };
  LiveCoingeckoAdapter.prototype.fetchSol = function () {
    var c = cfg();
    var hasKey = !!c.COINGECKO_API_KEY;
    var base = hasKey ? c.CG_PRO_BASE : c.CG_PUBLIC_BASE;
    var headers = { Accept: "application/json" };
    if (hasKey) headers["x-cg-pro-api-key"] = c.COINGECKO_API_KEY;
    return fetch(base + "/coins/markets?vs_currency=usd&ids=solana&price_change_percentage=24h,7d", { headers: headers })
      .then(function (r) { if (!r.ok) throw new Error("Coingecko markets HTTP " + r.status); return r.json(); })
      .then(function (rows) {
        var s = rows[0];
        return { id: s.id, symbol: s.symbol, price: s.current_price, market_cap: s.market_cap, change_24h: s.price_change_percentage_24h, change_7d: s.price_change_percentage_7d_in_currency };
      });
  };

  // ---------- GeckoTerminal adapter (Coingecko onchain data, Solana) ----------
  function normalizePool(p) {
    var a = p.attributes || {};
    return {
      name: a.name, address: a.address, price_usd: a.base_token_price_usd,
      volume_24h_usd: a.volume_usd ? a.volume_usd.h24 : null,
      reserve_usd: a.reserve_in_usd, pool_created_at: a.pool_created_at,
      txns_24h: a.transactions ? a.transactions.h24 : null
    };
  }
  function GeckoTerminalAdapter() {}
  GeckoTerminalAdapter.prototype.fetchPools = function (kind) {
    var c = cfg();
    var path = kind === "new" ? "/networks/solana/new_pools?page=1" : "/networks/solana/trending_pools?page=1";
    return fetch(c.GT_BASE + path, { headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("GeckoTerminal HTTP " + r.status); return r.json(); })
      .then(function (j) { return (j.data || []).slice(0, 10).map(normalizePool); });
  };

  // ---------- Analyst adapter (Coingecko Pro-only onchain megafilter) ----------
  // Megafilter is an Analyst-plan-and-above endpoint. Without a configured key
  // it resolves to null (feature absent, not an error); the dashboard renders
  // the Analyst panel only when this returns pools.
  var MEGAFILTER_MIN_RESERVE_USD = 50000;
  function AnalystAdapter() {}
  AnalystAdapter.prototype.fetchFilteredNewPools = function () {
    var c = cfg();
    if (!c.COINGECKO_API_KEY) return Promise.resolve(null);
    var url = c.CG_PRO_BASE + "/onchain/pools/megafilter?page=1&networks=solana&reserve_in_usd_min=" + MEGAFILTER_MIN_RESERVE_USD;
    return fetch(url, { headers: { Accept: "application/json", "x-cg-pro-api-key": c.COINGECKO_API_KEY } })
      .then(function (r) { if (!r.ok) throw new Error("Coingecko megafilter HTTP " + r.status); return r.json(); })
      .then(function (j) {
        // Liquidity floor is applied server-side by the megafilter; present newest first.
        return (j.data || []).map(normalizePool)
          .sort(function (a, b) { return String(b.pool_created_at || "").localeCompare(String(a.pool_created_at || "")); })
          .slice(0, 10);
      });
  };

  // ---------- Demo adapter (bundled real snapshot) ----------
  function DemoAdapter() {}
  DemoAdapter.prototype.fetchDashboard = function () {
    var d = global.DEMO_DATA;
    if (!d) return Promise.reject(new Error("demo data not loaded"));
    return Promise.resolve({
      captured_at: d.captured_at,
      categories: d.categories.map(function (raw) {
        var t = TRACKED.find(function (x) { return x.id === raw.id; });
        return normalizeCategory(raw, t ? t.label : raw.name);
      }),
      sol: d.sol, trending_pools: d.trending_pools, new_pools: d.new_pools
    });
  };

  // ---------- Snapshot store (localStorage in browser; in-memory in node) ----------
  var memStore = {};
  var SnapshotStore = {
    save: function (snap) {
      try { global.localStorage.setItem("rotationscope.snapshot", JSON.stringify(snap)); }
      catch (e) { memStore.snapshot = snap; }
    },
    load: function () {
      try { var s = global.localStorage.getItem("rotationscope.snapshot"); return s ? JSON.parse(s) : null; }
      catch (e) { return memStore.snapshot || null; }
    }
  };

  // ---------- Data service ----------
  var DataService = {
    // Returns { source: 'live'|'cached-demo', captured_at, categories, sol, trending_pools, new_pools, analyst_pools|null, previous }
    getDashboard: function () {
      var cg = new LiveCoingeckoAdapter();
      var gt = new GeckoTerminalAdapter();
      var analyst = new AnalystAdapter();
      // The Analyst megafilter is optional: its failure (or no key configured)
      // must never drag the whole dashboard into the demo fallback.
      var analystPools = analyst.fetchFilteredNewPools().catch(function () { return null; });
      return Promise.all([cg.fetchCategories(), cg.fetchSol(), gt.fetchPools("trending"), gt.fetchPools("new"), analystPools])
        .then(function (parts) {
          var dash = { source: "live", captured_at: new Date().toISOString(), categories: parts[0], sol: parts[1], trending_pools: parts[2], new_pools: parts[3], analyst_pools: parts[4] };
          dash.previous = SnapshotStore.load();
          SnapshotStore.save({ captured_at: dash.captured_at, categories: dash.categories, sol: dash.sol });
          return dash;
        })
        .catch(function (err) {
          return new DemoAdapter().fetchDashboard().then(function (dash) {
            dash.source = "cached-demo";
            dash.live_error = String(err && err.message || err);
            // Baseline for rotation deltas: the previous live snapshot if one exists.
            dash.previous = SnapshotStore.load();
            return dash;
          });
        });
    }
  };

  // ---------- Insight engine (pure, node-testable) ----------
  var InsightEngine = {
    totalCap: function (cats) { return cats.reduce(function (s, c) { return s + (c.market_cap || 0); }, 0); },
    withShares: function (cats) {
      var total = InsightEngine.totalCap(cats) || 1;
      return cats.map(function (c) {
        return Object.assign({}, c, { share: (c.market_cap / total) * 100 });
      }).sort(function (a, b) { return b.share - a.share; });
    },
    // Share deltas in percentage points vs a previous snapshot's categories.
    deltas: function (current, previousCats) {
      if (!previousCats) return {};
      var prevShares = {};
      InsightEngine.withShares(previousCats).forEach(function (c) { prevShares[c.id] = c.share; });
      var out = {};
      InsightEngine.withShares(current).forEach(function (c) {
        if (prevShares[c.id] !== undefined) out[c.id] = c.share - prevShares[c.id];
      });
      return out;
    },
    leaders: function (cats) {
      var byChange = cats.slice().sort(function (a, b) { return b.market_cap_change_24h - a.market_cap_change_24h; });
      return { gainer: byChange[0], laggard: byChange[byChange.length - 1] };
    },
    generateNote: function (dash, previousCats) {
      var shared = InsightEngine.withShares(dash.categories);
      var lead = InsightEngine.leaders(dash.categories);
      var d = InsightEngine.deltas(dash.categories, previousCats);
      var lines = [];
      var top = shared[0];
      lines.push(top.name + " is the largest tracked Solana narrative right now, holding " + top.share.toFixed(1) + "% of the tracked narrative market cap (" + fmtUsd(top.market_cap) + ").");
      lines.push("Momentum leader (24h): " + lead.gainer.name + " at " + fmtPct(lead.gainer.market_cap_change_24h) + "; weakest: " + lead.laggard.name + " at " + fmtPct(lead.laggard.market_cap_change_24h) + ".");
      var dKeys = Object.keys(d);
      if (dKeys.length) {
        var best = dKeys.sort(function (a, b) { return d[b] - d[a]; })[0];
        var worst = dKeys.sort(function (a, b) { return d[a] - d[b]; })[0];
        var nameOf = function (id) { var c = shared.find(function (x) { return x.id === id; }); return c ? c.name : id; };
        lines.push("Rotation since the previous snapshot: " + nameOf(best) + " gained the most share (" + (d[best] >= 0 ? "+" : "") + d[best].toFixed(2) + "pp), while " + nameOf(worst) + " lost the most (" + (d[worst] >= 0 ? "+" : "") + d[worst].toFixed(2) + "pp).");
      } else {
        lines.push("Rotation deltas appear once a second snapshot has been collected — the tracker stores one snapshot per visit.");
      }
      if (dash.sol) lines.push("SOL is at " + fmtUsd(dash.sol.price) + " (" + fmtPct(dash.sol.change_24h) + " / 24h, " + fmtPct(dash.sol.change_7d) + " / 7d).");
      if (dash.trending_pools && dash.trending_pools[0]) lines.push("On-chain confirmation: the top trending Solana pool right now is " + dash.trending_pools[0].name + " with " + fmtUsd(Number(dash.trending_pools[0].volume_24h_usd)) + " in 24h volume (GeckoTerminal).");
      return lines.join(" ");
    }
  };

  function fmtUsd(n) {
    if (n === null || n === undefined || isNaN(n)) return "n/a";
    if (Math.abs(n) >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
    if (Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return "$" + Number(n).toFixed(2);
  }
  function fmtPct(n) { return (n === null || n === undefined || isNaN(n)) ? "n/a" : (n >= 0 ? "+" : "") + Number(n).toFixed(2) + "%"; }

  var api = { TRACKED: TRACKED, LiveCoingeckoAdapter: LiveCoingeckoAdapter, GeckoTerminalAdapter: GeckoTerminalAdapter, AnalystAdapter: AnalystAdapter, DemoAdapter: DemoAdapter, SnapshotStore: SnapshotStore, DataService: DataService, InsightEngine: InsightEngine, fmtUsd: fmtUsd, fmtPct: fmtPct };
  global.RotationScope = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
