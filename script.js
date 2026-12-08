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

const TREE_STYLES = {
  classic: {
    greens: ["#315f42", "#214d35", "#173f2c", "#103522", "#0a291b"],
    edge: "#8eaa83", snow: "#f7f2df", garland: "#d9b76f",
    baubles: ["#a94136", "#d7b66d", "#e8d9b5", "#6d8b70"],
    light: ["#ffe5a0", "#f4bd73", "#f7e7c5"], star: "#f4cf79"
  },
  snowy: {
    greens: ["#668b78", "#4e7968", "#3b6959", "#2b5749", "#20483d"],
    edge: "#d9e8df", snow: "#fffdf6", garland: "#d5e2dc",
    baubles: ["#b9d1d2", "#e9d5b7", "#f7f1e7", "#9bb9a8"],
    light: ["#fff4d7", "#d9eff0", "#ffffff"], star: "#fff1c8"
  },
  storybook: {
    greens: ["#496044", "#354d38", "#293e30", "#1e3328", "#14291f"],
    edge: "#9eaa78", snow: "#f2ead7", garland: "#c99d53",
    baubles: ["#a63d35", "#d3a34f", "#e9d7ac", "#526c50"],
    light: ["#ffe3a1", "#f6c66d", "#fff2cf"], star: "#e9bd68"
  }
};

function buildTree(styleName = "classic") {
  const root = document.getElementById("treeIllustration");
  if (!root) return;
  root.replaceChildren();
  const palette = TREE_STYLES[styleName] || TREE_STYLES.classic;
  const defs = svgEl("defs", {}, root);

  const trunk = svgEl("linearGradient", { id: "treeTrunk", x1: "0", x2: "1" }, defs);
  svgEl("stop", { offset: "0", "stop-color": "#4a2d20" }, trunk);
  svgEl("stop", { offset: ".48", "stop-color": "#936344" }, trunk);
  svgEl("stop", { offset: "1", "stop-color": "#39251c" }, trunk);

  palette.greens.forEach((color, i) => {
    const grad = svgEl("linearGradient", { id: `treeGreen${i}`, x1: "0", y1: "0", x2: "0.9", y2: "1" }, defs);
    svgEl("stop", { offset: "0", "stop-color": i < 2 ? "#6f9a72" : "#557b5c", "stop-opacity": ".88" }, grad);
    svgEl("stop", { offset: ".35", "stop-color": color }, grad);
    svgEl("stop", { offset: "1", "stop-color": "#071d15" }, grad);
  });
  const glow = svgEl("radialGradient", { id: "treeGlow" }, defs);
  svgEl("stop", { offset: "0", "stop-color": palette.star, "stop-opacity": ".42" }, glow);
  svgEl("stop", { offset: "1", "stop-color": palette.star, "stop-opacity": "0" }, glow);

  // Snowy ground and a softly lit pool beneath the tree.
  svgEl("ellipse", { cx: 160, cy: 411, rx: 139, ry: 18, fill: "#dce8df", opacity: ".18" }, root);
  svgEl("ellipse", { cx: 160, cy: 405, rx: 112, ry: 12, fill: palette.snow, opacity: ".9" }, root);
  svgEl("ellipse", { cx: 160, cy: 400, rx: 92, ry: 8, fill: "#fff", opacity: ".38" }, root);
  svgEl("rect", { x: 143, y: 342, width: 34, height: 61, rx: 5, fill: "url(#treeTrunk)" }, root);
  svgEl("path", { d: "M145 354h30M145 365h30M145 377h30", stroke: "#d1a17a", opacity: ".22", "stroke-width": "2" }, root);

  // Five overlapping, curved bough tiers create a fuller, more natural silhouette.
  const tiers = [
    { top: 35, bottom: 137, width: 54 },
    { top: 79, bottom: 194, width: 83 },
    { top: 123, bottom: 251, width: 108 },
    { top: 168, bottom: 308, width: 132 },
    { top: 214, bottom: 355, width: 148 }
  ];
  tiers.slice().reverse().forEach((tier, reverseIndex) => {
    const i = 4 - reverseIndex;
    const { top, bottom, width } = tier;
    const d = `M160 ${top} C146 ${top+29} ${160-width*.58} ${bottom-37} ${160-width} ${bottom-3} C${160-width*.78} ${bottom-14} ${160-width*.65} ${bottom+7} ${160-width*.43} ${bottom-3} C${160-width*.25} ${bottom+17} ${160-width*.12} ${bottom+7} 160 ${bottom+1} C${160+width*.12} ${bottom+7} ${160+width*.25} ${bottom+17} ${160+width*.43} ${bottom-3} C${160+width*.65} ${bottom+7} ${160+width*.78} ${bottom-14} ${160+width} ${bottom-3} C${160+width*.58} ${bottom-37} 174 ${top+29} 160 ${top}Z`;
    svgEl("path", { d, fill: `url(#treeGreen${i})`, stroke: "#071d15", "stroke-opacity": ".32", "stroke-width": "1.4", "stroke-linejoin": "round" }, root);
    // Fine branch veins and individual needle tips catch the warm light.
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const y = top + 30 + j * ((bottom - top - 35) / 4);
        const progress = (y - top) / (bottom - top);
        const x = 160 + side * width * progress * .83;
        const tipX = x + side * (8 + j * 1.8);
        svgEl("path", { d: `M160 ${y-8} Q${x-side*8} ${y-13} ${tipX} ${y+4}`, fill: "none", stroke: palette.edge, "stroke-opacity": styleName === "snowy" ? ".55" : ".2", "stroke-width": "1.7", "stroke-linecap": "round" }, root);
      }
    }
    // A delicate line of snow rests on each tier's outer boughs.
    if (styleName !== "storybook" || i % 2 === 0) {
      const snowPath = `M${160-width*.98} ${bottom-4} Q${160-width*.7} ${bottom-17} ${160-width*.43} ${bottom-3} Q160 ${bottom+13} ${160+width*.43} ${bottom-3} Q${160+width*.7} ${bottom-17} ${160+width*.98} ${bottom-4}`;
      svgEl("path", { d: snowPath, fill: "none", stroke: palette.snow, "stroke-width": styleName === "snowy" ? "5.5" : "3.2", "stroke-linecap": "round", opacity: styleName === "snowy" ? ".95" : ".72" }, root);
    }
  });

  // A fine, sweeping ribbon of warm light winds around the tree.
  const garland = svgEl("g", { fill: "none", "stroke-linecap": "round" }, root);
  const ribbonPath = "M151 93 C206 115 214 136 159 158 C96 184 98 207 163 229 C231 252 222 276 157 298 C105 316 113 333 160 343";
  svgEl("path", { d: ribbonPath, stroke: "#120f0a", "stroke-width": "5", opacity: ".22" }, garland);
  svgEl("path", { d: ribbonPath, stroke: palette.garland, "stroke-width": styleName === "storybook" ? "3.1" : "2.2", opacity: ".94" }, garland);
  svgEl("path", { d: ribbonPath, stroke: "#fff1c9", "stroke-width": "1", "stroke-dasharray": "1 8", opacity: ".8" }, garland);

  // Small warm bulbs are placed along the ribbon.
  const bulbColors = palette.light;
  for (let i = 0; i < 32; i++) {
    const y = 103 + i * 7.4;
    const progress = (y - 93) / 250;
    const x = 160 + Math.sin(progress * Math.PI * 4.1 - .45) * (17 + progress * 61);
    svgEl("circle", { cx: x, cy: y, r: 6.2, fill: bulbColors[i % bulbColors.length], opacity: ".13", class: "tree-bulb-halo" }, root);
    svgEl("circle", { cx: x, cy: y, r: 2.1, fill: bulbColors[i % bulbColors.length], class: "tree-bulb" }, root);
  }

  // Hand-placed heirloom baubles, distributed with breathing room.
  const baubles = [
    [143,105],[183,135],[118,158],[204,181],[151,190],[91,220],[177,231],
    [230,246],[132,258],[75,282],[191,286],[151,315],[247,315],[111,337],[211,340]
  ];
  baubles.forEach(([x,y], i) => {
    const color = palette.baubles[i % palette.baubles.length];
    svgEl("path", { d: `M${x} ${y-10}v-5`, stroke: palette.garland, "stroke-width": "1.3", opacity: ".9" }, root);
    svgEl("rect", { x: x-3, y: y-12, width: 6, height: 3, rx: 1, fill: palette.garland }, root);
    svgEl("circle", { cx: x, cy: y, r: styleName === "storybook" ? 6.8 : 6, fill: color, stroke: "#f9e9c7", "stroke-width": ".8" }, root);
    svgEl("ellipse", { cx: x-2, cy: y-2.2, rx: 1.7, ry: 2.5, fill: "#fff", opacity: ".52" }, root);
  });

  // A little star-shaped topper with a soft halo.
  svgEl("circle", { cx: 160, cy: 29, r: 42, fill: "url(#treeGlow)" }, root);
  const topper = svgEl("g", { class: "tree-topper" }, root);
  svgEl("path", { d: "M160 8l5.4 12.8 13.8 1.1-10.4 9 3.1 13.4-11.9-7.2-11.9 7.2 3.1-13.4-10.4-9 13.8-1.1z", fill: palette.star, stroke: "#fff5d7", "stroke-width": "1.5", "stroke-linejoin": "round" }, topper);
  svgEl("circle", { cx: 160, cy: 28, r: 2.4, fill: "#fffdf2" }, topper);

  // Gifts with fabric-like ribbon details.
  const gifts = svgEl("g", {}, root);
  [[45,377,34,25,"#8f3e37"],[84,386,28,19,"#526e68"],[207,382,34,23,"#a27b42"],[245,370,27,34,"#7c4540"]].forEach(([x,y,w,h,c], i) => {
    svgEl("rect", { x, y, width: w, height: h, rx: 3, fill: c, stroke: "#e6c98c", "stroke-opacity": ".5" }, gifts);
    svgEl("rect", { x: x+w*.43, y, width: w*.14, height: h, fill: "#d8bd7b" }, gifts);
    svgEl("rect", { x: x-2, y: y+3, width: w+4, height: 5, rx: 2, fill: "#d8bd7b" }, gifts);
    svgEl("path", { d: `M${x+w/2} ${y+3}c-13-12-17 1 0 0c13-12 17 1 0 0`, fill: "none", stroke: "#f2dfb6", "stroke-width": "2" }, gifts);
  });
}

buildTree();
document.querySelectorAll("[data-tree-style]").forEach(button => {
  button.addEventListener("click", () => {
    const style = button.dataset.treeStyle;
    buildTree(style);
    document.querySelectorAll("[data-tree-style]").forEach(option => {
      const selected = option === button;
      option.classList.toggle("active", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
  });
});

// =====================================
// BACKGROUND SCENE: stars, glowing bokeh, pine forest, snowy hills
// =====================================

(function buildScene() {
  const sky = document.querySelector(".sky");
  for (let i = 0; i < 80; i++) {
    const dot = document.createElement("i");
    const size = 1 + Math.random() * 2.2;
    dot.className = "dot";
    dot.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 60}%;width:${size}px;height:${size}px;animation-delay:-${(Math.random() * 4).toFixed(2)}s`;
    sky.appendChild(dot);
  }
  const bokehColors = ["255,214,120", "255,150,150", "150,220,255", "255,255,255"];
  for (let i = 0; i < 14; i++) {
    const b = document.createElement("i");
    const size = 24 + Math.random() * 60;
    b.className = "bokeh";
    b.style.cssText = `left:${Math.random() * 100}%;top:${10 + Math.random() * 75}%;width:${size}px;height:${size}px;background:rgba(${bokehColors[i % 4]},${(0.05 + Math.random() * 0.08).toFixed(2)});animation-duration:${10 + Math.random() * 10}s;animation-delay:-${(Math.random() * 10).toFixed(1)}s`;
    sky.appendChild(b);
  }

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

  wishes.forEach((wish, index) => {
    // Position depends only on the index, so ornaments never jump when new ones arrive
    const y = 104 + ((index * 0.61803) % 1) * 226;
    const halfWidth = (140 * (y - 46)) / 294;
    const x = 160 + (((index * 0.75488) % 1) - 0.5) * 2 * (halfWidth - 18);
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
  note.textContent = days > 0
    ? "Wishes stay secret for " + days + (days === 1 ? " more day" : " more days") + ", until 25 December."
    : "It's Christmas. The wishes are open!";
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
// MUSIC: play the first 20 seconds of your supplied audio file
// =====================================

const musicButton = document.getElementById("musicButton");
const bgm = document.getElementById("bgm");
const MUSIC_LIMIT_SECONDS = 20;
let playing = false;
let musicStopTimer = null;

function setMusicUI(on) {
  playing = on;
  musicButton.classList.toggle("on", on);
  musicButton.setAttribute("aria-pressed", String(on));
  musicButton.setAttribute("aria-label", on ? "Pause music" : "Play music");
  musicButton.textContent = on ? "Ⅱ" : "♪";
}

function stopMusic() {
  clearTimeout(musicStopTimer);
  bgm.pause();
  setMusicUI(false);
}

musicButton.addEventListener("click", async () => {
  if (playing) {
    stopMusic();
    return;
  }

  try {
    // Start from the beginning each time the visitor presses Play.
    bgm.currentTime = 0;
    await bgm.play();
    setMusicUI(true);
    clearTimeout(musicStopTimer);
    musicStopTimer = setTimeout(stopMusic, MUSIC_LIMIT_SECONDS * 1000);
  } catch (error) {
    console.error("Music could not be played:", error);
    statusBox.textContent = "Music couldn't be played. Check that the audio file is in the correct folder.";
    setMusicUI(false);
  }
});

// Stop at 20 seconds; do not loop the song.
bgm.addEventListener("timeupdate", () => {
  if (bgm.currentTime >= MUSIC_LIMIT_SECONDS) {
    stopMusic();
    bgm.currentTime = MUSIC_LIMIT_SECONDS;
  }
});

bgm.addEventListener("ended", () => setMusicUI(false));
bgm.addEventListener("error", () => {
  setMusicUI(false);
  statusBox.textContent = "The music file could not be found. Add fairytale-of-new-york.mp3 beside index.html.";
});

setMusicUI(false);
