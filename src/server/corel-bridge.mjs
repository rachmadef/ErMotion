import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const limit = 64 * 1024 * 1024;
let converting = false;

class ImportError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const tooLarge = () => new ImportError(413, "Berkas CDR lebih besar dari 64 MB.");

async function readDrawing(stream, contentLength) {
  if (Number(contentLength) > limit) throw tooLarge();
  const chunks = [];
  let length = 0;
  if (stream) for await (const chunk of stream) {
    length += chunk.length;
    if (length > limit) throw tooLarge();
    chunks.push(chunk);
  }
  const drawing = Buffer.concat(chunks, length);
  const kind = drawing.subarray(0, 4).toString("ascii");
  const riff = (kind === "RIFF" || kind === "RIFX") && /^CDR/i.test(drawing.subarray(8, 12).toString("ascii"));
  const zip = drawing[0] === 0x50 && drawing[1] === 0x4b && drawing[2] === 3 && drawing[3] === 4;
  if (!riff && !zip) throw new ImportError(415, "Berkas ini tidak memiliki format CDR yang dikenali.");
  return drawing;
}

export async function importCorelDrawing(stream, contentLength, scriptPath) {
  if (process.platform !== "win32") throw new ImportError(501, "Impor CDR langsung memerlukan CorelDRAW di Windows.");
  if (converting) throw new ImportError(409, "Impor CDR masih berjalan. Coba lagi setelah selesai.");
  converting = true;
  let folder;
  try {
    const drawing = await readDrawing(stream, contentLength);
    folder = await mkdtemp(join(tmpdir(), "ermotion-"));
    const input = join(folder, "design.cdr"), output = join(folder, "design.svg");
    await writeFile(input, drawing);
    await run("cscript.exe", ["//NoLogo", "//E:JScript", scriptPath, input, output],
      { windowsHide: true, timeout: 120_000 });
    const svg = await readFile(output);
    if (!svg.length) throw new Error("CorelDRAW returned an empty SVG.");
    return svg;
  } finally {
    try {
      if (folder) await rm(folder, { recursive: true, force: true, maxRetries: 2 });
    } catch (cause) {
      console.error("Pembersihan folder sementara gagal:", cause.code);
    } finally {
      converting = false;
    }
  }
}

export function corelImportError(cause) {
  if (cause instanceof ImportError) return cause;
  console.error("CorelDRAW:", (cause.stderr || cause.message).split(/\r?\n/).slice(0, 4).join(" "));
  return new ImportError(422, "CorelDRAW tidak dapat mengonversi CDR ini. Pastikan CorelDRAW aktif dan dapat membuka berkas, atau impor hasil ekspor SVG.");
}
