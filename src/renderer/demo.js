"use strict";

Motion.demo = function () {
  const art = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 960 540">',
    '<defs>',
    '<linearGradient id="bg" x2="1" y2="1"><stop stop-color="#120f24"/><stop offset=".6" stop-color="#241641"/><stop offset="1" stop-color="#39204f"/></linearGradient>',
    '<radialGradient id="aura"><stop stop-color="#a542e8" stop-opacity=".58"/><stop offset="1" stop-color="#6f31a8" stop-opacity="0"/></radialGradient>',
    '<linearGradient id="torus1" x1="0" x2="1" y1="1" y2=".1"><stop stop-color="#4b2eab"/><stop offset=".23" stop-color="#a35cf6"/><stop offset=".5" stop-color="#f3adff"/><stop offset=".75" stop-color="#ff70aa"/><stop offset="1" stop-color="#f8b883"/></linearGradient>',
    '<linearGradient id="torus2" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#37267b"/><stop offset=".42" stop-color="#7d3dcc"/><stop offset=".74" stop-color="#e04f99"/><stop offset="1" stop-color="#ff9f9b"/></linearGradient>',
    '<linearGradient id="shine" x2=".9" y2=".8"><stop stop-color="#fff0ff" stop-opacity=".14"/><stop offset=".44" stop-color="#ffe7ff" stop-opacity=".8"/><stop offset="1" stop-color="#ffdaf2" stop-opacity=".06"/></linearGradient>',
    '<pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#e2bdff" stroke-opacity=".11"/></pattern>',
    '<filter id="haze" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="18"/></filter>',
    '</defs>',
    '<g id="Backdrop"><rect width="960" height="540" fill="url(#bg)"/><ellipse cx="704" cy="272" rx="350" ry="270" fill="url(#aura)"/></g>',
    '<g id="Grid"><rect x="28" y="28" width="904" height="484" fill="url(#grid)" stroke="#d7b3ff" stroke-opacity=".17"/><path d="M28 49V28h21m862 0h21v21m0 442v21h-21m-862 0H28v-21" fill="none" stroke="#e6bcff" stroke-opacity=".65" stroke-width="1.5"/></g>',
    '<g id="Orbit_x0020_Streaks" fill="none"><ellipse cx="689" cy="270" rx="244" ry="76" transform="rotate(-33 689 270)" stroke="#dea4ff" stroke-opacity=".68" stroke-width="1.2"/><ellipse cx="689" cy="270" rx="272" ry="100" transform="rotate(21 689 270)" stroke="#e189f9" stroke-opacity=".37" stroke-dasharray="4 6"/><circle cx="868" cy="128" r="4" fill="#d9ff8e"/><circle cx="517" cy="385" r="3.5" fill="#f7b4fb"/></g>',
    '<g id="Torus_x0020_Ribbon" transform="rotate(-36 676 272)">',
    '<ellipse cx="670" cy="298" rx="151" ry="83" fill="none" stroke="#090416" stroke-width="75" opacity=".64" filter="url(#haze)"/>',
    '<path d="M 471,272 a205,118 0 1,0 410,0 a205,118 0 1,0 -410,0 M 543,272 a133,57 0 1,0 266,0 a133,57 0 1,0 -266,0" transform="translate(0 22)" fill="url(#torus2)" fill-rule="evenodd"/>',
    '<path d="M 471,272 a205,118 0 1,0 410,0 a205,118 0 1,0 -410,0 M 543,272 a133,57 0 1,0 266,0 a133,57 0 1,0 -266,0" fill="url(#torus1)" fill-rule="evenodd"/>',
    '<ellipse cx="676" cy="268" rx="198" ry="113" fill="none" stroke="url(#shine)" stroke-width="2"/>',
    '<ellipse cx="676" cy="273" rx="136" ry="59" fill="none" stroke="url(#shine)" stroke-width="2"/>',
    '<path d="M481 250c18-68 137-108 244-86m-129 169c75 25 159 10 198-31" fill="none" stroke="url(#shine)" stroke-width="13" stroke-linecap="round" opacity=".44" filter="url(#haze)"/>',
    '</g>',
    '<g id="Orbit_x0020_Title"><path d="M66 167h18m-9-9v18" stroke="#d9ff8e" stroke-width="1.6"/><text x="97" y="171" fill="#dbffaa" font-family="Consolas,monospace" font-size="12" letter-spacing="4">MOTION STUDY</text><text x="61" y="293" fill="#fff3ff" font-family="Segoe UI,Arial,sans-serif" font-size="125" font-weight="900" letter-spacing="-10">ORBIT</text><text x="68" y="338" fill="#eea4f3" font-family="Consolas,monospace" font-size="29" letter-spacing="8">IN MOTION</text><path d="M68 367h151" stroke="#edafff" stroke-opacity=".65"/></g>',
    '<g id="Detail" fill="#e9c9f5" font-family="Consolas,monospace" font-size="10" letter-spacing="2"><text x="49" y="55">ERMOTION / 01</text><text x="910" y="55" text-anchor="end">VECTOR STUDY</text><text x="49" y="490">FIG. 01 — ORBITAL FORM</text><text x="910" y="490" text-anchor="end">1920 × 1080</text><path d="M821 389v28m-14-14h28m-22-8 16 16m0-16-16 16" fill="none" stroke="#f5cbff" stroke-opacity=".8"/></g>',
    '</svg>'
  ].join("");
  const project = Motion.importSvg(art, "Orbit / Motion Study");
  const [bg, grid, streaks, ring, title, detail] = project.layers;
  [bg.color, grid.color, streaks.color, ring.color, title.color, detail.color] =
    ["#8091b0", "#87838e", "#a89af4", "#ef8fca", "#cff584", "#f9b67b"];
  const key = (t, v) => ({ t, v, ease: [...Motion.eases.Halus] });
  ring.keys.position = [key(0, [0, 0]), key(1.5, [-22, 14]), key(3.8, [12, -18]), key(6, [0, 0])];
  ring.keys.rotation = [key(0, [0]), key(1.5, [-9]), key(3.8, [15]), key(6, [0])];
  ring.keys.scale = [key(0, [100, 100]), key(1.5, [104, 104]), key(3.8, [94, 94]), key(6, [100, 100])];
  title.keys.position = [key(0, [0, 0]), key(1.1, [9, 0]), key(4.4, [-6, 0]), key(6, [0, 0])];
  streaks.keys.rotation = [key(0, [0]), key(2.8, [28]), key(6, [0])];
  streaks.keys.opacity = [key(0, [100]), key(3.5, [52]), key(6, [100])];
  return project;
};
