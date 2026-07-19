export interface LayoutOptions {
  title: string;
  description: string;
  path: string;
  jsonLd?: Record<string, unknown>;
  bodyClass?: string;
}

const SITE_URL = "https://crypto-toolkit.jay-trading.workers.dev";
const SITE_NAME = "Crypto Toolkit";

const NAV_LINKS: Array<[string, string]> = [
  ["/", "Start"],
  ["/tools/position-size-rechner", "Position-Size"],
  ["/tools/dca-simulator", "DCA-Simulator"],
  ["/tools/risk-reward-rechner", "Risk/Reward"],
  ["/tools/steuer-schaetzer", "Steuer"],
  ["/guides", "Guides"],
];

const DEV_TOOLS_LINKS: Array<[string, string, string]> = [
  ["https://validate-api.jay-trading.workers.dev", "Validate API", "E-Mail, IBAN, VAT & Kreditkarten-Validierung"],
  ["https://qr-api.jay-trading.workers.dev", "QR API", "QR-Codes per API generieren"],
  ["https://currency-api.jay-trading.workers.dev", "Currency API", "Wechselkurse & Währungsumrechnung per API"],
];

export function renderPage(options: LayoutOptions, bodyHtml: string): string {
  const { title, description, path, jsonLd } = options;
  const canonical = `${SITE_URL}${path}`;

  const nav = NAV_LINKS.map(
    ([href, label]) =>
      `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${label}</a>`,
  ).join("");

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<meta name="description" content="${description}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${canonical}" />
<meta name="twitter:card" content="summary" />
<meta name="theme-color" content="#0a0e17" />
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<style>
:root {
  color-scheme: dark;
  --bg: #0a0e17;
  --bg-grid: #0d1220;
  --surface: #131a2a;
  --surface-2: #182036;
  --border: #232c42;
  --text: #eef1f8;
  --muted: #8b93a9;
  --accent: #2dd4bf;
  --accent-strong: #5eead4;
  --accent-ink: #04241f;
  --profit: #34d399;
  --loss: #f87171;
  --warn: #fbbf24;
  --radius: 14px;
  --mono: ui-monospace, "SF Mono", "Cascadia Code", Consolas, monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
}
* { box-sizing: border-box; }
html { background: var(--bg); }
body {
  font-family: var(--sans);
  max-width: 900px;
  margin: 0 auto;
  padding: 0 1.5rem 4rem;
  line-height: 1.6;
  color: var(--text);
  background:
    radial-gradient(ellipse 900px 400px at 50% -10%, rgba(45, 212, 191, 0.10), transparent),
    var(--bg);
}
a { color: var(--accent-strong); }
header {
  display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between;
  padding: 1.4rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 10;
  background: rgba(10, 14, 23, 0.85); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
}
header a.brand {
  font-weight: 800; text-decoration: none; color: var(--text); font-size: 1.15rem;
  display: flex; align-items: center; gap: 0.45rem; letter-spacing: -0.01em;
}
header a.brand .dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 10px var(--accent); }
nav { display: flex; gap: 1.35rem; flex-wrap: wrap; font-size: 0.88rem; }
nav a { color: var(--muted); text-decoration: none; font-weight: 600; transition: color 0.15s; }
nav a:hover { color: var(--text); }
nav a[aria-current="page"] { color: var(--accent-strong); }
h1 { font-size: 1.9rem; letter-spacing: -0.015em; margin-bottom: 0.5rem; }
h2 { font-size: 1.25rem; letter-spacing: -0.01em; margin-top: 2.2rem; }
p.lede { color: var(--muted); font-size: 1.02rem; max-width: 62ch; }
code { background: var(--surface-2); padding: 0.15em 0.45em; border-radius: 5px; font-family: var(--mono); font-size: 0.9em; }

/* ---- tool layout ---- */
.tool-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; margin-top: 1.5rem; align-items: start; }
@media (min-width: 720px) { .tool-grid { grid-template-columns: minmax(0, 380px) 1fr; } }
.panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.5rem; }

/* ---- tabs ---- */
.tabs { display: flex; gap: 0.4rem; margin-bottom: 1.25rem; background: var(--bg-grid); border: 1px solid var(--border); border-radius: 10px; padding: 0.3rem; }
.tab-btn { flex: 1; background: transparent; border: none; color: var(--muted); font-weight: 700; font-size: 0.84rem; padding: 0.55rem 0.5rem; border-radius: 7px; cursor: pointer; font-family: inherit; transition: all 0.15s; }
.tab-btn.active { background: var(--accent); color: var(--accent-ink); }
.tab-panel { display: none; }
.tab-panel.active { display: block; }

/* ---- forms ---- */
label { display: block; margin: 1rem 0 0.35rem; font-size: 0.82rem; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.02em; }
label:first-of-type { margin-top: 0; }
input, select {
  width: 100%; padding: 0.7rem 0.8rem; border: 1px solid var(--border); border-radius: 9px;
  font-size: 1rem; font-family: var(--mono); background: var(--bg-grid); color: var(--text);
}
select { font-family: var(--sans); }
input:focus, select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.15); }
button[type="submit"] {
  margin-top: 1.4rem; width: 100%; padding: 0.8rem 1.3rem; border: none; border-radius: 9px;
  background: var(--accent); color: var(--accent-ink); font-size: 0.98rem; font-weight: 800; cursor: pointer;
  transition: transform 0.1s, background 0.15s; font-family: inherit;
}
button[type="submit"]:hover { background: var(--accent-strong); }
button[type="submit"]:active { transform: scale(0.98); }
.hint { font-size: 0.8rem; color: var(--muted); margin-top: 0.35rem; }

/* ---- results ---- */
.result-panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.5rem; min-height: 100%; }
.result-panel.empty { display: flex; align-items: center; justify-content: center; color: var(--muted); font-size: 0.9rem; text-align: center; min-height: 220px; }
.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0.9rem; }
.stat {
  background: var(--bg-grid); border: 1px solid var(--border); border-radius: 10px; padding: 0.9rem 1rem;
}
.stat .label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); font-weight: 700; }
.stat .value { font-family: var(--mono); font-size: 1.4rem; font-weight: 700; margin-top: 0.25rem; letter-spacing: -0.01em; }
.stat.highlight { background: rgba(45, 212, 191, 0.08); border-color: rgba(45, 212, 191, 0.35); }
.stat.highlight .value { color: var(--accent-strong); }
.stat.profit .value, .stat .value.profit { color: var(--profit); }
.stat.loss .value, .stat .value.loss { color: var(--loss); }
.result-note { margin-top: 1rem; padding: 0.85rem 1rem; border-radius: 9px; font-size: 0.88rem; }
.result-note.warn { background: rgba(251, 191, 36, 0.1); border: 1px solid rgba(251, 191, 36, 0.3); color: #fde68a; }
.result-note.error { background: rgba(248, 113, 113, 0.1); border: 1px solid rgba(248, 113, 113, 0.3); color: #fca5a5; }

.disclaimer { font-size: 0.82rem; color: var(--muted); margin-top: 1.5rem; padding-top: 1rem; border-top: 1px dashed var(--border); }

/* ---- affiliate CTA ---- */
.affiliate-cta { margin-top: 1.1rem; padding: 1rem 1.1rem; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border); display: flex; flex-wrap: wrap; gap: 0.6rem 1rem; align-items: center; justify-content: space-between; }
.affiliate-cta .txt { font-size: 0.86rem; color: var(--muted); }
.affiliate-cta .txt strong { color: var(--text); }
.affiliate-cta .links { display: flex; gap: 0.6rem; flex-wrap: wrap; }
.affiliate-cta a.pill { font-size: 0.82rem; font-weight: 700; color: var(--accent-ink); background: var(--accent); padding: 0.45rem 0.85rem; border-radius: 999px; text-decoration: none; white-space: nowrap; }

/* ---- cards / home ---- */
.hero { padding: 1rem 0 0.5rem; }
.hero .kicker { font-size: 0.8rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent-strong); }
.card-grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); margin: 1.5rem 0; }
.card { border: 1px solid var(--border); background: var(--surface); border-radius: var(--radius); padding: 1.25rem; text-decoration: none; color: inherit; transition: border-color 0.15s, transform 0.15s; }
.card:hover { border-color: var(--accent); transform: translateY(-2px); }
.card .icon { font-size: 1.5rem; }
.card h3 { margin: 0.5rem 0 0.35rem; font-size: 1.05rem; color: var(--text); }
.card p { margin: 0; font-size: 0.88rem; color: var(--muted); }

table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: 0.92rem; }
th, td { text-align: left; padding: 0.55rem 0.75rem; border: 1px solid var(--border); vertical-align: top; }
th { background: var(--surface-2); }

footer { margin-top: 3.5rem; font-size: 0.83rem; color: var(--muted); border-top: 1px solid var(--border); padding-top: 1.5rem; }
footer .devtools a { color: var(--muted); margin-right: 0; }
footer .devtools { display: flex; gap: 0.3rem 0.9rem; flex-wrap: wrap; margin-top: 0.4rem; }
</style>
</head>
<body>
<header>
  <a class="brand" href="/"><span class="dot"></span>${SITE_NAME}</a>
  <nav>${nav}</nav>
</header>
${bodyHtml}
<footer>
  <p>${SITE_NAME} — kostenlose Trading-Tools &amp; Guides. Keine Anlage- oder Steuerberatung, alle Angaben ohne Gewähr.</p>
  <div class="devtools">Entwickler-Tools von uns: ${DEV_TOOLS_LINKS.map(
    ([href, label, note]) => `<a href="${href}" title="${note}">${label}</a>`,
  ).join(" · ")}</div>
</footer>
</body>
</html>`;
}

export { SITE_URL, SITE_NAME };
