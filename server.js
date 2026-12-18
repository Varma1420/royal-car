const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3000);
const API_TARGET = new URL(process.env.API_ORIGIN || "http://127.0.0.1:4000");
const ROOT_DIR = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8"
};

const BLOCKED_PREFIXES = ["/backend", "/.git", "/node_modules"];
const BLOCKED_FILES = new Set(["/server.js", "/package.json", "/package-lock.json", "/.env"]);

function proxyToBackend(req, res) {
  const headers = { ...req.headers, host: API_TARGET.host };

  const proxyReq = http.request(
    {
      protocol: API_TARGET.protocol,
      hostname: API_TARGET.hostname,
      port: API_TARGET.port,
      path: req.url,
      method: req.method,
      headers
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );

  proxyReq.on("error", (err) => {
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
    }
    res.end(
      JSON.stringify({
        error: {
          code: "BACKEND_UNREACHABLE",
          message: "Could not reach the backend API at " + API_TARGET.origin + ": " + err.message
        }
      })
    );
  });

  req.pipe(proxyReq, { end: true });
}

function resolveStaticPath(reqUrl) {
  const parsed = new URL(reqUrl, "http://localhost");
  let pathname = decodeURIComponent(parsed.pathname);
  if (pathname === "/") pathname = "/index.html";

  const lower = pathname.toLowerCase();
  if (BLOCKED_FILES.has(lower) || BLOCKED_PREFIXES.some((p) => lower === p || lower.startsWith(p + "/"))) {
    return null;
  }

  const normalized = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const absPath = path.join(ROOT_DIR, normalized);
  if (!absPath.startsWith(ROOT_DIR)) return null;
  return absPath;
}

function serveStatic(req, res) {
  const filePath = resolveStaticPath(req.url || "/");
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  fs.stat(filePath, (statErr, stat) => {
    if (statErr || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const range = req.headers.range;

    if (range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(range);
      if (match) {
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
        if (start >= stat.size || start > end) {
          res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
          res.end();
          return;
        }
        res.writeHead(206, {
          "Content-Range": `bytes ${start}-${end}/${stat.size}`,
          "Accept-Ranges": "bytes",
          "Content-Length": end - start + 1,
          "Content-Type": contentType
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return;
      }
    }

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stat.size,
      "Accept-Ranges": "bytes"
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const reqUrl = req.url || "/";
  if (reqUrl.startsWith("/api/") || reqUrl === "/api") {
    proxyToBackend(req, res);
    return;
  }
  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(
    `[royal-car-frontend] listening on http://localhost:${PORT} (proxying /api/* -> ${API_TARGET.origin})`
  );
});
