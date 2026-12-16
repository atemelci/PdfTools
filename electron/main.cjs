const { app, BrowserWindow, Menu, shell, ipcMain, dialog, nativeTheme, screen } = require("electron");
const path = require("path");
const fs = require("fs");
const { pathToFileURL } = require("url");
const { libreOfficeInfo, convertBuffer, MAX_BYTES } = require("./convert-core.cjs");

// Theme: the app has Light / Dark / System themes. Native parts (title bar,
// scrollbars, select pop-ups, dialogs) follow the choice made in the app,
// remembered here so the window opens in the right colours.
const THEME_MODES = ["light", "dark", "system"];
const themeFile = () => path.join(app.getPath("userData"), "theme.json");
function loadThemeMode() {
  try {
    const m = JSON.parse(fs.readFileSync(themeFile(), "utf8")).mode;
    return THEME_MODES.includes(m) ? m : "system";
  } catch (_) { return "system"; }
}
nativeTheme.themeSource = loadThemeMode();

// Single-instance lock: double-clicking the exe again focuses the open window
// instead of starting a second copy.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  let mainWindow = null;
  const appUrl = () => pathToFileURL(path.join(__dirname, "..", "dist", "index.html")).href;

  // ── Remember window size / position / maximised state between runs ──
  const stateFile = () => path.join(app.getPath("userData"), "window-state.json");
  function loadWindowState() {
    try {
      const s = JSON.parse(fs.readFileSync(stateFile(), "utf8"));
      // Only reuse the position if it is still on a connected screen.
      const visible = screen.getAllDisplays().some(({ workArea: a }) =>
        s.x >= a.x - 50 && s.y >= a.y - 50 && s.x < a.x + a.width - 100 && s.y < a.y + a.height - 100);
      return { width: Math.max(900, s.width || 1440), height: Math.max(600, s.height || 920), ...(visible ? { x: s.x, y: s.y } : {}), maximized: !!s.maximized };
    } catch (_) {
      return { width: 1440, height: 920, maximized: false };
    }
  }
  function saveWindowState() {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    try {
      const b = mainWindow.getNormalBounds();
      fs.writeFileSync(stateFile(), JSON.stringify({ ...b, maximized: mainWindow.isMaximized() }));
    } catch (_) {}
  }

  function createWindow() {
    const st = loadWindowState();
    mainWindow = new BrowserWindow({
      width: st.width,
      height: st.height,
      ...(st.x !== undefined ? { x: st.x, y: st.y } : {}),
      minWidth: 640,
      minHeight: 480,
      backgroundColor: nativeTheme.shouldUseDarkColors ? "#111215" : "#F4F3EF",
      show: false,
      autoHideMenuBar: true,
      icon: path.join(__dirname, "..", "build", process.platform === "win32" ? "icon.ico" : "icon.png"),
      webPreferences: {
        preload: path.join(__dirname, "preload.cjs"),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: false,
      },
    });
    if (st.maximized) mainWindow.maximize();

    // No application menu — this is a single-window tool, not a document editor.
    Menu.setApplicationMenu(null);

    // The built front-end lives next to this file inside the packaged app.
    mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
    mainWindow.once("ready-to-show", () => mainWindow.show());

    // Open any external (http/https) links in the user's default browser
    // rather than inside the app window.
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/i.test(url)) shell.openExternal(url);
      return { action: "deny" };
    });
    // Never navigate the app window away from the app (e.g. a PDF dropped
    // outside a drop zone would otherwise replace the whole UI and lose work).
    mainWindow.webContents.on("will-navigate", (e, url) => {
      if (url.split("#")[0] !== appUrl()) {
        e.preventDefault();
        if (/^https?:/i.test(url)) shell.openExternal(url);
      }
    });

    // Unsaved edits: the page asks before closing — show a real dialog
    // (Electron would otherwise silently refuse to close).
    mainWindow.webContents.on("will-prevent-unload", (e) => {
      const choice = dialog.showMessageBoxSync(mainWindow, {
        type: "question",
        buttons: ["Leave without saving", "Stay"],
        defaultId: 1, cancelId: 1,
        title: "Unsaved changes",
        message: "You have unsaved changes in the PDF editor.",
        detail: "If you leave now, your annotations and edits will be lost. Use “Save PDF” first to keep them.",
      });
      if (choice === 0) e.preventDefault();   // allow the window to close
    });

    // Keep running: recover from a crashed or frozen page instead of leaving
    // a blank window.
    mainWindow.webContents.on("render-process-gone", (_e, details) => {
      if (details.reason === "clean-exit") return;
      if (!mainWindow || mainWindow.isDestroyed()) return;
      dialog.showMessageBoxSync(mainWindow, {
        type: "warning", buttons: ["Reload"], title: "PDF Tools",
        message: "The page stopped unexpectedly and will be reloaded.",
        detail: `Reason: ${details.reason}. Unsaved edits could not be kept.`,
      });
      mainWindow.reload();
    });
    mainWindow.on("unresponsive", () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      const choice = dialog.showMessageBoxSync(mainWindow, {
        type: "warning", buttons: ["Keep waiting", "Reload"], defaultId: 0, cancelId: 0, title: "PDF Tools",
        message: "PDF Tools is not responding.",
        detail: "A very large file can take a while. Wait a little longer, or reload the window.",
      });
      if (choice === 1) mainWindow.reload();
    });

    mainWindow.on("close", saveWindowState);
    mainWindow.on("closed", () => {
      mainWindow = null;
    });
  }

  // Save an edited PDF: the user picks the place in a native dialog that starts
  // at the original file (same folder, same name).
  ipcMain.handle("pdf:save", async (_e, req) => {
    try {
      const bytes = req && req.bytes;
      if (!(bytes instanceof Uint8Array) || !bytes.length || bytes.length > MAX_BYTES * 3) throw new Error("Nothing to save.");
      let name = String((req && req.name) || "edited.pdf").replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").slice(0, 200);
      if (!/\.pdf$/i.test(name)) name += ".pdf";
      const orig = req && typeof req.originalPath === "string" && path.isAbsolute(req.originalPath) ? req.originalPath : null;
      const defaultPath = orig ? path.join(path.dirname(orig), name) : path.join(app.getPath("documents"), name);
      const r = await dialog.showSaveDialog(mainWindow, { title: "Save PDF", defaultPath, filters: [{ name: "PDF", extensions: ["pdf"] }] });
      if (r.canceled || !r.filePath) return { canceled: true };
      const out = /\.pdf$/i.test(r.filePath) ? r.filePath : r.filePath + ".pdf";
      await fs.promises.writeFile(out, Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength));
      return { ok: true, path: out };
    } catch (e) { return { error: e.message || String(e) }; }
  });

  ipcMain.on("theme:set", (_e, mode) => {
    if (!THEME_MODES.includes(mode) || nativeTheme.themeSource === mode) return;
    nativeTheme.themeSource = mode;
    try { fs.writeFileSync(themeFile(), JSON.stringify({ mode })); } catch (_) {}
  });

  // ── LibreOffice conversion (Word ⇄ PDF) without a separate server ──
  ipcMain.handle("lo:info", (_e, recheck) => {
    const i = libreOfficeInfo(!!recheck);
    return { found: i.found, version: i.version };
  });
  ipcMain.handle("lo:convert", async (_e, req) => {
    try {
      const target = req && req.target;
      if (target !== "pdf" && target !== "docx") throw new Error("Unsupported conversion.");
      const bytes = req.bytes;
      if (!(bytes instanceof Uint8Array) || !bytes.length) throw new Error("No file data received.");
      if (bytes.length > MAX_BYTES) throw new Error("File too large (100 MB limit).");
      const out = await convertBuffer(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength), String(req.name || "document"), target);
      return { ok: true, data: new Uint8Array(out.buffer), name: out.name };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
