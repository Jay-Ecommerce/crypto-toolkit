import { Hono } from "hono";
import { renderPage } from "../../lib/layout.js";

export const taxEstimateRoute = new Hono();

taxEstimateRoute.get("/tools/steuer-schaetzer", (c) => {
  const body = `
<h1>Krypto-Steuer-Schätzer (Deutschland)</h1>
<p class="lede">Grobe Ersteinschätzung nach der aktuellen Faustregel für private Veräußerungsgeschäfte (§23 EStG): Haltefrist über 1 Jahr = i.d.R. steuerfrei; darunter zählt der Gewinn zu den "sonstigen Einkünften" und ist steuerfrei, solange die Summe aller solcher Gewinne im Jahr unter der Freigrenze von 1.000&nbsp;€ bleibt (wird die Grenze überschritten, ist der <em>gesamte</em> Betrag steuerpflichtig, nicht nur der übersteigende Teil).</p>

<div class="tool-grid">
  <div class="panel">
    <form id="tax-form">
      <label for="buy-date">Kaufdatum</label>
      <input type="date" id="buy-date" required />

      <label for="sell-date">Verkaufsdatum</label>
      <input type="date" id="sell-date" required />

      <label for="buy-price">Kaufpreis (EUR, gesamt)</label>
      <input type="number" id="buy-price" step="any" min="0" value="1000" required />

      <label for="sell-price">Verkaufspreis (EUR, gesamt)</label>
      <input type="number" id="sell-price" step="any" min="0" value="1500" required />

      <label for="other-gains">Sonstige Gewinne priv. Veräußerungsgeschäfte dieses Jahr (EUR, ohne diesen Trade)</label>
      <input type="number" id="other-gains" step="any" min="0" value="0" required />

      <button type="submit">Schätzen</button>
    </form>
  </div>

  <div class="result-panel empty" id="result-wrap">
    <span>Fülle das Formular aus, um dein Ergebnis zu sehen.</span>
  </div>
</div>

<p class="disclaimer"><strong>Keine Steuerberatung.</strong> Dies ist eine vereinfachte Faustregel-Rechnung ohne Berücksichtigung von Sonderfällen (z.B. Staking/Lending-Auswirkung auf die Haltefrist, FIFO/Verbrauchsreihenfolge bei mehreren Käufen, Verlustverrechnung). Für eine verbindliche Einschätzung immer einen Steuerberater konsultieren.</p>

<script>
document.getElementById('tax-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var buyDate = new Date(document.getElementById('buy-date').value);
  var sellDate = new Date(document.getElementById('sell-date').value);
  var buyPrice = parseFloat(document.getElementById('buy-price').value);
  var sellPrice = parseFloat(document.getElementById('sell-price').value);
  var otherGains = parseFloat(document.getElementById('other-gains').value) || 0;
  var resultWrap = document.getElementById('result-wrap');

  function stat(label, value, extraClass) {
    return '<div class="stat' + (extraClass ? ' ' + extraClass : '') + '"><div class="label">' + label + '</div><div class="value">' + value + '</div></div>';
  }

  if (isNaN(buyDate.getTime()) || isNaN(sellDate.getTime()) || sellDate < buyDate) {
    resultWrap.className = 'result-panel';
    resultWrap.innerHTML = '<div class="result-note error">Bitte gültige Daten angeben. Verkaufsdatum muss nach dem Kaufdatum liegen.</div>';
    return;
  }

  var holdingDays = Math.round((sellDate - buyDate) / (1000 * 60 * 60 * 24));
  var gain = sellPrice - buyPrice;
  resultWrap.className = 'result-panel';

  if (holdingDays > 365) {
    resultWrap.innerHTML =
      '<div class="stat-grid">' +
      stat('Haltefrist', holdingDays + ' Tage') +
      stat('Ergebnis', 'Steuerfrei', 'highlight profit') +
      '</div><div class="result-note">Über 1 Jahr gehalten — nach der Faustregel wäre dieser Gewinn steuerfrei, unabhängig von der Höhe.</div>';
    return;
  }

  var totalGains = otherGains + Math.max(gain, 0);
  var overFreigrenze = totalGains > 1000;

  resultWrap.innerHTML =
    '<div class="stat-grid">' +
    stat('Haltefrist', holdingDays + ' Tage') +
    stat('Gewinn (dieser Trade)', gain.toFixed(2) + ' EUR', gain >= 0 ? 'profit' : 'loss') +
    stat('Gewinne gesamt (Jahr)', totalGains.toFixed(2) + ' EUR') +
    stat('Einschätzung', overFreigrenze ? 'Steuerpflichtig' : 'Steuerfrei', overFreigrenze ? 'loss' : 'highlight profit') +
    '</div>' +
    (overFreigrenze
      ? '<div class="result-note warn">Freigrenze von 1.000 EUR überschritten — der gesamte Betrag wäre nach der Faustregel potenziell steuerpflichtig (zu deinem persönlichen Einkommensteuersatz).</div>'
      : '<div class="result-note">Unter der 1.000-EUR-Freigrenze — nach der Faustregel voraussichtlich steuerfrei.</div>');
});
</script>
`;

  return c.html(
    renderPage(
      {
        title: "Krypto-Steuer-Schätzer für Deutschland — Crypto Toolkit",
        description:
          "Kostenlose Ersteinschätzung, ob ein Krypto-Verkauf nach deutscher Faustregel (Haltefrist, 1.000-EUR-Freigrenze) steuerfrei sein könnte. Keine Steuerberatung.",
        path: "/tools/steuer-schaetzer",
      },
      body,
    ),
  );
});
