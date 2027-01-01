import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

function engineWithParser(DOMParser) {
  const window = {};
  runInNewContext(readFileSync(new URL("../src/renderer/engine.js", import.meta.url), "utf8"), { window, DOMParser });
  return window.Motion;
}

test("binary key lookup matches sequential interpolation on dense and exact keyframe times", () => {
  const M = engineWithParser();
  const keys = Array.from({ length: 301 }, (_, i) => ({ t: i * .05, v: [i % 3, i % 11], ease: [0.16, 1, 0.3, 1] }));
  const layer = { keys: { position: keys }, values: { position: [10, 12] } };
  function sequential(t) {
    if (t <= keys[0].t) return keys[0].v;
    if (t >= keys.at(-1).t) return keys.at(-1).v;
    const upper = keys.findIndex(key => key.t > t);
    const from = keys[upper - 1], to = keys[upper];
    const progress = M.bezier((t - from.t) / (to.t - from.t), from.ease);
    return from.v.map((value, index) => value + (to.v[index] - value) * progress);
  }
  for (const t of [-1, 0, ...keys.map(key => key.t), ...keys.map(key => key.t + .013), 20]) {
    assert.deepEqual([...M.evaluate(layer, "position", t)], sequential(t));
  }
});

test("only the canonical embedded PNG fragment bypasses reparsing", () => {
  class Parser {
    parseFromString() { throw new Error("XML parser used"); }
  }
  const M = engineWithParser(Parser);
  const fragment = '<image xmlns="http://www.w3.org/2000/svg" x="-42" y="0" width="16" height="16" preserveAspectRatio="none" href="data:image/png;base64,AAAA"/>';
  assert.equal(M.safeFragment(fragment), fragment);
  assert.throws(() => M.safeFragment(fragment.replace("<image ", '<image fill="red" ')), /XML parser used/);
  assert.throws(() => M.safeFragment(fragment + '<rect width="16" height="16"/>'), /XML parser used/);
});
