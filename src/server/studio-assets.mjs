import { readFile } from "node:fs/promises";

const assets = new Map([
  ["/", ["../../index.html", "text/html"]],
  ["/index.html", ["../../index.html", "text/html"]],
  ["/src/renderer/studio.css", ["../renderer/studio.css", "text/css"]],
  ["/src/renderer/dashboard.css", ["../renderer/dashboard.css", "text/css"]],
  ["/src/renderer/engine.js", ["../renderer/engine.js", "text/javascript"]],
  ["/src/shared/auto-animate.js", ["../shared/auto-animate.js", "text/javascript"]],
  ["/src/renderer/demo.js", ["../renderer/demo.js", "text/javascript"]],
  ["/node_modules/ag-psd/dist/bundle.js", ["../../node_modules/ag-psd/dist/bundle.js", "text/javascript"]],
  ["/src/renderer/psd-import.js", ["../renderer/psd-import.js", "text/javascript"]],
  ["/node_modules/mediabunny/dist/bundles/mediabunny.min.cjs", ["../../node_modules/mediabunny/dist/bundles/mediabunny.min.cjs", "text/javascript"]],
  ["/src/shared/project-model.js", ["../shared/project-model.js", "text/javascript"]],
  ["/src/renderer/project-library.js", ["../renderer/project-library.js", "text/javascript"]],
  ["/src/renderer/studio.js", ["../renderer/studio.js", "text/javascript"]],
  ["/src/renderer/studio-projects.js", ["../renderer/studio-projects.js", "text/javascript"]],
  ["/src/renderer/dashboard.js", ["../renderer/dashboard.js", "text/javascript"]]
]);

export async function readStudioAsset(pathname) {
  const asset = assets.get(pathname);
  if (!asset) return null;
  const [name, type] = asset;
  return { type, body: await readFile(new URL(name, import.meta.url)) };
}
