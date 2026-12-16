// Preload: the only bridge between the page and the desktop app. Exposes a
// tiny, fixed API (no Node access in the page; contextIsolation stays on).
const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("pdfToolsNative", {
  platform: process.platform,
  // { found, version } of the installed LibreOffice (recheck=true probes again)
  libreOffice: (recheck) => ipcRenderer.invoke("lo:info", !!recheck),
  // Convert with LibreOffice directly — no conversion server needed.
  // Resolves { ok, data: Uint8Array, name } or { ok: false, error }.
  convert: (bytes, name, target) => ipcRenderer.invoke("lo:convert", { bytes, name, target }),
  // "light" | "dark" | "system" — title bar and native controls follow the app theme.
  setTheme: (mode) => ipcRenderer.send("theme:set", String(mode)),
  // Full path of a file the user opened (to save next to it with the same name).
  pathForFile: (file) => { try { return webUtils.getPathForFile(file) || null; } catch (_) { return null; } },
  // Native "Save" dialog prefilled with the original folder + name; the user
  // confirms (and the OS asks before replacing). Resolves { ok, path } / { canceled } / { error }.
  savePdf: (bytes, originalPath, name) => ipcRenderer.invoke("pdf:save", { bytes, originalPath, name }),
});
