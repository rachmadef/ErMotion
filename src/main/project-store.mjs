import { randomUUID } from "node:crypto";
import { open, rename, unlink } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import model from "../shared/project-model.js";

const metadataColumns = `id, name, duration, bytes, thumbnail, layer_count AS layerCount, revision,
  created_at AS createdAt, updated_at AS updatedAt, deleted_at AS deletedAt,
  draft IS NOT NULL AS hasDraft`;
const projectSources = Object.freeze({ saved: "payload", draft: "draft", backup: "backup" });

/** @typedef {import("../shared/project-types.js").ProjectSummary} ProjectSummary */
/** @typedef {import("../shared/project-types.js").ProjectFile} ProjectFile */

/** @param {Record<string, import("node:sqlite").SQLOutputValue>} row @returns {ProjectSummary} */
function projectSummary(row) {
  const details = /** @type {Omit<ProjectSummary, "hasDraft">} */ (/** @type {unknown} */ (row));
  return { ...details, hasDraft: row.hasDraft === 1 };
}

export class ProjectStore {
  /** @param {string} filename */
  constructor(filename) {
    this.db = new DatabaseSync(filename);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = FULL;
      PRAGMA busy_timeout = 5000;
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, duration REAL NOT NULL, bytes INTEGER NOT NULL,
        thumbnail TEXT, layer_count INTEGER NOT NULL, created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL, deleted_at INTEGER, migration TEXT UNIQUE,
        revision INTEGER NOT NULL, payload TEXT NOT NULL, draft TEXT, backup TEXT
      ) STRICT;
      CREATE INDEX IF NOT EXISTS projects_by_edit ON projects(deleted_at, updated_at DESC);
    `);
  }

  close() { this.db.close(); }

  list() {
    return this.db.prepare(`SELECT ${metadataColumns} FROM projects ORDER BY updated_at DESC`).all().map(projectSummary);
  }

  /** @param {string} id */
  summary(id) {
    if (!model.validId(id)) throw new Error("ID proyek tidak valid.");
    const row = this.db.prepare(`SELECT ${metadataColumns} FROM projects WHERE id = ?`).get(id);
    if (!row) throw new Error("Proyek tidak ditemukan.");
    return projectSummary(row);
  }

  /** @param {ProjectFile} file @param {import("../shared/project-types.js").MigrationSource} [migration] */
  create(file, migration = null) {
    const { name, duration, bytes, thumbnail, layerCount } = model.metadata(file, Buffer.byteLength(file?.payload ?? ""));
    if (migration !== null && migration !== "localStorage-v1") throw new Error("Migrasi proyek tidak valid.");
    const id = randomUUID();
    const now = Date.now();
    const result = this.db.prepare(`INSERT INTO projects
      (id, name, duration, bytes, thumbnail, layer_count, created_at, updated_at, revision, payload, migration)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?) ON CONFLICT(migration) DO NOTHING`)
      .run(id, name, duration, bytes, thumbnail, layerCount, now, now, file.payload, migration);
    if (result.changes) return this.summary(id);
    const existing = this.db.prepare("SELECT id FROM projects WHERE migration = ?").get(migration);
    if (typeof existing?.id !== "string") throw new Error("Migrasi proyek gagal diselesaikan.");
    return this.summary(existing.id);
  }

  /** @param {string} id @param {import("../shared/project-types.js").ProjectSource} [source] @returns {import("../shared/project-types.js").StoredProject | null} */
  read(id, source = "saved") {
    if (!model.validId(id)) throw new Error("ID proyek tidak valid.");
    if (!Object.hasOwn(projectSources, source)) throw new Error("Sumber proyek tidak valid.");
    const column = projectSources[source];
    const row = this.db.prepare(`SELECT ${metadataColumns}, ${column} AS payload FROM projects WHERE id = ?`).get(id);
    if (!row) throw new Error("Proyek tidak ditemukan.");
    const { payload, ...metadata } = row;
    if (typeof payload !== "string") return null;
    return { summary: projectSummary(metadata), payload };
  }

  /** @param {string} id @param {number} revision @param {ProjectFile} file */
  save(id, revision, file, keepBackup = false) {
    this.summary(id);
    const { name, duration, bytes, thumbnail, layerCount } = model.metadata(file, Buffer.byteLength(file?.payload ?? ""));
    const result = this.db.prepare(`UPDATE projects SET
      backup = CASE WHEN ? THEN backup ELSE payload END, payload = ?, draft = NULL,
      name = ?, duration = ?, bytes = ?, thumbnail = ?, layer_count = ?, updated_at = ?, revision = revision + 1
      WHERE id = ? AND revision = ? AND deleted_at IS NULL`)
      .run(Number(keepBackup === true), file.payload, name, duration, bytes, thumbnail, layerCount, Date.now(), id, revision);
    if (!result.changes) throw new Error("Proyek sudah berubah atau berada di Sampah. Buka ulang proyek untuk melanjutkan.");
    return this.summary(id);
  }

  /** @param {string} id @param {number} revision @param {string} payload */
  checkpoint(id, revision, payload) {
    this.summary(id);
    if (typeof payload !== "string" || Buffer.byteLength(payload) > model.maxBytes) throw new Error("Snapshot proyek terlalu besar.");
    model.parse(payload);
    const result = this.db.prepare("UPDATE projects SET draft = ? WHERE id = ? AND revision = ? AND deleted_at IS NULL")
      .run(payload, id, revision);
    if (!result.changes) throw new Error("Snapshot tidak dapat ditulis karena proyek sudah berubah.");
  }

  /** @param {string} id @param {boolean} trashed */
  setTrashed(id, trashed) {
    this.summary(id);
    if (typeof trashed !== "boolean") throw new Error("Status proyek tidak valid.");
    this.db.prepare("UPDATE projects SET deleted_at = ? WHERE id = ?").run(trashed ? Date.now() : null, id);
    return this.summary(id);
  }
}

/** @param {string} destination @param {string} payload */
export async function writePortableProject(destination, payload) {
  model.parse(payload);
  const temporary = join(dirname(destination), `.${basename(destination)}.${randomUUID()}.tmp`);
  try {
    const file = await open(temporary, "wx", 0o600);
    try {
      await file.writeFile(payload, "utf8");
      await file.sync();
    } finally { await file.close(); }
    await rename(temporary, destination);
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}
