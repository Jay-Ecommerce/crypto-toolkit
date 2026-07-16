import { Hono } from "hono";
import { renderPage } from "../../lib/layout.js";

export const dcaSimulatorRoute = new Hono();

const COINGECKO_IDS: Record<string, string> = {
  bitcoin: "bitcoin",
  ethereum: "ethereum",
  solana: "solana",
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
  const body = `
<h1>DCA-Simulator</h1>
<p>Simuliert, wie sich ein fester Betrag, den du jeden Monat investierst (Dollar-Cost-Averaging), auf Basis echter historischer Kurse geschlagen hätte. Daten von CoinGecko.</p>

<form id="dca-form">
  <label for="coin">Coin</label>
  <select id="coin">
    <option value="bitcoin">Bitcoin</option>
    <option value="ethereum">Ethereum</option>
    <option value="solana">Solana</option>
  </select>

  <label for="amount">Betrag pro Monat (USD)</label>
  <input type="number" id="amount" step="any" min="1" value="100" required />

  <label for="months">Zeitraum (Monate zurück, max. 365 Tage / ~12 Monate wegen kostenloser Datenquelle)</label>
  <input type="number" id="months" min="1" max="12" value="12" required />

  <button type="submit">Simulieren</button>
</form>

<div class="result" id="result" hidden></div>
<p class="disclaimer">Keine Anlageberatung. Vergangene Kursentwicklung ist keine Garantie für die Zukunft. Kostenlose CoinGecko-API begrenzt die Historie auf ca. 1 Jahr täglicher Daten.</p>

<script>
document.getElementById('dca-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  var coin = document.getElementById('coin').value;
  var amount = parseFloat(document.getElementById('amount').value);
  var months = parseInt(document.getElementById('months').value, 10);
  var result = document.getElementById('result');
  result.hidden = false;
  result.innerHTML = 'Lade Kursdaten...';

  try {
    var days = Math.min(months * 30, 365);
    var res = await fetch('/api/dca-data?coin=' + coin + '&days=' + days);
    var json = await res.json();
    var prices = json.prices || [];
    if (!prices.length) {
      result.innerHTML = 'Keine Kursdaten erhalten — bitte später erneut versuchen.';
      return;
    }

    // Pick one price point roughly every 30 days as the "monthly buy".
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

    result.innerHTML =
      '<p><strong>Investiert:</strong> ' + totalInvested.toFixed(2) + ' USD (' + buys + ' Käufe)</p>' +
      '<p><strong>Gehaltene Menge:</strong> ' + totalUnits.toFixed(6) + '</p>' +
      '<p><strong>Aktueller Wert:</strong> ' + currentValue.toFixed(2) + ' USD</p>' +
      '<p><strong>Gewinn/Verlust:</strong> ' + pnl.toFixed(2) + ' USD (' + pnlPct.toFixed(1) + '%)</p>';
  } catch (err) {
    result.innerHTML = 'Fehler beim Laden der Daten. Bitte später erneut versuchen.';
  }
});
</script>
`;

  return c.html(
    renderPage(
      {
        title: "DCA-Simulator für Bitcoin, Ethereum & Solana — Crypto Toolkit",
        description:
          "Simuliere kostenlos, wie sich monatliches Dollar-Cost-Averaging in Bitcoin, Ethereum oder Solana historisch entwickelt hätte.",
        path: "/tools/dca-simulator",
      },
      body,
    ),
  );
});
