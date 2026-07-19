import { Hono } from "hono";
import { renderPage } from "../../lib/layout.js";
import { renderAffiliateCta } from "../../lib/affiliates.js";

export const riskRewardRoute = new Hono();

riskRewardRoute.get("/tools/risk-reward-rechner", (c) => {
  const body = `
<h1>Chance-Risiko-Verhältnis-Rechner (Risk/Reward)</h1>
<p class="lede">Errechnet aus Entry, Stop-Loss und Take-Profit das Chance-Risiko-Verhältnis (CRV) eines Trades — und die Trefferquote, die du mindestens brauchst, damit sich der Trade langfristig lohnt.</p>

<div class="tool-grid">
  <div class="panel">
    <form id="calc-form">
      <label for="entry">Entry-Preis</label>
      <input type="number" id="entry" step="any" min="0" value="100" required />

      <label for="stop">Stop-Loss-Preis</label>
      <input type="number" id="stop" step="any" min="0" value="95" required />

      <label for="target">Take-Profit-Preis</label>
      <input type="number" id="target" step="any" min="0" value="115" required />

      <button type="submit">Berechnen</button>
    </form>
  </div>

  <div class="result-panel empty" id="result-wrap">
    <span>Fülle das Formular aus, um dein Ergebnis zu sehen.</span>
  </div>
</div>

<p class="disclaimer">Keine Anlageberatung. Das Tool rechnet nur die Mathematik von Chance und Risiko, es bewertet nicht, ob ein Trade sinnvoll ist oder das Kursziel realistisch ist.</p>

<script>
document.getElementById('calc-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var entry = parseFloat(document.getElementById('entry').value);
  var stop = parseFloat(document.getElementById('stop').value);
  var target = parseFloat(document.getElementById('target').value);
  var resultWrap = document.getElementById('result-wrap');
  var risk = Math.abs(entry - stop);
  var reward = Math.abs(target - entry);

  function stat(label, value, extraClass) {
    return '<div class="stat' + (extraClass ? ' ' + extraClass : '') + '"><div class="label">' + label + '</div><div class="value">' + value + '</div></div>';
  }

  if (!entry || risk === 0) {
    resultWrap.className = 'result-panel';
    resultWrap.innerHTML = '<div class="result-note error">Bitte alle Felder ausfüllen. Entry und Stop-Loss dürfen nicht identisch sein.</div>';
    return;
  }

  var isLong = target > entry;
  var directionOk = isLong ? stop < entry : stop > entry;
  var ratio = reward / risk;
  var breakevenWinRate = 100 / (1 + ratio);

  var warning = !directionOk
    ? '<div class="result-note warn">Stop-Loss und Take-Profit liegen auf der gleichen Seite des Entry-Preises — prüfe, ob Long/Short richtig eingegeben ist.</div>'
    : '';

  resultWrap.className = 'result-panel';
  resultWrap.innerHTML =
    '<div class="stat-grid">' +
    stat('Richtung', isLong ? 'Long' : 'Short') +
    stat('CRV', '1 : ' + ratio.toFixed(2), 'highlight') +
    stat('Nötige Trefferquote', breakevenWinRate.toFixed(1) + '%') +
    stat('Risiko / Einheit', risk.toFixed(6)) +
    stat('Chance / Einheit', reward.toFixed(6)) +
    '</div>' + warning + ${JSON.stringify(renderAffiliateCta("Setup steht?"))};
});
</script>
`;

  return c.html(
    renderPage(
      {
        title: "Chance-Risiko-Verhältnis-Rechner (Risk/Reward) — Crypto Toolkit",
        description:
          "Berechne kostenlos das Chance-Risiko-Verhältnis (CRV) eines Trades aus Entry, Stop-Loss und Take-Profit — inklusive nötiger Trefferquote zum Break-even.",
        path: "/tools/risk-reward-rechner",
      },
      body,
    ),
  );
});
