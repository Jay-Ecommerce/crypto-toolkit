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
  ["/tools/position-size-rechner", "Position-Size-Rechner"],
  ["/tools/dca-simulator", "DCA-Simulator"],
  ["/tools/steuer-schaetzer", "Steuer-Schätzer"],
  ["/guides", "Guides"],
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
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<style>
  :root { color-scheme: light dark; }
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 760px; margin: 0 auto; padding: 0 1.5rem 3rem; line-height: 1.6; color: #1a1a1a; background: #fff; }
  @media (prefers-color-scheme: dark) { body { color: #e8e8e8; background: #111; } code { background: #222 !important; } th { background: #1a1a1a !important; } input, select { background: #1a1a1a !important; color: #e8e8e8 !important; border-color: #444 !important; } table, th, td { border-color: #333 !important; } }
  header { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; padding: 1.25rem 0; border-bottom: 1px solid #e2e2e2; margin-bottom: 2rem; }
  header a.brand { font-weight: 700; text-decoration: none; color: inherit; font-size: 1.1rem; }
  nav { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.92rem; }
  nav a { color: inherit; text-decoration: none; opacity: 0.75; }
  nav a[aria-current="page"] { opacity: 1; font-weight: 600; }
  h1 { font-size: 1.75rem; }
  code { background: #f2f2f2; padding: 0.15em 0.4em; border-radius: 4px; }
  ul { padding-left: 1.25rem; }
  label { display: block; margin: 0.9rem 0 0.3rem; font-size: 0.92rem; font-weight: 600; }
  input, select { width: 100%; padding: 0.55rem 0.7rem; border: 1px solid #ccc; border-radius: 6px; font-size: 1rem; box-sizing: border-box; }
  button { margin-top: 1.25rem; padding: 0.65rem 1.3rem; border: none; border-radius: 6px; background: #1a1a1a; color: #fff; font-size: 1rem; cursor: pointer; }
  .result { margin-top: 1.5rem; padding: 1rem 1.25rem; background: #f7f7f7; border-radius: 8px; }
  @media (prefers-color-scheme: dark) { .result { background: #1a1a1a; } }
  .disclaimer { font-size: 0.85rem; opacity: 0.75; margin-top: 1rem; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: 0.95rem; }
  th, td { text-align: left; padding: 0.5rem 0.75rem; border: 1px solid #ddd; vertical-align: top; }
  th { background: #f7f7f7; }
  footer { margin-top: 3rem; font-size: 0.85rem; opacity: 0.7; border-top: 1px solid #e2e2e2; padding-top: 1.5rem; }
  .card-grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); margin: 1.5rem 0; }
  .card { border: 1px solid #e2e2e2; border-radius: 10px; padding: 1.1rem; text-decoration: none; color: inherit; }
  .card h3 { margin: 0 0 0.4rem; font-size: 1.05rem; }
  .card p { margin: 0; font-size: 0.9rem; opacity: 0.8; }
</style>
</head>
<body>
<header>
  <a class="brand" href="/">${SITE_NAME}</a>
  <nav>${nav}</nav>
</header>
${bodyHtml}
<footer>
  <p>${SITE_NAME} — kostenlose Trading-Tools &amp; Guides. Keine Anlage- oder Steuerberatung, alle Angaben ohne Gewähr.</p>
</footer>
</body>
</html>`;
}

export { SITE_URL, SITE_NAME };
