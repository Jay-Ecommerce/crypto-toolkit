import { Hono } from "hono";
import { renderPage } from "../../lib/layout.js";

export const positionSizeRoute = new Hono();

positionSizeRoute.get("/tools/position-size-rechner", (c) => {
  const body = `
<h1>Position-Size-Rechner</h1>
<p>Errechnet, wie groß deine Position sein darf, damit du bei Erreichen des Stop-Loss nur den von dir festgelegten Prozentsatz deines Kontos verlierst.</p>

<form id="calc-form">
  <label for="balance">Kontogröße (USDT/EUR)</label>
  <input type="number" id="balance" step="any" min="0" value="1000" required />

  <label for="risk">Risiko pro Trade (%)</label>
  <input type="number" id="risk" step="any" min="0" max="100" value="1" required />

  <label for="entry">Entry-Preis</label>
  <input type="number" id="entry" step="any" min="0" value="100" required />

  <label for="stop">Stop-Loss-Preis</label>
  <input type="number" id="stop" step="any" min="0" value="95" required />

  <button type="submit">Berechnen</button>
</form>

<div class="result" id="result" hidden></div>

<p class="disclaimer">Keine Anlageberatung. Das Tool rechnet nur die Mathematik des Risikomanagements, es bewertet nicht, ob ein Trade sinnvoll ist.</p>

<script>
document.getElementById('calc-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var balance = parseFloat(document.getElementById('balance').value);
  var riskPct = parseFloat(document.getElementById('risk').value);
  var entry = parseFloat(document.getElementById('entry').value);
  var stop = parseFloat(document.getElementById('stop').value);

  var result = document.getElementById('result');
  var stopDistance = Math.abs(entry - stop);

  if (!balance || !riskPct || !entry || stopDistance === 0) {
    result.hidden = false;
    result.innerHTML = '<strong>Bitte alle Felder ausfüllen.</strong> Entry und Stop-Loss dürfen nicht identisch sein.';
    return;
  }

  var riskAmount = balance * (riskPct / 100);
  var units = riskAmount / stopDistance;
  var positionValue = units * entry;
  var leverageNote = positionValue > balance
    ? '<p>Positionswert übersteigt deine Kontogröße (' + positionValue.toFixed(2) + ' vs. ' + balance.toFixed(2) + ') — das geht nur mit Hebel/Margin. Prüfe, ob dein Hebel dafür ausreicht.</p>'
    : '';

  result.hidden = false;
  result.innerHTML =
    '<p><strong>Risikobetrag:</strong> ' + riskAmount.toFixed(2) + '</p>' +
    '<p><strong>Positionsgröße:</strong> ' + units.toFixed(6) + ' Einheiten</p>' +
    '<p><strong>Positionswert:</strong> ' + positionValue.toFixed(2) + '</p>' +
    leverageNote;
});
</script>
`;

  return c.html(
    renderPage(
      {
        title: "Position-Size-Rechner für Krypto-Trading — Crypto Toolkit",
        description:
          "Berechne kostenlos deine Positionsgröße basierend auf Kontogröße, Risiko pro Trade und Stop-Loss-Abstand.",
        path: "/tools/position-size-rechner",
      },
      body,
    ),
  );
});
