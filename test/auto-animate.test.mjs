import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import auto from "../src/shared/auto-animate.js";

const window = {};
runInNewContext(readFileSync(new URL("../src/renderer/engine.js", import.meta.url), "utf8"), { window });
const M = window.Motion;
const ease = [0, 0, 1, 1];
const layer = (id, options = {}) => ({ id, name: id, visible: true, keys: {},
  values: { position: [0, 0], scale: [100, 100], rotation: [0], opacity: [100], pivot: [0, 0] }, ...options });
const project = { fps: 30, duration: 8, box: [0, 0, 960, 540], layers: [
  layer("Latar"), layer("Title"), layer("Picture"), layer("Badge"), layer("Hidden", { visible: false }), layer("Empty")
] };
const bounds = new Map([
  ["Latar", { x: 0, y: 0, width: 960, height: 540 }],
  ["Title", { x: 100, y: 40, width: 500, height: 90 }],
  ["Picture", { x: 160, y: 180, width: 380, height: 245 }],
  ["Badge", { x: 650, y: 124, width: 73, height: 68 }],
  ["Hidden", { x: 200, y: 100, width: 45, height: 45 }],
  ["Empty", { x: 0, y: 0, width: 0, height: 0 }]
]);

test("each category has 50 styles with distinct choreography across the 250-style catalog", () => {
  const styles = auto.groups.flatMap(group => group.styles);
  assert.deepEqual(auto.groups.map(group => group.styles.length), [50, 50, 50, 50, 50]);
  assert.equal(new Set(styles.map(style => style.id)).size, 250);
  assert.equal(new Set(styles.map(style => style.name)).size, 250);
  assert.ok(styles.every(style => style.icon));
  const signatures = new Set();
  for (const style of styles) {
    const result = auto.plan(project, style.id, bounds, M);
    assert.deepEqual([...result.layers.keys()].sort(), ["Badge", "Picture", "Title"], style.id);
    for (const target of result.layers.values()) {
      assert.ok(Object.entries(target.keys).some(([prop, keys]) =>
        keys.some(key => key.v.some((value, channel) => value !== target.values[prop][channel]))), style.id);
    }
    signatures.add(JSON.stringify([...result.layers].sort().map(([id, target]) => [id, target.keys])));
  }
  assert.equal(signatures.size, 250);
  assert.equal(auto.plan(project, "unknown", bounds, M), null);
  assert.deepEqual(project.layers.map(item => item.keys), [{}, {}, {}, {}, {}, {}]);
});

test("staggered reveals follow layer layout and outros preview the end of the composition", () => {
  const intro = auto.plan(project, "reveal", bounds, M);
  const firstVisible = id => intro.layers.get(id).keys.opacity.find(key => key.v[0] > 0).t;
  assert.ok(firstVisible("Title") < firstVisible("Badge"));
  assert.ok(firstVisible("Badge") < firstVisible("Picture"));
  assert.equal(intro.start, 0);
  assert.ok(intro.end < project.duration);
  const outro = auto.plan(project, "rise-out", bounds, M);
  assert.ok(outro.start > project.duration - 2);
  assert.equal(outro.end, project.duration);
  assert.equal(outro.layers.get("Picture").keys.opacity.at(-1).v[0], 0);
});

test("preview planning preserves unaffected properties, existing sample times and later keys", () => {
  const young = layer("Title", { keys: { position: [
    { t: 0, v: [5, 12], ease }, { t: .47, v: [20, 10], ease }, { t: 5, v: [37, 18], ease }
  ], pivot: [{ t: .6, v: [21, 10], ease }] } });
  const source = { ...project, layers: [young, project.layers[2]] };
  const result = auto.plan(source, "reveal", bounds, M).layers.get("Title");
  assert.deepEqual(result.keys.pivot, young.keys.pivot);
  assert.ok(result.keys.position.some(key => key.t === .47));
  assert.deepEqual(result.keys.position.at(-1), young.keys.position.at(-1));
  assert.equal(young.keys.position.length, 3);
});

test("duration and gap independently set the length and start of each layer's motion", () => {
  const settings = { duration: 1.2, gap: .4 };
  const result = auto.plan(project, "reveal", bounds, M, settings);
  assert.deepEqual([result.timing.duration, result.timing.gap, result.timing.total, result.timing.limited], [1.2, .4, 2, false]);
  assert.deepEqual(result.layers.get("Title").keys.position.map(key => key.t), [0, 1.2, 2]);
  assert.deepEqual(result.layers.get("Badge").keys.position.map(key => key.t), [0, .4, 1.6, 2]);
  assert.deepEqual(result.layers.get("Picture").keys.position.map(key => key.t), [0, .8, 2]);
  const slower = auto.plan(project, "reveal", bounds, M, { ...settings, duration: 2 });
  assert.ok(slower.layers.get("Badge").keys.position.some(key => key.t === 2.4));
  const synced = auto.plan(project, "reveal", bounds, M, { ...settings, gap: 0 });
  assert.ok([...synced.layers.values()].every(target => target.keys.position.at(-1).t === 1.2));
  const outro = auto.plan(project, "rise-out", bounds, M, settings);
  assert.equal(outro.layers.get("Title").keys.position[0].t, 6);
  assert.equal(outro.layers.get("Picture").keys.position.at(-1).t, 8);
  const loop = auto.plan(project, "float", bounds, M, settings);
  assert.equal(loop.layers.get("Picture").keys.position[1].t, .8);
  assert.equal(loop.layers.get("Picture").keys.position.at(-1).t, 2);
});

test("overlong timing is bounded by the composition and very short motions remain sorted", () => {
  const short = { ...project, fps: 24, duration: 1.012 };
  const limited = auto.plan(short, "reveal", bounds, M, { duration: .75, gap: .5 });
  assert.equal(limited.timing.duration, .75);
  assert.equal(limited.timing.limited, true);
  assert.equal(limited.timing.gap, .125);
  const only = { ...short, layers: [short.layers[1]] };
  const capped = auto.plan(only, "pop", bounds, M, { duration: 12, gap: 5 });
  assert.equal(capped.timing.duration, 1);
  assert.equal(capped.timing.gap, 0);
  assert.equal(capped.timing.limited, true);
  for (const style of auto.groups.flatMap(group => group.styles)) {
    const nearInstant = auto.plan(short, style.id, bounds, M, { duration: .04, gap: .2 });
    for (const target of nearInstant.layers.values()) {
      for (const keys of Object.values(target.keys)) {
        assert.ok(keys.every((key, i) => key.v.every(Number.isFinite) && key.t <= short.duration &&
          (i === 0 || key.t > keys[i - 1].t)), style.id);
      }
    }
  }
});

test("every style fits short projects, with strictly sorted times for each property", () => {
  for (const fps of [24, 25, 30, 50, 60]) {
    const short = { ...project, fps, duration: 1.012 };
    for (const style of auto.groups.flatMap(group => group.styles)) {
      const result = auto.plan(short, style.id, bounds, M);
      for (const target of result.layers.values()) {
        for (const keys of Object.values(target.keys)) {
          assert.ok(keys.every((key, i) => key.t >= 0 && key.t <= short.duration && key.v.every(Number.isFinite) &&
            (i === 0 || key.t > keys[i - 1].t)), style.id);
        }
      }
    }
  }
});

test("a single full-frame layer can animate and loops return to the initial pose", () => {
  const only = { ...project, layers: [project.layers[0]] };
  const result = auto.plan(only, "float", bounds, M);
  const keys = result.layers.get("Latar").keys.position;
  assert.ok(keys.length > 4);
  assert.deepEqual(keys[0].v, keys.at(-1).v);
  assert.equal(keys.at(-1).t, project.duration);
  assert.equal(auto.plan({ ...project, layers: [project.layers.at(-1)] }, "reveal", bounds, M), null);
});

test("multi-segment presets use smooth intermediate easing and keep opacity/scale in valid ranges", () => {
  const only = { ...project, layers: [project.layers[1]] };
  const pop = auto.plan(only, "pop", bounds, M).layers.get("Title");
  assert.ok(pop.keys.scale.length > 2);
  assert.deepEqual(pop.keys.scale[0].ease, [...M.eases.Halus]);
  assert.deepEqual(pop.keys.scale.at(-1).ease, [...M.eases["Keluar halus"]]);
  const infinity = auto.plan(only, "infinity", bounds, M).layers.get("Title");
  assert.deepEqual(infinity.keys.position[0].ease, [...M.eases.Linear]);
  for (const style of auto.groups.flatMap(group => group.styles)) {
    const result = auto.plan(project, style.id, bounds, M);
    for (const target of result.layers.values()) {
      for (const key of target.keys.opacity || []) {
        assert.ok(key.v[0] >= 0 && key.v[0] <= 100, `${style.id} opacity out of range: ${key.v[0]}`);
      }
      for (const key of target.keys.scale || []) {
        assert.ok(key.v[0] >= 0 && key.v[1] >= 0, `${style.id} scale negative: ${key.v}`);
      }
    }
  }
});
