// =====================================
// CHRISTMAS WISH TREE (2D, v3)
// =====================================

const addButton = document.getElementById("addWishButton");
const modal = document.getElementById("wishModal");
const closeButton = document.getElementById("closeModal");
const wishForm = document.getElementById("wishForm");
const tree = document.getElementById("ornaments");
const wishCount = document.getElementById("wishCount");
const statusBox = document.getElementById("status");
const formStatus = document.getElementById("formStatus");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVG_NS = "http://www.w3.org/2000/svg";
const ORNAMENTS = ["ball_red", "ball_blue", "ball_gold", "star", "bell", "snowflake", "gift", "candy"];

// Wishes become readable on this date (the database enforces it; this is only the on-page note)
// Set to false if you want a plain tree with no built-in fairy lights
const TREE_LIGHTS = true;

const REVEAL_DATE = new Date("2026-12-25T00:00:00+03:30");

// Safe check: stays false if supabase.js or the Supabase library failed to load
function db() {
  try { return typeof supabaseClient !== "undefined" ? supabaseClient : null; }
  catch (e) { return null; }
}

// =====================================
// DRAW THE TREE
// =====================================

function svgEl(name, attrs, parent) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  parent.appendChild(el);
  return el;
}

function buildTree() {
  const root = document.getElementById("treeIllustration");
  if (!root) return;
  root.replaceChildren();
  const defs = svgEl("defs", {}, root);
  const el = (n, a, p) => svgEl(n, a, p || root);

  // ---------- helpers ----------
  let seed = 20261225;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rr = (a, b) => a + (b - a) * rand();
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  const lighten = (c, t) => mix(c, [255, 255, 255], t);
  const darken = (c, t) => mix(c, [0, 0, 0], t);
  const grad = (id, stops, attrs, kind) => {
    const g = el(kind || "linearGradient", Object.assign({ id }, attrs || {}), defs);
    stops.forEach(([o, c, op]) => el("stop", Object.assign({ offset: o, "stop-color": c }, op === undefined ? {} : { "stop-opacity": op }), g));
  };
  const blur = (id, sd) => {
    const f = el("filter", { id, x: -80, y: -80, width: 480, height: 600, filterUnits: "userSpaceOnUse" }, defs);
    el("feGaussianBlur", { stdDeviation: sd }, f);
  };
  blur("b05", .5); blur("b1", 1.1); blur("b2", 2.4); blur("b4", 4.5); blur("b8", 8);

  const grain = el("filter", { id: "grain", x: -80, y: -80, width: 480, height: 600, filterUnits: "userSpaceOnUse" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: ".9", numOctaves: "2", seed: "11", result: "n" }, grain);
  el("feColorMatrix", { in: "n", type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.8 0 0 0 -1.25" }, grain);

  const CX = 160;

  // =====================================================
  // 1. SNOWY GROUND
  // =====================================================
  grad("snowG", [[0, "#fbfeff"], [.35, "#e3f0f7"], [1, "#a9c4d6"]], { x1: 0, y1: 0, x2: 0, y2: 1 });
  const mound = "M-50 440 L-50 412 Q20 384 100 390 Q160 395 220 390 Q300 384 370 412 L370 440Z";
  const clipM = el("clipPath", { id: "clipMound" }, defs); el("path", { d: mound }, clipM);
  grad("fadeV", [[0, "#fff", 1], [.55, "#fff", 1], [1, "#fff", 0]], { gradientUnits: "userSpaceOnUse", x1: 0, y1: 403, x2: 0, y2: 436 });
  grad("fadeH", [[0, "#fff", 0], [.16, "#fff", 1], [.84, "#fff", 1], [1, "#fff", 0]], { gradientUnits: "userSpaceOnUse", x1: -40, y1: 0, x2: 360, y2: 0 });
  const maskV = el("mask", { id: "maskV", maskUnits: "userSpaceOnUse", x: -80, y: 340, width: 480, height: 140 }, defs);
  el("rect", { x: -80, y: 340, width: 480, height: 140, fill: "url(#fadeV)" }, maskV);
  const maskH = el("mask", { id: "maskH", maskUnits: "userSpaceOnUse", x: -80, y: 340, width: 480, height: 140 }, defs);
  el("rect", { x: -80, y: 340, width: 480, height: 140, fill: "url(#fadeH)" }, maskH);
  const groundOuter = el("g", { mask: "url(#maskH)" });
  const groundG = el("g", { mask: "url(#maskV)" }, groundOuter);
  el("ellipse", { cx: 160, cy: 408, rx: 200, ry: 30, fill: "#04121c", opacity: ".28", filter: "url(#b8)" }, groundG);
  el("path", { d: mound, fill: "url(#snowG)" }, groundG);
  const mg = el("g", { "clip-path": "url(#clipMound)" }, groundG);
  el("rect", { x: -60, y: 370, width: 440, height: 90, fill: "#fff", opacity: ".5", filter: "url(#grain)" }, mg);
  el("ellipse", { cx: 160, cy: 402, rx: 135, ry: 24, fill: "#274a68", opacity: ".38", filter: "url(#b8)" }, mg);   // cool shadow around the base
  el("path", { d: "M-50 428 Q40 408 120 420 Q200 432 280 418 Q330 410 370 418 L370 450 L-50 450Z", fill: "#8eaec4", opacity: ".35" }, mg);
  el("path", { d: "M-50 428 Q40 408 120 420 Q200 432 280 418 Q330 410 370 418", fill: "none", stroke: "#fff", "stroke-width": "2.6", opacity: ".9", filter: "url(#b05)" }, mg);
  el("path", { d: "M-50 412 Q20 384 100 390 Q160 395 220 390 Q300 384 370 412", fill: "none", stroke: "#fff", "stroke-width": "3", opacity: ".95", filter: "url(#b05)" }, mg);
  for (let i = 0; i < 26; i++) {
    const x = rr(-20, 340), y = rr(398, 436);
    el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: rr(.6, 1.5).toFixed(2), fill: "#fff", opacity: rr(.5, .95).toFixed(2) }, mg);
  }

  // =====================================================
  // 2. RED TREE SKIRT (soft felt, folds, white fur trim)
  // =====================================================
  const SK = { cx: 160, cy: 397, rx: 108, ry: 20 };
  grad("skirtG", [[0, "#7d1020"], [.5, "#b81e33"], [1, "#d93a50"]], { cx: ".42", cy: ".38", r: ".72" }, "radialGradient");
  el("ellipse", { cx: SK.cx, cy: SK.cy + 5, rx: SK.rx + 6, ry: SK.ry + 3, fill: "#06131c", opacity: ".5", filter: "url(#b4)" });
  el("ellipse", { cx: SK.cx, cy: SK.cy, rx: SK.rx, ry: SK.ry, fill: "url(#skirtG)" });
  const fold = el("g", {});
  for (let a = 0; a < 360; a += 11) {
    const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    const dark = (a / 11) % 2 === 0;
    el("path", { d: `M${SK.cx + c * 22} ${SK.cy + s * 4.2} Q${SK.cx + c * SK.rx * .6} ${SK.cy + s * SK.ry * .62 + (dark ? 1.5 : -1.5)} ${SK.cx + c * SK.rx * .98} ${SK.cy + s * SK.ry * .98}`,
      fill: "none", stroke: dark ? "#3a0510" : "#ff8d9a", "stroke-opacity": dark ? ".3" : ".16", "stroke-width": dark ? "2.4" : "1.6", "stroke-linecap": "round" }, fold);
  }
  // gold stitching ring
  el("ellipse", { cx: SK.cx, cy: SK.cy, rx: SK.rx * .8, ry: SK.ry * .8, fill: "none", stroke: "#f2d48a", "stroke-opacity": ".7", "stroke-width": "1", "stroke-dasharray": "1.5 4.5", "stroke-linecap": "round" });
  // dark opening where the trunk goes
  el("ellipse", { cx: SK.cx, cy: SK.cy - 4, rx: 25, ry: 5.4, fill: "#2a0510" });
  // fur trim
  for (let pass = 0; pass < 2; pass++) {
    for (let a = 0; a < 360; a += 4.2) {
      const r = (a + pass * 2) * Math.PI / 180;
      const rad = pass ? 3.4 + rand() * 1.4 : 4.4 + rand() * 1.6;
      const px = SK.cx + Math.cos(r) * (SK.rx + (pass ? 0 : 1.2));
      const py = SK.cy + Math.sin(r) * (SK.ry + (pass ? 0 : .6)) + (pass ? 1 : 0);
      el("circle", { cx: px.toFixed(1), cy: py.toFixed(1), r: rad.toFixed(1), fill: pass ? "#cddde8" : "#ffffff" }, root);
    }
  }
  for (let a = 0; a < 360; a += 9) {
    const r = a * Math.PI / 180;
    el("circle", { cx: (SK.cx + Math.cos(r) * SK.rx).toFixed(1), cy: (SK.cy + Math.sin(r) * SK.ry - 1).toFixed(1), r: "1.4", fill: "#eef6fb", opacity: ".9" });
  }

  // =====================================================
  // 3. TRUNK
  // =====================================================
  grad("trunkG", [[0, "#2b1a11"], [.32, "#7b5236"], [.62, "#5a3a26"], [1, "#25160f"]], { x1: 0, y1: 0, x2: 1, y2: 0 });
  el("path", { d: "M147 318 L173 318 L177 393 Q160 400 143 393Z", fill: "url(#trunkG)" });
  for (let i = 0; i < 6; i++) {
    const x = 149 + i * 4.8 + rr(-1, 1);
    el("path", { d: `M${x} 330 q${rr(-1.4, 1.4)} 18 ${rr(-1, 1)} 36 t${rr(-1.5, 1.5)} 28`, fill: "none", stroke: "#1b0f09", "stroke-opacity": ".35", "stroke-width": "1.1", "stroke-linecap": "round" });
  }

  // =====================================================
  // 4. FOLIAGE: real fir boughs, built row by row
  // =====================================================
  grad("lightLR", [[0, "#a8ff8c", .2], [.42, "#a8ff8c", 0], [.68, "#00140a", .2], [1, "#00140a", .52]], { gradientUnits: "userSpaceOnUse", x1: 15, y1: 0, x2: 305, y2: 0 });
  grad("lightTB", [[0, "#00140a", .3], [.4, "#00140a", 0], [1, "#fff", .06]], { x1: 0, y1: 0, x2: 0, y2: 1 });

  const TIERS = [
    { top: 28, bottom: 118, w: 52 },
    { top: 74, bottom: 178, w: 83 },
    { top: 124, bottom: 238, w: 109 },
    { top: 174, bottom: 295, w: 131 },
    { top: 224, bottom: 347, w: 152 }
  ];
  let bid = 0;
  const gradPool = {};
  const q = (p0, p1, p2, t) => [
    (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
    (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
  ];

  for (let i = TIERS.length - 1; i >= 0; i--) {
    const t = TIERS[i], h = t.bottom - t.top;
    const g = el("g", {});
    const clip = el("clipPath", { id: "ct" + i }, defs);
    const core = `M${CX} ${t.top + 6} L${CX - t.w * .8} ${t.bottom - 12} L${CX + t.w * .8} ${t.bottom - 12}Z`;
    el("path", { d: core, fill: "#0b3524" }, g);
    el("path", { d: core }, clip);
    const snow = [];

    const bough = (s, y, len, droop, thick, off) => {
      const Rx = CX + s * (off === undefined ? rr(0, 4) : off), Ry = y;
      const T = [CX + s * len, y + droop];
      const Ct = [CX + s * len * .52, y - thick * .8 - rr(0, 3)];
      const Cb = [CX + s * len * .5, y + thick * .7 + droop * .3];
      const R1 = [Rx, Ry - thick * .22], R2 = [Rx, Ry + thick * .28];
      const d = `M${R1[0].toFixed(1)} ${R1[1].toFixed(1)} Q${Ct[0].toFixed(1)} ${Ct[1].toFixed(1)} ${T[0].toFixed(1)} ${T[1].toFixed(1)} Q${Cb[0].toFixed(1)} ${Cb[1].toFixed(1)} ${R2[0].toFixed(1)} ${R2[1].toFixed(1)}Z`;
      el("path", { d }, clip);

      const depth = Math.min(1, Math.max(0, (y - 35) / 315));
      let base = mix([70, 188, 96], [20, 104, 52], depth);
      if (s < 0) base = lighten(base, .07);
      const j = rr(-9, 9);
      base = base.map(v => Math.max(0, Math.min(255, Math.round(v + j))));
      base = base.map(v => Math.round(v / 6) * 6);
      const gkey = base.join("-");
      let gid = gradPool[gkey];
      if (!gid) {
        gid = gradPool[gkey] = "bg" + (bid++);
        grad(gid, [[0, rgb(darken(base, .04))], [.55, rgb(darken(base, .22))], [1, rgb(darken(base, .5))]], { x1: 0, y1: 0, x2: 0, y2: 1 });
      }
      el("path", { d, fill: `url(#${gid})`, stroke: "none" }, g);

      // Fir sprig: a central twig with needles fanning out in a V toward the tip
      const M0 = [Rx, Ry], Mc = [CX + s * len * .52, y - 1];
      const spine = tt => q(M0, Mc, T, tt);
      const tangent = tt => {
        const dx = 2 * (1 - tt) * (Mc[0] - M0[0]) + 2 * tt * (T[0] - Mc[0]);
        const dy = 2 * (1 - tt) * (Mc[1] - M0[1]) + 2 * tt * (T[1] - Mc[1]);
        const l = Math.hypot(dx, dy) || 1;
        return [dx / l, dy / l];
      };
      const rot = (v, deg) => {
        const r = deg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
        return [v[0] * c - v[1] * sn, v[0] * sn + v[1] * c];
      };
      const nSteps = Math.max(12, Math.round(len / 1.5));
      let nLight = "", nMid = "", nDark = "";
      for (let k = 0; k < nSteps; k++) {
        const tt = (k + rand() * .9 + .05) / nSteps;
        const p = spine(tt), tg = tangent(tt);
        const baseLen = thick * .5 * (1 - tt * .42);
        [-1, 1].forEach(side => {
          const up = side < 0;
          const ang = -s * side * (46 + rr(-16, 16));
          const v = rot(tg, ang);
          const ln = baseLen * rr(.6, 1.2);
          const x2 = (p[0] + v[0] * ln).toFixed(1), y2 = (p[1] + v[1] * ln).toFixed(1);
          const seg = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${x2} ${y2}`;
          const roll = rand();
          if (up) { if (roll < .55) nLight += seg; else nMid += seg; }
          else { if (roll < .55) nDark += seg; else nMid += seg; }
        });
      }
      const sw = { fill: "none", "stroke-linecap": "round", "stroke-width": ".95" };
      el("path", Object.assign({ d: nDark, stroke: rgb(darken(base, .45)), "stroke-opacity": ".9" }, sw), g);
      el("path", Object.assign({ d: nMid, stroke: rgb(base), "stroke-opacity": ".95" }, sw), g);
      el("path", Object.assign({ d: nLight, stroke: rgb(lighten(base, .24)), "stroke-opacity": ".85" }, sw), g);
      // the twig itself
      el("path", { d: `M${Rx.toFixed(1)} ${Ry.toFixed(1)} Q${Mc[0].toFixed(1)} ${Mc[1].toFixed(1)} ${T[0].toFixed(1)} ${T[1].toFixed(1)}`, fill: "none", stroke: "#3b2616", "stroke-opacity": ".3", "stroke-width": ".9" }, g);

      if (rand() < .16) {
        const t1 = .22 + rand() * .15;
        [t1, t1 + .14 + rand() * .1].forEach(tt => {
          const p = q(R1, Ct, T, tt);
          snow.push([p[0], p[1] + 1, 1.8 + rand() * 2.6, .7 + rand() * .5]);
        });
      }
    };

    const thick = 13 + t.w * .085;
    [.28, .42, .56, .7, .84, 1].forEach(f => {
      const y = t.top + h * f - 6, half = t.w * f;
      [-1, 1].forEach(s => {
        bough(s, y + rr(-2, 3), half * rr(.96, 1.06), rr(14, 22), thick, rr(-8, 6));
        bough(s, y - rr(3, 6), half * rr(.74, .86), rr(10, 16), thick * .95, rr(-10, 8));
        bough(s, y - rr(7, 11), half * rr(.5, .62), rr(8, 13), thick * .9, rr(-12, 8));
      });
      [-1, 1].forEach(s => bough(s, y + rr(2, 8), half * rr(.28, .46), rr(9, 14), thick * .85, rr(-14, 4)));
    });

    // lighting overlays, clipped to this tier
    const og = el("g", { "clip-path": `url(#ct${i})` }, g);
    el("rect", { x: 0, y: t.top - 6, width: 320, height: h + 30, fill: "url(#lightLR)" }, og);
    el("rect", { x: 0, y: t.top - 6, width: 320, height: h + 30, fill: "url(#lightTB)" }, og);
    if (i > 0) {
      const up = TIERS[i - 1];
      el("ellipse", { cx: CX, cy: up.bottom + 3, rx: up.w * 1.02, ry: 17, fill: "#010d07", opacity: ".62", filter: "url(#b4)" }, og);
    }
    const sg = el("g", { filter: "url(#b05)" }, g);
    snow.forEach(([x, y, rx, ry]) => el("ellipse", { cx: x.toFixed(1), cy: y.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1), fill: "#f7fcff", opacity: ".65" }, sg));
  }

  // =====================================================
  // 5. WARM FAIRY LIGHTS
  // =====================================================
  if (TREE_LIGHTS) {
    grad("bulbGlow", [[0, "#fff1b8", .95], [.35, "#ffd370", .38], [1, "#ffcf6a", 0]], {}, "radialGradient");
    TIERS.forEach((t, i) => {
      if (i === 0) return;
      const P0 = [CX - t.w * .7, t.bottom - 30], P2 = [CX + t.w * .7, t.bottom - 30], C = [CX, t.bottom + 2];
      el("path", { d: `M${P0[0]} ${P0[1]} Q${C[0]} ${C[1]} ${P2[0]} ${P2[1]}`, fill: "none", stroke: "#120b06", "stroke-opacity": ".55", "stroke-width": ".9" });
      const n = Math.round(t.w / 15) + 1;
      for (let k = 0; k < n; k++) {
        const p = q(P0, C, P2, (k + .5) / n);
        const gl = el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: "8.5", fill: "url(#bulbGlow)", class: "bulb" });
        gl.style.animationDelay = (-(i * .8 + k * .55)).toFixed(2) + "s";
        el("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: "1.5", fill: "#fff8d8" });
      }
    });
  }

  // =====================================================
  // 6. FACETED STAR TOPPER
  // =====================================================
  grad("starHalo", [[0, "#fff3c4", .95], [.38, "#ffd873", .34], [1, "#ffd873", 0]], {}, "radialGradient");
  el("circle", { cx: 160, cy: 21, r: 36, fill: "url(#starHalo)", class: "halo" });
  const sgp = el("g", { class: "star" });
  const SC = [160, 21], RO = 17.5, RI = 7.6, pts = [];
  for (let k = 0; k < 10; k++) {
    const a = (-90 + k * 36) * Math.PI / 180, r = k % 2 ? RI : RO;
    pts.push([SC[0] + Math.cos(a) * r, SC[1] + Math.sin(a) * r]);
  }
  for (let k = 0; k < 10; k += 2) {
    const o = pts[k], l = pts[(k + 9) % 10], r = pts[(k + 1) % 10];
    el("path", { d: `M${SC[0]} ${SC[1]} L${l[0].toFixed(1)} ${l[1].toFixed(1)} L${o[0].toFixed(1)} ${o[1].toFixed(1)}Z`, fill: "#ffeaa3" }, sgp);
    el("path", { d: `M${SC[0]} ${SC[1]} L${o[0].toFixed(1)} ${o[1].toFixed(1)} L${r[0].toFixed(1)} ${r[1].toFixed(1)}Z`, fill: "#e3a63a" }, sgp);
  }
  el("path", { d: "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z", fill: "none", stroke: "#fff6d2", "stroke-width": ".9", "stroke-linejoin": "round" }, sgp);

  // =====================================================
  // 7. GIFTS: proper 3/4-view boxes with ribbons and bows
  // =====================================================
  grad("frontShade", [[0, "#fff", .1], [1, "#000", .24]], { x1: 0, y1: 0, x2: 0, y2: 1 });
  grad("sideShade", [[0, "#000", .05], [1, "#000", .3]], { x1: 0, y1: 0, x2: 1, y2: 0 });
  const pat = (id, w, h, rot, fn) => {
    const p = el("pattern", { id, width: w, height: h, patternUnits: "userSpaceOnUse", patternTransform: `rotate(${rot})` }, defs);
    fn(p);
  };
  pat("pat-stripes", 7, 7, -45, p => el("rect", { x: 0, y: 0, width: 2.4, height: 7, fill: "#fff", opacity: ".3" }, p));
  pat("pat-dots", 7, 7, 0, p => el("circle", { cx: 3.5, cy: 3.5, r: 1.3, fill: "#fff", opacity: ".85" }, p));
  pat("pat-stars", 9, 9, 0, p => el("path", { d: "M4.5 1.1l.85 2.55 2.65.1-2.1 1.65.8 2.55-2.2-1.55-2.2 1.55.8-2.55-2.1-1.65 2.65-.1z", fill: "#ffe7a0", opacity: ".85" }, p));

  const giftBox = o => {
    const { x, y, w, h, dx, dy } = o;
    const g = el("g", {});
    el("ellipse", { cx: x + (w + dx) / 2 + 4, cy: y + h + 1.5, rx: (w + dx) * .62, ry: 4.6, fill: "#071622", opacity: ".55", filter: "url(#b2)" }, g);
    const side = `M${x + w} ${y} L${x + w + dx} ${y - dy} L${x + w + dx} ${y - dy + h} L${x + w} ${y + h}Z`;
    el("path", { d: side, fill: o.paper[2] }, g);
    if (o.pat) el("path", { d: side, fill: `url(#pat-${o.pat})`, opacity: ".55" }, g);
    el("path", { d: side, fill: "url(#sideShade)" }, g);
    el("rect", { x, y, width: w, height: h, fill: o.paper[1] }, g);
    if (o.pat) el("rect", { x, y, width: w, height: h, fill: `url(#pat-${o.pat})` }, g);
    el("rect", { x, y, width: w, height: h, fill: "url(#frontShade)" }, g);
    const topD = `M${x} ${y} L${x + dx} ${y - dy} L${x + w + dx} ${y - dy} L${x + w} ${y}Z`;
    el("path", { d: topD, fill: o.paper[0] }, g);
    if (o.pat) el("path", { d: topD, fill: `url(#pat-${o.pat})`, opacity: ".4" }, g);

    // ribbon running front -> back
    const rw = Math.max(4.5, Math.min(w, h) * .21), fx = x + w / 2 - rw / 2;
    el("rect", { x: fx, y, width: rw, height: h, fill: o.rib[1] }, g);
    el("rect", { x: fx, y, width: rw * .3, height: h, fill: o.rib[0], opacity: ".55" }, g);
    el("path", { d: `M${fx} ${y} L${fx + dx} ${y - dy} L${fx + rw + dx} ${y - dy} L${fx + rw} ${y}Z`, fill: o.rib[0] }, g);
    // ribbon running left -> right (top + right side)
    const rt = .2, tA = .5 - rt, tB = .5 + rt;
    el("path", { d: `M${x + dx * tA} ${y - dy * tA} L${x + w + dx * tA} ${y - dy * tA} L${x + w + dx * tB} ${y - dy * tB} L${x + dx * tB} ${y - dy * tB}Z`, fill: o.rib[0] }, g);
    el("path", { d: `M${x + w + dx * tA} ${y - dy * tA} L${x + w + dx * tB} ${y - dy * tB} L${x + w + dx * tB} ${y - dy * tB + h} L${x + w + dx * tA} ${y - dy * tA + h}Z`, fill: o.rib[2] }, g);
    // crisp edge highlights
    el("path", { d: `M${x} ${y} L${x + w} ${y} L${x + w + dx} ${y - dy}`, fill: "none", stroke: "#fff", "stroke-opacity": ".38", "stroke-width": ".8", "stroke-linejoin": "round" }, g);
    el("path", { d: `M${x + w} ${y} L${x + w} ${y + h}`, fill: "none", stroke: "#fff", "stroke-opacity": ".14", "stroke-width": ".8" }, g);

    // bow
    const bx = x + w / 2 + dx * .5, by = y - dy * .5, bw = Math.max(6, Math.min(w * .34, 12)), bh = bw * .82;
    const tail = m => `M${bx} ${by} Q${bx + m * bw * .35} ${by + bh * 1.1} ${bx + m * bw * 1.05} ${by + bh * 1.9} L${bx + m * bw * .55} ${by + bh * 1.75} Q${bx + m * bw * .12} ${by + bh * .95} ${bx} ${by}Z`;
    el("path", { d: tail(-1), fill: o.rib[2], stroke: o.rib[2], "stroke-width": ".3" }, g);
    el("path", { d: tail(1), fill: o.rib[1], stroke: o.rib[2], "stroke-width": ".3" }, g);
    const loop = (m, scale, fill, op) => el("path", {
      d: `M${bx} ${by} C${bx + m * bw * .4 * scale} ${by - bh * 1.7 * scale} ${bx + m * bw * 1.6 * scale} ${by - bh * 1.25 * scale} ${bx + m * bw * 1.25 * scale} ${by + bh * .1 * scale} C${bx + m * bw * .95 * scale} ${by + bh * .65 * scale} ${bx + m * bw * .3 * scale} ${by + bh * .3 * scale} ${bx} ${by}Z`,
      fill, opacity: op, stroke: o.rib[2], "stroke-width": scale === 1 ? ".5" : "0"
    }, g);
    loop(-1, 1, o.rib[1], 1); loop(1, 1, o.rib[1], 1);
    loop(-1, .55, o.rib[0], .55); loop(1, .55, o.rib[0], .55);
    el("ellipse", { cx: bx, cy: by, rx: bw * .34, ry: bh * .4, fill: o.rib[1], stroke: o.rib[2], "stroke-width": ".5" }, g);
    el("ellipse", { cx: bx - bw * .08, cy: by - bh * .1, rx: bw * .12, ry: bh * .12, fill: "#fff", opacity: ".5" }, g);
  };

  const GOLD = ["#fff2bd", "#eac45f", "#a87a24"], RED = ["#ff9aa0", "#d93645", "#8d1b29"],
    SILVER = ["#ffffff", "#d9e0e8", "#8d99a8"], GREENR = ["#a8ecc4", "#35a56e", "#1c6844"], WHITE = ["#ffffff", "#f1f1f1", "#b9bfc7"];
  giftBox({ x: 240, y: 362, w: 30, h: 44, dx: 10, dy: 8, paper: ["#c895d8", "#8f46b0", "#552a6e"], pat: "stars", rib: GOLD });
  giftBox({ x: 42, y: 368, w: 42, h: 36, dx: 14, dy: 10, paper: ["#5fbf93", "#2e8d68", "#1b5a42"], pat: "stripes", rib: RED });
  giftBox({ x: 204, y: 392, w: 34, h: 26, dx: 12, dy: 8, paper: ["#ff8088", "#d33345", "#8a1a2b"], pat: "dots", rib: GREENR });
  giftBox({ x: 90, y: 394, w: 30, h: 24, dx: 10, dy: 8, paper: ["#8db6ff", "#4372d4", "#264a99"], rib: SILVER });
  giftBox({ x: 276, y: 397, w: 22, h: 18, dx: 8, dy: 6, paper: ["#ffe9a8", "#e0b04a", "#a47628"], rib: RED });
  giftBox({ x: 64, y: 410, w: 20, h: 15, dx: 7, dy: 5, paper: ["#ffcadd", "#f07fab", "#b24f78"], pat: "dots", rib: WHITE });
}

buildTree();

// =====================================
// BACKGROUND SCENE: stars, glowing bokeh, pine forest, snowy hills
// =====================================

(function buildScene() {
  // Keep the background calm and uncluttered; no decorative star lights or bokeh.

  const forest = document.getElementById("forest");
  const pines = (y0, minH, maxH, fill, opacity, step) => {
    let d = "";
    for (let x = -40; x < 1240; x += step * (0.7 + Math.random() * 0.6)) {
      const h = minH + Math.random() * (maxH - minH), w = h * 0.45;
      d += `M${x.toFixed(0)} ${y0} L${(x + w * 0.5).toFixed(0)} ${(y0 - h).toFixed(0)} L${(x + w).toFixed(0)} ${y0} Z `;
      d += `M${(x + w * 0.1).toFixed(0)} ${(y0 - h * 0.35).toFixed(0)} L${(x + w * 0.5).toFixed(0)} ${(y0 - h * 0.85).toFixed(0)} L${(x + w * 0.9).toFixed(0)} ${(y0 - h * 0.35).toFixed(0)} Z `;
    }
    svgEl("path", { d, fill, opacity }, forest);
  };
  pines(300, 70, 150, "#0e4143", ".7", 24);
  pines(312, 55, 115, "#082c2d", ".95", 28);
  svgEl("path", { d: "M0 296 Q200 268 420 290 T840 284 T1200 278 L1200 320 L0 320 Z", fill: "#e9f4f1" }, forest);
  svgEl("path", { d: "M0 312 Q300 297 600 308 T1200 300 L1200 320 L0 320 Z", fill: "#cfe6e0" }, forest);
})();

// =====================================
// SNOW (canvas)
// =====================================

(function snow() {
  const canvas = document.getElementById("snow");
  const ctx = canvas.getContext("2d");
  let w, h;
  const flakes = Array.from({ length: 130 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.6, s: 0.25 + Math.random() * 0.9, p: Math.random() * 6.28
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    flakes.forEach(f => {
      ctx.globalAlpha = 0.35 + f.r * 0.18;
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, f.r, 0, 6.2832);
      ctx.fill();
      if (!reduceMotion) {
        f.y += (f.s * 0.0012) * (800 / h) + 0.0004 * f.r;
        f.p += 0.01;
        f.x += Math.sin(f.p) * 0.0004;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      }
    });
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", () => { resize(); if (reduceMotion) draw(); });
  resize();
  draw();
})();

// =====================================
// ORNAMENTS ON THE TREE
// =====================================

function renderWishes(wishes) {
  tree.innerHTML = "";

  const placed = [];

  wishes.forEach((wish, index) => {
    // Position depends only on the ornaments before it, so nothing jumps when new ones arrive.
    // Each ornament takes the first spot that isn't crowding the earlier ones.
    let x = 160, y = 200, bestGap = -1;
    for (let attempt = 0; attempt < 90; attempt++) {
      const s = index + attempt * 97;
      const cy = 92 + ((s * 0.61803) % 1) * 238;
      const half = (145 * (cy - 35)) / 305;
      const cx = 160 + (((s * 0.75488) % 1) - 0.5) * 2 * Math.max(12, half - 22);
      const gap = placed.reduce((m, p) => Math.min(m, Math.hypot(p[0] - cx, p[1] - cy)), Infinity);
      if (gap > bestGap) { bestGap = gap; x = cx; y = cy; }
      if (gap >= 34) break;
    }
    placed.push([x, y]);
    const kind = ORNAMENTS.includes(wish.ornament) ? wish.ornament : "star";

    const ornament = document.createElement("button");
    ornament.type = "button";
    ornament.className = "visitor-ornament";
    ornament.style.left = (x / 320) * 100 + "%";
    ornament.style.top = (y / 440) * 100 + "%";
    ornament.style.animationDelay = Math.min(index, 40) * 0.04 + "s, " + -index * 0.7 + "s";
    ornament.setAttribute("aria-label", "Ornament from " + wish.display_name);

    const icon = document.createElementNS(SVG_NS, "svg");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#o-" + kind);
    icon.appendChild(use);
    ornament.appendChild(icon);

    const name = document.createElement("span");
    name.className = "visitor-name";
    name.textContent = wish.display_name;
    ornament.appendChild(name);

    ornament.addEventListener("click", e => {
      e.stopPropagation();
      const wasActive = ornament.classList.contains("active");
      tree.querySelectorAll(".active").forEach(o => o.classList.remove("active"));
      if (!wasActive) ornament.classList.add("active");
    });

    tree.appendChild(ornament);
  });

  wishCount.textContent = wishes.length;
  const countLabel = document.getElementById("wishCountLabel");
  if (countLabel) countLabel.textContent = wishes.length === 1 ? "friend has added an ornament." : "friends have added their ornaments.";
}

document.addEventListener("click", () => {
  tree.querySelectorAll(".active").forEach(o => o.classList.remove("active"));
});

// =====================================
// REVEAL NOTE
// =====================================

(function revealNote() {
  const note = document.getElementById("revealNote");
  const days = Math.ceil((REVEAL_DATE - new Date()) / 86400000);
  note.textContent = "Wishes stay secret until Christmas...";
})();

// =====================================
// LOAD WISHES (names + ornaments only)
// =====================================

async function loadWishes() {
  const client = db();
  if (!client) {
    statusBox.textContent = "Can't connect to the wish tree right now. Please refresh the page.";
    console.error("supabaseClient is not defined. Check that vendor/supabase.min.js and supabase.js are uploaded and loaded in this order.");
    return;
  }

  const { data, error } = await client
    .from("tree_names")
    .select("id, display_name, ornament, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Loading error:", error);
    statusBox.textContent = "Couldn't load the ornaments. Please try again.";
    return;
  }
  statusBox.textContent = "";
  renderWishes(data);
}

// =====================================
// OPEN AND CLOSE FORM
// =====================================

addButton.addEventListener("click", () => { formStatus.textContent = ""; modal.style.display = "flex"; });
closeButton.addEventListener("click", () => { modal.style.display = "none"; });
modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });
document.addEventListener("keydown", e => { if (e.key === "Escape") modal.style.display = "none"; });

// Gives each visitor a hidden anonymous ID so the database can allow one wish per browser
async function ensureSession(client) {
  try {
    const { data } = await client.auth.getSession();
    if (!data.session) await client.auth.signInAnonymously();
  } catch (e) {
    console.warn("Anonymous sign-in unavailable:", e);
  }
}

// While you are testing, failures also show a short technical code. Set to false when everything works.
const SHOW_ERROR_DETAILS = true;

function friendlyError(error) {
  const code = (error && error.code) || "";
  const raw = (error && (error.message || String(error))) || "";
  const text = (raw + " " + code).toLowerCase();

  if (text.includes("name_taken") || text.includes("tree_names_name_unique")) return "That name is already on the tree. Please choose a different name.";
  if (text.includes("already_wished")) return "You have already hung your ornament. Each person can make one wish.";
  if (text.includes("name_length")) return "Your name must be 1 to 30 characters.";
  if (text.includes("wish_length")) return "Your wish must be 1 to 300 characters.";
  if (text.includes("failed to fetch") || text.includes("networkerror") || text.includes("load failed")) return "Connection problem. Check your internet and try again.";
  if (code === "23514" || text.includes("ornament")) return "That ornament isn't available right now. Please choose another one." + detail(code, raw);
  if (code === "42501" || text.includes("permission denied") || text.includes("row-level security")) return "The wish tree is being updated. Please try again in a minute." + detail(code, raw);
  return "Something went wrong. Please try again." + detail(code, raw);
}

function detail(code, raw) {
  return SHOW_ERROR_DETAILS ? " [" + (code || "no code") + ": " + raw.slice(0, 140) + "]" : "";
}

// =====================================
// SUBMIT A WISH
// =====================================

wishForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = document.getElementById("visitorName").value.trim();
  const message = document.getElementById("visitorWish").value.trim();
  const picked = wishForm.querySelector('input[name="ornament"]:checked');
  const ornament = picked && ORNAMENTS.includes(picked.value) ? picked.value : "ball_red";

  if (!name || !message) {
    formStatus.textContent = "Please complete both fields.";
    return;
  }

  const client = db();
  if (!client) {
    formStatus.textContent = "Can't connect right now. Please refresh the page and try again.";
    return;
  }

  const submitButton = wishForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Hanging your ornament...";
  formStatus.textContent = "";

  try {
    await ensureSession(client);
    const { error } = await client.rpc("submit_wish", {
      p_name: name,
      p_ornament: ornament,
      p_message: message
    });
    if (error) throw error;

    wishForm.reset();
    modal.style.display = "none";
    await loadWishes();
  } catch (error) {
    console.error("Submission error:", error);
    formStatus.textContent = friendlyError(error);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Hang my ornament";
  }
});

// =====================================
// MUSIC: a gentle original lullaby, synthesized in the browser.
// No audio file needed, nothing copyrighted, and it loops softly.
// =====================================

const musicButton = document.getElementById("musicButton");
const BPM = 62;
const BEAT = 60 / BPM;
const LOOP_SECONDS = 32 * BEAT;      // 8 bars of 4 beats
const MUSIC_VOLUME = 1.2;            // raise or lower the overall loudness here (0 - 1)
const midiFreq = n => 440 * Math.pow(2, (n - 69) / 12);

// C - Am - F - G - C - Em - F - G   (first number = bass, the rest = soft pad)
const CHORDS = [
  [48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 59, 62, 67],
  [48, 60, 64, 67], [40, 59, 64, 67], [41, 57, 60, 65], [43, 59, 62, 67]
];

// [beat, midi note, length in beats] for each bar
const MELODY = [
  [[0, 79, 1.5], [1.5, 76, .5], [2, 72, 2]],
  [[0, 76, 1.5], [1.5, 72, .5], [2, 81, 1], [3, 79, 1]],
  [[0, 77, 1.5], [1.5, 76, .5], [2, 72, 2]],
  [[0, 74, 2], [2, 71, 1], [3, 74, 1]],
  [[0, 76, 1], [1, 79, 1], [2, 84, 2]],
  [[0, 83, 1.5], [1.5, 79, .5], [2, 76, 2]],
  [[0, 81, 1], [1, 77, 1], [2, 72, 1], [3, 77, 1]],
  [[0, 74, 2], [2, 71, 1.5]]
];

let audio = null;
let playing = false;
let nextLoopTime = 0;
let schedulerTimer = null;
let suspendTimer = null;

function makeReverb(ctx) {
  const length = Math.floor(ctx.sampleRate * 2.8);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = buffer;
  return convolver;
}

function buildAudioGraph(ctx) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const bus = ctx.createGain();            // everything plays into here
  bus.connect(master);
  const reverb = makeReverb(ctx);
  const wet = ctx.createGain();
  wet.gain.value = .55;
  bus.connect(reverb);
  reverb.connect(wet);
  wet.connect(master);

  const padFilter = ctx.createBiquadFilter();   // keeps the pad warm and mellow
  padFilter.type = "lowpass";
  padFilter.frequency.value = 800;
  padFilter.connect(bus);

  return { ctx, master, bus, padFilter };
}

function playBell(g, when, freq, dur, level) {
  const { ctx, bus } = g;
  const env = ctx.createGain();
  env.gain.setValueAtTime(.0001, when);
  env.gain.exponentialRampToValueAtTime(level, when + .012);
  env.gain.exponentialRampToValueAtTime(.0001, when + dur);
  env.connect(bus);
  [[1, 1], [2, .26], [3, .09]].forEach(([mult, amp]) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = freq * mult;
    const part = ctx.createGain();
    part.gain.value = amp;
    osc.connect(part);
    part.connect(env);
    osc.start(when);
    osc.stop(when + dur + .05);
  });
}

function playSustained(g, destination, when, freq, dur, level, type) {
  const { ctx } = g;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = (Math.random() - .5) * 8;
  const env = ctx.createGain();
  env.gain.setValueAtTime(.0001, when);
  env.gain.linearRampToValueAtTime(level, when + 1.1);
  env.gain.setValueAtTime(level, when + dur - .9);
  env.gain.linearRampToValueAtTime(.0001, when + dur + .9);
  osc.connect(env);
  env.connect(destination);
  osc.start(when);
  osc.stop(when + dur + 1);
}

function scheduleLoop(g, start) {
  CHORDS.forEach((chord, bar) => {
    const t0 = start + bar * 4 * BEAT;
    const [bass, ...padNotes] = chord;

    playSustained(g, g.bus, t0, midiFreq(bass), 4 * BEAT, .11, "sine");
    padNotes.forEach(n => playSustained(g, g.padFilter, t0, midiFreq(n), 4 * BEAT, .035, "triangle"));

    // soft music-box arpeggio
    [0, 1, 2, 1, 0, 1, 2, 1].forEach((idx, i) => {
      playBell(g, t0 + i * .5 * BEAT, midiFreq(padNotes[idx]), 1.4, .035);
    });

    // melody
    MELODY[bar].forEach(([beat, note, len]) => {
      playBell(g, t0 + beat * BEAT, midiFreq(note), len * BEAT * 1.6 + .7, .085);
    });
  });
}

async function startMusic() {
  clearTimeout(suspendTimer);
  if (!audio) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error("Web Audio is not supported");
    audio = buildAudioGraph(new Ctx());
    nextLoopTime = audio.ctx.currentTime + .2;
    scheduleLoop(audio, nextLoopTime);
    nextLoopTime += LOOP_SECONDS;
    // Queue the next pass of the loop shortly before the current one ends
    schedulerTimer = setInterval(() => {
      if (audio.ctx.currentTime + 3 > nextLoopTime) {
        scheduleLoop(audio, nextLoopTime);
        nextLoopTime += LOOP_SECONDS;
      }
    }, 500);
  }
  await audio.ctx.resume();
  const now = audio.ctx.currentTime;
  audio.master.gain.cancelScheduledValues(now);
  audio.master.gain.setTargetAtTime(MUSIC_VOLUME, now, .6);
}

function pauseMusic() {
  if (!audio) return;
  const { ctx, master } = audio;
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(0, ctx.currentTime, .15);
  clearTimeout(suspendTimer);
  suspendTimer = setTimeout(() => ctx.suspend(), 800);
}

function setMusicUI(on) {
  playing = on;
  musicButton.classList.toggle("on", on);
  musicButton.setAttribute("aria-pressed", String(on));
  musicButton.setAttribute("aria-label", on ? "Pause music" : "Play music");
  musicButton.textContent = on ? "Ⅱ" : "♪";
}

musicButton.addEventListener("click", async () => {
  if (playing) {
    setMusicUI(false);
    pauseMusic();
    return;
  }
  try {
    await startMusic();
    setMusicUI(true);
  } catch (error) {
    console.error("Music could not be played:", error);
    statusBox.textContent = "Music couldn't be played on this browser.";
    setMusicUI(false);
  }
});

setMusicUI(false);

// =====================================
// START: show the ornaments that are already on the tree
// =====================================
loadWishes();
