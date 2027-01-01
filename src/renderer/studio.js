"use strict";
const M = Motion;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = M.escape;
const icons = {
  logo:'<path d="M3 17l4-9 4 7 3-10 3 7 4-4" stroke-width="2.6"/><path d="M3 21h18" stroke-width="1.4"/>',
  home:'<path d="m3 11 9-8 9 8v9H3zM9 20v-6h6v6"/>',
  grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  list:'<path d="M9 5h11M9 12h11M9 19h11M4 5h1m-1 7h1m-1 7h1"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/>',
  back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  chevron:'<path d="m8 10 4 4 4-4"/>', right:'<path d="m10 6 6 6-6 6"/>', left:'<path d="m14 6-6 6 6 6"/>',
  up:'<path d="m6 14 6-6 6 6"/>', down:'<path d="m6 10 6 6 6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  undo:'<path d="M9 6 4 11l5 5M4 11h10a5 5 0 0 1 5 5v2"/>',
  redo:'<path d="m15 6 5 5-5 5m5-5H10a5 5 0 0 0-5 5v2"/>',
  upload:'<path d="M12 15V3m-4 4 4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  export:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  monitor:'<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M9 22h6m-3-4v4"/>',
  fit:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  zoom:'<circle cx="10" cy="10" r="5"/><path d="m14 14 5 5"/>',
  start:'<path d="M5 6v12m12-11-8 5 8 5z" fill="currentColor"/>', end:'<path d="M19 6v12M7 7l8 5-8 5z" fill="currentColor"/>',
  play:'<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>', pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  loop:'<path d="m17 3 4 4-4 4m4-4H7a4 4 0 0 0-4 4m4 10-4-4 4-4m-4 4h14a4 4 0 0 0 4-4"/>',
  sliders:'<path d="M4 6h7m4 0h5M4 12h3m4 0h9M4 18h11m4 0h1M11 3v6M7 9v6m8 0v6"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  timeline:'<path d="M4 4v16m0-13h9m-5 5h12M4 17h11"/><path d="M14 4v5m6 1v5m-5 0v5"/>',
  diamond:'<path d="m12 4 8 8-8 8-8-8z"/>', "diamond-fill":'<path d="m12 4 8 8-8 8-8-8z" fill="currentColor"/>',
  curve:'<path d="M4 19C14 19 10 5 20 5M4 19h5m6-14h5"/><circle cx="4" cy="19" r="1.5"/><circle cx="20" cy="5" r="1.5"/>',
  eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.3"/>',
  hidden:'<path d="M3 3l18 18M10 6a10 10 0 0 1 2 0c6.5 0 10 6 10 6a15 15 0 0 1-3 3M6 7a18 18 0 0 0-4 5s3.5 6 10 6a10 10 0 0 0 4-1"/>',
  shape:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3zm-8 4.5 8 4.5 8-4.5M12 12v9"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .2c0 1.8-2.5 2.3-2.5 4M12 16.5h.01"/>',
  enter:'<path d="M3 12h15m-6-6 6 6-6 6M21 5v14"/>',
  pulse:'<path d="M2 12h5l3-7 4 14 3-7h5"/>',
  spin:'<path d="M20 7v5h-5m5 0a8 8 0 1 0-2 5"/>',
  drift:'<path d="M3 16c4 0 5-8 10-8h8m-4-4 4 4-4 4"/>',
  "zoom-in":'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
  "zoom-out":'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
  "spin-in":'<path d="M4 12a8 8 0 1 0 3-6.2L4 8m0-5v5h5"/>',
  drop:'<path d="M12 3v12m-4-4 4 4 4-4M5 19h14"/>',
  fan:'<path d="M12 12 5 5m7 7 7-7m-7 7-7 7m7-7 7 7"/><circle cx="12" cy="12" r="2"/>',
  pop:'<path d="m12 3 2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1z"/>',
  fade:'<circle cx="12" cy="12" r="8" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  "slide-left":'<path d="M20 12H6m5-5-5 5 5 5"/>',
  "slide-right":'<path d="M4 12h14m-5-5 5 5-5 5"/>',
  shake:'<path d="M6 8v8m12-8v8M9 6l3 12 3-12"/>',
  bounce:'<path d="M4 18c2-10 6-10 8 0 2-6 5-6 7 0M4 20h16"/>',
  "diagonal-up":'<path d="M5 19 19 5m-9 0h9v9"/>',
  "diagonal-down":'<path d="m5 5 14 14m-9 0h9v-9"/>',
  "move-x":'<path d="M3 12h18m-14-4-4 4 4 4m10-8 4 4-4 4"/>',
  "move-y":'<path d="M12 3v18m-4-14 4-4 4 4m-8 10 4 4 4-4"/>',
  zigzag:'<path d="m4 19 7-5-4-4 12-5m-6 0h6v6"/>',
  orbit:'<ellipse cx="12" cy="12" rx="9" ry="6" transform="rotate(-35 12 12)"/><circle cx="18" cy="7" r="2" fill="currentColor" stroke="none"/>',
  pendulum:'<path d="M12 3v3m0 0 5 9M3 16a12 12 0 0 0 18 2"/><circle cx="18" cy="17" r="2"/>',
  breathe:'<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 3"/>',
  heart:'<path d="M12 20 4.6 12.7C.7 8.7 6.5 3 10.5 7l1.5 1.5L13.5 7c4-4 9.8 1.7 5.9 5.7z"/>',
  jelly:'<path d="M4 15c0-4 1-8 4.5-8 2 0 2.5 1.5 3.5 1.5S13.5 7 15.5 7C19 7 20 11 20 15c0 2-2 3-4 3H8c-2 0-4-1-4-3z"/>',
  squash:'<rect x="5" y="9" width="14" height="6" rx="2"/><path d="M12 2v4m-2-2 2 2 2-2m-2 18v-4m-2 2 2-2 2 2"/>',
  stretch:'<rect x="9" y="6" width="6" height="12" rx="2"/><path d="M12 3V1m-2 2 2-2 2 2m-2 18v2m-2-2 2 2 2-2"/>',
  "flip-x":'<path d="M12 4v16M9 7 4 10v7l5-2m6-8 5 3v7l-5-2"/>',
  "flip-y":'<path d="M4 12h16M7 9l3-5h7l-2 5m-8 6 3 5h7l-2-5"/>',
  wobble:'<path d="M3 17c4 0 3-10 7-10s3 10 7 10c2 0 3-4 4-5"/>',
  tilt:'<rect x="6" y="6" width="12" height="12" rx="2" transform="rotate(24 12 12)"/>',
  flash:'<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>',
  spark:'<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .66.39 1.26 1 1.51.31.13.65.19 1 .19h.09a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || "") + "</svg>";
const hydrate = (root = document) => $$("[data-icon]", root).forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const button = (action, glyph, title, extra = "", attrs = "") =>
  '<button class="bare icon-only ' + extra + '" data-action="' + action + '" aria-label="' + esc(title) +
  '" title="' + esc(title) + '" ' + attrs + ">" + icon(glyph) + "</button>";

const storeKey = "ermotion.project.v1";
const projectLibrary = globalThis.ErProjectLibrary;
const editor = $("#editor");
const dashboard = $("#dashboard");
const viewport = $("#viewport"), artboard = $("#artboard"), timeline = $("#timeline-grid"), scroll = $("#timeline-scroll");
const dialog = $("#dialog");
const layerList = $("#layers");
const propPanel = $("#transform-panel"), curvePanel = $("#curve-panel");
const timecodeOutput = $("#timecode");
const autoAnimate = globalThis.ErAutoAnimate;
const autoPanel = $("#auto-panel");
const studioScripts = new Map();
let project, session, transitioning = false;
let selected;
let expanded = new Set();
let activeProp = "position", activeKey = null, inspector = "transform";
let time = 0, playing = false, loop = true, playbackRate = 1, raf = 0;
let scene, sceneNodes = new Map(), playheads = [], timelineWidth = 0, labelWidth = 0;
let stageDefinitions, stageBackplate;
let past = [], future = [], toastTimer, gesture = null, pendingFile = null, importing = false, exportController = null;
let autoPreview = null;
let autoTiming = {};
let autoTimingFrame = 0;
const previewCache = new Map();
const keyTimesCache = new WeakMap();
let propertyControls = [];
let curveView;
let layerListSignature;
let aiState = { config: null, prompt: "", busy: false, status: "", error: false };
const layerById = id => project?.layers.find(layer => layer.id === id);
const currentLayer = () => layerById(selected);
const frameTime = t => t >= project.duration ? project.duration : Math.min(project.duration, Math.round(Math.max(0, t) * project.fps) / project.fps);
const sameTime = (a, b) => Math.abs(a - b) < .000001;
const fieldNumber = value => Number(value.toFixed(2));
const previewLayer = layer => autoPreview?.layers.get(layer.id) || layer;

function allKeys(layer) {
  let times = keyTimesCache.get(layer.keys);
  if (!times) {
    const unique = new Set();
    for (const keys of Object.values(layer.keys)) for (const { t } of keys) unique.add(t);
    times = [...unique].sort((a, b) => a - b);
    keyTimesCache.set(layer.keys, times);
  }
  return times;
}

function toast(message, error = false, duration = error ? 6200 : 3000) {
  const el = $("#toast");
  el.textContent = message;
  el.className = "visible" + (error ? " error" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ""; }, duration);
}

function loadStudioScript(path, globalName, error) {
  if (window[globalName]) return Promise.resolve();
  if (!studioScripts.has(path)) {
    const pending = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = path;
      script.onload = () => window[globalName] ? resolve() : reject(new Error(error));
      script.onerror = () => { script.remove(); reject(new Error(error)); };
      document.head.append(script);
    }).catch(cause => { studioScripts.delete(path); throw cause; });
    studioScripts.set(path, pending);
  }
  return studioScripts.get(path);
}

function snapshot() {
  return { project: { ...project, layers: project.layers.slice() }, selected, time };
}

// History shares artwork and keyframe arrays. Edits replace the layer and any tracks they write.
function editableLayer(index) {
  const layer = project.layers[index];
  const updated = { ...layer, values: { ...layer.values }, keys: { ...layer.keys } };
  project.layers[index] = updated;
  return updated;
}

function editLayer(id, change) {
  const index = project.layers.findIndex(layer => layer.id === id);
  if (index >= 0) edit(() => change(editableLayer(index)));
}

function remember(state) {
  past.push(state);
  if (past.length > 35) past.shift();
  future = [];
}

function finishEdit(state, rebuild = false) {
  remember(state);
  render(rebuild);
  markProjectDirty(true);
}

function edit(change, rebuild = false) {
  pause();
  const before = snapshot();
  change();
  finishEdit(before, rebuild);
}

function restore(from, target) {
  if (autoPreview) { finishAuto(false, true); return; }
  if (!from.length) return;
  pause();
  target.push(snapshot());
  ({ project, selected, time } = from.pop());
  activeKey = null;
  render(true);
  markProjectDirty(true);
}

function syncStage() {
  const created = !scene;
  if (created) {
    scene = M.svg("svg", { preserveAspectRatio: "xMidYMid meet", role: "img" });
    stageBackplate = M.svg("rect");
    scene.append(stageBackplate);
  }
  const viewBox = project.box.join(" ");
  const geometryChanged = scene.getAttribute("viewBox") !== viewBox ||
    scene.getAttribute("width") !== String(project.width) || scene.getAttribute("height") !== String(project.height);
  if (geometryChanged) {
    scene.setAttribute("width", project.width);
    scene.setAttribute("height", project.height);
    scene.setAttribute("viewBox", viewBox);
    for (const [i, attr] of ["x", "y", "width", "height"].entries()) stageBackplate.setAttribute(attr, project.box[i]);
  }
  const label = "Komposisi " + project.name;
  if (scene.getAttribute("aria-label") !== label) scene.setAttribute("aria-label", label);
  if (stageBackplate.getAttribute("fill") !== project.background) {
    stageBackplate.setAttribute("fill", project.background);
    artboard.style.background = project.background;
  }
  const definitionsChanged = created || stageDefinitions !== project.defs;
  if (definitionsChanged) {
    const holder = M.svg("g");
    holder.innerHTML = "<defs>" + project.defs + "</defs>";
    if (!created) scene.firstElementChild.remove();
    scene.prepend(holder.firstElementChild);
    stageDefinitions = project.defs;
  }
  const nextNodes = new Map();
  const measure = [];
  let cursor = stageBackplate.nextElementSibling;
  for (const layer of project.layers) {
    let entry = sceneNodes.get(layer.id);
    if (!entry || entry.markup !== layer.markup) {
      const group = M.svg("g", { "data-art-layer": layer.id });
      const content = M.svg("g");
      content.innerHTML = layer.markup;
      group.append(content);
      entry = { group, content, markup: layer.markup };
      previewCache.delete(layer.id);
      measure.push(entry);
    }
    if (entry.blendMode !== layer.blendMode) {
      entry.group.style.mixBlendMode = layer.blendMode || "";
      entry.blendMode = layer.blendMode;
    }
    if (entry.group === cursor) cursor = cursor.nextElementSibling;
    else scene.insertBefore(entry.group, cursor);
    nextNodes.set(layer.id, entry);
  }
  for (const [id, entry] of sceneNodes) {
    if (nextNodes.get(id) !== entry) entry.group.remove();
    if (!nextNodes.has(id)) previewCache.delete(id);
  }
  sceneNodes = nextNodes;
  if (created) artboard.replaceChildren(scene);
  refreshBounds(geometryChanged || definitionsChanged ? sceneNodes.values() : measure);
  if (created || geometryChanged) resizeStage();
}

function refreshBounds(entries = sceneNodes.values()) {
  if (autoPreview) autoPreview.prepare = null;
  const artwork = [...entries];
  const hidden = artwork.filter(entry => entry.group.getAttribute("display") === "none");
  for (const entry of hidden) entry.group.removeAttribute("display");
  try {
    for (const entry of artwork) {
      let box;
      try { box = entry.content.getBBox(); }
      catch { box = { x: 0, y: 0, width: 0, height: 0 }; }
      const { x, y, width, height } = box;
      entry.bounds = { x, y, width, height };
      entry.anchor = [x + width / 2, y + height / 2];
    }
  } finally {
    for (const entry of hidden) entry.group.setAttribute("display", "none");
  }
}

function resizeStage() {
  const zoom = $("#zoom").value;
  const fit = Math.min(Math.max(10, viewport.clientWidth - 34) / project.width,
    Math.max(10, viewport.clientHeight - 34) / project.height);
  const scale = zoom === "fit" ? fit : Number(zoom);
  artboard.style.width = project.width * scale + "px";
  artboard.style.height = project.height * scale + "px";
}

function drawStage(layers = project.layers, sample = time) {
  for (const layer of layers) {
    const entry = sceneNodes.get(layer.id);
    if (!entry) continue;
    const { group, anchor } = entry;
    const last = previewCache.get(layer.id);
    if (!layer.visible) {
      if (last?.visible !== false) {
        group.setAttribute("display", "none");
        previewCache.set(layer.id, { ...last, visible: false });
      }
      continue;
    }
    const result = M.transform(previewLayer(layer), anchor, sample);
    if (result.attr !== last?.attr) group.setAttribute("transform", result.attr);
    if (result.opacity !== last?.opacity) group.setAttribute("opacity", result.opacity);
    if (last?.visible !== true) group.setAttribute("display", "inline");
    if (result.attr !== last?.attr || result.opacity !== last?.opacity || last?.visible !== true) {
      previewCache.set(layer.id, { ...result, visible: true });
    }
  }
}

function renderLayers() {
  const signature = JSON.stringify([Boolean(autoPreview), project.layers.map(layer => [layer.id, layer.name, layer.color, layer.visible])]);
  if (signature === layerListSignature) { highlightLayer(); return; }
  layerListSignature = signature;
  $("#layer-count").textContent = project.layers.length;
  layerList.innerHTML = [...project.layers].reverse().map(layer => {
    const attr = 'data-layer="' + layer.id + '"';
    const editAttr = attr + (autoPreview ? ' disabled' : '');
    return '<div class="layer-row' + (layer.id === selected ? ' selected' : '') + (layer.visible ? '' : ' hidden-layer') + '" ' + attr + '>' +
      button("visibility", layer.visible ? "eye" : "hidden", (layer.visible ? "Sembunyikan " : "Tampilkan ") + layer.name, "", editAttr) +
      '<button class="bare layer-name" data-action="select" ' + attr + ' aria-pressed="' + (selected === layer.id) +
      '" title="' + esc(layer.name) + '"><span class="swatch" style="--swatch:' + layer.color + '"></span><span>' + esc(layer.name) + "</span></button>" +
      button("layer-menu", "more", "Aksi " + layer.name, "", editAttr) + "</div>";
  }).join("");
}

function displayTime(t) {
  const frame = Math.round(t * project.fps);
  const pad = n => String(n).padStart(2, "0");
  return pad(Math.floor(frame / (60 * project.fps))) + ":" + pad(Math.floor(frame / project.fps) % 60) + ":" + pad(frame % project.fps);
}

function renderInspector() {
  const layer = currentLayer();
  $("#layer-info").hidden = inspector === "auto";
  autoPanel.hidden = inspector !== "auto";
  propPanel.hidden = inspector !== "transform";
  curvePanel.hidden = inspector !== "curve";
  for (const tab of $$(".inspector-tabs [role=tab]")) {
    const active = inspector === tab.dataset.action;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  if (inspector === "auto") { renderAutoPanel(); return; }
  if (!layer) {
    $("#layer-info").innerHTML = '<div class="property-body note">Pilih layer untuk mengedit animasi.</div>';
    propPanel.innerHTML = "";
    propertyControls = [];
    curvePanel.innerHTML = "";
    curveView = null;
    return;
  }
  const artwork = sceneNodes.get(layer.id)?.content;
  const layerType = artwork?.childElementCount === 1 && artwork.firstElementChild.localName === "image" ? "Layer raster" : "Layer vektor";
  $("#layer-info").innerHTML = '<div class="layer-info"><div class="layer-icon" style="--swatch:' + layer.color +
    '">' + icon("shape") + '</div><div><strong title="' + esc(layer.name) + '">' + esc(layer.name) +
    '</strong><small>' + layerType + '</small></div></div>';
  if (inspector === "curve") { renderCurve(); return; }
  if (!propertyControls.length) {
    const controls = Object.entries(M.props).map(([prop, def]) => {
      const fields = def.channels.map((channel, index) => '<label class="field"><span>' + channel +
        '</span><input type="number" step="any" data-prop="' + prop + '" data-channel="' + index +
        '" aria-label="' + def.name + " " + channel + '"></label>').join("");
      return '<div class="property-row"><span class="property-label">' + def.name +
        '</span><div class="fields">' + fields + '</div>' + button("toggle-key", "diamond",
          "Keyframe " + def.name, "key-switch", 'data-prop="' + prop + '" aria-pressed="false"') + "</div>";
    }).join("");
    propPanel.innerHTML = '<div class="property-body">' + controls + '</div>';
    propertyControls = $$(".property-row", propPanel).map(row => {
      const button = $(".key-switch", row);
      return { prop: button.dataset.prop, inputs: $$("input", row), button };
    });
  }
  syncFields();
}

function renderAutoPanel() {
  const styles = $("#auto-styles");
  const categories = $("#auto-category");
  if (!categories.options.length) {
    const total = autoAnimate.groups.reduce((count, group) => count + group.styles.length, 0);
    categories.innerHTML = autoAnimate.groups.map(group =>
      `<option value="${group.id}">${group.name} · ${group.styles.length}</option>`).join("") + `<option value="all">Semua · ${total}</option>`;
  }
  filterAutoStyles(categories.value);
  const previous = $('[aria-pressed="true"]', styles);
  const selected = autoPreview && $(`[data-style="${autoPreview.id}"]`, styles);
  if (previous !== selected) {
    previous?.setAttribute("aria-pressed", "false");
    selected?.setAttribute("aria-pressed", "true");
  }
  const status = $("#auto-status");
  const timing = autoPreview?.timing;
  const label = autoPreview ? `${autoPreview.layers.size} layer · ${timingLabel(timing.total)} dtk` : "Pilih gaya untuk pratinjau.";
  if (status.textContent !== label) status.textContent = label;
  status.title = autoPreview?.name || "";
  for (const input of $$('[data-auto-time]', autoPanel)) {
    if (input !== document.activeElement) setAutoTimingField(input);
  }
  const note = $("#auto-timing-note");
  note.hidden = !timing?.limited;
  if (timing?.limited) {
    const message = `Agar muat: ${timingLabel(timing.duration)} dtk per layer, jeda ${timingLabel(timing.gap)} dtk.`;
    if (note.textContent !== message) note.textContent = message;
  }
  $('[data-action="reset-auto-timing"]', autoPanel).disabled = !Object.keys(autoTiming).length;
  $('[data-action="apply-auto"]', autoPanel).disabled = !autoPreview;
  $('[data-action="cancel-auto"]', autoPanel).disabled = !autoPreview;
}

function timingLabel(value) {
  return String(Number(value.toFixed(2)));
}

function setAutoTimingField(input) {
  const key = input.dataset.autoTime;
  const value = autoTiming[key] ?? autoPreview?.timing.defaults[key];
  input.value = value === undefined ? "" : timingLabel(value);
}

function filterAutoStyles(category) {
  const styles = $("#auto-styles");
  if (styles.dataset.category === category) return;
  styles.dataset.category = category;
  styles.innerHTML = autoAnimate.groups.filter(group => category === "all" || group.id === category).map(group =>
    `<section class="auto-group" aria-labelledby="auto-group-${group.id}"><h3 id="auto-group-${group.id}">${group.name}</h3><div class="animation-preset-grid">` +
    group.styles.map(style => `<button class="animation-preset" data-action="preview-auto" data-style="${style.id}" aria-pressed="false">${icon(style.icon)}<span>${style.name}</span></button>`).join("") +
    "</div></section>"
  ).join("");
  styles.scrollTop = 0;
}

function aiProviderLabel(cfg) {
  if (!cfg) return "Memuat…";
  const names = { gemini: "Gemini", openai: "OpenAI", ollama: "Ollama lokal" };
  return (names[cfg.provider] || cfg.provider) + " · " + cfg.model;
}

function openAiAssistant() {
  openDialog("ErAi Assistant", '<div id="ai-assistant"></div>');
  renderAiPanel();
  if (!aiState.config) void loadAiConfigUI();
  $("#ai-prompt", dialog)?.focus();
}

function renderAiPanel() {
  const aiPanel = $("#ai-assistant", dialog);
  if (!dialog.open || !aiPanel) return;
  const cfg = aiState.config;
  const needsKey = cfg && cfg.provider !== "ollama" && !cfg.hasKey;
  const chips = [
    "Intro logo elegan, halus dan profesional",
    "Masuk energik bergiliran dengan pantulan ringan",
    "Gerak melayang loop pelan untuk latar presentasi"
  ];
  aiPanel.innerHTML =
    '<div class="ai-panel">' +
    '<div class="ai-head"><span class="ai-badge">' + icon("spark") + '<span>' + esc(aiProviderLabel(cfg)) + '</span></span>' +
    button("ai-settings", "settings", "Pengaturan AI") + '</div>' +
    (needsKey ? '<p class="ai-warn">API key belum diatur. Klik ikon pengaturan di kanan atas, atau pilih <strong>Ollama lokal</strong>.</p>' : '') +
    '<label class="ai-field"><span>Instruksi animasi</span>' +
    '<textarea id="ai-prompt" rows="4" placeholder="Contoh: Ikon pop dari tengah, lalu teks muncul halus dari bawah...">' + esc(aiState.prompt) + '</textarea></label>' +
    '<div class="ai-chips">' + chips.map(text => '<button class="ai-chip" data-action="ai-chip" data-prompt="' + esc(text) + '">' + esc(text) + '</button>').join("") + '</div>' +
    '<button class="button primary wide" data-action="ai-run"' + (aiState.busy ? ' disabled' : '') + '>' + icon("spark") +
    '<span>' + (aiState.busy ? "Membuat animasi…" : "Buat animasi AI") + '</span></button>' +
    (aiState.status ? '<p class="ai-status' + (aiState.error ? ' error' : '') + '">' + esc(aiState.status) + '</p>' : '') +
    '<p class="note">Hasil AI diterapkan ke Timeline dan bisa diurungkan dengan <kbd>Ctrl+Z</kbd>.</p>' +
    '</div>';
  const area = $("#ai-prompt", aiPanel);
  area?.addEventListener("input", () => { aiState.prompt = area.value; });
}

async function loadAiConfigUI() {
  try {
    const res = await fetch("/ai/config");
    if (!res.ok) throw new Error();
    aiState.config = await res.json();
  } catch {
    aiState.config = { provider: "gemini", model: "gemini-3.5-flash-lite", baseUrl: "", hasKey: false };
    aiState.status = "Endpoint AI tidak tersedia. Gunakan aplikasi desktop atau jalankan node server.mjs.";
    aiState.error = true;
  }
  renderAiPanel();
}

function openAiSettings(fromAssistant = false) {
  const cfg = aiState.config || { provider: "gemini", model: "gemini-3.5-flash-lite", baseUrl: "", hasKey: false };
  openDialog("Pengaturan AI Agent",
    '<label>Provider<select id="ai-provider">' +
    '<option value="gemini"' + (cfg.provider === "gemini" ? " selected" : "") + '>Gemini API</option>' +
    '<option value="openai"' + (cfg.provider === "openai" ? " selected" : "") + '>OpenAI / Kompatibel</option>' +
    '<option value="ollama"' + (cfg.provider === "ollama" ? " selected" : "") + '>Ollama (lokal / offline)</option>' +
    '</select></label>' +
    '<label>Model<input id="ai-model" value="' + esc(cfg.model || "") + '" placeholder="gemini-3.5-flash-lite"></label>' +
    '<label>Base URL (opsional)<input id="ai-baseurl" value="' + esc(cfg.baseUrl || "") + '" placeholder="Kosongkan untuk default"></label>' +
    '<label id="ai-key-wrap">API Key' + (cfg.hasKey ? ' (tersimpan — kosongkan jika tidak diubah)' : '') +
    '<input id="ai-key" type="password" autocomplete="off" placeholder="' + (cfg.hasKey ? "••••••••" : "Tempel API key di sini") + '"></label>' +
    (cfg.hasKey ? '<label class="auto-option"><input type="checkbox" id="ai-clear-key"><span><strong>Hapus API key tersimpan</strong></span></label>' : '') +
    '<div class="dialog-actions"><button class="bare" data-action="' + (fromAssistant ? "ai-assistant" : "close-dialog") + '">Batal</button>' +
    '<button class="button primary" data-action="ai-save-config" data-return-to-assistant="' + fromAssistant + '">Simpan</button></div>');
  const sel = $("#ai-provider", dialog);
  const model = $("#ai-model", dialog);
  const base = $("#ai-baseurl", dialog);
  const defaults = { gemini: "gemini-3.5-flash-lite", openai: "gpt-4o-mini", ollama: "llama3.2" };
  sel?.addEventListener("change", () => {
    model.value = defaults[sel.value] || "";
    base.placeholder = sel.value === "ollama" ? "http://127.0.0.1:11434" : "Kosongkan untuk default";
  });
}

async function saveAiSettings(fromAssistant) {
  const provider = $("#ai-provider", dialog)?.value || "gemini";
  const model = $("#ai-model", dialog)?.value?.trim() || "";
  const baseUrl = $("#ai-baseurl", dialog)?.value?.trim() || "";
  const apiKey = $("#ai-key", dialog)?.value?.trim() || "";
  const clearKey = Boolean($("#ai-clear-key", dialog)?.checked);
  try {
    const res = await fetch("/ai/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, model, baseUrl, apiKey, clearKey, keepExistingKey: !apiKey && !clearKey })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Gagal menyimpan pengaturan.");
    aiState.config = data;
    aiState.status = "Pengaturan AI disimpan.";
    aiState.error = false;
    if (dialog.open && $("#ai-provider", dialog)) {
      if (fromAssistant) openAiAssistant();
      else dialog.close();
    }
    toast("Pengaturan AI disimpan.");
  } catch (error) {
    toast(error.message || "Gagal menyimpan pengaturan AI.", true);
  }
}

async function runAiAgent() {
  if (aiState.busy || !session) return;
  const prompt = ($("#ai-prompt", dialog)?.value || aiState.prompt || "").trim();
  if (!prompt) {
    aiState.status = "Tulis instruksi animasi terlebih dahulu.";
    aiState.error = true;
    renderAiPanel();
    return;
  }
  aiState.prompt = prompt;
  aiState.busy = true;
  aiState.status = "";
  aiState.error = false;
  renderAiPanel();
  try {
    const layers = project.layers.map(layer => {
      const box = sceneNodes.get(layer.id)?.bounds;
      return {
        id: layer.id, name: layer.name, visible: layer.visible,
        bounds: box ? { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) } : null
      };
    });
    const res = await fetch("/ai/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        composition: { width: project.width, height: project.height, duration: project.duration, fps: project.fps },
        layers
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Permintaan AI gagal.");
    pause();
    edit(() => {
      for (const action of data.actions) {
        const index = project.layers.findIndex(layer => layer.id === action.layerId);
        if (index < 0) continue;
        const layer = editableLayer(index);
        if (data.replaceExisting) layer.keys = {};
        for (const [prop, list] of Object.entries(action.keys)) {
          const aligned = new Map();
          for (const key of list) {
            const t = frameTime(key.t);
            aligned.set(t, { t, v: [...key.v], ease: [...key.ease] });
          }
          layer.keys[prop] = [...aligned.values()].sort((a, b) => a.t - b.t);
        }
        expanded.add(layer.id);
      }
      time = 0;
    });
    aiState.status = data.summary || "Animasi AI diterapkan.";
    aiState.error = false;
    if (dialog.open && $("#ai-assistant", dialog)) dialog.close();
    toast("Animasi AI diterapkan ke Timeline.");
    play();
  } catch (error) {
    aiState.status = error.message || "Gagal membuat animasi AI.";
    aiState.error = true;
    toast(aiState.status, true);
  } finally {
    aiState.busy = false;
    renderAiPanel();
  }
}

function syncFields(sample = time) {
  const layer = currentLayer();
  if (!layer || inspector !== "transform" || autoPreview) return;
  const focused = document.activeElement;
  for (const { prop, inputs, button } of propertyControls) {
    const values = M.evaluate(layer, prop, sample);
    for (const [index, input] of inputs.entries()) {
      if (input === focused) continue;
      const value = String(fieldNumber(values[index]));
      if (input.value !== value) input.value = value;
    }
    const keys = layer.keys[prop] || [];
    const keyed = keyMatch(keys, sample) >= 0;
    const pressed = String(keyed);
    if (button.getAttribute("aria-pressed") !== pressed) {
      button.innerHTML = icon(keyed ? "diamond-fill" : "diamond");
      button.setAttribute("aria-pressed", pressed);
      button.classList.toggle("keyed", keyed);
    }
    const animated = !keyed && keys.length > 0;
    if (button.classList.contains("animated") !== animated) button.classList.toggle("animated", animated);
  }
}

function curveKey() {
  const keys = currentLayer()?.keys[activeProp] || [];
  if (keys.length < 2) return null;
  const exact = activeKey === null ? -1 : keyMatch(keys, activeKey);
  if (exact >= 0) return keys[exact];
  const index = M.keyIndex(keys, time);
  return keys[Math.min(keys.length - 2, keys[index]?.t === time ? index : Math.max(0, index - 1))];
}

function editableKey(layer, prop, key) {
  const keys = layer.keys[prop].slice();
  const index = keys.indexOf(key);
  const updated = { ...key, ease: [...key.ease] };
  keys[index] = updated;
  layer.keys[prop] = keys;
  return updated;
}

const curvePoint = (x, y) => [21 + 198 * x, 103 - 65 * y];
function drawCurve(curve) {
  const graph = $(".curve-ui", curvePanel);
  if (!graph) return;
  const a = curvePoint(curve[0], curve[1]), b = curvePoint(curve[2], curve[3]);
  if (!graph.firstElementChild) {
    const grid = [21, 70.5, 120, 169.5, 219].map(x => `M${x} 13V126`).join("") +
      [22, 38, 54, 70, 86, 103, 119].map(y => `M21 ${y}H219`).join("");
    graph.innerHTML = `<path d="${grid}" fill="none" stroke="#2a2c33"/><path data-guides fill="none" stroke="#7c9458"/>` +
      '<path data-curve-path fill="none" stroke="#d4fa73" stroke-width="2"/>' +
      [0, 1].map(i => `<circle data-handle="${i}" r="6" fill="#171b14" stroke="#d4fa73" stroke-width="2"/>`).join("");
  }
  $("[data-guides]", graph).setAttribute("d", `M21 103L${a.join(" ")}M219 38L${b.join(" ")}`);
  $("[data-curve-path]", graph).setAttribute("d", `M21 103C${a.join(" ")} ${b.join(" ")} 219 38`);
  for (const [i, [x, y]] of [a, b].entries()) {
    const handle = $(`[data-handle="${i}"]`, graph);
    handle.setAttribute("cx", x);
    handle.setAttribute("cy", y);
  }
}

function renderCurve() {
  const layer = currentLayer();
  const key = curveKey();
  const keys = layer.keys[activeProp] || [];
  const index = keys.indexOf(key);
  const end = index >= 0 ? keys[index + 1] : null;
  if (curveView?.layer === layer && curveView.prop === activeProp && curveView.key === key && curveView.end === end && curveView.fps === project.fps) return;
  curveView = { layer, prop: activeProp, key, end, fps: project.fps };
  const options = Object.entries(M.props).map(([prop, def]) => '<option value="' + prop + '"' +
    (prop === activeProp ? " selected" : "") + ">" + def.name + "</option>").join("");
  const picker = '<label class="note" for="curve-property">Properti animasi</label><select id="curve-property">' + options + '</select>';
  if (!key || !end) {
    curvePanel.innerHTML = '<div class="curve-controls">' + picker + '<p class="note">' +
      (key ? "Pilih keyframe dengan segmen setelahnya." : "Tambahkan dua keyframe untuk mengatur easing.") + "</p></div>";
    return;
  }
  const preset = Object.entries(M.eases).find(([, ease]) => ease.every((n, i) => n === key.ease[i]))?.[0] || "Kustom";
  const optionsEasing = [...Object.keys(M.eases), "Kustom"].map(name => '<option' + (preset === name ? " selected" : "") +
    (name === "Kustom" ? " disabled" : "") + ">" + name + "</option>").join("");
  curvePanel.innerHTML = '<div class="curve-controls">' + picker +
    '<div class="technical">' + displayTime(key.t) + " → " + displayTime(end.t) +
    '</div><select id="easing" aria-label="Preset easing">' + optionsEasing +
    '</select><svg class="curve-ui" viewBox="0 0 240 141" aria-label="Kurva Bézier"></svg>' +
    '<div class="curve-inputs">' + key.ease.map((value, i) => {
      const label = ["X1", "Y1", "X2", "Y2"][i];
      return '<label class="field"><span>' + label + '</span><input type="number" step=".01" data-curve-index="' +
        i + '" aria-label="' + label + '" value="' + fieldNumber(value) + '"></label>';
    }).join("") + "</div></div>";
  drawCurve(key.ease);
}

function xAt(t) {
  return 12 + t / project.duration * Math.max(1, timelineWidth - 24);
}
function timeAt(clientX) {
  const ruler = $(".ruler-scale", timeline);
  return frameTime((clientX - ruler.getBoundingClientRect().left - 12) / Math.max(1, timelineWidth - 24) * project.duration);
}

function summaryMarkers(layer) {
  let path = "", previous = -Infinity;
  for (const t of allKeys(layer)) {
    const x = Math.round(xAt(t) * 2) / 2;
    if (x - previous < 1.5) continue;
    previous = x;
    path += `M${x} 11l4 4-4 4-4-4Z`;
  }
  return path ? `<svg class="track-summary" aria-hidden="true"><path d="${path}"/></svg>` : "";
}

function renderTimeline(resizeOnly = false) {
  const nextLabel = parseFloat(getComputedStyle(timeline).getPropertyValue("--track-label"));
  const zoom = Number($("#timeline-zoom").value);
  const nextWidth = Math.max(130, (scroll.clientWidth - nextLabel) * zoom);
  if (resizeOnly && nextLabel === labelWidth && nextWidth === timelineWidth) return;
  labelWidth = nextLabel;
  timelineWidth = nextWidth;
  timeline.style.width = labelWidth + timelineWidth + "px";
  const visibleDuration = project.duration / zoom;
  const step = [.1, .2, .25, .5, 1, 2, 5, 10, 15, 30, 60].find(n => n >= visibleDuration / 9) || 60;
  const majorWidth = (timelineWidth - 24) * step / project.duration;
  timeline.style.setProperty("--major-width", majorWidth + "px");
  timeline.style.setProperty("--grid-offset", "12px");
  const ticks = [];
  for (let i = 0; i * step / 5 < project.duration + .00001; i++) {
    const t = i * step / 5;
    const major = i % 5 === 0;
    ticks.push('<i class="time-tick' + (major ? " major" : "") + '" style="left:' + xAt(t) + 'px"></i>');
    if (major && t < project.duration - step / 3) ticks.push('<span class="time-label" style="left:' +
      xAt(t) + 'px">' + Number(t.toFixed(2)) + "s</span>");
  }
  let html = '<div class="timeline-ruler"><div class="track-head">LAYER / PROPERTI</div><div class="ruler-scale" data-seek="true">' +
    ticks.join("") + '<i class="playhead ruler"></i></div></div><i class="playhead timeline-line"></i>';
  for (const layer of [...project.layers].reverse()) {
    const open = !autoPreview && expanded.has(layer.id), selection = layer.id === selected ? " selected" : "";
    const attr = 'data-layer="' + layer.id + '"';
    const markers = summaryMarkers(previewLayer(layer));
    html += '<div class="track-row' + selection + (layer.visible ? "" : " is-hidden") + '" data-track-layer="' + layer.id + '" style="--swatch:' + layer.color +
      '"><div class="track-label">' + button("expand", open ? "down" : "right", (open ? "Tutup" : "Buka") + " properti " + layer.name,
        "", attr + ' aria-expanded="' + open + '"' + (autoPreview ? ' disabled' : '')) + '<span class="swatch"></span><button class="bare track-name" data-action="select" ' +
      attr + ' title="' + esc(layer.name) + '">' + esc(layer.name) + '</button></div><div class="track-lane" data-seek="true" ' +
      attr + '><div class="clip"></div>' + markers + "</div></div>";
    if (!open) continue;
    for (const [prop, def] of Object.entries(M.props)) {
      const keys = layer.keys[prop] || [];
      const markers = keys.map(key => {
        const active = selection && activeProp === prop && activeKey !== null && sameTime(activeKey, key.t);
        return '<button class="key-marker' + (active ? " active" : "") + '" ' + attr + ' data-action="seek-key" data-prop="' + prop +
          '" data-time="' + key.t + '" style="left:' + xAt(key.t) + 'px" title="' + def.name + " · " + displayTime(key.t) +
          '" aria-label="' + def.name + " " + displayTime(key.t) + '"></button>';
      }).join("");
      html += '<div class="track-row sub' + selection + '" data-track-layer="' + layer.id + '"><div class="track-label"><button class="bare track-name" data-action="track-prop" ' +
        attr + ' data-prop="' + prop + '">' + def.name + '</button></div><div class="track-lane" data-seek="true" ' +
        attr + ' data-prop="' + prop + '">' + markers + "</div></div>";
    }
  }
  timeline.innerHTML = html;
  playheads = $$(".playhead", timeline);
  drawTime();
}

function drawTime() {
  const text = displayTime(time);
  if (timecodeOutput.textContent !== text) timecodeOutput.textContent = text;
  if (playheads.length) {
    playheads[0].style.left = xAt(time) + "px";
    playheads[1].style.left = labelWidth + xAt(time) + "px";
  }
}

function highlightLayer() {
  const previous = $(".layer-row.selected", layerList);
  const current = $(`.layer-row[data-layer="${selected}"]`, layerList);
  if (previous !== current) {
    previous?.classList.remove("selected");
    previous?.querySelector(".layer-name")?.setAttribute("aria-pressed", "false");
    current?.classList.add("selected");
    current?.querySelector(".layer-name")?.setAttribute("aria-pressed", "true");
  }
}

function renderSelection() {
  highlightLayer();
  for (const row of $$(".track-row.selected", timeline)) if (row.dataset.trackLayer !== selected) row.classList.remove("selected");
  for (const row of $$(`[data-track-layer="${selected}"]`, timeline)) row.classList.add("selected");
  $(".key-marker.active", timeline)?.classList.remove("active");
  const keys = currentLayer()?.keys[activeProp] || [];
  const key = activeKey === null ? null : keys[keyMatch(keys, activeKey)];
  if (key) $(`.key-marker[data-layer="${selected}"][data-prop="${activeProp}"][data-time="${key.t}"]`, timeline)?.classList.add("active");
  $('[data-action="layer-menu"]', $(".inspector-panel")).disabled = !currentLayer() || Boolean(autoPreview);
  renderInspector();
}

function render(rebuild = false) {
  if (rebuild) syncStage();
  $("#project-name").textContent = project.name;
  $("#canvas-size").textContent = project.width + " × " + project.height;
  $("#time-end").textContent = displayTime(project.duration);
  $("#footer-meta").textContent = project.fps + " fps  ·  " + project.duration + " dtk";
  const inPreview = Boolean(autoPreview);
  $('[data-action="undo"]').disabled = !past.length && !inPreview;
  $('[data-action="redo"]').disabled = !future.length || inPreview;
  $(".app").classList.toggle("auto-preview", inPreview);
  $("#status-label").textContent = inPreview ? "Pratinjau Auto Animate" : "Ruang kerja lokal";
  $('[data-action="layer-menu"]', $(".inspector-panel")).disabled = !currentLayer() || inPreview;
  for (const action of ["settings", "export", "add-key"]) {
    $('[data-action="' + action + '"]').disabled = inPreview;
  }
  $('[data-action="curve"]', $(".timeline-head")).disabled = inPreview;
  renderLayers();
  renderInspector();
  renderTimeline();
  drawStage();
}

function seek(t, preserveKey = false) {
  time = frameTime(t);
  if (!preserveKey) {
    activeKey = null;
    $(".key-marker.active", timeline)?.classList.remove("active");
  }
  drawStage();
  drawTime();
  syncFields();
  if (inspector === "curve") renderCurve();
  if (!gesture && !autoPreview && !preserveKey) markProjectDirty();
}

function pause() {
  if (!playing) return;
  playing = false;
  cancelAnimationFrame(raf);
  const control = $('[data-action="play"]');
  control.innerHTML = icon("play");
  control.setAttribute("aria-label", "Putar");
  control.title = "Putar / jeda (Spasi)";
  if (inspector === "curve") renderCurve();
}

function play() {
  if (playing) { pause(); return; }
  startPlayback(1);
}

function startPlayback(rate) {
  if (playing) pause();
  const start = autoPreview?.start ?? 0;
  const end = autoPreview?.end ?? project.duration;
  const span = end - start;
  if (span <= 0) { pause(); return; }
  if (rate > 0 && (time < start || time >= end)) time = start;
  if (rate < 0 && (time <= start || time > end)) time = end;
  activeKey = null;
  $(".key-marker.active", timeline)?.classList.remove("active");
  playing = true;
  playbackRate = rate;
  const origin = time;
  const started = performance.now();
  const moving = project.layers.filter(layer => layer.visible && Object.values(previewLayer(layer).keys).some(keys =>
    keys.length > 1 && keys.some(key => key.v.some((value, index) => value !== keys[0].v[index]))));
  let drawn = frameTime(time);
  drawStage(project.layers, drawn);
  drawTime();
  syncFields(drawn);
  const control = $('[data-action="play"]');
  control.innerHTML = icon("pause");
  control.setAttribute("aria-label", "Jeda");
  control.title = `${rate < 0 ? "Mundur" : "Maju"} ${Math.abs(rate)}× · Jeda (K / Spasi)`;
  const tick = now => {
    const position = origin + Math.max(0, now - started) / 1000 * rate;
    time = loop ? start + ((position - start) % span + span) % span : M.clamp(position, start, end);
    const sample = frameTime(time);
    if (sample !== drawn) {
      drawn = sample;
      drawStage(moving, sample);
      syncFields(sample);
    }
    drawTime();
    if (!loop && (rate < 0 ? time <= start : time >= end)) pause();
    else raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function shuttle(direction) {
  const speed = playing && Math.sign(playbackRate) === direction ? Math.min(4, Math.abs(playbackRate) * 2) : 1;
  startPlayback(direction * speed);
}

function jumpToKey(direction) {
  const layer = currentLayer();
  if (!layer) return;
  pause();
  const keys = allKeys(previewLayer(layer));
  const target = direction < 0 ? keys.findLast(t => t < time - .000001) : keys.find(t => t > time + .000001);
  if (target !== undefined) seek(target);
}

function fitViewer() {
  $("#zoom").value = "fit";
  resizeStage();
  markProjectDirty();
}

function zoomTimeline(delta) {
  const slider = $("#timeline-zoom");
  const offset = M.clamp(xAt(time) - scroll.scrollLeft, 12, Math.max(12, scroll.clientWidth - labelWidth - 12));
  const next = delta === 0 ? Number(slider.min) : M.clamp(Number(slider.value) + delta, Number(slider.min), Number(slider.max));
  slider.value = String(next);
  renderTimeline();
  scroll.scrollLeft = delta === 0 ? 0 : Math.max(0, xAt(time) - offset);
  markProjectDirty();
}

function selectLayer(id, prop = "position") {
  if (!layerById(id)) return;
  if (selected !== id || activeProp !== prop) activeKey = null;
  selected = id;
  activeProp = prop;
}

function keyMatch(keys, time) {
  const index = M.keyIndex(keys, time - .000001);
  return keys[index] !== undefined && sameTime(keys[index].t, time) ? index : -1;
}

function setKey(layer, prop, t, values, ease = null) {
  const keys = layer.keys[prop]?.slice() || [];
  const match = keyMatch(keys, t);
  if (match >= 0) keys[match] = { ...keys[match], v: [...values], ease: ease ? [...ease] : keys[match].ease };
  else keys.splice(M.keyIndex(keys, t), 0, { t, v: [...values], ease: [...(ease || M.eases.Halus)] });
  layer.keys[prop] = keys;
  keyTimesCache.delete(layer.keys);
}

function removeKey(layer, prop, t) {
  const keys = layer.keys[prop] || [];
  if (keys.length === 1 && sameTime(keys[0].t, t)) layer.values[prop] = [...keys[0].v];
  layer.keys[prop] = keys.filter(key => !sameTime(key.t, t));
  keyTimesCache.delete(layer.keys);
}

function setValue(layer, prop, values, t) {
  if (layer.keys[prop]?.length) setKey(layer, prop, t, values);
  else layer.values[prop] = [...values];
}

function addActiveKey(prop, toggle) {
  const layer = currentLayer();
  if (!layer) return;
  editLayer(layer.id, working => {
    time = frameTime(time);
    activeProp = prop;
    expanded.add(layer.id);
    if (toggle && keyMatch(working.keys[prop] || [], time) >= 0) {
      removeKey(working, prop, time);
      activeKey = null;
    } else {
      setKey(working, prop, time, M.evaluate(working, prop, time));
      activeKey = time;
    }
  });
}

function previewAuto(style, retime = false) {
  if (gesture || inspector !== "auto") return;
  cancelAutoTimingRefresh();
  const previous = autoPreview;
  const prepare = previous?.id === style && previous.prepare ? previous.prepare :
    autoAnimate.prepare(project, style, new Map([...sceneNodes].map(([id, node]) => [id, node.bounds])), M);
  const plan = prepare?.(autoTiming);
  if (!plan) { toast("Tambahkan artwork yang terlihat di komposisi.", true); return; }
  const wasPlaying = playing;
  const rate = retime ? playbackRate : 1;
  const progress = retime && autoPreview ? M.clamp((time - autoPreview.start) / (autoPreview.end - autoPreview.start), 0, 1) : 0;
  pause();
  const before = autoPreview?.before ?? { time, selected, activeProp, activeKey };
  autoPreview = { ...plan, before, prepare };
  time = plan.start + progress * (plan.end - plan.start);
  if (previous) {
    renderAutoPanel();
    renderTimeline();
    if (!wasPlaying && retime) drawStage();
  } else render(false);
  if (!retime || wasPlaying) startPlayback(rate);
}

function cancelAutoTimingRefresh() {
  if (autoTimingFrame) cancelAnimationFrame(autoTimingFrame);
  autoTimingFrame = 0;
}

function refreshAutoTiming() {
  if (!autoPreview) { renderAutoPanel(); return; }
  if (autoTimingFrame) return;
  autoTimingFrame = requestAnimationFrame(() => {
    autoTimingFrame = 0;
    if (autoPreview) previewAuto(autoPreview.id, true);
  });
}

function finishAuto(apply, refocus = false) {
  if (!autoPreview) return;
  if (apply && autoTimingFrame) previewAuto(autoPreview.id, true);
  cancelAutoTimingRefresh();
  const { before, layers, affected, id, name } = autoPreview;
  const previewTime = time;
  pause();
  autoPreview = null;
  ({ time, selected, activeProp, activeKey } = before);
  if (apply) {
    edit(() => {
      project.layers = project.layers.map(layer => layers.get(layer.id) || layer);
      if (affected.size) {
        if (!affected.has(selected)) selected = affected.keys().next().value;
        activeProp = affected.get(selected);
      }
      activeKey = null;
      expanded.add(selected);
      time = frameTime(previewTime);
    });
    toast(`${name} diterapkan ke ${layers.size} layer.`);
  } else {
    render(false);
  }
  if (refocus) $(`[data-style="${id}"]`, autoPanel)?.focus({ preventScroll: true });
}

function openDialog(title, content) {
  pause();
  dialog.innerHTML = '<div class="dialog-head"><h2>' + esc(title) + "</h2>" +
    button("close-dialog", "close", "Tutup") + '</div><div class="dialog-content">' + content + "</div>";
  if (!dialog.open) dialog.showModal();
}

function importDialog() {
  const native = location.protocol === "ermotion:" || location.hostname === "127.0.0.1";
  openDialog("Impor desain", '<p class="note">' + (native ?
    "Pilih PSD, CDR, atau SVG. Setiap layer bergambar dari PSD bisa dianimasikan sendiri. CDR dibaca dari halaman pertama." :
    "Pilih PSD atau SVG. Setiap layer bergambar dari PSD bisa dianimasikan sendiri. Impor CDR tersedia melalui server lokal atau aplikasi desktop.") +
    '</p><label>Pembagian layer CDR dan SVG<select id="split-mode"><option value="group">Pertahankan grup</option><option value="objects">Pisahkan objek di dalam grup</option></select></label>' +
    '<button class="button primary" data-action="pick-file">' + icon("upload") + "Pilih berkas</button>" +
    '<p class="note">Desain masuk ke komposisi kosong atau menjadi proyek baru. Berkas .ermotion diimpor sebagai proyek tersendiri.</p>');
}

async function loadFile(file, { split = false } = {}) {
  if (!file || importing || exportController || transitioning || dashboardState.busy || aiState.busy) return;
  importing = true;
  if (autoPreview) finishAuto(false);
  pause();
  const extension = file.name.split(".").at(-1).toLowerCase();
  const name = file.name.replace(/\.[^.]+$/, "").slice(0, 80);
  const projectFile = extension === "ermotion" || extension === "json";
  const design = extension === "psd" || extension === "cdr" || extension === "svg";
  try {
    let next;
    let missing = 0;
    let notes = [];
    if (extension === "cdr") {
      if (location.protocol === "file:") throw new Error("Buka ErMotion Studio desktop atau jalankan node server.mjs untuk impor CDR. SVG dapat langsung dibuka di sini.");
      if (file.size > 64 * 1024 * 1024) throw new Error("Berkas CDR lebih besar dari 64 MB.");
      openDialog("Mengimpor CDR", '<progress aria-label="CorelDRAW sedang mengekspor desain"></progress><p class="note">CorelDRAW sedang mengekspor halaman pertama. Proses dapat memerlukan waktu saat CorelDRAW mulai dibuka.</p>');
      const response = await fetch("/corel/import", { method: "POST", headers: {
        "Content-Type": "application/octet-stream", "X-ErMotion-Import": "cdr"
      }, body: file });
      const text = await response.text();
      if (!response.ok) throw new Error(text.length < 350 ? text : "Konversi CDR gagal. Coba ekspor desain sebagai SVG.");
      next = M.importSvg(text, name, split);
    } else if (extension === "psd") {
      openDialog("Mengimpor PSD", '<progress aria-label="Membaca layer Photoshop"></progress><p class="note">Membaca dan menyiapkan layer Photoshop…</p>');
      await loadStudioScript("node_modules/ag-psd/dist/bundle.js", "agPsd", "Pembaca PSD ErMotion tidak tersedia.");
      ({ project: next, notes } = await window.importPhotoshop(file, name));
    } else if (design || projectFile) {
      if (file.size > (projectFile ? M.projectFileLimit : 24 * 1024 * 1024)) throw new Error("Berkas desain atau proyek terlalu besar.");
      const text = await file.text();
      next = projectFile ? M.openProject(projectModel.parse(text), count => { missing = count; }) : M.importSvg(text, name, split);
    } else {
      throw new Error("Pilih berkas PSD, CDR, SVG, atau proyek .ermotion.");
    }
    if (dialog.open) dialog.close();
    if (extension === "psd") next.editor = { selected: next.layers.findLast(layer => layer.visible)?.id };
    const blank = design && project && project.layers.length === 1 && !project.layers[0].markup && !project.defs;
    if (blank) {
      edit(() => {
        project = { ...project, box: next.box, defs: next.defs, layers: next.layers };
        selected = next.editor?.selected || next.layers.at(-1).id;
        activeKey = null;
        time = 0;
      }, true);
    } else {
      if (!await saveCurrent({ flush: true })) return;
      await createManagedProject(next, { missing });
    }
    if (!notes.length && !missing) {
      toast(project.layers.length + " layer dimuat.");
    }
    if (notes.length) {
      toast(project.layers.length + " layer dimuat. Tampilan dapat berbeda dari Photoshop karena impor terbatas untuk " + notes.join(", ") + ".", false, 9000);
    }
  } catch (error) {
    if (dialog.open && (extension === "cdr" || extension === "psd")) dialog.close();
    toast(error.message, true);
  } finally { importing = false; }
}

function settings() {
  openDialog("Pengaturan komposisi", '<form id="settings-form" class="dialog-content" style="padding:0">' +
    '<label>Nama<input name="name" required maxlength="80" value="' + esc(project.name) + '"></label>' +
    '<div class="dialog-line"><label>Lebar (px)<input name="width" type="number" min="16" max="4096" required value="' + project.width +
    '"></label><label>Tinggi (px)<input name="height" type="number" min="16" max="4096" required value="' + project.height + '"></label></div>' +
    '<div class="dialog-line"><label>Durasi (detik)<input name="duration" type="number" min="1" max="120" step="any" required value="' +
    project.duration + '"></label><label>Frame rate<select name="fps">' + [24,25,30,50,60].map(fps =>
      '<option' + (fps === project.fps ? " selected" : "") + ">" + fps + "</option>").join("") +
    '</select></label></div><label>Warna latar<input type="color" name="background" value="' + project.background +
    '"></label><div class="dialog-actions"><button class="button primary" type="submit">Terapkan</button></div></form>');
  $("#settings-form").addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    edit(() => {
      project.name = data.name.trim().slice(0, 80) || project.name;
      Object.assign(project, {
        width: M.clamp(Math.round(Number(data.width)) || project.width, 16, 4096),
        height: M.clamp(Math.round(Number(data.height)) || project.height, 16, 4096),
        duration: M.clamp(Number(data.duration) || project.duration, 1, 120),
        fps: [24, 25, 30, 50, 60].includes(Number(data.fps)) ? Number(data.fps) : project.fps,
        background: /^#[a-f\d]{6}$/i.test(data.background) ? data.background : project.background
      });
      time = frameTime(time);
      for (const [index, layer] of project.layers.entries()) {
        let working = layer;
        for (const [prop, keys] of Object.entries(layer.keys)) {
          if (keys.every(key => key.t <= project.duration && frameTime(key.t) === key.t)) continue;
          if (working === layer) working = editableLayer(index);
          const aligned = new Map();
          for (const key of keys) {
            if (key.t > project.duration) continue;
            const t = frameTime(key.t);
            aligned.set(t, t === key.t ? key : { ...key, t });
          }
          if (!aligned.size && keys.length) working.values[prop] = [...keys[0].v];
          working.keys[prop] = [...aligned.values()];
        }
      }
      activeKey = null;
    }, true);
    dialog.close();
  });
}

function layerMenu(id, renameOnly = false) {
  const layer = layerById(id);
  if (!layer) return;
  const index = project.layers.indexOf(layer);
  const form = '<form id="rename-layer" class="dialog-line"><input required maxlength="80" name="name" aria-label="Nama layer" value="' +
    esc(layer.name) + '"><button class="button" type="submit">Ubah nama</button></form>';
  const actions = '<div class="dialog-actions">' +
    [["layer-up","up","Ke depan", index === project.layers.length - 1], ["layer-down","down","Ke belakang", index === 0],
      ["duplicate","layers","Duplikat", project.layers.length >= 350], ["delete-layer","close","Hapus", project.layers.length <= 1]].map(([action,glyph,title,disabled]) =>
      '<button class="button' + (action === "delete-layer" ? " danger" : "") + '" data-action="' + action + '" data-layer="' + id +
      '"' + (disabled ? " disabled" : "") + ">" + icon(glyph) + title + "</button>").join("") + "</div>";
  openDialog(renameOnly ? "Ubah nama layer" : "Aksi layer", form + (renameOnly ? "" : actions));
  if (renameOnly) $("#rename-layer input").select();
  $("#rename-layer").addEventListener("submit", event => {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name").trim();
    if (!name) return;
    editLayer(id, working => { working.name = name; });
    dialog.close();
  });
}

function modifyLayer(action, id) {
  const layer = layerById(id);
  const index = project.layers.indexOf(layer);
  const last = project.layers.length - 1;
  if (index < 0 || (action === "delete-layer" && last === 0) || (action === "duplicate" && last >= 349) ||
      (action === "layer-up" && index === last) || (action === "layer-down" && index === 0)) return;
  edit(() => {
    if (action === "delete-layer") {
      project.layers.splice(index, 1);
      if (selected === id) selectLayer(project.layers[Math.min(index, project.layers.length - 1)].id);
    } else if (action === "duplicate") {
      const copy = { ...layer, id: M.id(), name: (layer.name + " salinan").slice(0, 80) };
      const wrapper = M.svg("g");
      wrapper.innerHTML = layer.markup;
      M.namespaceIds(wrapper, copy.id);
      copy.markup = wrapper.innerHTML;
      project.layers.splice(index + 1, 0, copy);
      selectLayer(copy.id);
    } else {
      const target = index + (action === "layer-up" ? 1 : -1);
      [project.layers[index], project.layers[target]] = [project.layers[target], project.layers[index]];
    }
  }, true);
  dialog.close();
}

function download(blob, extension) {
  downloadFile(blob, project.name, extension);
}

function downloadFile(blob, filename, extension) {
  const name = filename.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").trim() || "ermotion";
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name + "." + extension;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function exportScene() {
  const copy = scene.cloneNode(false);
  copy.append(scene.firstElementChild.cloneNode(true), stageBackplate.cloneNode(true));
  const layers = project.layers.filter(layer => layer.visible && sceneNodes.has(layer.id)).map(layer => {
    const { group, anchor } = sceneNodes.get(layer.id);
    const node = group.cloneNode(true);
    copy.append(node);
    return { layer, node, anchor, transform: null, opacity: null };
  });
  let serialized;
  return t => {
    let changed = !serialized;
    for (const entry of layers) {
      const result = M.transform(entry.layer, entry.anchor, t);
      if (result.attr !== entry.transform) {
        entry.transform = result.attr;
        entry.node.setAttribute("transform", result.attr);
        changed = true;
      }
      if (result.opacity !== entry.opacity) {
        entry.opacity = result.opacity;
        entry.node.setAttribute("opacity", result.opacity);
        changed = true;
      }
    }
    if (changed) serialized = M.serialize(copy);
    return serialized;
  };
}

async function drawToCanvas(ctx, markup, background = project.background) {
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height);
  } finally { URL.revokeObjectURL(url); }
}

async function prepareVideoFrame(ctx) {
  const background = project.background;
  const [left, top, boxWidth, boxHeight] = project.box;
  const artwork = project.layers.filter(layer => layer.visible).map(layer => {
    const { content, anchor } = sceneNodes.get(layer.id);
    return { layer, anchor, node: content.childElementCount === 1 ? content.firstElementChild : null };
  });
  const imageAttrs = new Set(["xmlns", "x", "y", "width", "height", "preserveAspectRatio", "href"]);
  const plainRaster = artwork.every(({ node }) => node?.localName === "image" &&
    node.getAttribute("preserveAspectRatio") === "none" && node.getAttribute("href")?.startsWith("data:image/png;base64,") &&
    [...node.attributes].every(attr => imageAttrs.has(attr.name)));
  if (!plainRaster) {
    const frame = exportScene();
    let last;
    return async time => {
      const markup = frame(time);
      if (markup === last) return;
      await drawToCanvas(ctx, markup, background);
      last = markup;
    };
  }

  // Decode PSD artwork once. Embedding it in a fresh SVG for each frame is costly.
  const images = await Promise.all(artwork.map(async ({ layer, anchor, node }) => {
    const image = new Image();
    image.src = node.getAttribute("href");
    await image.decode();
    const bounds = ["x", "y", "width", "height"].map(attr => Number(node.getAttribute(attr)));
    return { layer, anchor, image, bounds };
  }));
  const { width, height } = ctx.canvas;
  const scale = Math.min(width / boxWidth, height / boxHeight);
  const originX = (width - boxWidth * scale) / 2 - left * scale;
  const originY = (height - boxHeight * scale) / 2 - top * scale;
  return time => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, originX, originY);
    for (const { layer, anchor, image, bounds } of images) {
      const { x, y, rotation, sx, sy, ax, ay, opacity } = M.pose(layer, anchor, time);
      if (!opacity || !sx || !sy) continue;
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.globalCompositeOperation = layer.blendMode || "source-over";
      ctx.translate(x, y);
      ctx.rotate(rotation * Math.PI / 180);
      ctx.scale(sx, sy);
      ctx.translate(-ax, -ay);
      ctx.drawImage(image, ...bounds);
      ctx.restore();
    }
    ctx.restore();
  };
}

const videoFormats = () => window.VideoEncoder ? ["mp4", "webm"] : [];

async function baselineCodecString(width, height, fps, bitrate) {
  // H.264 Annex A limits for the frame size, macroblocks per second and Baseline bitrate.
  const levels = [
    [22, 1620, 20250, 4], [30, 1620, 40500, 10], [31, 3600, 108000, 14], [32, 5120, 216000, 20],
    [40, 8192, 245760, 20], [41, 8192, 245760, 50], [42, 8704, 522240, 50], [50, 22080, 589824, 135],
    [51, 36864, 983040, 240], [52, 36864, 2073600, 240], [60, 139264, 4177920, 240]
  ];
  const columns = Math.ceil(width / 16), rows = Math.ceil(height / 16);
  const blocks = columns * rows;
  const level = levels.find(([, frame, rate, mbps]) => blocks <= frame && blocks * fps <= rate &&
    Math.max(columns, rows) ** 2 <= frame * 8 && bitrate <= mbps * 1_000_000);
  if (!level) return null;
  const codec = "avc1.42e0" + level[0].toString(16);
  const { Quality, canEncodeVideo } = window.Mediabunny;
  const supported = await canEncodeVideo("avc", { width, height, frameRate: fps, quality: new Quality({ bitrate }),
    fullCodecString: codec, latencyMode: "quality" });
  return supported ? codec : null;
}

async function isBaselineMp4(blob) {
  const { Input, BlobSource, MP4 } = window.Mediabunny;
  const input = new Input({ source: new BlobSource(blob), formats: [MP4] });
  try {
    const track = await input.getPrimaryVideoTrack();
    return /^avc[13]\.42[0-9a-f]{4}$/i.test(await track?.getCodecParameterString() || "");
  } finally { input.dispose(); }
}

async function finishBaselineMp4(blob, duration, fps, count, signal) {
  const { Input, BlobSource, MP4, Output, BufferTarget, Mp4OutputFormat, EncodedVideoPacketSource, EncodedPacketSink } = window.Mediabunny;
  const input = new Input({ source: new BlobSource(blob), formats: [MP4] });
  let mux;
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!/^avc[13]\.42[0-9a-f]{4}$/i.test(await track?.getCodecParameterString() || "")) {
      throw new Error("Enkode tidak menghasilkan MP4 H.264 Baseline.");
    }
    if (Math.abs(await input.computeDuration() - duration) < .00001) return blob;

    // A CFR encoder can round the final partial frame up. Restore the Timeline duration without re-encoding.
    const target = new BufferTarget();
    mux = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const source = new EncodedVideoPacketSource("avc");
    mux.addVideoTrack(source);
    const decoderConfig = await track.getDecoderConfig();
    await mux.start();
    let index = 0;
    for await (const packet of new EncodedPacketSink(track).packets()) {
      signal.throwIfAborted();
      if (index === count) throw new Error("Jumlah frame MP4 melebihi Timeline.");
      const timestamp = index / fps;
      await source.add(packet.clone({ timestamp, duration: Math.min(1 / fps, duration - timestamp) }),
        index === 0 ? { decoderConfig } : undefined);
      index++;
    }
    if (index !== count) throw new Error("Ada frame Timeline yang tidak masuk ke MP4.");
    await mux.finalize();
    return new Blob([target.buffer], { type: "video/mp4" });
  } finally {
    input.dispose();
    if (mux && mux.state !== "finalized" && mux.state !== "canceled") await mux.cancel();
  }
}

function exportDialog() {
  const options = videoFormats().map(ext => '<button class="button choice" data-action="video" data-format="' + ext + '">' +
    icon("export") + (ext === "mp4" ? "Video MP4 · H.264 Baseline" : "Video WebM") + "</button>").join("");
  openDialog("Ekspor komposisi", '<p class="note">' + project.width + " × " + project.height + " px · " + project.fps +
    " fps · " + project.duration + ' detik</p>' + options +
    '<button class="button choice" data-action="png">' + icon("monitor") + "PNG dari frame saat ini</button>" +
    '<button class="button choice" data-action="save">' + icon("folder") + "Proyek ErMotion (.ermotion)</button>" +
    (options ? '<p class="note">Biarkan tab terbuka selama ekspor video berlangsung.</p>' :
      '<p class="note">Enkode video tidak tersedia di browser ini.</p>'));
}

function canvasContext(width = project.width, height = project.height, options) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", options);
}

async function exportPng() {
  const ctx = canvasContext();
  if (!ctx) { toast("Kanvas ekspor PNG tidak dapat dibuat.", true); return; }
  try {
    await drawToCanvas(ctx, exportScene()(time));
    const blob = await new Promise(resolve => ctx.canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Gagal membuat PNG.");
    download(blob, "png");
    dialog.close();
    toast("Frame PNG diunduh.");
  } catch (error) { toast(error.message, true); }
  finally { ctx.canvas.width = ctx.canvas.height = 0; }
}

async function exportVideo(format) {
  if (exportController || importing || !videoFormats().includes(format)) return;
  const { duration, fps } = project;
  const controller = new AbortController();
  exportController = controller;
  const job = { name: project.name, format, status: "Merender" };
  dashboardState.jobs.unshift(job);
  if (dashboardState.jobs.length > 20) dashboardState.jobs.pop();
  let output;
  let exportCanvas = null;
  openDialog("Mengekspor video", '<progress id="export-progress" aria-label="Progres ekspor" max="1" value="0"></progress>' +
    '<p id="export-label" class="note">Menyiapkan frame…</p><button class="button" data-action="cancel-export">Batalkan</button>');
  try {
    await loadStudioScript("node_modules/mediabunny/dist/bundles/mediabunny.min.cjs", "Mediabunny", "Encoder video ErMotion tidak tersedia.");
    controller.signal.throwIfAborted();
    const { Output, BufferTarget, CanvasSource, Mp4OutputFormat, WebMOutputFormat, Quality, getFirstEncodableVideoCodec } = window.Mediabunny;
    const bitrate = Math.round(Math.min(35_000_000, Math.max(3_000_000, project.width * project.height * fps * .11)));
    const quality = new Quality({ bitrate });
    const desktop = location.protocol === "ermotion:";
    const nativeBaseline = desktop || (location.protocol === "http:" && location.hostname === "127.0.0.1");
    const baselineUnavailable = "Encoder H.264 Baseline tidak tersedia di browser ini. Buka proyek di ErMotion Studio untuk Windows.";
    let { width, height } = project;
    let fullCodecString;
    if (format === "mp4") {
      width += width % 2;
      height += height % 2;
      if (!desktop) fullCodecString = await baselineCodecString(width, height, fps, bitrate);
      if (!fullCodecString && !nativeBaseline) throw new Error(baselineUnavailable);
    }
    const codec = fullCodecString ? "avc" : await getFirstEncodableVideoCodec(
      format === "mp4" ? ["vp9"] : ["vp9", "vp8"], { width, height, frameRate: fps, quality });
    controller.signal.throwIfAborted();
    if (!codec) throw new Error("Codec " + format.toUpperCase() + " tidak tersedia untuk ukuran komposisi ini.");

    const ctx = canvasContext(width, height, { alpha: false });
    if (!ctx) throw new Error("Kanvas video tidak dapat dibuat.");
    exportCanvas = ctx.canvas;
    const frame = await prepareVideoFrame(ctx);
    controller.signal.throwIfAborted();
    const target = new BufferTarget();
    const container = format === "mp4" ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat();
    output = new Output({ format: container, target });
    const source = new CanvasSource(ctx.canvas, { codec, quality, latencyMode: "quality", ...(fullCodecString ? { fullCodecString } : {}) });
    const count = Math.ceil(duration * fps - 1e-8);
    output.addVideoTrack(source, Math.abs(count - duration * fps) < 1e-8 ? { frameRate: fps } : {});
    await output.start();

    const lastMotionTime = Math.max(0, ...project.layers.filter(layer => layer.visible).flatMap(layer =>
      Object.values(layer.keys).map(keys => keys.at(-1)?.t ?? 0)));
    let lastRenderTime = -1;
    let updateAt = performance.now();
    for (let index = 0; index < count; index++) {
      controller.signal.throwIfAborted();
      const timestamp = index / fps;
      const renderTime = Math.min(lastMotionTime, timestamp);
      if (renderTime !== lastRenderTime) {
        await frame(renderTime);
        lastRenderTime = renderTime;
      }
      controller.signal.throwIfAborted();
      await source.add(timestamp, Math.min(1 / fps, duration - timestamp));
      if (performance.now() - updateAt >= 100) {
        if ($("#export-progress")) {
          $("#export-progress").value = (index + 1) / count;
          $("#export-label").textContent = Math.floor((index + 1) * 100 / count) + "% · " + format.toUpperCase();
        }
        job.status = `Merender · ${Math.floor((index + 1) * 100 / count)}%`;
        await new Promise(resolve => setTimeout(resolve, 0));
        updateAt = performance.now();
      }
    }
    controller.signal.throwIfAborted();
    if ($("#export-label")) $("#export-label").textContent = "Menyelesaikan berkas video…";
    await output.finalize();
    controller.signal.throwIfAborted();
    if (!target.buffer?.byteLength) throw new Error("Enkode tidak menghasilkan data video.");
    let video = new Blob([target.buffer], { type: container.mimeType });
    if (format === "mp4" && !(await isBaselineMp4(video))) {
      if (!nativeBaseline) throw new Error(baselineUnavailable);
      if ($("#export-label")) $("#export-label").textContent = "Enkode H.264 Baseline…";
      const response = await fetch("/video/mp4-baseline", {
        method: "POST", body: video, signal: controller.signal,
        headers: { "Content-Type": "video/mp4", "X-ErMotion-Export": "baseline" }
      });
      if (!response.ok) throw new Error(response.status === 404 ? baselineUnavailable : await response.text());
      video = await finishBaselineMp4(await response.blob(), duration, fps, count, controller.signal);
    }
    controller.signal.throwIfAborted();
    download(video, format);
    job.status = "Selesai";
    dialog.close();
    toast("Video " + format.toUpperCase() + " diunduh.");
  } catch (error) {
    job.status = controller.signal.aborted ? "Dibatalkan" : "Gagal · " + error.message;
    if (!controller.signal.aborted) {
      dialog.close();
      toast("Ekspor video gagal. " + error.message, true);
    }
  } finally {
    if (exportCanvas) exportCanvas.width = exportCanvas.height = 0;
    try {
      if (output && output.state !== "finalized" && output.state !== "canceled") await output.cancel();
    } finally {
      if (controller.signal.aborted) job.status = "Dibatalkan";
      exportController = null;
    }
  }
}

function showHelp() {
  const shortcuts = editorShortcuts.map(({ label, description }) =>
    `<div><dt><kbd>${esc(label)}</kbd></dt><dd>${esc(description)}</dd></div>`).join("");
  openDialog("Panduan ErMotion", '<p class="note">Buka tab Auto Animate dan pilih gaya untuk pratinjau komposisi. Klik Terapkan untuk menyimpan keyframe atau tekan Esc untuk membatalkan pratinjau.</p>' +
    `<h3 class="shortcut-title">Pintasan keyboard</h3><dl class="shortcut-list">${shortcuts}</dl>` +
    '<button class="button" data-action="demo">Buka komposisi contoh</button>');
}

function selectInspector(panel) {
  const changed = inspector !== panel;
  inspector = panel;
  if (autoPreview && changed) finishAuto(false);
  else {
    if (panel === "curve") pause();
    renderInspector();
  }
  if (changed) markProjectDirty();
}

document.addEventListener("click", event => {
  const control = event.target.closest("button[data-action]");
  if (!control || control.disabled) return;
  const { action, layer: id, prop, format, style } = control.dataset;
  if ((transitioning || importing) && control.closest("#editor")) return;
  switch (action) {
    case "back-home": void leaveEditor(); break;
    case "undo": restore(past, future); break;
    case "redo": restore(future, past); break;
    case "play": play(); break;
    case "start": pause(); seek(0); break;
    case "end": pause(); seek(project.duration); break;
    case "loop":
      loop = !loop;
      control.classList.toggle("is-on", loop);
      control.setAttribute("aria-pressed", loop);
      markProjectDirty();
      break;
    case "fit": fitViewer(); break;
    case "import": importDialog(); break;
    case "pick-file":
      pendingFile = importOptions();
      pickDashboardFile(".psd,.svg,.cdr,.ermotion,.json");
      break;
    case "preview-auto":
      previewAuto(style);
      $('[data-style="' + style + '"]', autoPanel)?.focus({ preventScroll: true });
      break;
    case "apply-auto": finishAuto(true, true); break;
    case "cancel-auto": finishAuto(false, true); break;
    case "reset-auto-timing":
      autoTiming = {};
      refreshAutoTiming();
      $("#auto-duration").focus();
      break;
    case "export": exportDialog(); break;
    case "png": exportPng(); break;
    case "video": exportVideo(format); break;
    case "cancel-export":
    case "close-dialog":
      exportController?.abort();
      dialog.close();
      break;
    case "save": void exportCurrentProject(); break;
    case "help": showHelp(); break;
    case "settings": settings(); break;
    case "demo":
      dialog.close();
      void runDashboardAction(async () => {
        if (await saveCurrent({ flush: true })) await createManagedProject(M.demo());
      });
      break;
    case "select":
    case "track-prop":
      selectLayer(id, prop);
      renderSelection();
      if (!autoPreview) markProjectDirty();
      break;
    case "expand":
      if (expanded.has(id)) expanded.delete(id);
      else expanded.add(id);
      selectLayer(id);
      renderSelection();
      renderTimeline();
      markProjectDirty();
      break;
    case "visibility": editLayer(id, layer => { layer.visible = !layer.visible; }); break;
    case "layer-menu": layerMenu(id || selected); break;
    case "layer-up":
    case "layer-down":
    case "duplicate":
    case "delete-layer":
      modifyLayer(action, id);
      break;
    case "transform":
    case "curve":
    case "auto":
      selectInspector(action);
      break;
    case "ai-assistant": openAiAssistant(); break;
    case "ai-settings": openAiSettings(true); break;
    case "ai-save-config": void saveAiSettings(control.dataset.returnToAssistant === "true"); break;
    case "ai-chip":
      aiState.prompt = control.dataset.prompt || "";
      renderAiPanel();
      $("#ai-prompt", dialog)?.focus();
      break;
    case "ai-run": runAiAgent(); break;
    case "toggle-key": addActiveKey(prop, true); break;
    case "add-key": addActiveKey(activeProp, false); break;
    case "seek-key":
      pause();
      selectLayer(id, prop);
      activeKey = Number(control.dataset.time);
      time = activeKey;
      renderSelection();
      drawStage();
      drawTime();
      markProjectDirty();
      break;
    case "prev": jumpToKey(-1); break;
    case "next": jumpToKey(1); break;
  }
});

dialog.addEventListener("cancel", () => exportController?.abort());
function importOptions() {
  return { split: dialog.open && $("#split-mode")?.value === "objects" };
}

$("#file-input").addEventListener("change", event => {
  const file = event.target.files[0];
  event.target.value = "";
  loadFile(file, pendingFile || importOptions());
  pendingFile = null;
});
$("#file-input").addEventListener("cancel", () => { pendingFile = null; });

document.addEventListener("dragover", event => {
  if (!event.dataTransfer.types.includes("Files")) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  document.body.classList.add("drop-active");
});
document.addEventListener("dragleave", event => {
  if (!event.relatedTarget) document.body.classList.remove("drop-active");
});
document.addEventListener("drop", event => {
  if (!event.dataTransfer.files.length) return;
  event.preventDefault();
  document.body.classList.remove("drop-active");
  if (!exportController) loadFile(event.dataTransfer.files[0], importOptions());
});

$("#zoom").addEventListener("change", () => { resizeStage(); markProjectDirty(); });
$("#timeline-zoom").addEventListener("input", () => { renderTimeline(); markProjectDirty(); });
$("#auto-category").addEventListener("change", renderAutoPanel);
for (const input of $$('[data-auto-time]', autoPanel)) {
  const key = input.dataset.autoTime;
  input.addEventListener("input", () => {
    if (!Number.isFinite(input.valueAsNumber)) return;
    const value = M.clamp(input.valueAsNumber, Number(input.min), Number(input.max));
    if (autoTiming[key] === value) return;
    autoTiming[key] = value;
    refreshAutoTiming();
  });
  input.addEventListener("change", () => {
    if (!Number.isFinite(input.valueAsNumber)) {
      delete autoTiming[key];
      refreshAutoTiming();
    }
    setAutoTimingField(input);
  });
}

document.addEventListener("focusin", event => {
  const input = event.target;
  if (input.matches("input[data-prop]")) {
    pause();
    activeProp = input.dataset.prop;
    activeKey = null;
    $(".key-marker.active", timeline)?.classList.remove("active");
  }
});

document.addEventListener("change", event => {
  if (!session || editor.hidden) return;
  const input = event.target;
  const layer = currentLayer();
  if (input.matches("input[data-prop]") && layer && input.value !== "" && Number.isFinite(input.valueAsNumber)) {
    editLayer(layer.id, working => {
      time = frameTime(time);
      const prop = input.dataset.prop;
      const values = [...M.evaluate(working, prop, time)];
      const limit = prop === "opacity" ? [0, 100] : [-1000000, 1000000];
      values[input.dataset.channel] = M.clamp(input.valueAsNumber, ...limit);
      setValue(working, prop, values, time);
      if (working.keys[prop]?.length) {
        expanded.add(working.id);
        activeKey = time;
      }
    });
  } else if (input.id === "curve-property") {
    activeProp = input.value;
    activeKey = null;
    renderInspector();
    renderTimeline();
    $("#curve-property")?.focus();
  } else if (input.id === "easing" && M.eases[input.value]) {
    const key = curveKey();
    if (key) editLayer(selected, working => { editableKey(working, activeProp, key).ease = [...M.eases[input.value]]; });
  } else if (input.matches("input[data-curve-index]") && Number.isFinite(input.valueAsNumber)) {
    const key = curveKey(), index = Number(input.dataset.curveIndex);
    if (key) editLayer(selected, working => {
      editableKey(working, activeProp, key).ease[index] = M.clamp(input.valueAsNumber, ...(index % 2 ? [-.75, 1.75] : [0, 1]));
    });
  }
});

function svgPoint(node, event) {
  const ctm = node?.getScreenCTM?.();
  if (!ctm) return new DOMPoint(0, 0);
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
}

document.addEventListener("pointerdown", event => {
  if (!session || transitioning || importing || event.button !== 0 || gesture) return;
  const marker = event.target.closest(".key-marker");
  const seekTarget = event.target.closest("[data-seek]");
  const art = event.target.closest("[data-art-layer]");
  const handle = event.target.closest("[data-handle]");
  if (!marker && !seekTarget && !art && !handle) return;
  if (art && autoPreview) return;
  pause();
  if (marker) {
    const index = project.layers.findIndex(layer => layer.id === marker.dataset.layer);
    if (index < 0) return;
    const prop = marker.dataset.prop, t = Number(marker.dataset.time);
    const keys = project.layers[index].keys[prop] || [];
    const key = keys[keyMatch(keys, t)];
    if (!key) return;
    const before = snapshot();
    const layer = editableLayer(index);
    const working = editableKey(layer, prop, key);
    selectLayer(layer.id, prop);
    activeKey = t;
    time = frameTime(t);
    gesture = { type: "key", key: working, layer, prop, before, element: marker, start: event.clientX };
    renderSelection();
    drawStage();
    drawTime();
  } else if (handle) {
    const key = curveKey();
    if (!key) return;
    const before = snapshot();
    const layer = editableLayer(project.layers.findIndex(item => item.id === selected));
    gesture = { type: "curve", key: editableKey(layer, activeProp, key), index: Number(handle.dataset.handle) * 2, before, graph: handle.ownerSVGElement };
  } else if (art) {
    const index = project.layers.findIndex(layer => layer.id === art.dataset.artLayer);
    if (index < 0) return;
    const before = snapshot();
    const layer = editableLayer(index);
    selectLayer(layer.id);
    time = frameTime(time);
    gesture = { type: "art", layer, before, origin: svgPoint(scene, event), position: [...M.evaluate(layer, "position", time)] };
    renderSelection();
    drawStage();
    drawTime();
  } else {
    if (seekTarget.dataset.layer) {
      selectLayer(seekTarget.dataset.layer, seekTarget.dataset.prop);
      renderSelection();
    }
    seek(timeAt(event.clientX));
    gesture = { type: "seek" };
  }
  gesture.pointer = event.pointerId;
  event.preventDefault();
});

let pendingPointerMove, pointerFrame = 0;

function drawPointerMove() {
  const event = pendingPointerMove;
  pendingPointerMove = null;
  pointerFrame = 0;
  if (!event || !gesture || gesture.pointer !== event.pointerId) return;
  const g = gesture;
  if (g.type === "seek") { seek(timeAt(event.clientX)); return; }
  if (g.type === "key") {
    if (!g.changed && Math.abs(event.clientX - g.start) < 3) return;
    const t = timeAt(event.clientX), keys = g.layer.keys[g.prop];
    if (sameTime(t, g.key.t) || keyMatch(keys, t) >= 0) return;
    g.changed = true;
    keys.splice(keyMatch(keys, g.key.t), 1);
    g.key.t = t;
    keys.splice(M.keyIndex(keys, t), 0, g.key);
    keyTimesCache.delete(g.layer.keys);
    activeKey = t;
    g.element.style.left = xAt(t) + "px";
    seek(t, true);
  } else if (g.type === "art") {
    const point = svgPoint(scene, event);
    const dx = point.x - g.origin.x, dy = point.y - g.origin.y;
    if (!g.changed && Math.hypot(dx, dy) < project.box[2] / 500) return;
    g.changed = true;
    setValue(g.layer, "position", [g.position[0] + dx, g.position[1] + dy], time);
    drawStage();
    syncFields();
  } else {
    const point = svgPoint(g.graph, event);
    g.changed = true;
    g.key.ease[g.index] = M.clamp((point.x - 21) / 198, 0, 1);
    g.key.ease[g.index + 1] = M.clamp((103 - point.y) / 65, -.75, 1.75);
    drawCurve(g.key.ease);
    $$("[data-curve-index]", curvePanel).forEach(input => { input.value = fieldNumber(g.key.ease[input.dataset.curveIndex]); });
  }
}

window.addEventListener("pointermove", event => {
  if (!gesture || gesture.pointer !== event.pointerId) return;
  pendingPointerMove = event;
  if (!pointerFrame) pointerFrame = requestAnimationFrame(drawPointerMove);
});

function finishGesture(event, cancelled) {
  if (!gesture || gesture.pointer !== event.pointerId) return;
  if (pointerFrame) cancelAnimationFrame(pointerFrame);
  if (!cancelled) drawPointerMove();
  pointerFrame = 0;
  pendingPointerMove = null;
  const g = gesture;
  gesture = null;
  if (g.changed && cancelled) {
    ({ project, selected, time } = g.before);
    activeKey = null;
    render(false);
  } else if (g.changed) {
    if (g.type === "art" && g.layer.keys.position?.length) {
      activeProp = "position";
      activeKey = time;
      expanded.add(g.layer.id);
    }
    finishEdit(g.before);
  } else if (!cancelled) {
    if (g.type === "key") render(false);
    if (!autoPreview) markProjectDirty();
  }
}

window.addEventListener("pointerup", event => finishGesture(event, false));
window.addEventListener("pointercancel", event => finishGesture(event, true));

function goToTime(target) {
  pause();
  seek(target);
}

function deleteSelection() {
  const layer = currentLayer();
  if (!layer) return;
  if (activeKey !== null) {
    editLayer(layer.id, working => { removeKey(working, activeProp, activeKey); activeKey = null; });
  } else modifyLayer("delete-layer", layer.id);
}

const editorShortcuts = [
  { label: "Spasi", description: "Putar / jeda", actions: { space: play }, preview: true },
  { label: "J / K / L", description: "Mundur / jeda / maju. Tekan J atau L lagi untuk mempercepat.",
    actions: { j: () => shuttle(-1), k: pause, l: () => shuttle(1) }, preview: true },
  { label: "← / →", description: "Mundur / maju satu frame", actions: {
    arrowleft: () => goToTime(time - 1 / project.fps), arrowright: () => goToTime(time + 1 / project.fps)
  }, preview: true, repeat: true },
  { label: "Shift+← / →", description: "Mundur / maju sepuluh frame", actions: {
    "shift+arrowleft": () => goToTime(time - 10 / project.fps), "shift+arrowright": () => goToTime(time + 10 / project.fps)
  }, preview: true, repeat: true },
  { label: "↑ / ↓", description: "Keyframe sebelumnya / berikutnya pada layer aktif",
    actions: { arrowup: () => jumpToKey(-1), arrowdown: () => jumpToKey(1) }, preview: true, repeat: true },
  { label: "Home / End", description: "Ke awal / akhir komposisi",
    actions: { home: () => goToTime(0), end: () => goToTime(project.duration) }, preview: true },
  { label: "Alt+K", description: "Tambah keyframe untuk properti aktif", actions: { "alt+k": () => addActiveKey(activeProp, false) } },
  { label: "Delete", description: "Hapus keyframe terpilih atau layer aktif", actions: { delete: deleteSelection } },
  { label: "Ctrl+D", description: "Duplikat layer aktif", actions: { "mod+d": () => modifyLayer("duplicate", selected) } },
  { label: "F2", description: "Ubah nama layer aktif", actions: { f2: () => layerMenu(selected, true) } },
  { label: "Ctrl+Z", description: "Urungkan", actions: { "mod+z": () => restore(past, future) }, preview: true },
  { label: "Ctrl+Shift+Z / Ctrl+Y", description: "Ulangi", actions: { "mod+shift+z": () => restore(future, past), "mod+y": () => restore(future, past) } },
  { label: "Ctrl+S", description: "Simpan proyek", actions: { "mod+s": () => void saveCurrent({ manual: true }) }, preview: true },
  { label: "Ctrl+I / Ctrl+M", description: "Buka dialog impor / ekspor", actions: { "mod+i": importDialog, "mod+m": exportDialog } },
  { label: "+ / −", description: "Perbesar / perkecil timeline", actions: { "=": () => zoomTimeline(.5), "-": () => zoomTimeline(-.5) }, preview: true, repeat: true },
  { label: "Shift+Z / F", description: "Tampilkan seluruh timeline / sesuaikan pratinjau",
    actions: { "shift+z": () => zoomTimeline(0), f: fitViewer }, preview: true },
  { label: "F1 / ?", description: "Buka panduan pintasan", actions: { f1: showHelp, "?": showHelp }, preview: true }
];

const shortcutsByTrigger = new Map(editorShortcuts.flatMap(shortcut => Object.entries(shortcut.actions).map(([trigger, action]) =>
  [trigger, { action, preview: shortcut.preview, repeat: shortcut.repeat }])));

document.addEventListener("keydown", event => {
  if (!session || transitioning || importing || event.defaultPrevented || event.isComposing || !(event.target instanceof Element)) return;
  const key = event.key.toLowerCase();
  const trigger = [event.ctrlKey || event.metaKey ? "mod" : "", event.altKey ? "alt" : "",
    event.shiftKey && key !== "+" && key !== "?" ? "shift" : "", key === " " ? "space" : key === "+" ? "=" : key].filter(Boolean).join("+");
  const editable = event.target.closest("input, select, textarea, [contenteditable]");
  if (dialog.open || gesture || aiState.busy) {
    if (trigger === "mod+s") event.preventDefault();
    return;
  }
  if (editable && trigger !== "mod+s") return;
  if (trigger === "escape" && autoPreview) { event.preventDefault(); finishAuto(false, true); return; }
  const focusedTab = event.target.closest(".inspector-tabs [role=tab]:focus-visible");
  if (focusedTab && ["arrowleft", "arrowright", "home", "end"].includes(trigger)) {
    const tabs = $$("[role=tab]", focusedTab.parentElement);
    const index = tabs.indexOf(focusedTab);
    const next = trigger === "home" ? 0 : trigger === "end" ? tabs.length - 1 :
      (index + (trigger === "arrowleft" ? -1 : 1) + tabs.length) % tabs.length;
    event.preventDefault();
    selectInspector(tabs[next].dataset.action);
    tabs[next].focus();
    return;
  }
  if (trigger === "space" && event.target.closest("button:focus-visible, summary:focus-visible")) return;
  const shortcut = shortcutsByTrigger.get(trigger);
  if (!shortcut || (autoPreview && !shortcut.preview)) return;
  event.preventDefault();
  if (!event.repeat || shortcut.repeat) shortcut.action();
});



