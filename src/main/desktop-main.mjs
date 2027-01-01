import { app, BrowserWindow, dialog, ipcMain, protocol } from "electron";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { importCorelDrawing, corelImportError } from "../server/corel-bridge.mjs";
import { baselineEncoderPath, baselineExportError, encodeBaseline } from "../server/mp4-baseline.mjs";
import { readStudioAsset } from "../server/studio-assets.mjs";
import { aiErrorReply, generateAiPlan, loadAiConfig, publicAiConfig, saveAiConfig } from "../server/ai-agent.mjs";
import { ProjectStore, writePortableProject } from "./project-store.mjs";

const scheme = "ermotion";
const home = `${scheme}://studio`;
const appId = "studio.ermotion.desktop";

protocol.registerSchemesAsPrivileged([{
  scheme,
  privileges: { standard: true, secure: true, supportFetchAPI: true }
}]);
app.setAppUserModelId(appId);

function reply(status, type, body) {
  return new Response(body, { status, headers: {
    "Content-Type": `${type}; charset=utf-8`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  } });
}

async function handleRequest(request) {
  const url = new URL(request.url);
  if (url.host !== "studio") return reply(404, "text/plain", "Halaman tidak ditemukan.");
  if (request.method === "POST" && url.pathname === "/video/mp4-baseline") {
    const origin = request.headers.get("origin");
    if ((origin && origin !== home) || request.headers.get("content-type") !== "video/mp4" ||
        request.headers.get("x-ermotion-export") !== "baseline") {
      return reply(403, "text/plain", "Gunakan ErMotion Studio untuk ekspor MP4.");
    }
    try {
      const encoder = baselineEncoderPath(app.isPackaged ? process.resourcesPath : undefined);
      const { stream, size } = await encodeBaseline(request.body, encoder, request.signal);
      return new Response(Readable.toWeb(stream), { headers: {
        "Content-Type": "video/mp4", "Content-Length": String(size), "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"
      } });
    } catch (error) {
      return reply(422, "text/plain", baselineExportError(error));
    }
  }
  if (request.method === "POST" && url.pathname === "/corel/import") {
    const origin = request.headers.get("origin");
    if ((origin && origin !== home) || request.headers.get("content-type") !== "application/octet-stream" ||
        request.headers.get("x-ermotion-import") !== "cdr") {
      return reply(403, "text/plain", "Gunakan ErMotion Studio untuk impor CDR.");
    }
    try {
      const script = app.isPackaged ? join(process.resourcesPath, "corel-import.js") :
        fileURLToPath(new URL("../server/corel-import.js", import.meta.url));
      const svg = await importCorelDrawing(request.body, request.headers.get("content-length"), script);
      return reply(200, "image/svg+xml", svg);
    } catch (cause) {
      const { status, message } = corelImportError(cause);
      return reply(status, "text/plain", message);
    }
  }
  if (url.pathname === "/ai/config" || url.pathname === "/ai/plan") {
    const origin = request.headers.get("origin");
    if (origin && origin !== home) return reply(403, "application/json", JSON.stringify({ error: "Akses ditolak." }));
    const configPath = join(app.getPath("userData"), "ai-config.json");
    try {
      if (url.pathname === "/ai/config" && request.method === "GET") {
        return reply(200, "application/json", JSON.stringify(publicAiConfig(await loadAiConfig(configPath))));
      }
      if (request.method === "POST") {
        const body = await request.json();
        if (url.pathname === "/ai/config") {
          return reply(200, "application/json", JSON.stringify(await saveAiConfig(configPath, body)));
        }
        const plan = await generateAiPlan(await loadAiConfig(configPath), body);
        return reply(200, "application/json", JSON.stringify(plan));
      }
      return reply(405, "application/json", JSON.stringify({ error: "Metode tidak didukung." }));
    } catch (cause) {
      const { status, message } = aiErrorReply(cause);
      return reply(status, "application/json", JSON.stringify({ error: message }));
    }
  }
  try {
    const asset = request.method === "GET" && await readStudioAsset(url.pathname);
    return asset ? reply(200, asset.type, asset.body) : reply(404, "text/plain", "Halaman tidak ditemukan.");
  } catch {
    return reply(500, "text/plain", "Berkas aplikasi tidak dapat dibaca.");
  }
}

let window, store;
let closeReady = false, closePending = false, closeApproved = false;

function registerProjectIpc() {
  const handlers = {
    list: () => store.list(),
    create: (file, migration) => store.create(file, migration),
    read: (id, source) => store.read(id, source),
    save: (id, revision, file, keepBackup) => store.save(id, revision, file, keepBackup),
    checkpoint: (id, revision, payload) => store.checkpoint(id, revision, payload),
    setTrashed: (id, trashed) => store.setTrashed(id, trashed),
    export: async (id, source) => {
      const record = store.read(id, source);
      if (!record) throw new Error("Salinan proyek tidak ditemukan.");
      const name = record.summary.name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").replace(/[. ]+$/, "") || "ErMotion";
      const result = await dialog.showSaveDialog(window, {
        title: "Ekspor proyek ErMotion", defaultPath: join(app.getPath("documents"), name + ".ermotion"),
        filters: [{ name: "Proyek ErMotion", extensions: ["ermotion"] }]
      });
      if (result.canceled || !result.filePath) return false;
      if (!/\.ermotion$/i.test(result.filePath)) throw new Error("Gunakan ekstensi .ermotion untuk berkas proyek.");
      await writePortableProject(result.filePath, record.payload);
      return true;
    },
    "close-ready": () => { closeReady = true; },
    "close-result": saved => {
      if (!closePending) return;
      closePending = false;
      if (saved === true) {
        closeApproved = true;
        if (window && !window.isDestroyed()) window.close();
      }
    }
  };
  for (const [action, handler] of Object.entries(handlers)) {
    ipcMain.handle(`projects:${action}`, (event, ...args) => {
      if (!window || event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame ||
          event.senderFrame.url !== home + "/") throw new Error("Akses proyek ditolak.");
      return handler(...args);
    });
  }
}

async function openWindow() {
  window = new BrowserWindow({
    width: 1440, height: 900, minWidth: 660, minHeight: 540,
    title: "ErMotion Studio", backgroundColor: "#151619", autoHideMenuBar: true, show: false,
    webPreferences: {
      nodeIntegration: false, contextIsolation: true, sandbox: true,
      preload: fileURLToPath(new URL("project-preload.cjs", import.meta.url))
    }
  });
  window.setMenu(null);
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", event => event.preventDefault());
  window.webContents.on("render-process-gone", () => { closeReady = closePending = false; });
  window.on("close", event => {
    if (!closeReady || closeApproved || !window || window.isDestroyed() || window.webContents.isDestroyed()) return;
    event.preventDefault();
    if (closePending) return;
    closePending = true;
    window.webContents.send("projects:prepare-close");
  });
  window.once("ready-to-show", () => window?.show());
  window.on("closed", () => { window = null; });
  await window.loadURL(home + "/");
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!window) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });
  app.on("window-all-closed", () => app.quit());
  app.on("will-quit", () => store?.close());
  app.whenReady().then(() => {
    store = new ProjectStore(join(app.getPath("userData"), "projects.sqlite3"));
    registerProjectIpc();
    protocol.handle(scheme, handleRequest);
    return openWindow();
  }).catch(error => {
    dialog.showErrorBox("ErMotion Studio", "Editor tidak dapat dibuka. " + error.message);
    app.quit();
  });
}
