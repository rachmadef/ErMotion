"use strict";

window.importPhotoshop = (() => {
  const maxPsdBytes = 128 * 1024 * 1024;
  const maxArtworkLength = 112 * 1024 * 1024;

  function pixels8({ data }) {
    if (data instanceof Uint8ClampedArray) return data;
    if (data instanceof Uint8Array) return new Uint8ClampedArray(data);
    const bytes = new Uint8ClampedArray(data.length);
    if (data instanceof Uint16Array) {
      for (let i = 0; i < bytes.length; i++) bytes[i] = data[i] / 257;
    } else {
      for (let i = 0; i < bytes.length; i += 4) {
        for (let channel = 0; channel < 3; channel++) bytes[i + channel] = Math.pow(Math.max(0, data[i + channel]), 1 / 2.2) * 255;
        bytes[i + 3] = Math.max(0, data[i + 3]) * 255;
      }
    }
    return bytes;
  }

  function rasterMask(layer, notes) {
    const mask = layer.mask?.imageData ? layer.mask : layer.realMask || layer.mask;
    if (mask?.disabled) return null;
    if (!mask?.imageData) {
      if (layer.vectorMask && !layer.vectorMask.disable && !layer.vectorFill) notes.add("mask vektor");
      if (mask && mask.right > mask.left && mask.bottom > mask.top) notes.add("mask tanpa pratinjau");
      return null;
    }
    const { data, width, height } = mask.imageData;
    const max = data instanceof Uint16Array ? 65535 : data instanceof Float32Array ? 1 : 255;
    const density = mask.userMaskDensity ?? layer.mask?.userMaskDensity ?? 1;
    if (mask.userMaskFeather || mask.vectorMaskFeather) notes.add("feather pada mask");
    const alpha = new Uint8Array(width * height);
    for (let i = 0; i < alpha.length; i++) alpha[i] = Math.round(255 - density * (255 - data[i * 4] * 255 / max));
    return { left: mask.left, top: mask.top, width, height, alpha,
      outside: 255 - density * (255 - (mask.defaultColor ?? 0)) };
  }

  function applyMask(image, mask) {
    const offsetX = image.left - mask.left, offsetY = image.top - mask.top;
    for (let y = 0; y < image.height; y++) {
      const my = y + offsetY;
      const maskRow = my * mask.width;
      for (let x = 0; x < image.width; x++) {
        const mx = x + offsetX;
        const alpha = my >= 0 && my < mask.height && mx >= 0 && mx < mask.width ? mask.alpha[maskRow + mx] : mask.outside;
        const index = (y * image.width + x) * 4 + 3;
        image.data[index] *= alpha / 255;
      }
    }
  }

  async function encodeImage({ width, height, data }, scale) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.min(4096, Math.round(width * scale)));
    canvas.height = Math.max(1, Math.min(4096, Math.round(height * scale)));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Kanvas impor PSD tidak dapat dibuat.");
    try {
      const pixels = new ImageData(data, width, height);
      if (width === canvas.width && height === canvas.height) ctx.putImageData(pixels, 0, 0);
      else {
        const bitmap = await createImageBitmap(pixels, {
          resizeWidth: canvas.width, resizeHeight: canvas.height, resizeQuality: "high"
        });
        try { ctx.drawImage(bitmap, 0, 0); } finally { bitmap.close(); }
      }
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Gambar salah satu layer PSD tidak dapat disimpan.");
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Gambar salah satu layer PSD tidak dapat dibaca."));
        reader.readAsDataURL(blob);
      });
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  return async function importPhotoshop(file, name) {
    if (!window.agPsd) throw new Error("Pembaca PSD ErMotion tidak tersedia.");
    if (file.size > maxPsdBytes) throw new Error("Berkas PSD lebih besar dari 128 MB.");
    const buffer = await file.arrayBuffer();
    const header = new DataView(buffer);
    if (header.byteLength < 26 || header.getUint32(0) !== 0x38425053 || header.getUint16(4) !== 1) {
      throw new Error("Pilih berkas Photoshop .psd yang valid.");
    }

    let psd;
    try {
      psd = agPsd.readPsd(buffer, {
        useImageData: true, skipCompositeImageData: true, skipThumbnail: true, skipLinkedFilesData: true,
        imageResourcesWhitelist: [], totalMemoryLimit: 384 * 1024 * 1024
      });
    } catch (error) {
      if (error.message === "Exceeded memory limit") throw new Error("Data gambar PSD terlalu besar untuk diimpor.");
      if (error.message.startsWith("Color mode not supported")) throw new Error("Mode warna PSD tidak didukung. Simpan salinan PSD dalam mode RGB.");
      throw new Error("PSD tidak dapat dibaca. Coba simpan ulang dokumen di Photoshop.");
    }
    if (!psd.width || !psd.height) throw new Error("Ukuran kanvas PSD tidak valid.");

    const M = window.Motion;
    const scale = Math.min(1, 4096 / Math.max(psd.width, psd.height));
    const notes = new Set();
    const layers = [];
    let artworkLength = 0;

    async function visit(siblings, parent) {
      let clipBase;
      for (const [index, source] of siblings.entries()) {
        const visible = parent.visible && !source.hidden;
        const opacity = parent.opacity * (source.opacity ?? 1) * (source.fillOpacity ?? 1);
        const mode = source.blendMode?.replaceAll(" ", "-");
        if (!source.clipping) clipBase = null;
        if (source.effects && !source.effects.disabled) notes.add("efek layer");
        if (source.filterEffectsMasks?.length || source.placedLayer?.filter?.list?.length) notes.add("smart filter");
        if (source.adjustment) {
          notes.add("adjustment layer");
          continue;
        }
        const mask = rasterMask(source, notes);
        if (source.children) {
          if (source.clipping) notes.add("clipping pada grup");
          if ((mode && mode !== "pass-through") || opacity !== parent.opacity) notes.add("komposit grup");
          await visit(source.children, { visible, opacity, masks: mask ? [...parent.masks, mask] : parent.masks });
          continue;
        }
        if (!source.imageData) {
          notes.add("layer tanpa piksel");
          continue;
        }
        if (layers.length === 350) throw new Error("PSD memuat lebih dari 350 layer gambar.");

        const image = { width: source.imageData.width, height: source.imageData.height,
          left: source.left ?? 0, top: source.top ?? 0, data: pixels8(source.imageData) };
        delete source.imageData;
        if (mask) applyMask(image, mask);
        if (source.clipping) {
          if (clipBase) applyMask(image, clipBase);
          else notes.add("clipping tanpa layer dasar gambar");
        } else if (siblings[index + 1]?.clipping) {
          const alpha = new Uint8Array(image.width * image.height);
          for (let i = 0; i < alpha.length; i++) alpha[i] = image.data[i * 4 + 3];
          clipBase = { left: image.left, top: image.top, width: image.width, height: image.height, alpha, outside: 0, visible };
        }
        for (const parentMask of parent.masks) applyMask(image, parentMask);

        const href = await encodeImage(image, scale);
        artworkLength += href.length;
        if (artworkLength > maxArtworkLength) throw new Error("Gambar layer PSD terlalu besar untuk disimpan sebagai proyek ErMotion.");
        const node = M.svg("image", { x: image.left, y: image.top, width: image.width, height: image.height,
          preserveAspectRatio: "none", href });
        const label = String(source.name || "").trim().slice(0, 80) || "Layer " + (layers.length + 1);
        const layer = M.makeLayer(label, M.serialize(node), M.colors[layers.length % M.colors.length]);
        layer.visible = visible && (!source.clipping || clipBase?.visible !== false);
        layer.values.opacity = [Math.round(opacity * 10000) / 100];
        if (M.blendModes.has(mode)) layer.blendMode = mode;
        else if (mode && mode !== "normal" && mode !== "pass-through") notes.add("mode campuran khusus");
        layers.push(layer);
      }
    }

    const sources = psd.children?.length ? psd.children : psd.imageData ? [{ name, imageData: psd.imageData }] : [];
    await visit(sources, { visible: true, opacity: 1, masks: [] });
    if (!layers.length) throw new Error("Tidak ada layer bergambar yang dapat diimpor dari PSD ini.");
    return { notes: [...notes], project: { version: 1, name,
      width: Math.max(16, Math.round(psd.width * scale)), height: Math.max(16, Math.round(psd.height * scale)),
      box: [0, 0, psd.width, psd.height], duration: 6, fps: 60,
      background: "#15151b", defs: "", layers } };
  };
})();
