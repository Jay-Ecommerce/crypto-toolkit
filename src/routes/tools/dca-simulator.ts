import { Hono } from "hono";
import { renderPage } from "../../lib/layout.js";
import { renderAffiliateCta } from "../../lib/affiliates.js";

export const dcaSimulatorRoute = new Hono();

// Top ~20 non-stablecoin coins by market cap (checked live against CoinGecko
// on 2026-07-19 — rankings shift fast in crypto, re-verify before assuming
// this list is still current). Stablecoins/RWA-yield tokens (USDT, USDC,
// USDS, DAI, PYUSD, etc.) are deliberately excluded: DCA-ing into a
// dollar-pegged asset is meaningless, the simulator would just show ~0% PnL.
const COINGECKO_IDS: Record<string, string> = {
  bitcoin: "bitcoin",
  ethereum: "ethereum",
  binancecoin: "binancecoin",
  ripple: "ripple",
  solana: "solana",
  tron: "tron",
  hyperliquid: "hyperliquid",
  dogecoin: "dogecoin",
  zcash: "zcash",
  stellar: "stellar",
  monero: "monero",
  chainlink: "chainlink",
  cardano: "cardano",
  "bitcoin-cash": "bitcoin-cash",
  "the-open-network": "the-open-network",
  litecoin: "litecoin",
  sui: "sui",
  "hedera-hashgraph": "hedera-hashgraph",
  "avalanche-2": "avalanche-2",
  near: "near",
};

const COIN_LABELS: Record<string, string> = {
  bitcoin: "Bitcoin (BTC)",
  ethereum: "Ethereum (ETH)",
  binancecoin: "BNB",
  ripple: "XRP",
  solana: "Solana (SOL)",
  tron: "TRON (TRX)",
  hyperliquid: "Hyperliquid (HYPE)",
  dogecoin: "Dogecoin (DOGE)",
  zcash: "Zcash (ZEC)",
  stellar: "Stellar (XLM)",
  monero: "Monero (XMR)",
  chainlink: "Chainlink (LINK)",
  cardano: "Cardano (ADA)",
  "bitcoin-cash": "Bitcoin Cash (BCH)",
  "the-open-network": "Toncoin (TON)",
  litecoin: "Litecoin (LTC)",
  sui: "Sui (SUI)",
  "hedera-hashgraph": "Hedera (HBAR)",
  "avalanche-2": "Avalanche (AVAX)",
  near: "NEAR Protocol (NEAR)",
};

// Server-side proxy so the browser never talks to CoinGecko directly (avoids
// CORS issues and lets us cache/rate-limit if traffic grows).
dcaSimulatorRoute.get("/api/dca-data", async (c) => {
  const coin = c.req.query("coin") ?? "bitcoin";
  const days = c.req.query("days") ?? "365";
  const geckoId = COINGECKO_IDS[coin];
  if (!geckoId) {
    return c.json({ error: "unknown coin" }, 400);
  }

  const upstream = await fetch(
    `https://api.coingecko.com/api/v3/coins/${geckoId}/market_chart?vs_currency=usd&days=${encodeURIComponent(days)}&interval=daily`,
    {
      headers: {
        accept: "application/json",
        "user-agent": "crypto-toolkit.jay-trading.workers.dev (contact: jonashaemmerle0504@gmail.com)",
      },
    },
  );

  if (!upstream.ok) {
    return c.json({ error: "upstream fetch failed" }, 502);
  }

  const data = (await upstream.json()) as { prices?: [number, number][] };
  return c.json({ prices: data.prices ?? [] }, 200, {
    "Cache-Control": "public, max-age=3600",
  });
});

dcaSimulatorRoute.get("/tools/dca-simulator", (c) => {
  const options = Object.keys(COINGECKO_IDS)
    .map((key) => `<option value="${key}"${key === "bitcoin" ? " selected" : ""}>${COIN_LABELS[key]}</option>`)
    .join("");

  const body = `
<h1>DCA-Simulator</h1>
<p class="lede">Simuliert, wie sich ein fester Betrag, den du jeden Monat investierst (Dollar-Cost-Averaging), auf Basis echter historischer Kurse geschlagen hätte. Daten von CoinGecko, 20 Coins zur Auswahl.</p>

<div class="tool-grid">
  <div class="panel">
    <form id="dca-form">
      <label for="coin">Coin</label>
      <select id="coin">${options}</select>

      <label for="amount">Betrag pro Monat (USD)</label>
      <input type="number" id="amount" step="any" min="1" value="100" required />

      <label for="months">Zeitraum (Monate zurück)</label>
      <input type="number" id="months" min="1" max="12" value="12" required />
      <p class="hint">Max. 12 Monate — die kostenlose CoinGecko-API begrenzt die Historie auf ca. 1 Jahr täglicher Daten.</p>

      <button type="submit">Simulieren</button>
    </form>
  </div>

  <div class="result-panel empty" id="result-wrap">
    <span>Fülle das Formular aus, um dein Ergebnis zu sehen.</span>
  </div>
</div>

<p class="disclaimer">Keine Anlageberatung. Vergangene Kursentwicklung ist keine Garantie für die Zukunft.</p>

<script>
(function () {
  var labels = ${JSON.stringify(COIN_LABELS)};

  function stat(label, value, extraClass) {
    return '<div class="stat' + (extraClass ? ' ' + extraClass : '') + '"><div class="label">' + label + '</div><div class="value">' + value + '</div></div>';
  }

  function sparkline(prices) {
    if (prices.length < 2) return '';
    var vals = prices.map(function (p) { return p[1]; });
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var range = max - min || 1;
    var w = 100, h = 32;
    var points = vals.map(function (v, i) {
      var x = (i / (vals.length - 1)) * w;
      var y = h - ((v - min) / range) * h;
      return x.toFixed(2) + ',' + y.toFixed(2);
    }).join(' ');
    var up = vals[vals.length - 1] >= vals[0];
    var color = up ? 'var(--profit)' : 'var(--loss)';
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" style="width:100%;height:60px;margin-top:0.75rem;display:block;">' +
      '<polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="1.5" vector-effect="non-scaling-stroke" /></svg>';
  }

  document.getElementById('dca-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var coin = document.getElementById('coin').value;
    var amount = parseFloat(document.getElementById('amount').value);
    var months = parseInt(document.getElementById('months').value, 10);
    var resultWrap = document.getElementById('result-wrap');
    resultWrap.className = 'result-panel';
    resultWrap.innerHTML = '<span>Lade Kursdaten für ' + labels[coin] + '...</span>';

    try {
      var days = Math.min(months * 30, 365);
      var res = await fetch('/api/dca-data?coin=' + coin + '&days=' + days);
      var json = await res.json();
      var prices = json.prices || [];
      if (!prices.length) {
        resultWrap.innerHTML = '<div class="result-note error">Keine Kursdaten erhalten — bitte später erneut versuchen.</div>';
        return;
      }

      var step = Math.max(Math.floor(prices.length / months), 1);
      var totalInvested = 0;
      var totalUnits = 0;
      var buys = 0;
      for (var i = 0; i < prices.length && buys < months; i += step) {
        var price = prices[i][1];
        totalUnits += amount / price;
        totalInvested += amount;
        buys++;
      }

      var currentPrice = prices[prices.length - 1][1];
      var currentValue = totalUnits * currentPrice;
      var pnl = currentValue - totalInvested;
      var pnlPct = (pnl / totalInvested) * 100;
      var pnlClass = pnl >= 0 ? 'profit' : 'loss';

      resultWrap.innerHTML =
        '<div class="stat-grid">' +
        stat('Aktueller Wert', currentValue.toFixed(2) + ' USD', 'highlight') +
        stat('Investiert', totalInvested.toFixed(2) + ' USD (' + buys + 'x)') +
        stat('Gewinn/Verlust', pnl.toFixed(2) + ' USD', pnlClass) +
        stat('Rendite', pnlPct.toFixed(1) + '%', pnlClass) +
        '</div>' + sparkline(prices) + ${JSON.stringify(renderAffiliateCta("Überzeugt? Direkt kaufen:"))};
    } catch (err) {
      resultWrap.innerHTML = '<div class="result-note error">Fehler beim Laden der Daten. Bitte später erneut versuchen.</div>';
    }
  });
})();
</script>
`;

  return c.html(
    renderPage(
      {
        title: "DCA-Simulator für 20 Kryptowährungen — Crypto Toolkit",
        description:
          "Simuliere kostenlos, wie sich monatliches Dollar-Cost-Averaging in Bitcoin, Ethereum, Solana und 17 weiteren Coins historisch entwickelt hätte.",
        path: "/tools/dca-simulator",
      },
      body,
    ),
  );
});
