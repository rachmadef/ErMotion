"use strict";

window.Motion = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const props = {
    position: { name: "Posisi", channels: ["X", "Y"], value: [0, 0] },
    scale: { name: "Skala", channels: ["X", "Y"], value: [100, 100], unit: "%" },
    rotation: { name: "Rotasi", channels: ["°"], value: [0] },
    opacity: { name: "Opasitas", channels: ["%"], value: [100] },
    pivot: { name: "Titik putar", channels: ["X", "Y"], value: [0, 0] }
  };
  const eases = { Linear: [0, 0, 1, 1], Halus: [.42, 0, .58, 1], "Keluar halus": [.16, 1, .3, 1],
    "Masuk halus": [.55, 0, 1, .45], Pantul: [.22, 1.4, .5, 1] };
  const colors = ["#c8ef79", "#f491ca", "#a99bff", "#f7b481", "#8edcda", "#8794c6"];
  const blendModes = new Set("multiply screen overlay darken lighten color-dodge color-burn hard-light soft-light difference exclusion hue saturation color luminosity".split(" "));
  const projectFileLimit = 128 * 1024 * 1024;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const id = () => "m" + crypto.getRandomValues(new Uint32Array(2)).join("_");
  const escape = (s) => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const serialize = node => new XMLSerializer().serializeToString(node);
  const validNumber = (n, fallback) => typeof n === "number" && Number.isFinite(n) ? n : fallback;
  const svg = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
    return el;
  };

  function bezier(x, curve) {
    if (x <= 0 || x >= 1 || (curve[0] === curve[1] && curve[2] === curve[3])) return x;
    const [x1, y1, x2, y2] = curve;
    const cubic = (t, a, b) => 3 * t * (1 - t) * ((1 - t) * a + t * b) + t ** 3;
    let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (cubic(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return cubic((lo + hi) / 2, y1, y2);
  }

  function keyIndex(keys, time) {
    let first = 0, last = keys.length;
    while (first < last) {
      const mid = (first + last) >>> 1;
      if (keys[mid].t < time) first = mid + 1;
      else last = mid;
    }
    return first;
  }

  function evaluate(layer, prop, time) {
    const keys = layer.keys[prop];
    if (!keys?.length) return layer.values[prop];
    if (time <= keys[0].t) return keys[0].v;
    if (time >= keys.at(-1).t) return keys.at(-1).v;
    const index = keyIndex(keys, time);
    if (keys[index].t === time) return keys[index].v;
    const from = keys[index - 1], to = keys[index];
    const progress = bezier((time - from.t) / (to.t - from.t), from.ease);
    return from.v.map((v, i) => v + (to.v[i] - v) * progress);
  }

  function pose(layer, anchor, time) {
    const [x, y] = evaluate(layer, "position", time);
    const [sx, sy] = evaluate(layer, "scale", time);
    const [rotation] = evaluate(layer, "rotation", time);
    const [px, py] = evaluate(layer, "pivot", time);
    const [opacity] = evaluate(layer, "opacity", time);
    const ax = anchor[0] + px, ay = anchor[1] + py;
    return { x: x + ax, y: y + ay, rotation, sx: sx / 100, sy: sy / 100, ax, ay, opacity: clamp(opacity / 100, 0, 1) };
  }

  function transform(layer, anchor, time) {
    const { x, y, rotation, sx, sy, ax, ay, opacity } = pose(layer, anchor, time);
    return { attr: `translate(${x} ${y}) rotate(${rotation}) scale(${sx} ${sy}) translate(${-ax} ${-ay})`, opacity };
  }

  // Import an inert XML tree. Only explicitly supported vector content is rebuilt.
  const tags = new Set("svg g a switch path rect circle ellipse line polyline polygon text tspan textPath image use symbol defs clipPath mask marker pattern linearGradient radialGradient stop filter feBlend feColorMatrix feComponentTransfer feComposite feConvolveMatrix feDisplacementMap feDistantLight feDropShadow feFlood feFuncA feFuncB feFuncG feFuncR feGaussianBlur feMerge feMergeNode feMorphology feOffset feTile feTurbulence title desc".split(" "));
  const styles = new Set("fill fill-opacity fill-rule stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset opacity color stop-color stop-opacity flood-color flood-opacity clip-path clip-rule mask filter marker-start marker-mid marker-end paint-order vector-effect shape-rendering font-family font-size font-weight font-style font-stretch font-variant letter-spacing word-spacing text-anchor text-decoration dominant-baseline alignment-baseline baseline-shift display visibility overflow mix-blend-mode isolation color-interpolation color-interpolation-filters".split(" "));
  const geometry = new Set("id class x y x1 y1 x2 y2 cx cy r rx ry fx fy fr width height viewBox preserveAspectRatio d points transform gradientTransform gradientUnits spreadMethod offset patternUnits patternContentUnits patternTransform clipPathUnits maskUnits maskContentUnits filterUnits primitiveUnits in in2 result mode values type operator k1 k2 k3 k4 stdDeviation dx dy radius baseFrequency numOctaves seed stitchTiles scale xChannelSelector yChannelSelector kernelMatrix order divisor bias edgeMode targetX targetY preserveAlpha tableValues slope intercept amplitude exponent azimuth elevation textLength lengthAdjust rotate startOffset method spacing refX refY orient markerUnits markerWidth markerHeight".split(" "));
  const internalRef = /^#[^\s"'()<>]+$/;
  const dataRaster = /^data:image\/(?:png|jpeg|gif|webp|bmp|x-icon|avif);base64,[a-z0-9+/=\s]+$/i;
  const canonicalPsdLayer = /^<image xmlns="http:\/\/www\.w3\.org\/2000\/svg" x="-?\d+" y="-?\d+" width="\d+" height="\d+" preserveAspectRatio="none" href="data:image\/png;base64,[A-Za-z0-9+/]+=*"\/>$/;

  function makeLayer(name, markup, color = colors[0]) {
    return {
      id: id(), name, markup, color, visible: true,
      values: Object.fromEntries(Object.entries(props).map(([key, def]) => [key, [...def.value]])),
      keys: {}
    };
  }

  function cleanValue(value) {
    if (/[<>{}\\@]/.test(value)) return false;
    return !/url\s*\(/i.test(value.replace(/url\(\s*(['"]?)(#[^\s"'()<>]+)\1\s*\)/gi, ""));
  }

  function declarations(text) {
    const result = new Map();
    for (const part of text.split(";")) {
      const colon = part.indexOf(":");
      if (colon < 0) continue;
      const prop = part.slice(0, colon).trim().toLowerCase();
      const value = part.slice(colon + 1).trim().replace(/\s*!important\s*$/i, "");
      if (styles.has(prop) && cleanValue(value)) result.set(prop, value);
    }
    return result;
  }

  function cssRules(root) {
    const applied = new WeakMap();
    for (const style of root.querySelectorAll("style")) {
      const text = style.textContent.replace(/\/\*[\s\S]*?\*\//g, "");
      for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const values = declarations(body);
        if (!values.size || selector.includes("@")) continue;
        let matches;
        try { matches = root.querySelectorAll(selector.trim()); } catch { continue; }
        for (const el of matches) {
          const entry = applied.get(el) || new Map();
          for (const [key, value] of values) entry.set(key, value);
          applied.set(el, entry);
        }
      }
    }
    return applied;
  }

  function sanitize(original, rules) {
    const tag = original.localName;
    if (!tags.has(tag) || original.namespaceURI !== NS) return null;
    const element = svg(tag === "a" ? "g" : tag);
    for (const attr of original.attributes) {
      const { localName: name, value } = attr;
      if (name === "href" && ((tag !== "image" && internalRef.test(value)) || (tag === "image" && dataRaster.test(value)))) {
        element.setAttribute("href", value);
      } else if (!attr.namespaceURI && (geometry.has(name) || styles.has(name)) && cleanValue(value)) {
        element.setAttribute(name, value);
      }
    }
    const style = new Map([...(rules.get(original) || []), ...declarations(original.getAttribute("style") || "")]);
    if (style.size) element.setAttribute("style", [...style].map(([k, v]) => k + ":" + v).join(";"));
    for (const child of original.childNodes) {
      if (child.nodeType === 1) {
        const safe = sanitize(child, rules);
        if (safe) element.append(safe);
      } else if (child.nodeType === 3 || child.nodeType === 4) {
        element.append(document.createTextNode(child.nodeValue));
      }
    }
    return element;
  }

  function parse(text, limit = 24_000_000) {
    if (text.length > limit || /<!ENTITY/i.test(text)) throw new Error("SVG terlalu besar atau memuat entitas XML.");
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    if (doc.documentElement.localName !== "svg" || doc.documentElement.namespaceURI !== NS || doc.querySelector("parsererror")) {
      throw new Error("Struktur SVG tidak valid.");
    }
    return doc.documentElement;
  }

  function namespaceIds(root, prefix) {
    const nodes = [root, ...root.querySelectorAll("*")];
    const ids = new Map();
    for (const el of nodes) {
      const old = el.getAttribute("id");
      if (!old) continue;
      const next = prefix + "_" + ids.size;
      ids.set(old, next);
      el.id = next;
    }
    for (const el of nodes) {
      for (const attr of el.attributes) {
        if (attr.name === "id") continue;
        let value = attr.value;
        if (attr.name === "href" && ids.has(value.slice(1))) value = "#" + ids.get(value.slice(1));
        value = value.replace(/url\(\s*(['"]?)#([^\s"'()<>]+)\1\s*\)/gi, (match, quote, key) =>
          ids.has(key) ? "url(#" + ids.get(key) + ")" : match);
        if (value !== attr.value) el.setAttribute(attr.name, value);
      }
    }
  }

  function importSvg(text, name, splitObjects = false) {
    const root = parse(text);
    const safe = sanitize(root, cssRules(root));
    const size = (value, fallback) => {
      const match = String(value || "").match(/^([0-9.]+)(px|in|mm|cm|pt|pc)?$/i);
      const units = { px: 1, in: 96, mm: 96 / 25.4, cm: 96 / 2.54, pt: 96 / 72, pc: 16 };
      return match && Number(match[1]) > 0 ? Number(match[1]) * units[(match[2] || "px").toLowerCase()] : fallback;
    };
    let box = (safe.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    if (box.length !== 4 || !box.every(Number.isFinite) || box[2] <= 0 || box[3] <= 0) {
      box = [0, 0, size(safe.getAttribute("width"), 1920), size(safe.getAttribute("height"), 1080)];
    }
    const width = clamp(Math.round(size(safe.getAttribute("width"), box[2])), 16, 4096);
    const height = clamp(Math.round(size(safe.getAttribute("height"), box[3])), 16, 4096);
    const names = new Map();
    for (const child of root.querySelectorAll("[id]")) {
      const label = Array.from(child.attributes).find(attr => attr.localName === "label")?.value;
      const title = Array.from(child.children).find(el => el.localName === "title")?.textContent;
      names.set(child.id, label || title || child.id);
    }
    const displayNames = new WeakMap();
    for (const child of safe.querySelectorAll("[id]")) displayNames.set(child, names.get(child.id) || child.id);
    namespaceIds(safe, id());
    const layers = [];
    const definitions = [];
    const definitionTags = "defs,clipPath,mask,marker,pattern,linearGradient,radialGradient,filter,symbol";
    for (const node of safe.querySelectorAll(definitionTags)) {
      if (node.parentElement?.closest(definitionTags)) continue;
      definitions.push(serialize(node));
      node.remove();
    }
    const rootGroup = svg("g");
    for (const attr of safe.attributes) if (styles.has(attr.name) || attr.name === "style" || attr.name === "transform") rootGroup.setAttribute(attr.name, attr.value);
    const children = parent => [...parent.children].filter(node => !["title", "desc"].includes(node.localName));
    function visit(node, parents) {
      const label = (displayNames.get(node) || "").replace(/_x0020_/gi, " ").trim();
      const nested = children(node);
      const pageGroup = /^_?(?:layer[_ -]?\d|(?:page|artboard|planche|pagina|camada)(?:[_ -]|\d|$))/i.test(label);
      const composited = ["opacity", "filter", "mask", "clip-path", "mix-blend-mode"].some(prop =>
        node.hasAttribute(prop) || declarations(node.getAttribute("style") || "").has(prop));
      if (node.localName === "g" && nested.length && !composited &&
          (splitObjects || (parents.length === 0 && (pageGroup || (!label && children(safe).length === 1))))) {
        nested.forEach(child => visit(child, [...parents, node]));
        return;
      }
      let content = node.cloneNode(true);
      for (const parent of [...parents].reverse()) {
        const wrapper = parent.cloneNode(false);
        wrapper.removeAttribute("id");
        wrapper.append(content);
        content = wrapper;
      }
      const wrapper = rootGroup.cloneNode(false);
      wrapper.append(content);
      const labelText = label.replace(/^[_-]+/, "").trim();
      layers.push(makeLayer(labelText || (node.localName === "g" ? "Grup " : "Objek ") + (layers.length + 1),
        serialize(wrapper), colors[layers.length % colors.length]));
    }
    children(safe).forEach(node => visit(node, []));
    if (!layers.length) throw new Error("Tidak ada objek vektor yang dapat diimpor.");
    if (layers.length > 350) throw new Error("Lebih dari 350 layer. Pilih mode grup atau gabungkan objek di CorelDRAW.");
    return { version: 1, name, width, height, box, duration: 6, fps: 60,
      background: "#15151b", defs: definitions.join(""), layers };
  }

  function safeFragment(fragment, references) {
    if (!fragment) return "";
    const prefix = '<svg xmlns="' + NS + '">';
    // The PSD serializer emits this exact single-image shape with no external references.
    if (fragment.length + prefix.length + 6 <= projectFileLimit && fragment.startsWith("<image ") &&
        fragment.endsWith('"/>') && canonicalPsdLayer.test(fragment)) return fragment;
    const root = parse(prefix + fragment + "</svg>", projectFileLimit);
    const safe = sanitize(root, cssRules(root));
    if (references) {
      for (const image of root.getElementsByTagNameNS(NS, "image")) {
        const href = image.getAttribute("href") || image.getAttributeNS("http://www.w3.org/1999/xlink", "href");
        if (!dataRaster.test(href || "")) references.missing++;
      }
      for (const node of safe.querySelectorAll("*")) {
        if (node.id) references.ids.add(node.id);
        for (const { value, localName } of node.attributes) {
          if (localName === "href" && internalRef.test(value)) references.targets.add(value.slice(1));
          if (localName !== "href" && value.includes("(")) {
            for (const [, target] of value.matchAll(/url\(\s*['"]?#([^'"()\s]+)['"]?\s*\)/gi)) references.targets.add(target);
          }
        }
      }
    }
    return [...safe.children].map(serialize).join("");
  }

  function openProject(data, onMissingAssets) {
    if (!data || data.version !== 1 || !Array.isArray(data.layers) || !data.layers.length || data.layers.length > 350) {
      throw new Error("Berkas proyek ErMotion tidak valid.");
    }
    const width = clamp(Math.round(validNumber(data.width, 1920)), 16, 4096);
    const height = clamp(Math.round(validNumber(data.height, 1080)), 16, 4096);
    const duration = clamp(validNumber(data.duration, 6), 1, 120);
    const color = (value, fallback) => /^#[a-f\d]{6}$/i.test(value) ? value : fallback;
    const vector = (value, defaults) => defaults.map((fallback, i) => clamp(validNumber(value?.[i], fallback), -1e7, 1e7));
    const references = { ids: new Set(), targets: new Set(), missing: 0 };
    const layerIds = new Set();
    const layers = data.layers.map((input, index) => {
      if (!input || typeof input.markup !== "string") throw new Error("Salah satu layer proyek tidak valid.");
      const layer = makeLayer(String(input.name || "Layer " + (index + 1)).slice(0, 80),
        safeFragment(input.markup, references), color(input.color, colors[index % colors.length]));
      if (typeof input.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(input.id) && !layerIds.has(input.id)) layer.id = input.id;
      layerIds.add(layer.id);
      layer.visible = input.visible !== false;
      if (blendModes.has(input.blendMode)) layer.blendMode = input.blendMode;
      for (const key of ["effects", "audio", "assets", "assetId", "timing"]) {
        if (Object.hasOwn(input, key)) layer[key] = input[key];
      }
      for (const [prop, def] of Object.entries(props)) {
        layer.values[prop] = vector(input.values?.[prop], def.value);
        const keys = input.keys?.[prop];
        if (!Array.isArray(keys)) continue;
        const byTime = new Map();
        for (const key of keys.slice(0, 10000)) {
          if (!key || !Number.isFinite(key.t)) continue;
          const t = clamp(key.t, 0, duration);
          const ease = vector(key.ease, eases.Halus).map((n, i) => i % 2 ? clamp(n, -.75, 1.75) : clamp(n, 0, 1));
          byTime.set(t, { t, v: vector(key.v, def.value), ease });
        }
        layer.keys[prop] = [...byTime.values()].sort((a, b) => a.t - b.t);
      }
      return layer;
    });
    const box = Array.isArray(data.box) && data.box.length === 4 && data.box.every(Number.isFinite) &&
      data.box[2] > 0 && data.box[3] > 0 ? data.box : [0, 0, width, height];
    const opened = { version: 1, name: String(data.name || "Komposisi").slice(0, 80), width, height, box, duration,
      fps: [24, 25, 30, 50, 60].includes(data.fps) ? data.fps : 60, background: color(data.background, "#15151b"),
      defs: safeFragment(typeof data.defs === "string" ? data.defs : "", references), layers };
    for (const key of ["timeline", "composition", "effects", "audio", "assets", "editor"]) {
      if (Object.hasOwn(data, key)) opened[key] = data[key];
    }
    for (const target of references.targets) if (!references.ids.has(target)) references.missing++;
    const assets = Array.isArray(opened.assets) ? opened.assets : [];
    const missingAssets = new Set();
    const assetIds = new Set(assets.filter(asset => asset?.id &&
      (asset.data || (typeof asset.src === "string" && asset.src.startsWith("data:")))).map(asset => asset.id));
    for (const asset of assets) if (asset?.id && !assetIds.has(asset.id)) missingAssets.add(asset.id);
    for (const record of [...layers, ...(Array.isArray(opened.audio) ? opened.audio : [])]) {
      if (record?.assetId && !assetIds.has(record.assetId)) missingAssets.add(record.assetId);
    }
    if (references.missing || missingAssets.size) onMissingAssets?.(references.missing + missingAssets.size);
    return opened;
  }

  return { NS, props, eases, colors, blendModes, projectFileLimit, clamp, id, escape, svg, serialize, bezier, keyIndex, evaluate, pose, transform, makeLayer,
    importSvg, openProject, namespaceIds, safeFragment };
})();
