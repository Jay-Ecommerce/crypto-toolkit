import { Hono } from "hono";
import { renderPage } from "../lib/layout.js";

export const homeRoute = new Hono();

homeRoute.get("/", (c) => {
  const body = `
<section class="hero">
  <p class="kicker">Kostenlos &middot; kein Login &middot; keine Werbeanmeldung</p>
  <h1>Rechner &amp; Guides fürs Krypto-Trading</h1>
  <p class="lede">Praktische Tools, die ich selbst beim Trading benutze — Positionsgröße, Chance-Risiko, DCA-Simulation mit echten historischen Kursen für 20 Coins und eine grobe Steuer-Einschätzung für Deutschland.</p>
</section>

<div class="card-grid">
  <a class="card" href="/tools/position-size-rechner">
    <div class="icon">📐</div>
    <h3>Position-Size-Rechner</h3>
    <p>Wie viel darfst du pro Trade riskieren? In % vom Konto oder als fixer Betrag (z.B. 5 USDT) — inkl. Stop-Loss-Rückrechnung.</p>
  </a>
  <a class="card" href="/tools/dca-simulator">
    <div class="icon">📈</div>
    <h3>DCA-Simulator</h3>
    <p>Simuliere regelmäßiges Investieren mit echten historischen Kursen — jetzt für 20 Coins.</p>
  </a>
  <a class="card" href="/tools/risk-reward-rechner">
    <div class="icon">⚖️</div>
    <h3>Risk/Reward-Rechner</h3>
    <p>Chance-Risiko-Verhältnis aus Entry, Stop-Loss und Take-Profit — inkl. nötiger Trefferquote.</p>
  </a>
  <a class="card" href="/tools/steuer-schaetzer">
    <div class="icon">🧾</div>
    <h3>Krypto-Steuer-Schätzer (DE)</h3>
    <p>Grobe Einschätzung, ob ein Verkauf nach deutschem Recht steuerfrei sein könnte.</p>
  </a>
</div>

<h2>Guides</h2>
<p class="lede">Ausführlichere Artikel zu Trading-Grundlagen findest du unter <a href="/guides">/guides</a>.</p>

<h2>Entwickler-Tools</h2>
<p class="lede">Wir bauen auch kleine APIs für Entwickler: <a href="https://validate-api.jay-trading.workers.dev">Validate API</a> (E-Mail/IBAN/VAT/Kreditkarten-Validierung), <a href="https://qr-api.jay-trading.workers.dev">QR API</a> (QR-Code-Generierung) und <a href="https://currency-api.jay-trading.workers.dev">Currency API</a> (Wechselkurse).</p>
`;

  return c.html(
    renderPage(
      {
        title: "Crypto Toolkit — kostenlose Trading-Rechner & Guides",
        description:
          "Kostenlose Rechner für Krypto-Trader: Position-Size (inkl. Fixbetrag-Modus), Risk/Reward, DCA-Simulation für 20 Coins und eine grobe Steuer-Einschätzung für Deutschland. Ohne Login.",
        path: "/",
      },
      body,
    ),
  );
});
