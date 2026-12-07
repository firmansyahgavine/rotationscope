// RotationScope — UI rendering. Data comes from js/data.js (RotationScope.DataService).
(function () {
  "use strict";
  var RS = window.RotationScope;

  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function bar(share) {
    var pct = Math.max(1.5, Math.min(100, share));
    return '<div class="bar"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>';
  }

  function render(dash) {
    var badge = el("source-badge");
    if (dash.source === "live") {
      badge.textContent = "LIVE DATA — Coingecko API · captured " + dash.captured_at;
      badge.className = "badge live";
    } else {
      badge.textContent = "CACHED SNAPSHOT (demo mode) — real Coingecko capture from " + dash.captured_at + ". Live call failed: " + (dash.live_error || "unknown") + ". Add an API key (see README) for live data.";
      badge.className = "badge demo";
    }

    var prevCats = dash.previous ? dash.previous.categories : null;
    // In demo mode, compare the bundled snapshot against the stored live baseline if present;
    // otherwise the bundled capture IS the baseline and deltas show on the next live visit.
    var shared = RS.InsightEngine.withShares(dash.categories);
    var deltas = RS.InsightEngine.deltas(dash.categories, prevCats);

    el("note").textContent = RS.InsightEngine.generateNote(dash, prevCats);

    if (dash.sol) {
      el("sol-pulse").innerHTML =
        "<strong>SOL</strong> " + RS.fmtUsd(dash.sol.price) +
        " &nbsp;24h " + RS.fmtPct(dash.sol.change_24h) +
        " &nbsp;7d " + RS.fmtPct(dash.sol.change_7d) +
        " &nbsp;· market cap " + RS.fmtUsd(dash.sol.market_cap);
    }

    el("narratives").innerHTML = shared.map(function (c) {
      var d = deltas[c.id];
      var dHtml = d === undefined ? '<span class="muted">—</span>'
        : '<span class="' + (d >= 0 ? "up" : "down") + '">' + (d >= 0 ? "+" : "") + d.toFixed(2) + "pp</span>";
      return "<tr>" +
        "<td><strong>" + esc(c.name) + "</strong><br><span class='muted'>top: " + esc((c.top_3_coins_id || []).join(", ")) + "</span></td>" +
        "<td>" + RS.fmtUsd(c.market_cap) + "</td>" +
        "<td>" + c.share.toFixed(1) + "%" + bar(c.share) + "</td>" +
        "<td class='" + (c.market_cap_change_24h >= 0 ? "up" : "down") + "'>" + RS.fmtPct(c.market_cap_change_24h) + "</td>" +
        "<td>" + dHtml + "</td>" +
        "<td>" + RS.fmtUsd(c.volume_24h) + "</td>" +
        "</tr>";
    }).join("");

    function poolRows(pools) {
      return (pools || []).map(function (p, i) {
        return "<tr><td>" + (i + 1) + "</td><td><strong>" + esc(p.name) + "</strong></td>" +
          "<td>" + RS.fmtUsd(Number(p.volume_24h_usd)) + "</td>" +
          "<td>" + RS.fmtUsd(Number(p.reserve_usd)) + "</td>" +
          "<td><span class='muted'>" + esc(p.pool_created_at || "") + "</span></td></tr>";
      }).join("");
    }
    el("trending-pools").innerHTML = poolRows(dash.trending_pools);
    el("new-pools").innerHTML = poolRows(dash.new_pools);

    // Analyst-only panel: only present when a Pro/Analyst key returned megafilter data.
    if (dash.analyst_pools && dash.analyst_pools.length) {
      el("analyst-section").style.display = "";
      el("analyst-pools").innerHTML = poolRows(dash.analyst_pools);
    }
  }

  el("status").textContent = "Loading live data from Coingecko…";
  RS.DataService.getDashboard()
    .then(function (dash) { el("status").textContent = ""; render(dash); })
    .catch(function (err) { el("status").textContent = "Failed to load data: " + err.message; });
})();
