// Local server that mimics what production Apache + our .htaccess will do:
//   1. If the request maps to a real file, serve it.
//   2. Else if <path>/index.html exists, serve that.
//   3. Else fall back to /index.html (SPA).
//
// Because the build is configured with PUBLIC_URL=https://appcap.ai, the
// prerendered HTML hard-codes absolute URLs like
//   <link href="https://appcap.ai/assets/css/custom.css">
// On production that resolves to the local file; on localhost it would hit
// the live server. For a truthful local test we rewrite those URLs to
// http://localhost:<PORT> on the fly when serving HTML.
//
// Used only for local verification — NOT shipped to production.

const http = require("http");
const fs = require("fs");
const path = require("path");

const BUILD = path.resolve(__dirname, "..", "build");
const PORT = 3000;
const PROD_ORIGIN = "https://appcap.ai";
const LOCAL_ORIGIN = `http://localhost:${PORT}`;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".eot": "application/vnd.ms-fontobject",
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const candidates = [
    path.join(BUILD, clean),
    path.join(BUILD, clean, "index.html"),
    path.join(BUILD, "index.html"),
  ];
  for (const p of candidates) {
    try {
      const st = fs.statSync(p);
      if (st.isFile()) return p;
    } catch {}
  }
  return null;
}

http
  .createServer((req, res) => {
    const file = resolveFile(req.url);
    if (!file) {
      res.statusCode = 404;
      return res.end("Not found");
    }
    const ext = path.extname(file);
    res.setHeader("Content-Type", MIME[ext] || "application/octet-stream");
    res.setHeader("Access-Control-Allow-Origin", "*");

    if (ext === ".html" || ext === ".css") {
      // Rewrite absolute production-origin URLs to localhost so assets/fonts
      // load from our local build instead of the live server.
      const body = fs
        .readFileSync(file, "utf8")
        .split(PROD_ORIGIN)
        .join(LOCAL_ORIGIN);
      res.end(body);
    } else {
      fs.createReadStream(file).pipe(res);
    }
  })
  .listen(PORT, () =>
    console.log(`apache-like verify server on http://localhost:${PORT}`)
  );
