/* eslint-disable */
// Build-time prerender for static/marketing routes.
// Serves the built SPA on a local port, navigates a headless Chromium to each
// listed route, waits for React to render, then writes the resulting HTML to
// build/<route>/index.html so Apache can serve it as static HTML.

const path = require("path");
const fs = require("fs");
const http = require("http");
const handler = require("serve-handler");
const puppeteer = require("puppeteer");

const BUILD_DIR = path.resolve(__dirname, "..", "build");
const PORT = 45678;
const PROD_ORIGIN = "https://appcap.ai/staging";
const LOCAL_ORIGIN = `http://localhost:${PORT}`;

// Order matters: prerender "/" LAST. The local server falls back to
// build/index.html for any path without a folder match. If we wrote "/"
// first, every subsequent route would be served the Home snapshot (with
// non-empty #root), triggering bogus React hydration on routes that haven't
// rendered yet.
const ROUTES = [
  "/about-us",
  "/contact",
  "/faq",
  "/how-it-works",
  "/privacy-policy",
  "/terms-of-service",
  "/login",
  "/sign-up",
  "/forgot-password",
  "/404",
  "/",
];

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) =>
      handler(req, res, {
        public: BUILD_DIR,
        rewrites: [{ source: "**", destination: "/index.html" }],
      })
    );
    server.on("error", reject);
    server.listen(PORT, () => resolve(server));
  });
}

function routeToFilePath(route) {
  if (route === "/") return path.join(BUILD_DIR, "index.html");
  const safe = route.replace(/^\/+|\/+$/g, "");
  return path.join(BUILD_DIR, safe, "index.html");
}

async function snapshot(browser, route) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Rewrite production-origin asset URLs to localhost so we capture the just-
  // built bundle (the deployed HTML has hard-coded https://appcap.ai/... paths
  // because of PUBLIC_URL). Block all other third-party hosts so Stripe/Google
  // OAuth/analytics don't hang the snapshot.
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    try {
      const url = req.url();
      if (url.startsWith(PROD_ORIGIN + "/") || url === PROD_ORIGIN) {
        const newUrl = LOCAL_ORIGIN + url.slice(PROD_ORIGIN.length);
        return req.continue({ url: newUrl });
      }
      const u = new URL(url);
      if (u.hostname === "localhost" || u.hostname === "127.0.0.1") {
        return req.continue();
      }
      return req.abort();
    } catch {
      return req.continue();
    }
  });

  const url = `http://localhost:${PORT}${route}`;
  await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });

  // Wait for React to actually populate #root.
  await page
    .waitForFunction(
      "document.getElementById('root') && document.getElementById('root').children.length > 0",
      { timeout: 30000 }
    )
    .catch(() => {});

  // Give effects/state a moment to settle.
  await new Promise((r) => setTimeout(r, 1500));

  // React 19 hoists <title>/<meta>/<link rel="canonical"> tags into <head>
  // but the original template tags stay, producing duplicates. Keep only the
  // first occurrence of each (React's are first, since head-hoisted tags are
  // prepended in render order).
  await page.evaluate(() => {
    const head = document.head;
    const dropAfterFirst = (selector) => {
      const els = head.querySelectorAll(selector);
      for (let i = 1; i < els.length; i++) els[i].remove();
    };
    dropAfterFirst("title");
    dropAfterFirst('link[rel="canonical"]');

    const seenMeta = new Set();
    head.querySelectorAll("meta[name], meta[property]").forEach((m) => {
      const key =
        (m.getAttribute("name") || "name:") +
        "|" +
        (m.getAttribute("property") || "prop:");
      if (seenMeta.has(key)) m.remove();
      else seenMeta.add(key);
    });
  });

  let html = await page.content();
  // Rewrite the intercepted localhost URLs back to the production origin so
  // the saved HTML matches what the live server will deliver.
  html = html.split(LOCAL_ORIGIN).join(PROD_ORIGIN);
  await page.close();

  if (errors.length) {
    console.warn(`  ! ${route} produced ${errors.length} page error(s):`);
    errors.forEach((e) => console.warn(`    - ${e.split("\n")[0]}`));
  }

  return html;
}

(async () => {
  if (!fs.existsSync(BUILD_DIR)) {
    console.error(`Build dir not found at ${BUILD_DIR}. Run 'npm run build' first.`);
    process.exit(1);
  }

  console.log(`Prerendering ${ROUTES.length} routes...`);
  const server = await startServer();
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    for (const route of ROUTES) {
      const html = await snapshot(browser, route);
      const out = routeToFilePath(route);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, html);
      console.log(`  ✓ ${route.padEnd(22)} -> ${path.relative(process.cwd(), out)} (${html.length} bytes)`);
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log("Prerender complete.");
})().catch((err) => {
  console.error("Prerender failed:", err);
  process.exit(1);
});
