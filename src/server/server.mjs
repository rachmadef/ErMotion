import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import { importCorelDrawing, corelImportError } from "./corel-bridge.mjs";
import { baselineEncoderPath, baselineExportError, encodeBaseline } from "./mp4-baseline.mjs";
import { readStudioAsset } from "./studio-assets.mjs";
import { aiErrorReply, generateAiPlan, loadAiConfig, publicAiConfig, saveAiConfig } from "./ai-agent.mjs";

const port = Number(process.env.ERMOTION_PORT || 4173);
const host = "127.0.0.1";
const origin = "http://" + host + ":" + port;
const script = fileURLToPath(new URL("corel-import.js", import.meta.url));
const aiConfigPath = fileURLToPath(new URL("../../.ermotion-ai-config.json", import.meta.url));

async function readJsonBody(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 2 * 1024 * 1024) throw Object.assign(new Error("Ukuran permintaan terlalu besar."), { status: 413 });
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks, length).toString("utf8") || "{}");
}

function reply(res, code, type, body) {
  res.writeHead(code, {
    "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin",
    "X-Frame-Options": "DENY"
  });
  res.end(body);
}

createServer(async (req, res) => {
  if (req.headers.host !== host + ":" + port) return reply(res, 403, "text/plain", "Buka " + origin);
  const path = req.url.split("?")[0];
  if (req.method === "POST" && path === "/video/mp4-baseline") {
    if (req.headers.origin !== origin || req.headers["content-type"] !== "video/mp4" ||
        req.headers["x-ermotion-export"] !== "baseline") {
      return reply(res, 403, "text/plain", "Gunakan halaman ErMotion lokal untuk ekspor MP4.");
    }
    const controller = new AbortController();
    res.once("close", () => controller.abort());
    try {
      const { stream, size } = await encodeBaseline(req.iterator({ destroyOnReturn: false }), baselineEncoderPath(), controller.signal);
      res.writeHead(200, { "Content-Type": "video/mp4", "Content-Length": String(size), "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin" });
      await pipeline(stream, res, { signal: controller.signal });
    } catch (error) {
      if (!controller.signal.aborted && !res.headersSent) {
        req.resume();
        reply(res, 422, "text/plain", baselineExportError(error));
      }
    }
    return;
  }
  if (req.method === "POST" && path === "/corel/import") {
    if (req.headers.origin !== origin || req.headers["content-type"] !== "application/octet-stream" ||
        req.headers["x-ermotion-import"] !== "cdr") {
      return reply(res, 403, "text/plain", "Gunakan halaman ErMotion lokal untuk impor CDR.");
    }
    try {
      const svg = await importCorelDrawing(req.iterator({ destroyOnReturn: false }), req.headers["content-length"], script);
      return reply(res, 200, "image/svg+xml", svg);
    } catch (cause) {
      req.resume();
      const { status, message } = corelImportError(cause);
      if (!res.headersSent) reply(res, status, "text/plain", message);
      return;
    }
  }
  if (path === "/ai/config" || path === "/ai/plan") {
    if (req.headers.origin && req.headers.origin !== origin) {
      return reply(res, 403, "application/json", JSON.stringify({ error: "Akses ditolak." }));
    }
    try {
      if (path === "/ai/config" && req.method === "GET") {
        return reply(res, 200, "application/json", JSON.stringify(publicAiConfig(await loadAiConfig(aiConfigPath))));
      }
      if (req.method === "POST") {
        const body = await readJsonBody(req);
        if (path === "/ai/config") {
          return reply(res, 200, "application/json", JSON.stringify(await saveAiConfig(aiConfigPath, body)));
        }
        const plan = await generateAiPlan(await loadAiConfig(aiConfigPath), body);
        return reply(res, 200, "application/json", JSON.stringify(plan));
      }
      return reply(res, 405, "application/json", JSON.stringify({ error: "Metode tidak didukung." }));
    } catch (cause) {
      const { status, message } = aiErrorReply(cause);
      return reply(res, status, "application/json", JSON.stringify({ error: message }));
    }
  }
  try {
    const asset = req.method === "GET" && await readStudioAsset(path);
    if (!asset) return reply(res, 404, "text/plain", "Halaman tidak ditemukan.");
    reply(res, 200, asset.type, asset.body);
  } catch {
    reply(res, 500, "text/plain", "Berkas aplikasi tidak dapat dibaca.");
  }
}).listen(port, host, () => console.log("ErMotion Studio " + origin));
