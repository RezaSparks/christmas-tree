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

(function buildTree() {
  const svg = document.querySelector(".tree-art");
  const defs = svg.querySelector("defs");
  const layers = document.getElementById("layers");
  const garlands = document.getElementById("garlands");
  const lights = document.getElementById("lights");
  const cx = 160, n = 6;
  const tiers = [[46, 132, 54], [90, 184, 82], [130, 236, 106], [172, 292, 128], [214, 340, 142]]; // apex, base, half-width
  const shades = [["#56d8a0", "#22a06c"], ["#41c58c", "#1a8858"], ["#32b27c", "#127349"], ["#289f6b", "#0e6040"], ["#1f8c5c", "#0a4d33"]];

  shades.forEach(([top, bottom], i) => {
    const g = svgEl("linearGradient", { id: "tg" + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    svgEl("stop", { offset: 0, "stop-color": top }, g);
    svgEl("stop", { offset: 1, "stop-color": bottom }, g);
  });
  const sg = svgEl("linearGradient", { id: "starG", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  svgEl("stop", { offset: 0, "stop-color": "#fff6c8" }, sg);
  svgEl("stop", { offset: 1, "stop-color": "#ffc23a" }, sg);
  svg.querySelector(".star polygon").setAttribute("fill", "url(#starG)");

  // Drooping, pointed boughs along the bottom edge, drawn right to left
  const edge = (hw, base, count) => {
    let d = "";
    for (let k = 0; k < count; k++) {
      const x0 = cx + hw - (k * 2 * hw) / n, x1 = cx + hw - ((k + 1) * 2 * hw) / n;
      const dx = x0 - x1, xm = (x0 + x1) / 2;
      d += `Q${(x0 - dx * 0.12).toFixed(1)} ${base + 9} ${xm.toFixed(1)} ${base + 27} Q${(x1 + dx * 0.12).toFixed(1)} ${base + 8} ${x1.toFixed(1)} ${base} `;
    }
    return d;
  };

  for (let i = tiers.length - 1; i >= 0; i--) {
    const [apex, base, hw] = tiers[i];
    svgEl("path", { d: `M${cx} ${apex} L${cx + hw} ${base} ${edge(hw, base, n)}Z`, fill: `url(#tg${i})` }, layers);
    svgEl("path", { d: `M${cx} ${apex} L${cx - hw} ${base} L${cx - hw * 0.3} ${base} Z`, fill: "#fff", opacity: ".08" }, layers);
    svgEl("path", { d: `M${cx} ${apex} L${cx + hw} ${base} ${edge(hw, base, n / 2)}L${cx} ${base} Z`, fill: "#02160f", opacity: ".26" }, layers);
    // branch fronds
    for (let r = 1; r <= 4; r++) {
      const y = apex + (base - apex) * (0.18 + r * 0.18);
      const w = (hw * (y - apex)) / (base - apex) * 0.85;
      [-1, 1].forEach(side => {
        svgEl("path", { d: `M${cx} ${y - 4} Q${cx + side * w * 0.55} ${y - 9} ${cx + side * w} ${y + 8}`, fill: "none", stroke: side < 0 ? "#b8ffdf" : "#021a10", "stroke-width": 1.5, "stroke-linecap": "round", opacity: side < 0 ? ".2" : ".22" }, layers);
      });
    }
    // snow on the bough tips
    svgEl("path", { d: `M${cx + hw} ${base} ${edge(hw, base, n)}`, fill: "none", stroke: "#f6fbff", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: ".93" }, layers);
  }

  // Tinsel garlands with glowing bulbs
  const colors = ["#fff1b8", "#ffb347", "#ff7b7b", "#8fd3ff"];
  let count = 0;
  tiers.forEach(([apex, base, hw]) => {
    [0.52, 0.84].forEach(f => {
      const y = apex + (base - apex) * f;
      const w = (hw * (y - apex)) / (base - apex) * 0.88;
      const d = `M${cx - w} ${y} Q${cx} ${y + 26} ${cx + w} ${y}`;
      const path = svgEl("path", { d, "stroke-width": 2.4 }, garlands);
      svgEl("path", { d, stroke: "#fff7d6", "stroke-width": 3.4, "stroke-dasharray": "1.4 4", opacity: ".75" }, garlands);
      const length = path.getTotalLength();
      for (let t = 10; t < length - 6; t += 21) {
        const p = path.getPointAtLength(t);
        const g = svgEl("g", { class: "bulb" }, lights);
        g.style.animationDelay = (-(count * 0.37) % 2.2).toFixed(2) + "s";
        svgEl("circle", { cx: p.x.toFixed(1), cy: (p.y + 3).toFixed(1), r: 7.5, fill: colors[count % 4], opacity: ".25" }, g);
        svgEl("circle", { cx: p.x.toFixed(1), cy: (p.y + 3).toFixed(1), r: 2.8, fill: colors[count % 4] }, g);
        count++;
      }
    });
  });
})();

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
// MUSIC: plays music.mp3 if present, otherwise a built-in
// music-box carol ("We Wish You a Merry Christmas", public domain)
// =====================================

const musicButton = document.getElementById("musicButton");
const bgm = document.getElementById("bgm");

const MELODY = [
  [62, 1],
  [67, 1], [67, .5], [69, .5], [67, .5], [66, .5],
  [64, 1], [64, 1], [64, 1],
  [69, 1], [69, .5], [71, .5], [69, .5], [67, .5],
  [66, 1], [62, 1], [62, 1],
  [71, 1], [71, .5], [72, .5], [71, .5], [69, .5],
  [67, 1], [64, 1], [62, .5], [62, .5],
  [64, 1], [69, 1], [66, 1],
  [67, 3]
];
const BEAT = 0.5;
let audioCtx = null, loopTimer = null, playing = false;

function playLoop() {
  let t = audioCtx.currentTime + 0.15;
  MELODY.forEach(([midi, beats]) => {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    const len = Math.max(beats * BEAT * 1.8, 0.6);
    [[freq, "triangle", 0.2], [freq * 2, "sine", 0.06]].forEach(([f, type, vol]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + len + 0.05);
    });
    t += beats * BEAT;
  });
  loopTimer = setTimeout(playLoop, (t - audioCtx.currentTime + 1.2) * 1000);
}

function startSynth() {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  audioCtx = new AudioCtor();
  playLoop();
}

function stopSynth() {
  clearTimeout(loopTimer);
  if (audioCtx) { audioCtx.close(); audioCtx = null; }
}

function setMusicUI(on) {
  playing = on;
  musicButton.classList.toggle("on", on);
  musicButton.setAttribute("aria-pressed", on);
  musicButton.setAttribute("aria-label", on ? "Pause music" : "Play music");
}

musicButton.addEventListener("click", async () => {
  if (playing) { bgm.pause(); stopSynth(); setMusicUI(false); return; }
  try { await bgm.play(); } catch (err) { startSynth(); }
  setMusicUI(true);
});

loadWishes();
