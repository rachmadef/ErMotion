import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import model from "../src/shared/project-model.js";
import { ProjectStore, writePortableProject } from "../src/main/project-store.mjs";

function file(name) {
  return { payload: JSON.stringify({
    version: 1, name, width: 1920, height: 1080, duration: 8, fps: 30,
    defs: '<filter id="glow"><feGaussianBlur stdDeviation="3"/></filter>',
    layers: [{ id: "layer1", markup: '<rect filter="url(#glow)" width="50" height="50"/>',
      keys: { position: [{ t: 0, v: [0, 0] }, { t: 1, v: [20, 50] }] } }],
    timeline: { in: 0, out: 8 }, effects: [{ kind: "blur" }],
    audio: [{ assetId: "audio1", start: 1 }], assets: [{ id: "audio1", src: "data:audio/wav;base64,UklGRg==" }],
    editor: { time: 1, selected: "layer1" }
  }) };
}

async function workspace(testContext) {
  const directory = await mkdtemp(join(tmpdir(), "ermotion-project-test-"));
  testContext.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

test("creates, updates, duplicates, trashes and restores projects across database restarts", async context => {
  const path = join(await workspace(context), "projects.sqlite3");
  const store = new ProjectStore(path);
  const original = store.create(file("Pertama"));
  const renamed = store.save(original.id, original.revision, file("Diubah"));
  const duplicate = store.create({ payload: store.read(renamed.id).payload });
  assert.notEqual(duplicate.id, renamed.id);
  assert.equal(renamed.duration, 8);
  assert.equal(renamed.layerCount, 1);
  assert.equal(renamed.bytes, Buffer.byteLength(file("Diubah").payload));
  assert.ok(store.setTrashed(duplicate.id, true).deletedAt);
  assert.throws(() => store.save(original.id, original.revision, file("Versi lama")), /sudah berubah/);
  assert.throws(() => store.save(duplicate.id, duplicate.revision, file("Di Sampah")), /Sampah/);
  store.close();

  const restarted = new ProjectStore(path);
  try {
    assert.equal(restarted.list().length, 2);
    assert.equal(restarted.read(original.id).summary.name, "Diubah");
    assert.equal(restarted.setTrashed(duplicate.id, false).deletedAt, null);
    assert.deepEqual(model.parse(restarted.read(duplicate.id).payload), model.parse(file("Diubah").payload));
  } finally { restarted.close(); }
});

test("retains a crash checkpoint and a previous committed version", async context => {
  const path = join(await workspace(context), "projects.sqlite3");
  const store = new ProjectStore(path);
  const created = store.create(file("Awal"));
  const saved = store.save(created.id, created.revision, file("Tersimpan"));
  store.checkpoint(created.id, saved.revision, file("Draf pulih").payload);
  store.close();

  const restarted = new ProjectStore(path);
  try {
    assert.equal(model.parse(restarted.read(created.id, "draft").payload).name, "Draf pulih");
    assert.equal(model.parse(restarted.read(created.id).payload).name, "Tersimpan");
    const recovered = restarted.save(created.id, saved.revision, file("Draf pulih"), true);
    assert.equal(restarted.read(created.id, "draft"), null);
    const injector = new DatabaseSync(path);
    try { injector.prepare("UPDATE projects SET payload = ? WHERE id = ?").run("rusak", created.id); }
    finally { injector.close(); }
    assert.throws(() => model.parse(restarted.read(created.id).payload), /rusak/);
    assert.equal(model.parse(restarted.read(created.id, "backup").payload).name, "Awal");
    assert.throws(() => restarted.checkpoint(created.id, recovered.revision - 1, file("Usang").payload), /sudah berubah/);
  } finally { restarted.close(); }
});

test("legacy migration is idempotent and portable export replaces files atomically", async context => {
  const directory = await workspace(context);
  const store = new ProjectStore(join(directory, "projects.sqlite3"));
  const destination = join(directory, "Proyek.ermotion");
  try {
    const migrated = store.create(file("Draf lama"), "localStorage-v1");
    assert.equal(store.create(file("Impor terulang"), "localStorage-v1").id, migrated.id);
    assert.equal(store.list().length, 1);
    assert.throws(() => store.create({ payload: "{" }), /rusak/);
    assert.throws(() => store.create({ ...file("Invalid"), thumbnail: "javascript:invalid" }), /Thumbnail/);
    await writePortableProject(destination, file("Ekspor awal").payload);
    await assert.rejects(writePortableProject(destination, "{invalid"), /rusak/);
    assert.equal(model.parse(await readFile(destination, "utf8")).name, "Ekspor awal");
    await writePortableProject(destination, file("Ekspor akhir").payload);
    assert.equal(model.parse(await readFile(destination, "utf8")).name, "Ekspor akhir");
    assert.equal((await readdir(directory)).some(name => name.endsWith(".tmp")), false);
  } finally { store.close(); }
});
