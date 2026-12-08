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

function buildTree() {
  const root = document.getElementById("treeIllustration");
  if (!root) return;
  root.replaceChildren();
  const defs = svgEl("defs", {}, root);

  const trunk = svgEl("linearGradient", { id: "treeTrunk", x1: "0", y1: "0", x2: "1", y2: "0" }, defs);
  svgEl("stop", { offset: "0", "stop-color": "#382319" }, trunk);
  svgEl("stop", { offset: ".5", "stop-color": "#80583d" }, trunk);
  svgEl("stop", { offset: "1", "stop-color": "#382319" }, trunk);

  const greens = ["#315f40", "#285438", "#204a32", "#193f2c", "#143725"];
  greens.forEach((color, i) => {
    const grad = svgEl("linearGradient", { id: `treeGreen${i}`, x1: "0", y1: "0", x2: ".25", y2: "1" }, defs);
    svgEl("stop", { offset: "0", "stop-color": i === 0 ? "#527b52" : "#426d49" }, grad);
    svgEl("stop", { offset: ".55", "stop-color": color }, grad);
    svgEl("stop", { offset: "1", "stop-color": "#09291d" }, grad);
  });

  // Soft ground, trunk and gifts frame the tree without crowding its branches.
  svgEl("ellipse", { cx: 160, cy: 412, rx: 137, ry: 16, fill: "#dce8df", opacity: ".12" }, root);
  svgEl("ellipse", { cx: 160, cy: 405, rx: 111, ry: 10, fill: "#e8eee3", opacity: ".62" }, root);
  svgEl("rect", { x: 145, y: 337, width: 30, height: 68, rx: 4, fill: "url(#treeTrunk)" }, root);
  svgEl("path", { d: "M149 352h22M149 365h22M149 378h22", stroke: "#d1a17a", opacity: ".18", "stroke-width": "2" }, root);

  // One clean, airy fir silhouette. The broad, dark boughs leave open pockets
  // so visitor ornaments remain the most visible decorations.
  const tiers = [
    { top: 35, bottom: 143, w: 59, c: 0 },
    { top: 83, bottom: 208, w: 88, c: 1 },
    { top: 132, bottom: 274, w: 117, c: 2 },
    { top: 181, bottom: 340, w: 146, c: 3 }
  ];
  tiers.forEach((t, i) => {
    const { top, bottom, w, c } = t;
    const d = `M160 ${top} C146 ${top+24} ${160-w*.5} ${top+45} ${160-w*.78} ${top+78} C${160-w*.94} ${top+96} ${160-w} ${bottom-22} ${160-w} ${bottom-8} C${160-w*.78} ${bottom-22} ${160-w*.57} ${bottom-4} 160 ${bottom+1} C${160+w*.57} ${bottom-4} ${160+w*.78} ${bottom-22} ${160+w} ${bottom-8} C${160+w} ${bottom-22} ${160+w*.94} ${top+96} ${160+w*.78} ${top+78} C${160+w*.5} ${top+45} 174 ${top+24} 160 ${top}Z`;
    svgEl("path", { d, fill: `url(#treeGreen${c})`, stroke: "#09291d", "stroke-opacity": ".35", "stroke-width": "1.2", "stroke-linejoin": "round" }, root);
    // Sparse fine branch texture near the outer edges only.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const y = top + 39 + j * ((bottom - top - 48) / 8);
        const progress = (y - top) / (bottom - top);
        const x = 160 + side * w * (.42 + progress * .5);
        svgEl("path", { d: `M${x-side*8} ${y-2}q${side*5} -4 ${side*10} 1`, fill: "none", stroke: "#9bb28a", "stroke-opacity": ".16", "stroke-width": "1.2", "stroke-linecap": "round" }, root);
      }
    }
  });

  // A handful of tiny, warm lights sit at the edges; no garlands or fixed baubles.
  const lights = [[145,83],[183,112],[108,157],[215,184],[83,231],[237,258],[61,303],[259,315],[130,333],[196,326]];
  lights.forEach(([x,y], i) => {
    svgEl("circle", { cx:x, cy:y, r:7, fill:"#f5cb78", opacity:".08", class:"tree-bulb-halo" }, root);
    svgEl("circle", { cx:x, cy:y, r:2.1, fill:i%3===0 ? "#fff0c4" : "#f2c778", class:"tree-bulb" }, root);
  });

  // Small glowing topper, with no other permanent ornaments on the tree.
  svgEl("circle", { cx:160, cy:27, r:34, fill:"#f3d17f", opacity:".08" }, root);
  const topper = svgEl("g", { class:"tree-topper" }, root);
  svgEl("path", { d:"M160 7l5.2 12.4 13.3 1-10 8.7 3 12.9-11.5-6.9-11.5 6.9 3-12.9-10-8.7 13.3-1z", fill:"#f4cf79", stroke:"#fff4d5", "stroke-width":"1.4", "stroke-linejoin":"round" }, topper);
  svgEl("circle", { cx:160, cy:27, r:2.2, fill:"#fffdf2" }, topper);

  const gifts = svgEl("g", {}, root);
  [[43,378,35,25,"#91433b"],[84,386,29,19,"#58746b"],[207,382,35,23,"#a27b42"],[245,371,27,33,"#7c4540"]].forEach(([x,y,w,h,c]) => {
    svgEl("rect", { x, y, width:w, height:h, rx:3, fill:c, stroke:"#e6c98c", "stroke-opacity":".45" }, gifts);
    svgEl("rect", { x:x+w*.43, y, width:w*.14, height:h, fill:"#d8bd7b" }, gifts);
    svgEl("rect", { x:x-2, y:y+3, width:w+4, height:5, rx:2, fill:"#d8bd7b" }, gifts);
    svgEl("path", { d:`M${x+w/2} ${y+3}c-13-12-17 1 0 0c13-12 17 1 0 0`, fill:"none", stroke:"#f2dfb6", "stroke-width":"2" }, gifts);
  });
}

buildTree();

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
    const y = 92 + ((index * 0.61803) % 1) * 238;
    const halfWidth = (145 * (y - 35)) / 305;
    const x = 160 + (((index * 0.75488) % 1) - 0.5) * 2 * Math.max(12, halfWidth - 22);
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
