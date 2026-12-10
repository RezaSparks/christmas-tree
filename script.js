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

  // Deterministic pseudo-random numbers so the tree looks the same on every visit
  let seed = 20261225;
  const rand = () => {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ---------- gradients ----------
  const trunk = svgEl("linearGradient", { id: "treeTrunk", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
  svgEl("stop", { offset: "0", "stop-color": "#3a2418" }, trunk);
  svgEl("stop", { offset: ".45", "stop-color": "#8a5d3f" }, trunk);
  svgEl("stop", { offset: "1", "stop-color": "#32201a" }, trunk);

  const tiers = [
    { top: 30,  bottom: 122, w: 54,  base: "#3d9a5a" },
    { top: 80,  bottom: 182, w: 84,  base: "#33894f" },
    { top: 130, bottom: 242, w: 110, base: "#2b7a45" },
    { top: 180, bottom: 296, w: 132, base: "#246c3d" },
    { top: 228, bottom: 346, w: 151, base: "#1d5d34" }
  ];

  tiers.forEach((t, i) => {
    const g = svgEl("linearGradient", { id: `treeGreen${i}`, x1: "0", y1: "0", x2: "1", y2: ".35" }, defs);
    svgEl("stop", { offset: "0", "stop-color": "#7cc88a" }, g);
    svgEl("stop", { offset: ".38", "stop-color": t.base }, g);
    svgEl("stop", { offset: "1", "stop-color": "#0b3022" }, g);
  });

  const skirt = svgEl("linearGradient", { id: "treeSkirt", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  svgEl("stop", { offset: "0", "stop-color": "#04170f", "stop-opacity": "0" }, skirt);
  svgEl("stop", { offset: "1", "stop-color": "#04170f", "stop-opacity": ".55" }, skirt);

  const glow = svgEl("radialGradient", { id: "starGlow" }, defs);
  svgEl("stop", { offset: "0", "stop-color": "#fff0b8", "stop-opacity": ".95" }, glow);
  svgEl("stop", { offset: ".4", "stop-color": "#ffd66b", "stop-opacity": ".35" }, glow);
  svgEl("stop", { offset: "1", "stop-color": "#ffd66b", "stop-opacity": "0" }, glow);

  // ---------- ground, snow and trunk ----------
  svgEl("ellipse", { cx: 160, cy: 412, rx: 140, ry: 16, fill: "#dce8df", opacity: ".12" }, root);
  svgEl("ellipse", { cx: 160, cy: 405, rx: 114, ry: 10, fill: "#e8eee3", opacity: ".66" }, root);
  svgEl("rect", { x: 145, y: 330, width: 30, height: 75, rx: 4, fill: "url(#treeTrunk)" }, root);
  svgEl("path", { d: "M149 352h22M149 365h22M149 378h22", stroke: "#d1a17a", opacity: ".18", "stroke-width": "2" }, root);

  // ---------- one fir tier: sawtooth sides, scalloped skirt ----------
  const boughPath = (top, bottom, w) => {
    const cx = 160, h = bottom - top;
    const steps = Math.max(2, Math.round(w / 34));
    const amp = Math.min(9, w / 9);
    const pt = (side, k) => [cx + side * w * (k / steps), top + h * (k / steps)];
    let d = `M${cx} ${top}`;

    // left side, apex -> bottom-left tip
    for (let k = 1; k <= steps; k++) {
      const [px, py] = pt(-1, k - 1), [x, y] = pt(-1, k);
      d += ` Q${(px + amp * 1.2).toFixed(1)} ${(y - 3).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    // skirt, left -> right, with drooping scallops
    const scallops = Math.max(3, Math.round(w / 19));
    for (let j = 1; j <= scallops; j++) {
      const x0 = cx - w + (2 * w * (j - 1)) / scallops;
      const x1 = cx - w + (2 * w * j) / scallops;
      const yEnd = bottom + (j === scallops ? 0 : (j % 2 ? 4 : 1));
      d += ` Q${((x0 + x1) / 2).toFixed(1)} ${(bottom - 15).toFixed(1)} ${x1.toFixed(1)} ${yEnd}`;
    }
    // right side, bottom-right tip -> apex
    for (let k = steps; k >= 1; k--) {
      const [px, py] = pt(1, k), [x, y] = pt(1, k - 1);
      d += ` Q${(px - amp * 1.2).toFixed(1)} ${(py - 3).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + "Z";
  };

  // Draw the lowest tier first so every upper tier overlaps it
  for (let i = tiers.length - 1; i >= 0; i--) {
    const { top, bottom, w } = tiers[i];
    const d = boughPath(top, bottom, w);
    const clipId = `treeClip${i}`;
    const clip = svgEl("clipPath", { id: clipId }, defs);
    svgEl("path", { d }, clip);

    svgEl("path", { d, fill: `url(#treeGreen${i})`, stroke: "#06241a", "stroke-opacity": ".45", "stroke-width": "1.2", "stroke-linejoin": "round" }, root);

    const inner = svgEl("g", { "clip-path": `url(#${clipId})` }, root);
    // shadow under the skirt gives each tier depth
    svgEl("rect", { x: 160 - w - 6, y: bottom - 30, width: w * 2 + 12, height: 40, fill: "url(#treeSkirt)" }, inner);
    // needle strokes
    for (let n = 0; n < 34; n++) {
      const y = top + 10 + rand() * (bottom - top - 12);
      const half = w * ((y - top) / (bottom - top));
      const x = 160 + (rand() * 2 - 1) * half * .92;
      const len = 6 + rand() * 7;
      const tilt = (x < 160 ? -1 : 1) * (2 + rand() * 4);
      const light = rand() > .45;
      svgEl("path", { d: `M${x.toFixed(1)} ${y.toFixed(1)}l${(tilt * .4).toFixed(1)} ${len.toFixed(1)}`, stroke: light ? "#b6e2b3" : "#05261a", "stroke-opacity": light ? ".2" : ".28", "stroke-width": "1.3", "stroke-linecap": "round" }, inner);
    }
    // a little snow resting on the upper edges
    svgEl("path", { d: `M${160 - w * .42} ${top + (bottom - top) * .5}q${w * .1} -6 ${w * .22} -2`, stroke: "#fff", "stroke-opacity": ".45", "stroke-width": "2.4", "stroke-linecap": "round", fill: "none" }, inner);
    svgEl("path", { d: `M${160 + w * .22} ${top + (bottom - top) * .62}q${w * .1} -6 ${w * .2} -2`, stroke: "#fff", "stroke-opacity": ".4", "stroke-width": "2.4", "stroke-linecap": "round", fill: "none" }, inner);
  }

  // ---------- soft warm fairy lights along each skirt ----------
  if (TREE_LIGHTS) {
    tiers.forEach((t, i) => {
      const count = Math.max(3, Math.round(t.w / 22));
      for (let j = 0; j < count; j++) {
        const f = (j + .5) / count;
        const x = 160 - t.w * .82 + f * t.w * 1.64;
        const y = t.bottom - 9 + Math.sin(f * Math.PI * count) * 2;
        const c = svgEl("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: "1.9", fill: j % 2 ? "#ffe9a8" : "#fff4cf", class: "bulb" }, root);
        c.style.animationDelay = (-(i * .7 + j * .45)).toFixed(2) + "s";
      }
    });
  }

  // ---------- star topper with glow ----------
  svgEl("circle", { cx: 160, cy: 24, r: 34, fill: "url(#starGlow)", class: "halo" }, root);
  const star = "M160 5 L165.5 17 L178.5 18.2 L168.8 26.7 L171.6 39.5 L160 32.8 L148.4 39.5 L151.2 26.7 L141.5 18.2 L154.5 17 Z";
  svgEl("path", { d: star, fill: "#f6d77a", stroke: "#fff0c4", "stroke-width": "1.6", "stroke-linejoin": "round", class: "star" }, root);

  // ---------- presents under the tree ----------
  const gift = (x, y, w, h, color) => {
    svgEl("rect", { x, y, width: w, height: h, rx: 2, fill: color }, root);
    svgEl("rect", { x: x + w * .43, y, width: w * .14, height: h, fill: "#e9d39b" }, root);
    svgEl("rect", { x: x - 2, y: y + h * .2, width: w + 4, height: h * .16, rx: 1, fill: color }, root);
    svgEl("path", { d: `M${x+w*.5} ${y+h*.2} C${x+w*.12} ${y-h*.12} ${x+w*.16} ${y+h*.02} ${x+w*.5} ${y+h*.2} C${x+w*.84} ${y-h*.12} ${x+w*.88} ${y+h*.02} ${x+w*.5} ${y+h*.2}`, fill: "none", stroke: "#e9d39b", "stroke-width": "2" }, root);
  };
  gift(58, 376, 31, 29, "#9b4a3e");
  gift(91, 389, 25, 20, "#477b68");
  gift(211, 385, 30, 24, "#b18a4d");
  gift(245, 373, 27, 32, "#8e4d58");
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
