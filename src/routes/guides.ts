import { Hono } from "hono";
import { renderPage } from "../lib/layout.js";

export const guidesRoute = new Hono();

const ARTICLES = [
  {
    slug: "position-sizing-1-prozent-regel",
    title: "Position Sizing beim Krypto-Trading: die 1%-Regel einfach erklärt",
    description:
      "Warum die meisten Trading-Konten nicht wegen falscher Coins, sondern wegen falscher Positionsgröße leerlaufen — und wie die 1%-Regel das verhindert.",
  },
  {
    slug: "dca-funktioniert-es-wirklich",
    title: "Dollar-Cost-Averaging bei Krypto: funktioniert es wirklich?",
    description:
      "Was DCA ist, wann die Strategie historisch gut funktioniert hat, und wo ihre Grenzen liegen — mit einem Rechner zum Selbst-Nachprüfen.",
  },
];

guidesRoute.get("/guides", (c) => {
  const list = ARTICLES.map(
    (a) =>
      `<a class="card" href="/guides/${a.slug}"><h3>${a.title}</h3><p>${a.description}</p></a>`,
  ).join("");

  return c.html(
    renderPage(
      {
        title: "Guides — Crypto Toolkit",
        description: "Praktische Guides rund ums Krypto-Trading: Risikomanagement, DCA, Steuern.",
        path: "/guides",
      },
      `<h1>Guides</h1><div class="card-grid">${list}</div>`,
    ),
  );
});

guidesRoute.get("/guides/position-sizing-1-prozent-regel", (c) => {
  const body = `
<h1>Position Sizing beim Krypto-Trading: die 1%-Regel einfach erklärt</h1>
<p>Die meisten Trading-Konten gehen nicht kaputt, weil der Trader die falschen Coins gehandelt hat — sondern weil eine einzelne Position zu groß war. Ein 80%-Gewinn-Trade bringt nichts, wenn eine schlechte Woche vorher 100% des Kontos vernichtet hat.</p>

<h2>Die Grundidee</h2>
<p>Die 1%-Regel besagt: riskiere pro Trade maximal 1% deines Gesamtkontos — nicht 1% deiner Positionsgröße, sondern 1% dessen, was du tatsächlich verlierst, wenn dein Stop-Loss auslöst.</p>

<h2>Warum das mehr schützt, als man denkt</h2>
<p>Bei 1% Risiko pro Trade braucht es <strong>10 Verlust-Trades in Folge</strong>, um etwa 10% des Kontos zu verlieren (durch den Zinseszinseffekt sogar etwas weniger). Bei 10% Risiko pro Trade reichen dagegen 3-4 Verlust-Trades, um die Hälfte des Kontos zu vernichten. Verlustserien sind normal — die Positionsgröße entscheidet, ob man sie übersteht.</p>

<h2>So rechnest du es aus</h2>
<ol>
  <li>Risikobetrag = Kontogröße × 1%</li>
  <li>Stop-Abstand = |Entry-Preis − Stop-Preis|</li>
  <li>Positionsgröße = Risikobetrag ÷ Stop-Abstand</li>
</ol>
<p>Beispiel: 1.000&nbsp;€ Konto, 1% Risiko = 10&nbsp;€. Entry bei 100, Stop bei 95 → Stop-Abstand 5. Positionsgröße = 10 ÷ 5 = 2 Einheiten (Positionswert 200&nbsp;€ bei Entry-Preis 100 — der Rest ist Hebel/Margin-Frage, nicht Risiko-Frage).</p>
<p>Den Rechner dafür gibt's hier: <a href="/tools/position-size-rechner">Position-Size-Rechner</a>.</p>

<h2>Häufiger Fehler</h2>
<p>Viele verwechseln Positionsgröße mit Risiko. Eine große Position mit engem Stop kann weniger riskant sein als eine kleine Position mit weitem Stop — es zählt allein der Betrag, den du beim Stop-Loss tatsächlich verlierst.</p>
`;

  return c.html(
    renderPage(
      {
        title: "Position Sizing beim Krypto-Trading: die 1%-Regel einfach erklärt",
        description:
          "Warum die meisten Trading-Konten wegen falscher Positionsgröße leerlaufen — und wie die 1%-Regel das verhindert.",
        path: "/guides/position-sizing-1-prozent-regel",
      },
      body,
    ),
  );
});

guidesRoute.get("/guides/dca-funktioniert-es-wirklich", (c) => {
  const body = `
<h1>Dollar-Cost-Averaging bei Krypto: funktioniert es wirklich?</h1>
<p>Dollar-Cost-Averaging (DCA) bedeutet: du investierst regelmäßig einen festen Betrag, unabhängig vom aktuellen Kurs — statt zu versuchen, den "richtigen" Einstiegszeitpunkt zu treffen.</p>

<h2>Warum DCA psychologisch funktioniert</h2>
<p>DCA nimmt die Entscheidung "kaufe ich jetzt oder warte ich" komplett raus. Das verhindert zwei der teuersten Fehler: alles auf einmal am (zufälligen) Hoch zu kaufen, oder aus Angst monatelang gar nicht zu kaufen.</p>

<h2>Was die Zahlen zeigen</h2>
<p>Bei sehr volatilen Assets wie Bitcoin oder Ethereum glättet DCA historisch betrachtet die Einstiegskurse spürbar — wer über 12 Monate regelmäßig gekauft hat, landet meist nah am Durchschnittskurs des Zeitraums, statt vom Timing eines einzelnen Tages abhängig zu sein.</p>

<h2>Die Grenzen von DCA</h2>
<ul>
  <li>In einem anhaltenden Abwärtstrend verliert man trotzdem Geld — DCA verhindert keine Verluste, es verteilt nur das Timing-Risiko.</li>
  <li>Bei einem einmaligen, großen Betrag schlägt eine Einmalanlage historisch öfter DCA (weil Märkte im Durchschnitt steigen) — DCA ist vor allem ein Werkzeug gegen die eigene Psychologie, keine mathematisch überlegene Strategie.</li>
</ul>

<h2>Selbst nachprüfen</h2>
<p>Statt das zu glauben, kannst du es an echten historischen Kursen nachrechnen: <a href="/tools/dca-simulator">DCA-Simulator</a>.</p>
`;

  return c.html(
    renderPage(
      {
        title: "Dollar-Cost-Averaging bei Krypto: funktioniert es wirklich?",
        description:
          "Was DCA ist, wann es historisch gut funktioniert hat, und wo die Grenzen liegen — mit Rechner zum Selbst-Nachprüfen.",
        path: "/guides/dca-funktioniert-es-wirklich",
      },
      body,
    ),
  );
});
