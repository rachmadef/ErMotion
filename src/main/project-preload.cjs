const { contextBridge, ipcRenderer } = require("electron");

const invoke = (action, ...args) => ipcRenderer.invoke(`projects:${action}`, ...args);
/** @type {import("../shared/project-types").ProjectLibrary} */
const projects = {
  list: () => invoke("list"),
  create: (file, migration) => invoke("create", file, migration),
  read: (id, source) => invoke("read", id, source),
  save: (id, revision, file, keepBackup) => invoke("save", id, revision, file, keepBackup),
  checkpoint: (id, revision, payload) => invoke("checkpoint", id, revision, payload),
  setTrashed: (id, trashed) => invoke("setTrashed", id, trashed),
  exportFile: (id, source) => invoke("export", id, source),
  onClose: callback => {
    ipcRenderer.on("projects:prepare-close", async () => {
      let saved = false;
      try { saved = (await callback()) === true; }
      finally { await invoke("close-result", saved); }
    });
    return invoke("close-ready");
  }
};
contextBridge.exposeInMainWorld("erMotionProjects", projects);
