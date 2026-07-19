import { Hono } from "hono";
import { renderPage, SITE_URL } from "../../lib/layout.js";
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
// Always fetches/caches the full ~365-day series per coin, regardless of
// what date range the visitor picked — cache key is coin-only so it's a
// single shared cache entry per coin instead of fragmenting across every
// possible months-value a visitor might choose. The frontend slices the
// range it needs client-side (see /tools/dca-simulator below). This also
// means warmDcaCache() only has to pre-fetch 20 things, not 20 x 12.
function dcaCacheKey(coin: string): Request {
  return new Request(`${SITE_URL}/api/dca-data?coin=${coin}`);
}

dcaSimulatorRoute.get("/api/dca-data", async (c) => {
  const coin = c.req.query("coin") ?? "bitcoin";
  const geckoId = COINGECKO_IDS[coin];
  if (!geckoId) {
    return c.json({ error: "unknown coin" }, 400);
  }

  const cache = caches.default;
  const cacheKey = dcaCacheKey(coin);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  // Tried Binance's public klines API as a faster, unthrottled alternative
  // (checked live 2026-07-19) — dead end: Binance's CloudFront hard-blocks
  // Cloudflare Workers' shared egress IPs with a 403 on every request, not
  // just under load, confirmed via `wrangler tail`. CoinGecko it is; the
  // cache above plus the hourly warm-up cron (see warmDcaCache) are what
  // actually make this reliable — a handful of retries alone weren't enough,
  // CoinGecko's throttling of the shared Workers IP pool outlasted them.
  const prices = await fetchCoinGeckoPrices(geckoId);

  if (!prices) {
    return c.json({ error: "upstream_fetch_failed" }, 502);
  }

  const response = c.json({ prices }, 200, {
    "Cache-Control": "public, max-age=3600",
  });
  c.executionCtx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
});

// Warms exactly one still-missing coin per call, synchronously — a real fix
// for a real bug: the first version of this tried to warm all 20 coins in
// one go via ctx.waitUntil(), and Cloudflare killed it partway through
// ("waitUntil() tasks did not complete within the allowed time after
// invocation end and have been cancelled", confirmed via `wrangler tail`).
// One coin per invocation comfortably fits any such budget. Call this
// repeatedly (or just wait for the cron) to fill the cache; it no-ops once
// everything's warm.
dcaSimulatorRoute.get("/api/dca-data/warm-cache", async (c) => {
  const result = await warmNextMissingCoin();
  return c.json(result);
});

async function fetchCoinGeckoPrices(geckoId: string): Promise<[number, number][] | null> {
  const url = `https://api.coingecko.com/api/v3/coins/${geckoId}/market_chart?vs_currency=usd&days=365&interval=daily`;
  const opts = {
    headers: {
      accept: "application/json",
      "user-agent": "crypto-toolkit.jay-trading.workers.dev (contact: jonashaemmerle0504@gmail.com)",
    },
  };
  const backoffsMs = [400, 1200, 2500];
  try {
    for (let attempt = 0; attempt <= backoffsMs.length; attempt++) {
      const res = await fetch(url, opts);
      if (res.ok) {
        const data = (await res.json()) as { prices?: [number, number][] };
        return data.prices ?? [];
      }
      if (res.status !== 429 || attempt === backoffsMs.length) return null;
      await new Promise((resolve) => setTimeout(resolve, backoffsMs[attempt]));
    }
    return null;
  } catch {
    return null;
  }
}

// Finds the first coin without a warm cache entry and fetches just that one.
// Used by both the manual endpoint above and the cron below — keeping each
// invocation to a single upstream call is what actually stays inside
// Cloudflare's execution budget (see the comment on the route above).
export async function warmNextMissingCoin(): Promise<{ coin: string | null; ok: boolean; remaining: number }> {
  const cache = caches.default;
  const coins = Object.keys(COINGECKO_IDS);
  const missing: string[] = [];
  for (const coin of coins) {
    if (!(await cache.match(dcaCacheKey(coin)))) missing.push(coin);
  }
  if (missing.length === 0) return { coin: null, ok: true, remaining: 0 };

  const coin = missing[0];
  const prices = await fetchCoinGeckoPrices(COINGECKO_IDS[coin]);
  if (prices) {
    const response = new Response(JSON.stringify({ prices }), {
      status: 200,
      headers: { "content-type": "application/json", "Cache-Control": "public, max-age=3600" },
    });
    await cache.put(dcaCacheKey(coin), response);
  }
  return { coin, ok: !!prices, remaining: missing.length - (prices ? 1 : 0) };
}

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
      // Backend always returns the full ~365-day series for the coin (one
      // shared cache entry per coin, pre-warmed hourly) — the requested
      // date range is applied client-side by slicing, not sent upstream.
      var url = '/api/dca-data?coin=' + coin;
      var res = await fetch(url);
      if (!res.ok) {
        await new Promise(function (r) { setTimeout(r, 1200); });
        res = await fetch(url);
      }
      var json = await res.json();
      var fullPrices = json.prices || [];
      if (!fullPrices.length) {
        resultWrap.innerHTML = '<div class="result-note error">Kursdaten-Anbieter (CoinGecko) ist gerade überlastet/limitiert. <button type="button" class="expand-btn" id="retry-btn">Erneut versuchen</button></div>';
        document.getElementById('retry-btn').addEventListener('click', function () {
          document.getElementById('dca-form').dispatchEvent(new Event('submit', { cancelable: true }));
        });
        return;
      }
      var days = Math.min(months * 30, fullPrices.length);
      var prices = fullPrices.slice(-days);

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
