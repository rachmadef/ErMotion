"use strict";

const projectModel = globalThis.ErProjectModel;
const idleSaveMs = 3000;
const checkpointMs = 12000;

function editorView() {
  const original = autoPreview?.before;
  return {
    time: original ? original.time : time, selected: original ? original.selected : selected,
    prop: original ? original.activeProp : activeProp, key: original ? original.activeKey : activeKey,
    inspector, expanded: [...expanded], loop,
    zoom: $("#zoom").value, timelineZoom: Number($("#timeline-zoom").value),
    scrollLeft: scroll.scrollLeft, scrollTop: scroll.scrollTop
  };
}

function projectPayload(view = editorView()) {
  if (!session) return JSON.stringify({ ...project, editor: view });
  if (session.serializedArtwork?.revision !== session.artwork) {
    session.serializedArtwork = { revision: session.artwork, json: JSON.stringify({ ...project, editor: undefined }) };
  }
  const { json } = session.serializedArtwork;
  return `${json.slice(0, -1)},"editor":${JSON.stringify(view)}}`;
}

function saveStatus(label, error = "") {
  const badge = $("#saved");
  badge.textContent = label;
  badge.dataset.state = error ? "error" : label === "Saving" ? "saving" : "saved";
  badge.title = error || "Penyimpanan proyek lokal · Ctrl+S";
}

function scheduleSave(state) {
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(() => {
    if (gesture) { scheduleSave(state); return; }
    void saveCurrent();
  }, idleSaveMs);
}

function scheduleCheckpoint(state) {
  if (state.checkpointTimer || state.checkpointed === state.version) return;
  const delay = state.lastCheckpoint ? Math.max(600, checkpointMs - (Date.now() - state.lastCheckpoint)) : 650;
  state.checkpointTimer = setTimeout(() => {
    state.checkpointTimer = null;
    void enqueueWrite(state, async () => {
      if (session !== state || state.saved === state.version || state.checkpointed === state.version) return;
      if (gesture) { state.lastCheckpoint = Date.now() - checkpointMs; scheduleCheckpoint(state); return; }
      const version = state.version;
      state.lastCheckpoint = Date.now();
      try {
        await projectLibrary.checkpoint(state.summary.id, state.summary.revision, projectPayload());
        state.checkpointed = version;
      } catch (error) {
        saveStatus("Save Failed", error.message);
      }
      scheduleCheckpoint(state);
    });
  }, delay);
}

function markProjectDirty(artwork = false) {
  if (!session) return;
  session.version++;
  if (artwork) session.artwork++;
  saveStatus("Saving");
  scheduleSave(session);
  scheduleCheckpoint(session);
}

function enqueueWrite(state, operation) {
  const pending = state.writes.then(operation);
  state.writes = pending.catch(() => {});
  return pending;
}

async function captureThumbnail(frame) {
  const scale = 380 / Math.max(project.width, project.height);
  const context = canvasContext(Math.max(1, Math.round(project.width * scale)), Math.max(1, Math.round(project.height * scale)));
  if (!context) return null;
  try {
    const renderFrame = await prepareVideoFrame(context);
    await renderFrame(frame);
    return context.canvas.toDataURL("image/webp", .78);
  } finally {
    context.canvas.width = context.canvas.height = 0;
  }
}

async function saveCurrent({ flush = false, manual = false } = {}) {
  const state = session;
  if (!state) return true;
  if (flush && gesture) finishGesture({ pointerId: gesture.pointer }, false);
  if ((flush || manual) && $(".app input:focus")) document.activeElement.blur();
  clearTimeout(state.saveTimer);
  const saved = await enqueueWrite(state, async () => {
    if (session !== state) return true;
    const view = editorView();
    const viewJson = JSON.stringify(view);
    if (state.saved === state.version && (flush || manual) && viewJson !== state.savedView) state.version++;
    const version = state.version;
    const artwork = state.artwork;
    if (state.saved === version) return true;
    saveStatus("Saving");
    try {
      const payload = projectPayload(view);
      let thumbnail = state.summary.thumbnail;
      if (state.thumbnailVersion !== artwork) {
        try { thumbnail = (await captureThumbnail(view.time)) || thumbnail; }
        catch { /* The composition is still saved if the preview cannot be decoded. */ }
      }
      state.summary = await projectLibrary.save(state.summary.id, state.summary.revision, { payload, thumbnail }, state.keepBackup);
      state.keepBackup = false;
      state.saved = state.checkpointed = version;
      state.savedView = viewJson;
      state.thumbnailVersion = artwork;
      if (state.serializedArtwork?.revision === artwork) state.serializedArtwork = null;
      if (state.version === version) {
        clearTimeout(state.checkpointTimer);
        state.checkpointTimer = null;
        state.lastCheckpoint = 0;
        saveStatus("All Changes Saved");
      }
      return true;
    } catch (error) {
      saveStatus("Save Failed", error.message);
      scheduleCheckpoint(state);
      if (flush || manual) toast("Gagal menyimpan proyek. " + error.message, true);
      return false;
    }
  });
  if (saved && flush && state.version !== state.saved) return saveCurrent({ flush });
  if (saved && manual) toast("Proyek disimpan.");
  return saved;
}

async function readManagedProject(id, useDraft = true) {
  const savedOrder = useDraft ? ["draft", "saved", "backup"] : ["saved", "backup"];
  for (const source of savedOrder) {
    const record = await projectLibrary.read(id, source);
    if (!record) continue;
    try {
      let missing = 0;
      const data = M.openProject(projectModel.parse(record.payload), count => { missing = count; });
      return { project: data, summary: record.summary, source, missing };
    } catch { /* Continue to the last valid version. */ }
  }
  throw new Error("Berkas proyek rusak dan salinan pemulihan tidak tersedia.");
}

function showEditor(record) {
  pause();
  cancelAutoTimingRefresh();
  stopAssetPreview();
  const { project: next, summary, source, missing } = record;
  project = next;
  const view = next.editor || {};
  selected = layerById(view.selected)?.id || project.layers.find(layer => layer.name === "Torus Ribbon")?.id || project.layers.at(-1).id;
  expanded = new Set(Array.isArray(view.expanded) ? view.expanded.filter(id => layerById(id)) : []);
  activeProp = typeof view.prop === "string" && Object.hasOwn(M.props, view.prop) ? view.prop : "position";
  activeKey = currentLayer().keys[activeProp]?.some(key => key.t === view.key) ? view.key : null;
  const savedInspector = ["ai", "presets"].includes(view.inspector) ? "auto" : view.inspector;
  inspector = ["transform", "curve", "auto"].includes(savedInspector) ? savedInspector : "transform";
  time = frameTime(Number.isFinite(view.time) ? view.time : 0);
  loop = view.loop !== false;
  const loopButton = $('[data-action="loop"]');
  loopButton.classList.toggle("is-on", loop);
  loopButton.setAttribute("aria-pressed", loop);
  autoPreview = null;
  autoTiming = {};
  past = [];
  future = [];
  aiState = { config: aiState.config, prompt: "", busy: false, status: "", error: false };
  $("#zoom").value = ["fit", ".25", ".5", "1", "2"].includes(view.zoom) ? view.zoom : "fit";
  $("#timeline-zoom").value = Number.isFinite(view.timelineZoom) ? view.timelineZoom : 1;
  dashboard.hidden = true;
  editor.hidden = false;
  render(true);
  scroll.scrollLeft = Number.isFinite(view.scrollLeft) ? view.scrollLeft : 0;
  scroll.scrollTop = Number.isFinite(view.scrollTop) ? view.scrollTop : 0;
  session = {
    summary, writes: Promise.resolve(), version: 0, saved: 0, checkpointed: 0,
    lastCheckpoint: 0, artwork: 0, thumbnailVersion: summary.thumbnail ? 0 : -1,
    savedView: JSON.stringify(editorView()), keepBackup: source === "backup" || source === "draft"
  };
  saveStatus("All Changes Saved");
  requestAnimationFrame(() => {
    if (!editor.hidden && !dialog.open) $('[data-action="back-home"]').focus();
  });
  if (source === "draft" || source === "backup") {
    toast((source === "draft" ? "Draf pemulihan dipulihkan." : "Salinan cadangan dipulihkan karena proyek rusak.") +
      (missing ? ` ${missing} aset tidak tersedia.` : ""), Boolean(missing));
  } else if (missing) toast(`${missing} aset tidak tersedia. Layer lain tetap dapat diedit.`, true);
  if (!summary.thumbnail || session.keepBackup) markProjectDirty(true);
}

async function openManagedProject(id) {
  const record = await readManagedProject(id);
  if (record.summary.deletedAt) throw new Error("Pulihkan proyek dari Sampah terlebih dahulu.");
  showEditor(record);
}

async function createManagedProject(next, { ai = false, missing = 0 } = {}) {
  const summary = await projectLibrary.create({ payload: JSON.stringify(next) });
  showEditor({ project: next, summary, missing });
  if (ai) openAiAssistant();
}

async function leaveEditor() {
  if (transitioning || importing || exportController || aiState.busy) return;
  transitioning = true;
  try {
    if (autoPreview) finishAuto(false);
    pause();
    if (!await saveCurrent({ flush: true })) return;
    clearTimeout(session?.checkpointTimer);
    session = null;
    project = null;
    scene = null;
    stageDefinitions = stageBackplate = null;
    curveView = null;
    sceneNodes.clear();
    previewCache.clear();
    artboard.replaceChildren();
    past = [];
    future = [];
    editor.hidden = true;
    dashboard.hidden = false;
    navigateDashboard("home");
    await refreshDashboard();
    $("#dashboard-title").focus();
  } finally { transitioning = false; }
}

async function exportManagedProject(id, record) {
  if (projectLibrary.exportFile) {
    if (!await projectLibrary.exportFile(id, record.source)) return;
  } else {
    downloadFile(new Blob([JSON.stringify(record.project)], { type: "application/json" }), record.project.name, "ermotion");
  }
  toast("Berkas .ermotion diekspor.");
}

async function exportCurrentProject() {
  try {
    if (!await saveCurrent({ flush: true })) return;
    const id = session.summary.id;
    await exportManagedProject(id, await readManagedProject(id, false));
  }
  catch (error) { toast(error.message, true); }
}

async function migrateLegacyDraft() {
  const payload = localStorage.getItem(storeKey);
  if (!payload) return;
  const legacy = M.openProject(projectModel.parse(payload));
  await projectLibrary.create({ payload: JSON.stringify(legacy) }, "localStorage-v1");
  localStorage.removeItem(storeKey);
}

if (projectLibrary.onClose) {
  void projectLibrary.onClose(async () => {
    if (transitioning || importing || dashboardState.busy || aiState.busy || exportController) {
      toast("Tunggu operasi aktif selesai sebelum menutup ErMotion.", true);
      return false;
    }
    if (autoPreview) finishAuto(false);
    pause();
    return saveCurrent({ flush: true });
  });
} else {
  window.addEventListener("beforeunload", event => {
    if (session && (session.version !== session.saved || gesture?.changed)) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && session && !gesture && session.version !== session.saved) void saveCurrent();
  });
}
