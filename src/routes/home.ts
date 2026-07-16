import { Hono } from "hono";
import { renderPage } from "../lib/layout.js";

export const homeRoute = new Hono();

homeRoute.get("/", (c) => {
  const body = `
<h1>Kostenlose Rechner &amp; Guides fürs Krypto-Trading</h1>
<p>Praktische Tools, die ich selbst beim Trading benutze — Position-Sizing, DCA-Simulation und eine grobe Steuer-Einschätzung für Deutschland. Kein Login, keine Werbeanmeldung, direkt nutzbar.</p>

<div class="card-grid">
  <a class="card" href="/tools/position-size-rechner">
    <h3>Position-Size-Rechner</h3>
    <p>Wie viel darfst du pro Trade riskieren, basierend auf Kontogröße und Stop-Loss?</p>
  </a>
  <a class="card" href="/tools/dca-simulator">
    <h3>DCA-Simulator</h3>
    <p>Simuliere, wie sich regelmäßiges Investieren (Dollar-Cost-Averaging) historisch geschlagen hätte.</p>
  </a>
  <a class="card" href="/tools/steuer-schaetzer">
    <h3>Krypto-Steuer-Schätzer (DE)</h3>
    <p>Grobe Einschätzung, ob ein Verkauf nach deutschem Recht steuerfrei sein könnte.</p>
  </a>
</div>

<h2>Guides</h2>
<p>Ausführlichere Artikel zu Trading-Grundlagen findest du unter <a href="/guides">/guides</a>.</p>
`;

  return c.html(
    renderPage(
      {
        title: "Crypto Toolkit — kostenlose Trading-Rechner & Guides",
        description:
          "Kostenlose Rechner für Krypto-Trader: Position-Size, DCA-Simulation und eine grobe Steuer-Einschätzung für Deutschland. Ohne Login.",
        path: "/",
      },
      body,
    ),
  );
});
