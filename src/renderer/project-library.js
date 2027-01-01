"use strict";

(() => {
  const model = globalThis.ErProjectModel;
  /** @template T @param {IDBRequest<T>} operation @returns {Promise<T>} */
  const request = operation => new Promise((resolve, reject) => {
    operation.onsuccess = () => resolve(operation.result);
    operation.onerror = () => reject(operation.error);
  });

  function open() {
    const operation = indexedDB.open("ermotion-projects", 1);
    operation.onupgradeneeded = () => {
      const projects = operation.result.createObjectStore("projects", { keyPath: "id" });
      projects.createIndex("migration", "migration", { unique: true });
      operation.result.createObjectStore("files");
    };
    operation.onblocked = () => console.error("Tutup tab ErMotion lain untuk memperbarui penyimpanan.");
    return request(operation);
  }

  /** @typedef {import("../shared/project-types").ProjectLibrary} ProjectLibrary */
  /** @implements {ProjectLibrary} */
  class BrowserProjects {
    /** @template T @param {IDBTransactionMode} mode @param {(projects: IDBObjectStore, files: IDBObjectStore) => Promise<T>} action */
    async transaction(mode, action) {
      this.database ||= open().catch(error => { this.database = null; throw error; });
      const db = await this.database;
      const transaction = db.transaction(["projects", "files"], mode, { durability: "strict" });
      const complete = new Promise((resolve, reject) => {
        transaction.oncomplete = resolve;
        transaction.onabort = () => reject(transaction.error || new Error("Penyimpanan proyek dibatalkan."));
      });
      try {
        const result = await action(transaction.objectStore("projects"), transaction.objectStore("files"));
        await complete;
        return result;
      } catch (error) {
        try { transaction.abort(); } catch { /* The transaction already ended. */ }
        await complete.catch(() => {});
        throw error;
      }
    }

    list() { return this.transaction("readonly", projects => request(projects.getAll())); }

    /** @param {import("../shared/project-types").ProjectFile} file @param {import("../shared/project-types").MigrationSource} [migration] */
    create(file, migration = null) {
      const details = model.metadata(file, new Blob([file.payload]).size);
      return this.transaction("readwrite", async (projects, files) => {
        const existing = migration && await request(projects.index("migration").get(migration));
        if (existing) return existing;
        const id = globalThis.crypto.randomUUID();
        const now = Date.now();
        const summary = { ...details, id, createdAt: now, updatedAt: now, deletedAt: null, revision: 1, hasDraft: false };
        await request(projects.add(migration ? { ...summary, migration } : summary));
        await request(files.add(file.payload, [id, "saved"]));
        return summary;
      });
    }

    /** @param {string} id @param {import("../shared/project-types").ProjectSource} [source] */
    read(id, source = "saved") {
      return this.transaction("readonly", async (projects, files) => {
        const summary = await this.summary(projects, id);
        const payload = await request(files.get([id, source]));
        return payload === undefined ? null : { summary, payload };
      });
    }

    /** @param {IDBObjectStore} projects @param {string} id @returns {Promise<import("../shared/project-types").ProjectSummary & {migration?: string}>} */
    async summary(projects, id) {
      if (!model.validId(id)) throw new Error("ID proyek tidak valid.");
      const summary = await request(projects.get(id));
      if (!summary) throw new Error("Proyek tidak ditemukan.");
      return summary;
    }

    /** @param {IDBObjectStore} projects @param {string} id @param {number} revision */
    async editable(projects, id, revision) {
      const summary = await this.summary(projects, id);
      if (summary.revision !== revision || summary.deletedAt) {
        throw new Error("Proyek sudah berubah atau berada di Sampah. Buka ulang proyek untuk melanjutkan.");
      }
      return summary;
    }

    /** @param {string} id @param {number} revision @param {import("../shared/project-types").ProjectFile} file */
    save(id, revision, file, keepBackup = false) {
      const details = model.metadata(file, new Blob([file.payload]).size);
      return this.transaction("readwrite", async (projects, files) => {
        const summary = await this.editable(projects, id, revision);
        if (!keepBackup) {
          const previous = await request(files.get([id, "saved"]));
          if (previous !== undefined) await request(files.put(previous, [id, "backup"]));
        }
        await request(files.put(file.payload, [id, "saved"]));
        await request(files.delete([id, "draft"]));
        const next = { ...summary, ...details, revision: revision + 1, updatedAt: Date.now(), hasDraft: false };
        await request(projects.put(next));
        return next;
      });
    }

    /** @param {string} id @param {number} revision @param {string} payload */
    checkpoint(id, revision, payload) {
      model.parse(payload);
      if (new Blob([payload]).size > model.maxBytes) throw new Error("Snapshot proyek terlalu besar.");
      return this.transaction("readwrite", async (projects, files) => {
        const summary = await this.editable(projects, id, revision);
        await request(files.put(payload, [id, "draft"]));
        await request(projects.put({ ...summary, hasDraft: true }));
      });
    }

    /** @param {string} id @param {boolean} trashed */
    setTrashed(id, trashed) {
      return this.transaction("readwrite", async projects => {
        const summary = await this.summary(projects, id);
        const next = { ...summary, deletedAt: trashed ? Date.now() : null };
        await request(projects.put(next));
        return next;
      });
    }
  }

  globalThis.ErProjectLibrary = globalThis.erMotionProjects || new BrowserProjects();
})();
