import { Hono } from "hono";
import { renderPage } from "../../lib/layout.js";
import { renderAffiliateCta } from "../../lib/affiliates.js";

export const positionSizeRoute = new Hono();

positionSizeRoute.get("/tools/position-size-rechner", (c) => {
  const body = `
<h1>Position-Size-Rechner</h1>
<p class="lede">Errechnet deine Positionsgröße basierend auf Risikomanagement — wahlweise als Prozent vom Konto, als fixer Risikobetrag, oder rückwärts: aus fixem Risikobetrag und gewünschter Positionsgröße den passenden Stop-Loss.</p>

<div class="tool-grid">
  <div class="panel">
    <div class="tabs">
      <button type="button" class="tab-btn active" data-tab="pct">% vom Konto</button>
      <button type="button" class="tab-btn" data-tab="fixed">Fixer Betrag</button>
      <button type="button" class="tab-btn" data-tab="reverse">Betrag → Stop</button>
    </div>

    <div class="tab-panel active" data-panel="pct">
      <form id="form-pct">
        <label for="pct-balance">Kontogröße (USDT/EUR)</label>
        <input type="number" id="pct-balance" step="any" min="0" value="1000" required />

        <label for="pct-risk">Risiko pro Trade (%)</label>
        <input type="number" id="pct-risk" step="any" min="0" max="100" value="1" required />

        <label for="pct-entry">Entry-Preis</label>
        <input type="number" id="pct-entry" step="any" min="0" value="100" required />

        <label for="pct-stop">Stop-Loss-Preis</label>
        <input type="number" id="pct-stop" step="any" min="0" value="95" required />

        <button type="submit">Berechnen</button>
      </form>
    </div>

    <div class="tab-panel" data-panel="fixed">
      <form id="form-fixed">
        <label for="fixed-amount">Risikobetrag (USDT/EUR)</label>
        <input type="number" id="fixed-amount" step="any" min="0" value="5" required />
        <p class="hint">Statt in %: du legst direkt fest, wie viel du beim Stop-Loss maximal verlieren willst.</p>

        <label for="fixed-entry">Entry-Preis</label>
        <input type="number" id="fixed-entry" step="any" min="0" value="100" required />

        <label for="fixed-stop">Stop-Loss-Preis</label>
        <input type="number" id="fixed-stop" step="any" min="0" value="95" required />

        <button type="submit">Berechnen</button>
      </form>
    </div>

    <div class="tab-panel" data-panel="reverse">
      <form id="form-reverse">
        <label for="rev-amount">Risikobetrag (USDT/EUR)</label>
        <input type="number" id="rev-amount" step="any" min="0" value="5" required />

        <label for="rev-entry">Entry-Preis</label>
        <input type="number" id="rev-entry" step="any" min="0" value="100" required />

        <label for="rev-value">Gewünschter Positionswert (USDT/EUR)</label>
        <input type="number" id="rev-value" step="any" min="0" value="200" required />
        <p class="hint">Wie groß die Position sein soll (Entry-Preis × Menge) — daraus wird der nötige Stop-Loss berechnet.</p>

        <label for="rev-dir">Richtung</label>
        <select id="rev-dir">
          <option value="long">Long</option>
          <option value="short">Short</option>
        </select>

        <button type="submit">Stop-Loss berechnen</button>
      </form>
    </div>
  </div>

  <div class="result-panel empty" id="result-wrap">
    <span>Fülle das Formular aus, um dein Ergebnis zu sehen.</span>
  </div>
</div>

<p class="disclaimer">Keine Anlageberatung. Das Tool rechnet nur die Mathematik des Risikomanagements, es bewertet nicht, ob ein Trade sinnvoll ist.</p>

<script>
(function () {
  var tabs = document.querySelectorAll('.tab-btn');
  var panels = document.querySelectorAll('.tab-panel');
  var resultWrap = document.getElementById('result-wrap');

  function resetResult() {
    resultWrap.className = 'result-panel empty';
    resultWrap.innerHTML = '<span>Fülle das Formular aus, um dein Ergebnis zu sehen.</span>';
  }

  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) { b.classList.remove('active'); });
      panels.forEach(function (p) { p.classList.remove('active'); });
      btn.classList.add('active');
      document.querySelector('.tab-panel[data-panel="' + btn.dataset.tab + '"]').classList.add('active');
      resetResult();
    });
  });

  function stat(label, value, extraClass) {
    return '<div class="stat' + (extraClass ? ' ' + extraClass : '') + '"><div class="label">' + label + '</div><div class="value">' + value + '</div></div>';
  }

  function showError(msg) {
    resultWrap.className = 'result-panel';
    resultWrap.innerHTML = '<div class="result-note error">' + msg + '</div>';
  }

  document.getElementById('form-pct').addEventListener('submit', function (e) {
    e.preventDefault();
    var balance = parseFloat(document.getElementById('pct-balance').value);
    var riskPct = parseFloat(document.getElementById('pct-risk').value);
    var entry = parseFloat(document.getElementById('pct-entry').value);
    var stop = parseFloat(document.getElementById('pct-stop').value);
    var stopDistance = Math.abs(entry - stop);

    if (!balance || !riskPct || !entry || stopDistance === 0) {
      showError('Bitte alle Felder ausfüllen. Entry und Stop-Loss dürfen nicht identisch sein.');
      return;
    }

    var riskAmount = balance * (riskPct / 100);
    var units = riskAmount / stopDistance;
    var positionValue = units * entry;
    var leverageNote = positionValue > balance
      ? '<div class="result-note warn">Positionswert (' + positionValue.toFixed(2) + ') übersteigt deine Kontogröße (' + balance.toFixed(2) + ') — das geht nur mit Hebel/Margin. Prüfe, ob dein Hebel dafür ausreicht.</div>'
      : '';

    resultWrap.className = 'result-panel';
    resultWrap.innerHTML =
      '<div class="stat-grid">' +
      stat('Risikobetrag', riskAmount.toFixed(2), 'highlight') +
      stat('Positionsgröße', units.toFixed(6) + ' Einh.') +
      stat('Positionswert', positionValue.toFixed(2)) +
      '</div>' + leverageNote + ${JSON.stringify(renderAffiliateCta("Setup steht?"))};
  });

  document.getElementById('form-fixed').addEventListener('submit', function (e) {
    e.preventDefault();
    var riskAmount = parseFloat(document.getElementById('fixed-amount').value);
    var entry = parseFloat(document.getElementById('fixed-entry').value);
    var stop = parseFloat(document.getElementById('fixed-stop').value);
    var stopDistance = Math.abs(entry - stop);

    if (!riskAmount || !entry || stopDistance === 0) {
      showError('Bitte alle Felder ausfüllen. Entry und Stop-Loss dürfen nicht identisch sein.');
      return;
    }

    var units = riskAmount / stopDistance;
    var positionValue = units * entry;

    resultWrap.className = 'result-panel';
    resultWrap.innerHTML =
      '<div class="stat-grid">' +
      stat('Positionsgröße', units.toFixed(6) + ' Einh.', 'highlight') +
      stat('Positionswert', positionValue.toFixed(2)) +
      stat('Risikobetrag', riskAmount.toFixed(2)) +
      '</div>' + ${JSON.stringify(renderAffiliateCta("Setup steht?"))};
  });

  document.getElementById('form-reverse').addEventListener('submit', function (e) {
    e.preventDefault();
    var riskAmount = parseFloat(document.getElementById('rev-amount').value);
    var entry = parseFloat(document.getElementById('rev-entry').value);
    var positionValue = parseFloat(document.getElementById('rev-value').value);
    var isLong = document.getElementById('rev-dir').value === 'long';

    if (!riskAmount || !entry || !positionValue) {
      showError('Bitte alle Felder ausfüllen.');
      return;
    }

    var units = positionValue / entry;
    var stopDistance = riskAmount / units;
    var stopPrice = isLong ? entry - stopDistance : entry + stopDistance;

    if (isLong && stopPrice <= 0) {
      showError('Der Risikobetrag ist im Verhältnis zum Positionswert so hoch, dass der Stop-Loss unter 0 läge. Positionswert erhöhen oder Risikobetrag senken.');
      return;
    }

    resultWrap.className = 'result-panel';
    resultWrap.innerHTML =
      '<div class="stat-grid">' +
      stat('Stop-Loss-Preis', stopPrice.toFixed(6), 'highlight') +
      stat('Stop-Abstand', stopDistance.toFixed(6)) +
      stat('Menge', units.toFixed(6) + ' Einh.') +
      '</div>' + ${JSON.stringify(renderAffiliateCta("Setup steht?"))};
  });
})();
</script>
`;

  return c.html(
    renderPage(
      {
        title: "Position-Size-Rechner für Krypto-Trading — Crypto Toolkit",
        description:
          "Berechne kostenlos deine Positionsgröße — in % vom Konto, als fixer Risikobetrag (z.B. 5 USDT), oder rückwärts: den passenden Stop-Loss aus Risikobetrag und Positionswert.",
        path: "/tools/position-size-rechner",
      },
      body,
    ),
  );
});
