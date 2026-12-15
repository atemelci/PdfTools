/*
 * convert-server.js — LibreOffice document conversion server for PDF Tools.
 *
 * The "Word → PDF" and "PDF → Word" tools cannot run inside the browser
 * because they need LibreOffice, so the front-end POSTs the file here and
 * this tiny server shells out to `soffice --headless --convert-to`.
 *
 * It has ZERO npm dependencies — it only needs Node.js 18+ and LibreOffice.
 * Multipart parsing, CORS and file handling are all done with Node built-ins,
 * so there is nothing to `npm install`; just run it and point the app at it.
 *
 *   Requirements:
 *     • Node.js 18 or newer
 *     • LibreOffice (provides the `soffice` command)
 *         - Windows: https://www.libreoffice.org/download
 *         - macOS:   brew install --cask libreoffice
 *         - Linux:   sudo apt install libreoffice   (or your distro's package)
 *
 *   Run it:
 *     node server/convert-server.js
 *     node server/convert-server.js --port 4000        (custom port)
 *     SOFFICE_BIN="/path/to/soffice" node server/convert-server.js
 *
 *   Then in the PDF Tools app, open "Word → PDF" or "PDF → Word" and set the
 *   conversion server URL to match (default http://localhost:3000).
 */

const http = require("http");
const path = require("path");
// Conversion logic is shared with the desktop app (Electron main process).
const { libreOfficeInfo, convertBuffer, MAX_BYTES } = require(path.join(__dirname, "..", "electron", "convert-core.cjs"));

// ── Configuration ──────────────────────────────────────────────────────────
function readPort() {
  const argIdx = process.argv.indexOf("--port");
  if (argIdx !== -1 && process.argv[argIdx + 1]) return parseInt(process.argv[argIdx + 1], 10);
  if (process.env.PORT) return parseInt(process.env.PORT, 10);
  return 3000;
}
const PORT = readPort();
const HOST = process.env.HOST || "127.0.0.1";

// ── Minimal multipart/form-data parser (single file + text fields) ──────────
function parseMultipart(buffer, boundary) {
  const parts = [];
  const delimiter = Buffer.from(`--${boundary}`);
  const segments = splitBuffer(buffer, delimiter);
  for (const seg of segments) {
    // Ignore the preamble, the closing "--" marker and empty chunks.
    if (seg.length < 4) continue;
    // Each real part begins with CRLF after the boundary.
    let body = seg;
    if (body[0] === 0x0d && body[1] === 0x0a) body = body.slice(2);
    const headerEnd = indexOfBuffer(body, Buffer.from("\r\n\r\n"));
    if (headerEnd === -1) continue;
    const rawHeaders = body.slice(0, headerEnd).toString("utf8");
    let content = body.slice(headerEnd + 4);
    // Strip the trailing CRLF that precedes the next boundary.
    if (content.length >= 2 && content[content.length - 2] === 0x0d && content[content.length - 1] === 0x0a) {
      content = content.slice(0, content.length - 2);
    }
    const disposition = /content-disposition:[^\n]*/i.exec(rawHeaders);
    if (!disposition) continue;
    const nameMatch = /name="([^"]*)"/i.exec(disposition[0]);
    const fileMatch = /filename="([^"]*)"/i.exec(disposition[0]);
    parts.push({
      name: nameMatch ? nameMatch[1] : "",
      filename: fileMatch ? fileMatch[1] : null,
      content,
    });
  }
  return parts;
}

function splitBuffer(buffer, delimiter) {
  const out = [];
  let start = 0;
  let idx;
  while ((idx = indexOfBuffer(buffer, delimiter, start)) !== -1) {
    out.push(buffer.slice(start, idx));
    start = idx + delimiter.length;
  }
  out.push(buffer.slice(start));
  return out;
}

function indexOfBuffer(buffer, search, from = 0) {
  return buffer.indexOf(search, from);
}

// ── CORS ────────────────────────────────────────────────────────────────────
// The app runs from file:// (Electron) or a dev server, so allow any origin.
function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

// ── Request handling ────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  setCors(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && (req.url === "/" || req.url === "/health")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    const info = libreOfficeInfo();
    res.end(JSON.stringify({ status: "ok", service: "pdf-tools convert-server", libreoffice: info.found, version: info.version }));
    return;
  }

  if (req.method !== "POST" || !req.url.startsWith("/convert")) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found. POST a file to /convert.");
    return;
  }

  const contentType = req.headers["content-type"] || "";
  const boundaryMatch = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!contentType.startsWith("multipart/form-data") || !boundaryMatch) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Expected multipart/form-data with a file field.");
    return;
  }
  const boundary = boundaryMatch[1] || boundaryMatch[2];

  const chunks = [];
  let received = 0;
  let aborted = false;
  req.on("data", (c) => {
    received += c.length;
    if (received > MAX_BYTES) {
      aborted = true;
      res.writeHead(413, { "Content-Type": "text/plain" });
      res.end("File too large (100 MB limit).");
      req.destroy();
      return;
    }
    chunks.push(c);
  });
  req.on("end", () => {
    if (aborted) return;
    handleConvert(Buffer.concat(chunks), boundary, res);
  });
  req.on("error", () => {
    if (!res.headersSent) {
      res.writeHead(400, { "Content-Type": "text/plain" });
      res.end("Upload error.");
    }
  });
});

function handleConvert(body, boundary, res) {
  let parts;
  try {
    parts = parseMultipart(body, boundary);
  } catch (e) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Could not parse the uploaded form data.");
    return;
  }

  const filePart = parts.find((p) => p.name === "file" && p.filename);
  const targetPart = parts.find((p) => p.name === "target");
  const targetKey = (targetPart ? targetPart.content.toString("utf8").trim() : "pdf") || "pdf";

  if (!filePart) {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("No file field found in the request.");
    return;
  }

  convertBuffer(filePart.content, filePart.filename, targetKey).then(
    (out) => {
      res.writeHead(200, {
        "Content-Type": out.mime,
        "Content-Disposition": `attachment; filename="${out.name}"`,
        "Content-Length": out.buffer.length,
      });
      res.end(out.buffer);
    },
    (err) => {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end(err.message);
    }
  );
}

// ── Startup ─────────────────────────────────────────────────────────────────
// Warn early (but don't refuse to start) if LibreOffice can't be found.
function checkSoffice() {
  const info = libreOfficeInfo();
  if (info.found) console.log(`LibreOffice detected: ${info.version} (${info.path})`);
  else console.warn("⚠  LibreOffice was not found. Conversions will fail until it is installed (or SOFFICE_BIN points to it).");
}

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") console.error(`Port ${PORT} is already in use — the server may already be running. Use --port to pick another port.`);
  else console.error(`Server error: ${err.message}`);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  checkSoffice();
  console.log(`PDF Tools convert-server listening on http://${HOST}:${PORT}`);
  console.log(`Set this URL in the app's "Word → PDF" / "PDF → Word" options.`);
});
