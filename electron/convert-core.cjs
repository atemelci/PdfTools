/*
 * convert-core.cjs — LibreOffice document conversion, shared by
 *   • the desktop app (Electron main process, no server needed), and
 *   • server/convert-server.js (for the browser version).
 *
 * Zero npm dependencies: Node.js built-ins + an installed LibreOffice.
 */
const os = require("os");
const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const { randomUUID } = require("crypto");

// Map the requested target to a LibreOffice filter + response content-type.
const TARGETS = {
  pdf:  { convert: "pdf",  ext: "pdf",  mime: "application/pdf" },
  docx: { convert: "docx:MS Word 2007 XML", ext: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
};

const MAX_BYTES = 100 * 1024 * 1024;     // 100 MB input cap
const TIMEOUT_MS = 3 * 60 * 1000;        // give up on a stuck conversion after 3 min

// Search PATH for an executable (adds .exe/.cmd on Windows).
function onPath(name) {
  const exts = process.platform === "win32" ? ["", ".exe", ".cmd", ".bat"] : [""];
  for (const dir of (process.env.PATH || "").split(path.delimiter)) {
    if (!dir) continue;
    for (const ext of exts) {
      const p = path.join(dir, name + ext);
      try { if (fs.statSync(p).isFile()) return p; } catch (_) {}
    }
  }
  return null;
}

// Locate the LibreOffice binary: SOFFICE_BIN, the usual install folders, then PATH.
function findSoffice() {
  if (process.env.SOFFICE_BIN) return process.env.SOFFICE_BIN;
  const fixed =
    process.platform === "win32"
      ? [
          path.join(process.env.ProgramFiles || "C:\\Program Files", "LibreOffice", "program", "soffice.exe"),
          path.join(process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)", "LibreOffice", "program", "soffice.exe"),
          path.join(process.env.LOCALAPPDATA || "", "Programs", "LibreOffice", "program", "soffice.exe"),
        ]
      : process.platform === "darwin"
      ? ["/Applications/LibreOffice.app/Contents/MacOS/soffice"]
      : ["/usr/bin/soffice", "/usr/bin/libreoffice", "/usr/local/bin/soffice", "/opt/libreoffice/program/soffice",
         "/snap/bin/libreoffice", "/var/lib/flatpak/exports/bin/org.libreoffice.LibreOffice",
         path.join(os.homedir(), ".local/share/flatpak/exports/bin/org.libreoffice.LibreOffice")];
  for (const c of fixed) { try { if (c && fs.statSync(c).isFile()) return c; } catch (_) {} }
  return onPath("soffice") || onPath("libreoffice") || null;
}

// { found, path, version } — cached after the first successful probe.
let _info = null;
function libreOfficeInfo(force) {
  if (_info && !force) return _info;
  const bin = findSoffice();
  if (!bin) return (_info = { found: false, path: null, version: null });
  try {
    const probe = spawnSync(bin, ["--version"], { windowsHide: true, timeout: 20000 });
    const v = ((probe.stdout || "").toString() || (probe.stderr || "").toString()).trim().split("\n")[0];
    return (_info = { found: !probe.error, path: bin, version: probe.error ? null : (v || "LibreOffice") });
  } catch (_) {
    return (_info = { found: false, path: bin, version: null });
  }
}

/**
 * Convert one document with LibreOffice.
 * @param {Buffer|Uint8Array} input   file contents
 * @param {string} name               original file name (its extension picks the importer)
 * @param {"pdf"|"docx"} targetKey
 * @returns {Promise<{ buffer: Buffer, name: string, mime: string }>}
 */
function convertBuffer(input, name, targetKey) {
  const target = TARGETS[targetKey];
  if (!target) return Promise.reject(new Error(`Unsupported target "${targetKey}". Use "pdf" or "docx".`));
  if (!input || !input.length) return Promise.reject(new Error("The file is empty."));
  if (input.length > MAX_BYTES) return Promise.reject(new Error("File too large (100 MB limit)."));
  const info = libreOfficeInfo();
  if (!info.found) return Promise.reject(new Error("LibreOffice was not found. Install it from https://www.libreoffice.org/download (or set SOFFICE_BIN) and try again."));

  // Work inside a throwaway temp directory so parallel conversions never collide.
  const workDir = path.join(os.tmpdir(), `pdftools-${randomUUID()}`);
  fs.mkdirSync(workDir, { recursive: true });
  const safeName = (path.basename(String(name || "input")).replace(/[^\w.\- ]+/g, "_") || "input").slice(-120);
  const inputPath = path.join(workDir, safeName);
  fs.writeFileSync(inputPath, Buffer.from(input));
  const cleanup = () => { try { fs.rmSync(workDir, { recursive: true, force: true }); } catch (_) {} };

  // A private, throwaway LibreOffice profile: a headless run otherwise fails
  // whenever the user already has LibreOffice open (the profile is locked).
  const profileDir = path.join(workDir, "profile");
  const profileUrl = "file://" + profileDir.replace(/\\/g, "/").replace(/^([A-Za-z]):/, "/$1:");
  const args = [
    "--headless", "--norestore", "--nologo", "--nodefault",
    `-env:UserInstallation=${profileUrl}`,
    // LibreOffice opens PDFs in Draw by default, which cannot save as Word.
    // Open them with Writer's PDF importer instead so PDF → DOCX works.
    ...(/\.pdf$/i.test(safeName) && targetKey !== "pdf" ? ["--infilter=writer_pdf_import"] : []),
    "--convert-to", target.convert,
    "--outdir", workDir,
    inputPath,
  ];

  return new Promise((resolve, reject) => {
    let stderr = "";
    const proc = spawn(info.path, args, { windowsHide: true });
    const timer = setTimeout(() => { try { proc.kill(); } catch (_) {} }, TIMEOUT_MS);
    proc.stderr.on("data", (d) => { stderr += d.toString(); });
    proc.on("error", (err) => {
      clearTimeout(timer); cleanup();
      reject(new Error(`Could not launch LibreOffice (${info.path}): ${err.message}`));
    });
    proc.on("close", (code, signal) => {
      clearTimeout(timer);
      const outName = safeName.replace(/\.[^.]+$/, "") + "." + target.ext;
      const outPath = path.join(workDir, outName);
      if (!fs.existsSync(outPath)) {
        cleanup();
        const why = signal ? "it took too long and was stopped" : `exit ${code}`;
        const detail = stderr.split("\n").filter((l) => /error/i.test(l)).join(" ").trim().slice(0, 300);
        return reject(new Error(`Conversion failed (${why}).${detail ? " " + detail : ""}`));
      }
      const buffer = fs.readFileSync(outPath);
      cleanup();
      resolve({ buffer, name: outName, mime: target.mime });
    });
  });
}

module.exports = { TARGETS, MAX_BYTES, findSoffice, libreOfficeInfo, convertBuffer };
