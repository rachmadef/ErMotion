import { spawn } from "node:child_process";
import { createReadStream, createWriteStream, existsSync } from "node:fs";
import { mkdtemp, rmdir, stat, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

export function baselineEncoderPath(resourcesPath) {
  if (resourcesPath) return join(resourcesPath, "ffmpeg.exe");
  if (process.platform === "win32" && process.arch === "x64") {
    const installed = fileURLToPath(new URL("../../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe", import.meta.url));
    if (existsSync(installed)) return installed;
  }
  return "ffmpeg";
}

function runEncoder(encoder, input, output, signal) {
  return new Promise((resolve, reject) => {
    const child = spawn(encoder, [
      "-nostdin", "-v", "error", "-xerror", "-protocol_whitelist", "file", "-threads", "2", "-f", "mov", "-i", input,
      "-map", "0:v:0", "-an", "-sn", "-dn", "-c:v", "libx264", "-profile:v", "baseline",
      "-filter_threads", "1", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-pix_fmt", "yuv420p", "-preset", "veryfast",
      "-threads", "4", "-crf", "18",
      "-vsync", "0", "-movflags", "+faststart", output
    ], { signal, windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
    let failure;
    let stderr = "";
    child.once("error", error => { failure = error; });
    child.stderr.on("data", chunk => { stderr = (stderr + chunk).slice(-4096); });
    child.once("close", code => {
      if (failure) reject(failure);
      else if (code === 0) resolve();
      else reject(new Error(stderr.trim() || "FFmpeg exited with code " + code));
    });
  });
}

export async function encodeBaseline(body, encoder, signal) {
  if (!body) throw new Error("Tidak ada data video untuk dienkode.");
  const folder = await mkdtemp(join(tmpdir(), "ermotion-mp4-"));
  const input = join(folder, "input.mp4");
  const output = join(folder, "output.mp4");
  const cleanup = async () => {
    await Promise.allSettled([unlink(input), unlink(output)]);
    await rmdir(folder).catch(() => {});
  };

  try {
    await pipeline(body, createWriteStream(input), { signal });
    await runEncoder(encoder, input, output, signal);
    const { size } = await stat(output);
    if (!size) throw new Error("FFmpeg returned an empty MP4.");
    signal.throwIfAborted();
    const stream = createReadStream(output, { signal });
    stream.once("close", () => { void cleanup(); });
    return { stream, size };
  } catch (error) {
    await cleanup();
    throw error;
  }
}

export function baselineExportError(error) {
  if (error.code === "ENOENT") return "Encoder H.264 Baseline tidak ditemukan. Gunakan ErMotion Studio untuk Windows atau pasang FFmpeg pada server lokal.";
  if (error.name !== "AbortError") console.error("Ekspor H.264:", error.message);
  return "Video tidak dapat dienkode sebagai H.264 Baseline.";
}
