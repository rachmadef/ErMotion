"use strict";

const dashboardTitles = {
  home: "Home", projects: "All Projects", templates: "Motion Templates", assets: "Asset Library",
  ai: "ErAi Assistant", queue: "Render Queue", trash: "Trash", settings: "Settings"
};
const sortProjects = {
  updated: (a, b) => b.updatedAt - a.updatedAt,
  oldest: (a, b) => a.updatedAt - b.updatedAt,
  name: (a, b) => a.name.localeCompare(b.name, "id", { numeric: true }),
  size: (a, b) => b.bytes - a.bytes,
  duration: (a, b) => b.duration - a.duration
};
const motionTemplates = [
  { id: "orbit", name: "Orbit", icon: "spin", description: "Eksplorasi manipulasi layer dan easing pada lanskap kosmik.", size: "1920 × 1080" },
  { id: "title", name: "Title Card", icon: "layers", description: "Judul lanskap dengan transisi masuk dan garis aksen.", size: "1920 × 1080" },
  { id: "vertical", name: "Vertical Intro", icon: "monitor", description: "Pembuka vertikal dengan judul dan bidang bergerak.", size: "1080 × 1920" }
];
const dashboardDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });
const storagePreference = "ermotion.dashboard.v1";
const dashboardState = { page: "home", projects: [], view: "grid", sort: "updated", error: "", loading: true, busy: false, assetProject: "", jobs: [] };
const audioTypes = { mp3: "mpeg", wav: "wav", ogg: "ogg", m4a: "mp4", webm: "webm", flac: "flac", aac: "aac", opus: "ogg" };
let playableAssets = new Map();

try {
  const prefs = JSON.parse(localStorage.getItem(storagePreference) || "{}");
  if (prefs.view === "list") dashboardState.view = "list";
  if (Object.hasOwn(sortProjects, prefs.sort)) dashboardState.sort = prefs.sort;
} catch { /* Preferences can use defaults when storage is unavailable. */ }

function saveDashboardPreferences() {
  try { localStorage.setItem(storagePreference, JSON.stringify({ view: dashboardState.view, sort: dashboardState.sort })); }
  catch { toast("Preferensi hanya tersimpan selama sesi ini.", true); }
}

function durationLabel(seconds) {
  const total = Math.floor(seconds);
  return Math.floor(total / 60).toString().padStart(2, "0") + ":" + (total % 60).toString().padStart(2, "0");
}

function sizeLabel(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function dashboardButton(action, label, glyph, className = "", attributes = "") {
  return `<button class="button ${className}" data-dashboard="${action}" ${attributes}>${glyph ? icon(glyph) : ""}${esc(label)}</button>`;
}

function emptyDashboard(glyph, title, detail, action = "") {
  return `<div class="dashboard-empty"><span class="shortcut-icon" aria-hidden="true">${icon(glyph)}</span><strong>${esc(title)}</strong><p>${esc(detail)}</p>${action}</div>`;
}

const projectCards = new WeakMap();

function projectCard(item, trash) {
  const cached = projectCards.get(item);
  if (cached) return cached;
  const id = esc(item.id);
  const name = esc(item.name);
  const thumbnail = typeof item.thumbnail === "string" && /^data:image\/(webp|png);base64,[A-Za-z0-9+/]+=*$/.test(item.thumbnail) ?
    `<img src="${item.thumbnail}" alt="" loading="lazy" decoding="async">` : icon("monitor");
  const date = dashboardDate.format(item.updatedAt);
  const content = `<span class="project-thumb" aria-hidden="true">${thumbnail}</span><span class="project-card-info">` +
    `<span class="project-name-line"><span class="project-name" title="${name}">${name}</span>` +
    (item.hasDraft ? `<span class="project-recovery" title="Draf pemulihan tersedia" aria-label="Draf pemulihan tersedia">${icon("undo")}</span>` : "") +
    `</span><span class="project-metric">${durationLabel(item.duration)}</span>` +
    `<span class="project-metric">${sizeLabel(item.bytes)}</span><span class="project-edited">${date}</span></span>`;
  const entry = trash ? `<div class="project-entry">${content}</div>` :
    `<button class="project-entry" data-dashboard="open" data-id="${id}" aria-label="Buka ${name}">${content}</button>`;
  const actions = trash ? `<button class="button icon-only project-restore" title="Pulihkan proyek" aria-label="Pulihkan ${name}" data-dashboard="restore" data-id="${id}">${icon("undo")}</button>` :
    `<details class="project-menu"><summary aria-label="Aksi proyek ${name}" title="Aksi proyek">${icon("more")}</summary><div class="project-menu-actions">` +
    [["rename", "Ubah nama"], ["duplicate", "Duplikat"], ["export", "Ekspor .ermotion"], ["trash", "Pindah ke Sampah"]].map(([action, label]) =>
      `<button class="bare ${action === "trash" ? "danger" : ""}" data-dashboard="${action}" data-id="${id}">${label}</button>`).join("") + "</div></details>";
  const card = document.createElement("article");
  card.className = "project-card";
  card.innerHTML = entry + actions;
  projectCards.set(item, card);
  return card;
}

function renderProjectList() {
  const target = $("#project-items");
  const { page, view, sort, loading, error, projects } = dashboardState;
  const trash = page === "trash";
  $("#projects-title").textContent = page === "home" ? "Recent Projects" : trash ? "Proyek di Sampah" : "Pustaka proyek";
  $("#project-sort").value = sort;
  for (const option of ["grid", "list"]) $(`[data-dashboard="view-${option}"]`).setAttribute("aria-pressed", option === view);
  target.setAttribute("aria-busy", String(loading));
  if (loading) {
    target.innerHTML = emptyDashboard("folder", "Memuat proyek…", "");
    return;
  }
  if (error) {
    target.innerHTML = emptyDashboard("folder", "Pustaka proyek tidak dapat dibuka", error, dashboardButton("retry", "Coba lagi", "redo"));
    return;
  }
  const query = $("#project-search").value.trim().toLocaleLowerCase("id");
  const matches = projects.filter(item => Boolean(item.deletedAt) === trash && item.name.toLocaleLowerCase("id").includes(query))
    .sort(sortProjects[sort]);
  const recent = page === "home" && !query ? matches.slice(0, 12) : matches;
  target.className = recent.length ? `project-${view}` : "";
  if (recent.length) {
    let cursor = target.firstElementChild;
    for (const item of recent) {
      const card = projectCard(item, trash);
      if (card === cursor) cursor = cursor.nextElementSibling;
      else target.insertBefore(card, cursor);
    }
    while (cursor) {
      const next = cursor.nextElementSibling;
      cursor.remove();
      cursor = next;
    }
  } else if (query) {
    target.innerHTML = emptyDashboard("zoom", "Proyek tidak ditemukan", "Coba cari dengan nama lain.");
  } else if (trash) {
    target.innerHTML = emptyDashboard("trash", "Sampah kosong", "Proyek yang dihapus bisa dipulihkan dari sini.");
  } else {
    target.innerHTML = emptyDashboard("folder", "Belum ada proyek", "Buat komposisi baru atau impor proyek yang sudah ada.",
      dashboardButton("new", "New Project", "plus") + dashboardButton("import", "Import Project", "upload"));
  }
}

function navigateDashboard(page) {
  const entering = page !== dashboardState.page;
  if (entering) stopAssetPreview();
  dashboardState.page = page;
  if (entering) {
    $("#project-search").value = "";
    $(".dashboard-main").scrollTop = 0;
  }
  $("#dashboard-title").textContent = dashboardTitles[page];
  $("#dashboard-new").hidden = page !== "projects";
  $("#home-shortcuts").hidden = page !== "home";
  for (const nav of $$(".dashboard-sidebar [data-page]")) {
    if (nav.dataset.page === page) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  }
  const projectPage = ["home", "projects", "trash"].includes(page);
  $("#projects-section").hidden = !projectPage;
  $("#dashboard-panel").hidden = projectPage;
  if (projectPage) renderProjectList();
  else renderDashboardPanel();
}

async function refreshDashboard() {
  dashboardState.error = "";
  try { dashboardState.projects = await projectLibrary.list(); }
  catch (error) { dashboardState.error = error.message; }
  dashboardState.loading = false;
  navigateDashboard(dashboardState.page);
}

function renderDashboardPanel() {
  const panel = $("#dashboard-panel");
  switch (dashboardState.page) {
    case "templates":
      panel.innerHTML = `<div class="template-grid">${motionTemplates.map(template =>
        `<button class="dashboard-surface template-card" data-dashboard="template" data-id="${template.id}"><span class="shortcut-icon">${icon(template.icon)}</span>` +
        `<strong>${template.name}</strong><p>${template.description}</p><span class="technical">${template.size}</span></button>`).join("")}</div>`;
      break;
    case "assets": {
      const projects = dashboardState.projects.filter(item => !item.deletedAt).sort(sortProjects.updated);
      if (!projects.some(item => item.id === dashboardState.assetProject)) dashboardState.assetProject = projects[0]?.id || "";
      panel.innerHTML = `<div class="dashboard-surface"><h2>Aset proyek</h2><p>Lihat artwork dan media yang tersimpan di proyek lokal.</p><div class="dashboard-actions">` +
        (projects.length ? `<select id="asset-project" class="dashboard-field" aria-label="Pilih proyek">${projects.map(item =>
          `<option value="${esc(item.id)}" ${item.id === dashboardState.assetProject ? "selected" : ""}>${esc(item.name)}</option>`).join("")}</select>` +
          dashboardButton("open", "Buka di editor", "arrow", "", `data-id="${esc(dashboardState.assetProject)}"`) +
          dashboardButton("attach-audio", "Lampirkan audio", "plus") : "") +
        dashboardButton("import-design", "Impor desain", "upload") + `</div><audio id="asset-preview" controls preload="none" aria-label="Pratinjau audio aset" hidden></audio><div id="asset-items" aria-live="polite"></div></div>`;
      if (dashboardState.assetProject) void renderAssetItems(dashboardState.assetProject);
      break;
    }
    case "ai":
      panel.innerHTML = `<div class="dashboard-surface"><h2>Buat animasi dengan ErAi</h2><p>Buka proyek dengan layer siap edit, lalu tulis instruksi untuk membuat keyframe.</p><div class="dashboard-actions">` +
        dashboardButton("new-ai", "Create with ErAi", "spark", "primary") + dashboardButton("ai-config", "Pengaturan ErAi", "settings") + "</div></div>";
      break;
    case "queue":
      panel.innerHTML = dashboardState.jobs.length ? `<div class="dashboard-surface"><h2>Ekspor video sesi ini</h2><div class="dashboard-rows">` +
        dashboardState.jobs.map(job => `<div class="dashboard-row"><strong>${esc(job.name)}</strong><small>${esc(job.format.toUpperCase())} · ${esc(job.status)}</small></div>`).join("") + "</div></div>" :
        emptyDashboard("timeline", "Belum ada render", "Buka proyek dan pilih Ekspor video untuk mulai merender.", '<button class="button" data-page="projects">All Projects</button>');
      break;
    case "settings":
      panel.innerHTML = '<div class="dashboard-surface dashboard-settings"><h2>Tampilan pustaka</h2>' +
        `<label>Tampilan proyek<select class="dashboard-field" id="settings-view"><option value="grid">Grid</option><option value="list" ${dashboardState.view === "list" ? "selected" : ""}>List</option></select></label>` +
        `<label>Urutan proyek<select class="dashboard-field" id="settings-sort">${$("#project-sort").innerHTML}</select></label>` +
        `<p>${projectLibrary.exportFile ? "Pustaka disimpan di penyimpanan lokal ErMotion Studio." : "Pustaka disimpan di IndexedDB pada profil browser ini."}</p><div class="dashboard-actions">` +
        dashboardButton("ai-config", "Pengaturan ErAi", "settings") + "</div></div>";
      $("#settings-sort").value = dashboardState.sort;
      break;
  }
}

async function renderAssetItems(id) {
  const target = $("#asset-items");
  target.textContent = "Memuat aset…";
  try {
    const { project: data, missing } = await readManagedProject(id);
    if (!target.isConnected) return;
    playableAssets = new Map();
    const rows = data.layers.filter(layer => layer.markup).map(layer => [layer.name, /<image[\s>]/i.test(layer.markup) ? "Artwork raster" : "Artwork vektor", ""]);
    for (const asset of Array.isArray(data.assets) ? data.assets : []) {
      if (!asset?.name && !asset?.id) continue;
      const src = asset.src || asset.data;
      const playable = asset.id && typeof src === "string" && /^data:audio\/[a-z0-9+.\-]+;base64,[a-z0-9+/]+=*$/i.test(src);
      if (playable) playableAssets.set(asset.id, src);
      rows.push([asset.name || asset.id, playable ? "Audio tertanam" :
        asset.data || asset.src?.startsWith?.("data:") ? "Media tertanam" : "Media tidak tersedia", playable ? asset.id : ""]);
    }
    target.innerHTML = (missing ? `<div class="dashboard-row danger">${missing} aset tidak tersedia</div>` : "") +
      (rows.length ? `<div class="dashboard-rows">${rows.map(([name, type, assetId]) => `<div class="dashboard-row"><span>${esc(name)}</span>` +
        `<span class="dashboard-actions"><small>${type}</small>${assetId ? dashboardButton("preview-audio", "Putar", "play", "", `data-id="${esc(assetId)}"`) : ""}</span></div>`).join("")}</div>` : '<p class="dashboard-rows">Komposisi ini belum berisi aset.</p>');
  } catch (error) { if (target.isConnected) target.textContent = error.message; }
}

function stopAssetPreview() {
  const audio = $("#asset-preview");
  if (audio) { audio.pause(); audio.removeAttribute("src"); audio.hidden = true; }
  playableAssets.clear();
}

async function attachProjectAudio(file, projectId) {
  const extension = file.name.split(".").at(-1).toLowerCase();
  if (!Object.hasOwn(audioTypes, extension)) throw new Error("Format audio ini tidak didukung.");
  if (!file.size || Math.ceil(file.size / 3) * 4 >= projectModel.maxBytes) throw new Error("Ukuran audio melampaui kapasitas berkas proyek.");
  const record = await readManagedProject(projectId);
  if ([record.project.assets, record.project.audio].some(value => value != null && !Array.isArray(value))) {
    throw new Error("Struktur metadata audio proyek ini tidak dapat diperbarui.");
  }
  const mime = "audio/" + audioTypes[extension];
  const blob = new Blob([file], { type: mime });
  const src = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const id = M.id();
  (record.project.assets ||= []).push({ id, name: file.name.slice(0, 180), type: mime, src });
  (record.project.audio ||= []).push({ assetId: id });
  await projectLibrary.save(projectId, record.summary.revision, {
    payload: JSON.stringify(record.project), thumbnail: record.source === "saved" ? record.summary.thumbnail : null
  }, record.source !== "saved");
  await refreshDashboard();
  toast("Audio disimpan di dalam proyek.");
}

function blankProject(name, width, height, duration, fps) {
  return { version: 1, name, width, height, duration, fps, box: [0, 0, width, height], background: "#15151b", defs: "",
    layers: [M.makeLayer("Layer 1", "")] };
}

function buildTemplate(id) {
  if (id === "orbit") return M.demo();
  const vertical = id === "vertical";
  const [width, height] = vertical ? [1080, 1920] : [1920, 1080];
  const data = blankProject(vertical ? "Vertical Intro" : "Title Card", width, height, 5, 30);
  const margin = Math.round(width * .13);
  const center = Math.round(height * .51);
  const title = M.makeLayer("Judul", `<text x="${margin}" y="${center}" fill="#f1f3ed" font-family="Segoe UI, sans-serif" font-size="${vertical ? 116 : 171}" font-weight="700">${vertical ? "New Work" : "Title Card"}</text>`);
  const accent = M.makeLayer("Aksen", `<rect x="${margin}" y="${center + 57}" width="${width - margin * 2}" height="14" rx="7" fill="#d4fa73"/>`);
  const field = M.makeLayer("Bidang", `<rect x="${margin}" y="${Math.round(height * .21)}" width="${width - margin * 2}" height="${Math.round(height * .52)}" rx="28" fill="#283829"/>`);
  const ease = M.eases["Keluar halus"];
  title.keys.position = [{ t: 0, v: [0, 81], ease }, { t: .95, v: [0, 0], ease }];
  title.keys.opacity = [{ t: 0, v: [0], ease }, { t: .9, v: [100], ease }];
  accent.values.pivot = [-(width - margin * 2) / 2, 0];
  accent.keys.scale = [{ t: .1, v: [0, 100], ease }, { t: 1.25, v: [100, 100], ease }];
  data.layers = [field, accent, title];
  return data;
}

function dashboardForm(title, fields, submitLabel, submit) {
  openDialog(title, `<form id="dashboard-form" class="dialog-content" style="padding:0">${fields}<div class="dialog-actions">` +
    `<button type="button" class="bare" data-action="close-dialog">Batal</button><button class="button primary" type="submit">${esc(submitLabel)}</button></div></form>`);
  $("#dashboard-form").addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void runDashboardAction(async () => { await submit(data); if (dialog.open) dialog.close(); });
  });
}

function newProjectDialog() {
  dashboardForm("New Project", '<label>Nama<input name="name" required maxlength="80" value="Komposisi Baru"></label>' +
    '<div class="dialog-line"><label>Lebar (px)<input name="width" type="number" min="16" max="4096" required value="1920"></label>' +
    '<label>Tinggi (px)<input name="height" type="number" min="16" max="4096" required value="1080"></label></div>' +
    '<div class="dialog-line"><label>Durasi (detik)<input name="duration" type="number" min="1" max="120" step=".01" required value="6"></label>' +
    '<label>Frame rate<select name="fps"><option>24</option><option>25</option><option selected>30</option><option>50</option><option>60</option></select></label></div>', "Buat proyek", data =>
    createManagedProject(blankProject(data.get("name").trim() || "Komposisi Baru", +data.get("width"), +data.get("height"), +data.get("duration"), +data.get("fps"))));
  dialog.querySelector('[name="name"]').select();
}

async function runDashboardAction(action) {
  if (dashboardState.busy || transitioning || importing) return;
  dashboardState.busy = true;
  try { await action(); }
  catch (error) { toast(error.message, true); }
  finally { dashboardState.busy = false; }
}

function pickDashboardFile(accept) {
  const input = $("#file-input");
  input.accept = accept;
  input.click();
}

function renameProject(item) {
  dashboardForm("Ubah nama proyek", `<label>Nama<input name="name" value="${esc(item.name)}" maxlength="80" required></label>`, "Simpan", async data => {
    const name = data.get("name").trim();
    if (!name) throw new Error("Masukkan nama proyek.");
    const record = await readManagedProject(item.id);
    record.project.name = name;
    await projectLibrary.save(item.id, record.summary.revision,
      { payload: JSON.stringify(record.project), thumbnail: record.source === "saved" ? record.summary.thumbnail : null }, record.source !== "saved");
    await refreshDashboard();
    toast("Nama proyek diperbarui.");
  });
  dialog.querySelector('[name="name"]').select();
}

dashboard.addEventListener("click", event => {
  const control = event.target.closest("button[data-dashboard], button[data-page]");
  if (!control || dashboardState.busy || importing || transitioning) return;
  const { page, dashboard: action, id } = control.dataset;
  if (page) { navigateDashboard(page); return; }
  const item = dashboardState.projects.find(entry => entry.id === id);
  const menu = control.closest("details");
  if (menu) { menu.open = false; menu.querySelector("summary").focus(); }
  switch (action) {
    case "new": newProjectDialog(); break;
    case "import": pickDashboardFile(".ermotion,.json"); break;
    case "import-design": importDialog(); break;
    case "attach-audio": $("#audio-file-input").click(); break;
    case "preview-audio": {
      const audio = $("#asset-preview");
      const src = playableAssets.get(id);
      if (!audio || !src) break;
      if (audio.getAttribute("src") !== src) audio.src = src;
      audio.hidden = false;
      void audio.play().catch(() => toast("Audio tidak dapat diputar pada perangkat ini.", true));
      break;
    }
    case "retry": void runDashboardAction(refreshDashboard); break;
    case "open": void runDashboardAction(() => openManagedProject(id)); break;
    case "template": void runDashboardAction(() => createManagedProject(buildTemplate(id))); break;
    case "new-ai": void runDashboardAction(() => createManagedProject(buildTemplate("title"), { ai: true })); break;
    case "ai-config": void runDashboardAction(async () => { if (!aiState.config) await loadAiConfigUI(); openAiSettings(); }); break;
    case "rename": if (item) renameProject(item); break;
    case "duplicate":
      if (item) void runDashboardAction(async () => {
        const record = await readManagedProject(id);
        record.project.name = `${record.project.name.slice(0, 70)} (Salinan)`;
        await projectLibrary.create({ payload: JSON.stringify(record.project), thumbnail: record.source === "saved" ? record.summary.thumbnail : null });
        await refreshDashboard();
        toast("Salinan proyek dibuat.");
      });
      break;
    case "trash":
    case "restore":
      if (item) void runDashboardAction(async () => {
        await projectLibrary.setTrashed(id, action === "trash");
        await refreshDashboard();
        toast(action === "trash" ? "Proyek dipindah ke Sampah." : "Proyek dipulihkan ke pustaka.");
      });
      break;
    case "export": if (item) void runDashboardAction(async () => exportManagedProject(id, await readManagedProject(id))); break;
    case "view-grid":
    case "view-list":
      dashboardState.view = action === "view-grid" ? "grid" : "list";
      saveDashboardPreferences();
      renderProjectList();
      break;
  }
});

document.addEventListener("click", event => {
  for (const menu of $$(".project-menu[open]")) {
    if (!menu.contains(event.target)) menu.open = false;
  }
});
dashboard.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const menu = event.target.closest(".project-menu[open]");
  if (menu) { menu.open = false; menu.querySelector("summary").focus(); }
});
$("#project-search").addEventListener("input", renderProjectList);
dashboard.addEventListener("change", event => {
  const { id, value } = event.target;
  if (id === "project-sort" || id === "settings-sort") {
    dashboardState.sort = value;
    saveDashboardPreferences();
    if (id === "project-sort") renderProjectList();
  } else if (id === "settings-view") {
    dashboardState.view = value;
    saveDashboardPreferences();
  } else if (id === "asset-project") {
    stopAssetPreview();
    dashboardState.assetProject = value;
    renderDashboardPanel();
    $("#asset-project").focus();
  }
});
$("#audio-file-input").addEventListener("change", event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (file && dashboardState.assetProject) void runDashboardAction(() => attachProjectAudio(file, dashboardState.assetProject));
});

async function initializeDashboard() {
  hydrate();
  for (const nav of $$(".dashboard-sidebar [data-page]")) nav.setAttribute("aria-label", nav.textContent.trim());
  navigateDashboard("home");
  try { await migrateLegacyDraft(); }
  catch (error) { toast("Draf lama belum dapat dimigrasikan. " + error.message, true); }
  await refreshDashboard();
}

new ResizeObserver(() => { if (session && scene && !editor.hidden) resizeStage(); }).observe(viewport);
new ResizeObserver(() => { if (session && !editor.hidden) renderTimeline(true); }).observe(scroll);
document.fonts.ready.then(() => { if (session && scene) { refreshBounds(); drawStage(); } });
void initializeDashboard();
