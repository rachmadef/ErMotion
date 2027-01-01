"use strict";

(() => {
  const still = [0, 0];
  const full = [1, 1];
  const enter = [[0, 0], [.65, 1]];
  const leave = [[0, 1], [.22, 1], [1, 0]];
  const settle = "Keluar halus";
  const depart = "Masuk halus";

  /** @typedef {{rank: number, side: number, alternate: number, dx: number, dy: number, radialX: number, radialY: number, depth: number}} Choreography */
  /** @typedef {Partial<Record<"position" | "scale" | "rotation" | "opacity", number[][]>>} MotionPaths */
  /** @typedef {{seconds: number, id: string, name: string, icon: string, order: string, motion: (layer: Choreography) => MotionPaths, ease: string, stagger: number, loopStagger?: number}} Style */

  /** @param {(layer: Choreography) => MotionPaths} motion @returns {Style} */
  function style(id, name, icon, order, seconds, motion, ease = "Halus", stagger = .35) {
    return { id, name, icon, order, seconds, motion, ease, stagger };
  }

  // A shared zoom translates every artwork anchor relative to the composition centre.
  /** @param {Choreography} layer @param {number[][]} points @returns {MotionPaths} */
  function camera(layer, points) {
    return {
      position: points.map(([t, z, x = 0, y = 0]) => [t, x + (z - 1) * layer.dx / .12, y + (z - 1) * layer.dy / .12]),
      scale: points.map(([t, z]) => [t, z, z])
    };
  }

  const baseGroups = [
    { id: "intro", name: "Masuk", styles: [
      style("reveal", "Muncul Halus", "enter", "top", 1.75, () => ({ position: [[0, 0, .68], [1, ...still]], scale: [[0, .96, .96], [1, ...full]], opacity: enter }), settle),
      style("sweep", "Sapuan Dinamis", "drift", "left", 1.55, ({ side }) => ({ position: [[0, side * 1.05, .16], [1, ...still]], rotation: [[0, side * 7], [1, 0]], opacity: enter }), settle),
      style("pop", "Pop Elastis", "pop", "inner", 1.6, () => ({ scale: [[0, .63, .63], [.53, 1.13, 1.13], [.79, .97, .97], [1, ...full]], opacity: [[0, 0], [.43, 1]] }), settle),
      style("zoom-in", "Zoom Sinematik", "zoom-in", "inner", 2.15, layer => ({ ...camera(layer, [[0, .74], [1, 1]]), opacity: enter }), settle),
      style("zoom-out", "Hentak Zoom", "zoom-out", "outer", 1.45, layer => ({ ...camera(layer, [[0, 1.42], [.68, .96], [1, 1]]), opacity: [[0, .06], [.48, 1]] }), settle),
      style("spin-in", "Putar Masuk", "spin-in", "diagonal", 1.7, ({ alternate }) => ({ rotation: [[0, alternate * 38], [.7, -alternate * 4], [1, 0]], scale: [[0, .68, .68], [1, ...full]], opacity: enter }), settle),
      style("drop", "Jatuh Memantul", "drop", "top", 1.65, () => ({ position: [[0, 0, -1.7], [.54, 0, .18], [.78, 0, -.12], [1, ...still]], opacity: [[0, 0], [.34, 1]] }), "Halus", .45),
      style("fan", "Mekar Tengah", "fan", "inner", 1.85, ({ radialX, radialY }) => ({ position: [[0, -.85 * radialX, -.85 * radialY], [.72, .10 * radialX, .10 * radialY], [1, ...still]], scale: [[0, .84, .84], [1, ...full]], opacity: enter }), settle),
      style("split", "Belah Arah", "move-x", "bottom", 1.45, ({ alternate }) => ({ position: [[0, alternate * 1.5, -.13], [.75, alternate * -.07, 0], [1, ...still]], opacity: enter }), settle, .46),
      style("unfold", "Bentang", "stretch", "right", 1.8, ({ alternate }) => ({ scale: [[0, .06, 1.07], [.69, 1.07, .98], [1, ...full]], rotation: [[0, alternate * 11], [1, 0]], opacity: enter }), settle)
    ] },
    { id: "outro", name: "Keluar", styles: [
      style("fade-out", "Pudar Berantai", "fade", "bottom", 1.45, () => ({ opacity: leave }), depart, .51),
      style("rise-out", "Naik Keluar", "up", "top", 1.55, ({ rank }) => ({ position: [[0, ...still], [1, 0, -1.12 - rank * .42]], opacity: leave }), depart),
      style("fall-out", "Turun Keluar", "down", "bottom", 1.55, ({ alternate }) => ({ position: [[0, ...still], [.22, 0, -.16], [1, alternate * .19, 1.75]], rotation: [[0, 0], [1, alternate * 23]], opacity: leave }), depart),
      style("left-out", "Geser Kiri", "slide-left", "left", 1.42, () => ({ position: [[0, ...still], [1, -1.7, 0]], opacity: leave }), depart, .43),
      style("right-out", "Geser Kanan", "slide-right", "right", 1.42, () => ({ position: [[0, ...still], [1, 1.7, 0]], opacity: leave }), depart, .43),
      style("collapse", "Ke Tengah", "zoom-out", "outer", 1.7, layer => ({ ...camera(layer, [[0, 1], [.21, 1.06], [1, .18]]), opacity: leave }), depart),
      style("scatter", "Buyar", "fan", "outer", 1.65, ({ radialX, radialY, alternate }) => ({ position: [[0, ...still], [1, radialX * 1.8, radialY * 1.8]], rotation: [[0, 0], [1, alternate * 28]], opacity: leave }), depart),
      style("spin-out", "Putar Keluar", "spin", "diagonal", 1.7, ({ alternate }) => ({ rotation: [[0, 0], [1, alternate * 82]], scale: [[0, ...full], [1, .38, .38]], opacity: leave }), depart),
      style("diagonal-out", "Serong Keluar", "diagonal-up", "diagonal", 1.55, () => ({ position: [[0, ...still], [1, 1.24, -1.05]], scale: [[0, ...full], [1, .84, .84]], opacity: leave }), depart),
      style("wipe-out", "Lipat Keluar", "squash", "right", 1.62, ({ side }) => ({ scale: [[0, ...full], [.64, .49, 1.05], [1, .03, 1.16]], position: [[0, ...still], [1, side * .72, 0]], opacity: leave }), depart, .42)
    ] },
    { id: "accent", name: "Aksen", styles: [
      style("bounce", "Pantul Ombak", "bounce", "left", 1.55, () => ({ position: [[0, ...still], [.30, 0, -.68], [.55, ...still], [.74, 0, -.23], [1, ...still]] })),
      style("beat", "Detak", "heart", "inner", 1.45, () => ({ scale: [[0, ...full], [.15, 1.25, 1.25], [.32, .97, .97], [.47, 1.14, 1.14], [1, ...full]] })),
      style("ripple", "Riak", "pulse", "inner", 1.7, ({ rank }) => ({ scale: [[0, ...full], [.4, 1.16 - .04 * rank, 1.16 - .04 * rank], [1, ...full]], rotation: [[0, 0], [.45, 6 - 12 * rank], [1, 0]] }), "Halus", .49),
      style("jelly", "Jeli", "jelly", "right", 1.65, () => ({ scale: [[0, ...full], [.19, 1.28, .72], [.43, .84, 1.18], [.68, 1.07, .94], [1, ...full]] })),
      style("shake-x", "Getar Samping", "move-x", "left", 1.25, ({ alternate }) => ({ position: [[0, ...still], [.17, -.26 * alternate, 0], [.34, .22 * alternate, 0], [.50, -.12 * alternate, 0], [.67, .08 * alternate, 0], [1, ...still]] }), "Linear"),
      style("shake-y", "Getar Vertikal", "move-y", "top", 1.25, ({ alternate }) => ({ position: [[0, ...still], [.17, 0, -.22 * alternate], [.34, 0, .19 * alternate], [.52, 0, -.12 * alternate], [.73, 0, .065 * alternate], [1, ...still]] }), "Linear"),
      style("flick", "Sentak Putar", "spin-in", "diagonal", 1.4, ({ alternate }) => ({ rotation: [[0, 0], [.23, 21 * alternate], [.57, -8 * alternate], [1, 0]], scale: [[0, ...full], [.26, 1.13, 1.13], [1, ...full]] })),
      style("tilt", "Ayun Balik", "pendulum", "outer", 1.7, ({ side }) => ({ rotation: [[0, 0], [.26, side * 16], [.58, -side * 12], [.82, side * 5], [1, 0]], position: [[0, ...still], [.26, side * .18, 0], [.58, -side * .13, 0], [1, ...still]] })),
      style("glint", "Kilat", "flash", "diagonal", 1.42, () => ({ opacity: [[0, 1], [.22, .6], [.36, 1], [.56, .83], [.72, 1], [1, 1]], scale: [[0, ...full], [.36, 1.08, 1.08], [1, ...full]] }), "Linear", .56),
      style("focus", "Sorot", "eye", "outer", 2.05, ({ rank }) => ({ opacity: [[0, 1], [.31, .56 + rank * .28], [.64, .56 + rank * .28], [1, 1]], scale: [[0, ...full], [.44, 1.035, 1.035], [1, ...full]] }), "Halus", .42)
    ] },
    { id: "spatial", name: "Spasial", styles: [
      style("push-in", "Dolly Masuk", "zoom-in", "stack", 2.45, layer => camera(layer, [[0, 1], [1, 1.19, 0, -.20]]), "Halus", 0),
      style("pull-out", "Dolly Keluar", "zoom-out", "stack", 2.45, layer => camera(layer, [[0, 1], [1, .82, 0, .16]]), "Halus", 0),
      style("pan-x", "Pan Samping", "move-x", "stack", 2.55, ({ depth }) => ({ position: [[0, ...still], [1, .66 + .52 * depth, 0]] }), "Halus", 0),
      style("pan-y", "Pan Vertikal", "move-y", "stack", 2.55, ({ depth }) => ({ position: [[0, ...still], [1, 0, -.56 - .38 * depth]] }), "Halus", 0),
      style("parallax", "Paralaks", "layers", "stack", 2.65, ({ depth }) => ({ position: [[0, ...still], [.52, -.13 - .48 * depth, -.16], [1, .34 + .45 * depth, -.38 - .12 * depth]] }), "Halus", .1),
      style("orbit", "Orbit", "orbit", "inner", 2.65, ({ radialX, radialY }) => ({ position: [[0, ...still], [.3, -.43 * radialY, .43 * radialX], [.63, -.33 * radialX - .46 * radialY, -.33 * radialY + .46 * radialX], [1, ...still]] })),
      style("spiral", "Spiral", "spin", "outer", 2.35, ({ radialX, radialY, side }) => ({ position: [[0, ...still], [.44, .57 * radialX - .56 * radialY, .57 * radialY + .56 * radialX], [1, ...still]], rotation: [[0, 0], [.45, side * 24], [1, 0]] }), "Halus", .28),
      style("fan-arc", "Busur", "diagonal-up", "left", 2.35, ({ side, rank }) => ({ position: [[0, ...still], [.52, side * .38, -.55 - .30 * rank], [1, side * .63, -.16]], rotation: [[0, 0], [.52, side * 10], [1, side * 5]] }), "Halus", .28),
      style("scatter-return", "Buyar Kembali", "fan", "inner", 2.3, ({ radialX, radialY, side }) => ({ position: [[0, ...still], [.44, .78 * radialX, .78 * radialY], [1, ...still]], rotation: [[0, 0], [.44, side * 13], [1, 0]] }), "Halus", .26),
      style("perspective", "Perspektif", "fit", "stack", 2.6, layer => camera(layer, [[0, 1], [.52, .93 + .22 * layer.depth, .41 * layer.depth, -.34 * layer.depth], [1, .98 + .13 * layer.depth, .65 * layer.depth, -.12]]), "Halus", .08)
    ] },
    { id: "loop", name: "Loop", styles: [
      style("float", "Melayang", "drift", "top", 3.6, ({ rank, alternate }) => ({ position: [[0, ...still], [.33 + .08 * rank, .10 * alternate, -.25], [.72, -.07 * alternate, .13], [1, ...still]], rotation: [[0, 0], [.36, 3.5 * alternate], [.72, -2 * alternate], [1, 0]] })),
      style("pulse-loop", "Denyut", "pulse", "inner", 3.05, ({ rank }) => ({ scale: [[0, ...full], [.34 + .1 * rank, 1.09, 1.09], [.74, .97, .97], [1, ...full]] })),
      style("breathe", "Bernapas", "breathe", "outer", 4.4, ({ rank }) => ({ scale: [[0, ...full], [.42 + .1 * rank, 1.045, 1.045], [1, ...full]], opacity: [[0, 1], [.46 + .1 * rank, .78], [1, 1]] })),
      style("pendulum", "Bandul", "pendulum", "left", 3.5, ({ alternate, rank }) => ({ position: [[0, ...still], [.24 + .08 * rank, -.24 * alternate, -.10], [.72, .24 * alternate, -.10], [1, ...still]], rotation: [[0, 0], [.24 + .08 * rank, -9 * alternate], [.72, 9 * alternate], [1, 0]] })),
      style("line-wave", "Ombak", "zigzag", "left", 3.2, ({ rank }) => ({ position: [[0, ...still], [.21 + .22 * rank, 0, -.37], [.55 + .2 * rank, 0, .24], [1, ...still]] })),
      style("falling-leaves", "Helaian", "tilt", "right", 4.5, ({ alternate, rank }) => ({ position: [[0, ...still], [.24, -.18 * alternate, -.16], [.63 + .13 * rank, .25 * alternate, .2], [1, ...still]], rotation: [[0, 0], [.24, -7 * alternate], [.66, 5 * alternate], [1, 0]] })),
      style("infinity", "Tak Hingga", "loop", "top", 4.2, ({ alternate }) => ({ position: [[0, ...still], [.13, .27 * alternate, -.15], [.25, .44 * alternate, 0], [.37, .27 * alternate, .15], [.5, ...still], [.63, -.27 * alternate, -.15], [.75, -.44 * alternate, 0], [.87, -.27 * alternate, .15], [1, ...still]] }), "Linear"),
      style("blinking", "Berkelip", "eye", "diagonal", 3.2, ({ rank }) => ({ opacity: [[0, 1], [.18 + .43 * rank, 1], [.24 + .43 * rank, .32], [.34 + .43 * rank, 1], [1, 1]] }), "Linear"),
      style("elastic-loop", "Loop Elastis", "jelly", "bottom", 3.4, ({ rank }) => ({ scale: [[0, ...full], [.23 + .16 * rank, 1.16, .86], [.56 + .13 * rank, .91, 1.12], [1, ...full]] })),
      style("tide", "Pasang Surut", "drift", "inner", 4.6, layer => camera(layer, [[0, 1], [.36 + .12 * layer.rank, 1.08, -.13, -.13], [.74, .97, .11, .11], [1, 1]]))
    ] }
  ];

  const variations = {
    intro: [
      { name: "Gelombang", order: "diagonal", speed: 1.14, stagger: .51, motion: ({ alternate }) => ({
        position: [[0, -.58, .42], [.62, .14, -.13], [1, ...still]], rotation: [[0, alternate * 9], [.70, -alternate * 3], [1, 0]] }) },
      { name: "Sorot", order: "inner", speed: 1.19, ease: settle, motion: ({ radialX, radialY }) => ({
        position: [[0, -.42 * radialX, -.42 * radialY], [1, ...still]], scale: [[0, .79, .79], [.74, 1.035, 1.035], [1, ...full]], opacity: [[0, .26], [.7, 1]] }) },
      { name: "Ayun", order: "bottom", speed: .93, stagger: .45, motion: ({ alternate }) => ({
        position: [[0, alternate * .69, -.19], [.59, alternate * -.11, .1], [1, ...still]], rotation: [[0, -16 * alternate], [.66, 4 * alternate], [1, 0]] }) },
      { name: "Hentak", order: "right", speed: .74, motion: () => ({
        scale: [[0, 1.22, .73], [.4, .89, 1.13], [.68, 1.045, .97], [1, ...full]], opacity: [[0, 0], [.38, 1]] }) }
    ],
    outro: [
      { name: "Estafet", order: "diagonal", speed: 1.17, stagger: .54, motion: ({ alternate }) => ({
        position: [[0, ...still], [.32, -.08 * alternate, .14], [1, .66 * alternate, -.64]], rotation: [[0, 0], [1, 18 * alternate]] }) },
      { name: "Kuncup", order: "outer", speed: 1.10, ease: depart, motion: ({ radialX, radialY }) => ({
        position: [[0, ...still], [1, -.56 * radialX, -.56 * radialY]], scale: [[0, ...full], [.35, 1.06, 1.06], [1, .57, .57]] }) },
      { name: "Serong", order: "right", speed: .87, motion: () => ({
        position: [[0, ...still], [.49, .16, -.33], [1, .87, -.5]], opacity: [[0, 1], [.53, .92], [1, 0]] }) },
      { name: "Surut", order: "top", speed: 1.28, stagger: .46, motion: ({ rank }) => ({
        scale: [[0, ...full], [.57, .91, .96], [1, .78, .91]], position: [[0, ...still], [1, -.54 - .24 * rank, .24]], opacity: [[0, 1], [.42, .8], [1, 0]] }) }
    ],
    accent: [
      { name: "Sinkron", order: "stack", speed: .91, stagger: 0, motion: () => ({
        scale: [[0, ...full], [.23, 1.095, .94], [.47, .96, 1.065], [1, ...full]] }) },
      { name: "Ganda", order: "right", speed: 1.28, repeat: 2, motion: ({ alternate }) => ({
        position: [[0, ...still], [.19, .26 * alternate, -.18], [.43, ...still], [.66, -.17 * alternate, -.11], [1, ...still]] }) },
      { name: "Radial", order: "inner", speed: 1.19, stagger: .54, motion: ({ radialX, radialY }) => ({
        position: [[0, ...still], [.32, .42 * radialX, .42 * radialY], [.68, -.12 * radialX, -.12 * radialY], [1, ...still]] }) },
      { name: "Senggol", order: "bottom", speed: .76, motion: ({ alternate }) => ({
        rotation: [[0, 0], [.28, alternate * 13], [.60, alternate * -6], [1, 0]], scale: [[0, ...full], [.3, .92, 1.07], [1, ...full]] }) }
    ],
    spatial: [
      { name: "Berlapis", order: "stack", speed: 1.17, stagger: .13, motion: layer => camera(layer, [[0, 1], [.55, 1 + .15 * layer.depth, .22 * layer.depth, -.29 * layer.depth], [1, 1 + .24 * layer.depth, .44 * layer.depth, -.42 * layer.depth]]) },
      { name: "Balik", order: "right", speed: .91, mirror: true, motion: () => ({
        position: [[0, ...still], [.47, -.19, .22], [1, -.34, .12]] }) },
      { name: "Lengkung", order: "diagonal", speed: 1.11, stagger: .21, motion: ({ side }) => ({
        position: [[0, ...still], [.45, side * .21, -.42], [1, side * .38, -.09]], rotation: [[0, 0], [.50, 7 * side], [1, 2 * side]] }) },
      { name: "Dekat", order: "inner", speed: .84, motion: layer => camera(layer, [[0, 1], [.62, 1.15, 0, -.16], [1, 1.09, 0, -.07]]) }
    ],
    loop: [
      { name: "Selang", order: "outer", speed: 1.14, stagger: .17, motion: ({ alternate }) => ({
        position: [[0, ...still], [.27, -.21 * alternate, -.15], [.74, .21 * alternate, .15], [1, ...still]] }) },
      { name: "Cepat", order: "diagonal", speed: .72, motion: ({ alternate }) => ({
        rotation: [[0, 0], [.26, alternate * 6], [.60, -alternate * 4], [1, 0]], scale: [[0, ...full], [.28, 1.055, 1.055], [1, ...full]] }) },
      { name: "Lintas", order: "bottom", speed: .93, mirror: true, motion: () => ({
        position: [[0, ...still], [.29, -.26, .18], [.72, .26, -.18], [1, ...still]] }) },
      { name: "Lembut", order: "inner", speed: 1.29, gain: .64, motion: ({ rank }) => ({
        scale: [[0, ...full], [.4 + .15 * rank, 1.035, 1.035], [1, ...full]], opacity: [[0, 1], [.55, .91], [1, 1]] }) }
    ]
  };

  const defaults = { position: still, scale: full, rotation: [0], opacity: [1] };

  function samplePath(points, time) {
    if (time <= points[0][0]) return points[0].slice(1);
    if (time >= points.at(-1)[0]) return points.at(-1).slice(1);
    const index = points.findIndex(point => point[0] > time);
    const [from, ...a] = points[index - 1];
    const [to, ...b] = points[index];
    return a.map((value, channel) => value + (b[channel] - value) * (time - from) / (to - from));
  }

  /** @param {MotionPaths} motion @param {MotionPaths} accent @returns {MotionPaths} */
  function combineMotion(motion, accent, variant) {
    const paths = {};
    for (const prop of new Set([...Object.keys(motion), ...Object.keys(accent)])) {
      const neutral = defaults[prop];
      const base = motion[prop] || [[0, ...neutral]];
      const added = accent[prop] || [[0, ...neutral]];
      const copies = variant.repeat || 1;
      const fractions = new Set(added.map(([t]) => t));
      for (let copy = 0; copy < copies; copy++) {
        for (const [t] of base) fractions.add((copy + t) / copies);
      }
      const times = [...fractions].sort((a, b) => a - b).filter((t, index, list) =>
        index === 0 || t - list[index - 1] > 1e-9);
      paths[prop] = times.map(t => {
        const phase = t === 1 ? 1 : t * copies % 1;
        const baseValue = samplePath(base, phase);
        const accentValue = samplePath(added, t);
        const mirror = variant.mirror && (prop === "rotation" || prop === "position") ? -1 : 1;
        const gain = variant.gain ?? 1;
        return [t, ...baseValue.map((value, channel) => {
          const delta = (value - neutral[channel]) * gain * mirror;
          return prop === "scale" || prop === "opacity" ? (neutral[channel] + delta) * accentValue[channel] : delta + accentValue[channel];
        })];
      });
    }
    return paths;
  }

  const groups = baseGroups.map(group => ({ ...group, styles: [
    ...group.styles,
    ...variations[group.id].flatMap(variant => group.styles.map(preset => ({
      ...preset, id: `${preset.id}-${variant.name.toLowerCase()}`, name: `${preset.name} ${variant.name}`,
      order: variant.order, seconds: preset.seconds * variant.speed,
      ease: variant.ease ?? preset.ease, stagger: variant.stagger ?? preset.stagger, loopStagger: variant.stagger,
      motion: layer => combineMotion(preset.motion(layer), variant.motion(layer), variant)
    })))
  ] }));
  const catalog = new Map(groups.flatMap(group => group.styles.map(preset => [preset.id, { group, preset }])));

  /** @typedef {{t: number, v: number[], ease: number[]}} Key */
  /** @typedef {{id: string, name: string, visible: boolean, values: Record<string, number[]>, keys: Record<string, Key[]>}} Layer */
  /** @typedef {{x: number, y: number, width: number, height: number}} Bounds */
  /** @typedef {{fps: number, duration: number, box: number[], layers: Layer[]}} Project */
  /** @typedef {{eases: Record<string, number[]>, evaluate: (layer: Layer, prop: string, time: number) => number[]}} Engine */
  /** @typedef {{duration?: number, gap?: number}} TimingSettings */

  /** @param {Project} project @param {Map<string, Bounds>} bounds @param {Engine} engine */
  function foreground(project, bounds, engine, time) {
    const [x, y, w, h] = project.box;
    const stack = project.layers.flatMap((layer, index) => {
      const box = bounds.get(layer.id);
      if (!layer.visible || !box || (box.width <= 0 && box.height <= 0)) return [];
      const [offsetX, offsetY] = engine.evaluate(layer, "position", time);
      const dx = (box.x + box.width / 2 + offsetX - x) / w - .5;
      const dy = (box.y + box.height / 2 + offsetY - y) / h - .5;
      const coversPage = box.x <= x + w * .05 && box.x + box.width >= x + w * .95 &&
        box.y <= y + h * .05 && box.y + box.height >= y + h * .95;
      return [{ layer, index, dx, dy, coversPage }];
    });
    const movable = stack.filter((item, index) => !item.coversPage ||
      (index !== 0 && !/\b(?:background|backdrop|backplate|latar|bg|color fill)\b/i.test(item.layer.name)));
    return movable.length ? movable : stack;
  }

  const distance = ({ dx, dy }) => Math.hypot(dx, dy);
  const order = {
    top: (a, b) => a.dy - b.dy, bottom: (a, b) => b.dy - a.dy,
    left: (a, b) => a.dx - b.dx, right: (a, b) => b.dx - a.dx,
    diagonal: (a, b) => a.dx + a.dy - b.dx - b.dy,
    inner: (a, b) => distance(a) - distance(b), outer: (a, b) => distance(b) - distance(a),
    stack: (a, b) => a.index - b.index
  };

  /** @param {string} prop @param {number[]} value @returns {number[]} */
  function clampTrackValue(prop, value) {
    if (prop === "opacity") return [Math.min(100, Math.max(0, value[0]))];
    if (prop === "scale") return value.map(v => Math.max(0, v));
    return value;
  }

  /** @param {number[][]} points @param {boolean} [looped] @returns {Key[]} */
  function timePath(points, begin, end, first, last, fps, cycles, ease, smoothEase, looped = false) {
    const keys = new Map();
    const put = (frame, value, segEase = ease) => keys.set(frame, { t: frame / fps, v: value, ease: segEase });
    if (begin < first) put(begin, points[0].slice(1), [0, 0, 1, 1]);
    for (let cycle = 0; cycle < cycles; cycle++) {
      const from = first + Math.round((last - first) * cycle / cycles);
      const to = first + Math.round((last - first) * (cycle + 1) / cycles);
      const frames = to - from;
      const samples = points.length <= frames + 1 ? points : Array.from({ length: frames + 1 }, (_, index) => {
        const fraction = index / frames;
        return [fraction, ...samplePath(points, fraction)];
      });
      // Multi-segment motions (bounce, orbit, pop, loops) stutter if a steep ease-out/in
      // is applied to every intermediate segment. Use smooth linear/in-out easing internally.
      const multi = samples.length > 2;
      let frame = from - 1;
      for (const [index, [fraction, ...value]] of samples.entries()) {
        const ideal = from + Math.round(frames * fraction);
        frame = Math.max(frame + 1, Math.min(to - (samples.length - index - 1), ideal));
        const isLast = index === samples.length - 1;
        const segEase = !multi || isLast ? ease : looped ? [0, 0, 1, 1] : smoothEase;
        put(frame, value, segEase);
      }
    }
    if (end > last || !keys.has(end)) put(end, points.at(-1).slice(1), [0, 0, 1, 1]);
    return [...keys.values()];
  }

  /** @param {Layer} layer @param {Key[]} motion @param {Engine} engine @returns {Key[]} */
  function mergeTrack(layer, prop, motion, width, height, engine) {
    const first = motion[0].t;
    const last = motion.at(-1).t;
    const existing = layer.keys[prop] || [];
    const motionLayer = { ...layer, keys: { [prop]: motion } };
    const epsilon = .000001;
    const result = [];
    /** @param {number} t @param {number[]} offset @param {number[]} ease @param {number[]} base */
    function push(t, offset, ease, base) {
      const [x, y = 0] = offset;
      let v;
      switch (prop) {
        case "position": v = [base[0] + x * width * .12, base[1] + y * height * .12]; break;
        case "scale": v = [base[0] * x, base[1] * y]; break;
        case "rotation": v = [base[0] + x]; break;
        case "opacity": v = [base[0] * x]; break;
        default: v = [...base]; break;
      }
      result.push({ t, v: clampTrackValue(prop, v), ease: [...ease] });
    }
    let index = 0;
    while (index < existing.length && existing[index].t < first - epsilon) result.push(existing[index++]);
    for (const point of motion) {
      while (index < existing.length && existing[index].t < point.t - epsilon) {
        const key = existing[index++];
        if (key.t > first + epsilon && key.t < last - epsilon) push(key.t, engine.evaluate(motionLayer, prop, key.t), key.ease, key.v);
      }
      while (index < existing.length && existing[index].t <= point.t + epsilon) index++;
      push(point.t, point.v, point.ease, engine.evaluate(layer, prop, point.t));
    }
    return result.concat(existing.slice(index));
  }

  /** @param {Style} preset @param {TimingSettings} settings */
  function schedule(preset, ambient, layerCount, lastFrame, fps, settings) {
    const intervals = layerCount - 1;
    const defaultSpan = ambient ? lastFrame : Math.min(lastFrame, Math.round(preset.seconds * fps));
    const ratio = ambient ? preset.loopStagger ?? 0 : preset.stagger;
    const defaultStagger = intervals ? Math.min(defaultSpan - 1, Math.round(defaultSpan * ratio)) : 0;
    const defaultDuration = defaultSpan - defaultStagger;
    const defaultGap = intervals ? defaultStagger / intervals / fps : 0;
    const requestedDuration = Number.isFinite(settings.duration) ? Math.max(1, Math.round(settings.duration * fps)) : defaultDuration;
    const requestedStagger = Number.isFinite(settings.gap) ? Math.max(0, Math.round(settings.gap * fps * intervals)) : defaultStagger;
    const motionFrames = Math.min(lastFrame, requestedDuration);
    const stagger = Math.min(lastFrame - motionFrames, requestedStagger);
    const timing = {
      defaults: { duration: defaultDuration / fps, gap: defaultGap },
      duration: motionFrames / fps, gap: intervals ? stagger / intervals / fps : 0,
      total: (motionFrames + stagger) / fps,
      limited: requestedDuration !== motionFrames || requestedStagger !== stagger
    };
    return { motionFrames, stagger, timing };
  }

  /** @param {Project} project @param {string} id @param {Map<string, Bounds>} bounds @param {Engine} engine */
  function prepare(project, id, bounds, engine) {
    const item = catalog.get(id);
    if (!item) return null;
    const { group, preset } = item;
    const { duration, fps } = project;
    const [, , width, height] = project.box;
    const lastFrame = Math.round(duration * fps);
    const ambient = group.id === "loop";
    const outro = group.id === "outro";
    const eligible = foreground(project, bounds, engine, outro ? duration : 0).sort(order[preset.order]);
    if (!eligible.length) return null;
    const ease = engine.eases[preset.ease];
    const smoothEase = engine.eases.Halus;
    const maxDepth = Math.max(1, project.layers.length - 1);
    const motions = eligible.map((target, index) => {
      const { layer, dx, dy } = target;
      const rank = index / Math.max(eligible.length - 1, 1);
      const alternate = index % 2 ? 1 : -1;
      const radial = distance(target);
      const radialX = radial > .03 ? dx / radial : alternate;
      const radialY = radial > .03 ? dy / radial : 0;
      const side = Math.abs(dx) < .03 ? alternate : Math.sign(dx);
      const paths = Object.entries(preset.motion({ rank, alternate, dx, dy, radialX, radialY, side, depth: target.index / maxDepth }));
      return { layer, rank, paths };
    });
    /** @param {TimingSettings} [settings] */
    return (settings = {}) => {
      const { motionFrames, stagger, timing } = schedule(preset, ambient, motions.length, lastFrame, fps, settings);
      const span = motionFrames + stagger;
      const begin = outro ? lastFrame - span : 0;
      const end = begin + span;
      const cycles = ambient ? Math.min(8, motionFrames, Math.max(1, Math.round(timing.duration / preset.seconds))) : 1;
      const layers = new Map();
      const affected = new Map();
      for (const { layer, rank, paths } of motions) {
        const start = begin + Math.round(rank * stagger);
        const finish = start + motionFrames;
        const keys = { ...layer.keys };
        for (const [prop, points] of paths) {
          const path = timePath(points, begin, end, start, finish, fps, cycles, ease, smoothEase, ambient && preset.ease === "Linear");
          if (end === lastFrame && path.at(-1).t > duration) path.at(-1).t = duration;
          keys[prop] = mergeTrack(layer, prop, path, width, height, engine);
        }
        layers.set(layer.id, { ...layer, keys });
        affected.set(layer.id, paths[0][0]);
      }
      return { id, name: preset.name, layers, affected, timing,
        start: Math.max(0, begin / fps - .12), end: Math.min(duration, end / fps + .35) };
    };
  }

  /** @param {Project} project @param {string} id @param {Map<string, Bounds>} bounds @param {Engine} engine @param {TimingSettings} [settings] */
  function plan(project, id, bounds, engine, settings) {
    return prepare(project, id, bounds, engine)?.(settings) ?? null;
  }

  const api = { groups, plan, prepare };
  if (typeof module === "object" && module.exports) module.exports = api;
  else globalThis.ErAutoAnimate = api;
})();
