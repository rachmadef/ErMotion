"use strict";

(() => {
  const maxBytes = 128 * 1024 * 1024;
  const validId = id => typeof id === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
  const invalid = () => new Error("Berkas proyek ErMotion tidak valid atau rusak.");

  /** @param {string} payload */
  function parse(payload) {
    if (typeof payload !== "string" || payload.length > maxBytes) throw invalid();
    let data;
    try { data = JSON.parse(payload); } catch { throw invalid(); }
    if (data?.version !== 1 || !Array.isArray(data.layers) || !data.layers.length || data.layers.length > 350 ||
        data.layers.some(layer => typeof layer?.markup !== "string")) throw invalid();
    return data;
  }

  /** @param {import("./project-types").ProjectFile} file @param {number} bytes */
  function metadata(file, bytes) {
    if (!file || bytes > maxBytes) throw new Error("Berkas proyek melebihi batas 128 MB.");
    const data = parse(file.payload);
    const { thumbnail = null } = file;
    if (thumbnail !== null && (typeof thumbnail !== "string" || thumbnail.length > 280_000 ||
        !/^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/.test(thumbnail))) {
      throw new Error("Thumbnail proyek tidak valid.");
    }
    return {
      name: String(data.name || "Komposisi").slice(0, 80),
      duration: Number.isFinite(data.duration) ? Math.max(1, Math.min(120, data.duration)) : 6,
      bytes, thumbnail,
      layerCount: data.layers.length
    };
  }

  const api = { maxBytes, validId, parse, metadata };
  if (typeof module === "object" && module.exports) module.exports = api;
  else globalThis.ErProjectModel = api;
})();
