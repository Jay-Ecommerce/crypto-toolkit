import { Hono } from "hono";
import { homeRoute } from "./routes/home.js";
import { positionSizeRoute } from "./routes/tools/position-size.js";
import { dcaSimulatorRoute } from "./routes/tools/dca-simulator.js";
import { taxEstimateRoute } from "./routes/tools/tax-estimate.js";
import { riskRewardRoute } from "./routes/tools/risk-reward.js";
import { guidesRoute } from "./routes/guides.js";
import { SITE_URL } from "./lib/layout.js";

const app = new Hono();

app.route("/", homeRoute);
app.route("/", positionSizeRoute);
app.route("/", dcaSimulatorRoute);
app.route("/", taxEstimateRoute);
app.route("/", riskRewardRoute);
app.route("/", guidesRoute);

app.get("/robots.txt", (c) =>
  c.text(`User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`),
);

app.get("/sitemap.xml", (c) => {
  const paths = [
    "/",
    "/tools/position-size-rechner",
    "/tools/dca-simulator",
    "/tools/steuer-schaetzer",
    "/tools/risk-reward-rechner",
    "/guides",
    "/guides/position-sizing-1-prozent-regel",
    "/guides/dca-funktioniert-es-wirklich",
  ];
  const urls = paths.map((p) => `<url><loc>${SITE_URL}${p}</loc></url>`).join("");
  return c.body(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, 200, {
    "Content-Type": "application/xml",
  });
});

export default app;
