// =====================================
// CHRISTMAS WISH TREE — 3D + Supabase
// =====================================

const addButton = document.getElementById("addWishButton");
const modal = document.getElementById("wishModal");
const closeButton = document.getElementById("closeModal");
const wishForm = document.getElementById("wishForm");
const wishCount = document.getElementById("wishCount");
const tooltip = document.getElementById("tooltip");
const canvas = document.getElementById("scene");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// =====================================
// 3D SCENE
// =====================================

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x061a17, 0.022);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const dist = Math.max(15, 10.4 / camera.aspect);
  camera.position.set(0, 4.6, dist);
  camera.lookAt(0, 3.1, 0);
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

// Lights
scene.add(new THREE.AmbientLight(0x7fa8a0, 0.55));
const sun = new THREE.DirectionalLight(0xfff0d0, 0.9);
sun.position.set(5, 9, 7);
scene.add(sun);
const starLight = new THREE.PointLight(0xffd36b, 1.6, 14);
starLight.position.set(0, 7, 0);
scene.add(starLight);

const treeGroup = new THREE.Group();
scene.add(treeGroup);

// Tree layers
const greens = [0x136b44, 0x187a4d, 0x1d8a57, 0x229a62, 0x27aa6c];
for (let i = 0; i < 5; i++) {
  const r = 2.4 - i * 0.4;
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(r, 2.3, 48, 1),
    new THREE.MeshStandardMaterial({ color: greens[i], roughness: 0.85, flatShading: true })
  );
  cone.position.y = 1.0 + i * 1.15;
  treeGroup.add(cone);
}

// Trunk
const trunk = new THREE.Mesh(
  new THREE.CylinderGeometry(0.4, 0.5, 0.9, 16),
  new THREE.MeshStandardMaterial({ color: 0x6b4128, roughness: 1 })
);
trunk.position.y = -0.3;
treeGroup.add(trunk);

// Star
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const r = i % 2 === 0 ? 0.55 : 0.24;
  const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
  const x = Math.cos(a) * r, y = Math.sin(a) * r;
  i === 0 ? starShape.moveTo(x, y) : starShape.lineTo(x, y);
}
starShape.closePath();
const star = new THREE.Mesh(
  new THREE.ExtrudeGeometry(starShape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }),
  new THREE.MeshStandardMaterial({ color: 0xffd36b, emissive: 0xffb830, emissiveIntensity: 0.9, metalness: 0.5, roughness: 0.3 })
);
star.position.set(0, 6.55, -0.08);
treeGroup.add(star);

// Fairy lights
const fairy = [];
const lightColors = [0xfff1b8, 0xffc46b, 0xff8a8a, 0x9fd8ff];
const lightGeo = new THREE.SphereGeometry(0.06, 8, 8);
for (let i = 0; i < 110; i++) {
  const t = i / 110;
  const y = 0.35 + t * 5.9;
  const a = t * Math.PI * 2 * 9;
  const r = 2.4 * (1 - y / 6.7) + 0.12;
  const m = new THREE.Mesh(lightGeo, new THREE.MeshBasicMaterial({ color: lightColors[i % 4] }));
  m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
  m.userData.phase = Math.random() * 6.28;
  treeGroup.add(m);
  fairy.push(m);
}

// Gifts
[[1.9, 0.0, 1.4, 0.7, 0xc0392b], [-2.0, 0.0, 1.2, 0.6, 0x2e6fbd], [0.6, 0.0, 2.3, 0.5, 0xd4a93c], [-1.1, 0.0, -2.1, 0.65, 0x8e44ad]]
  .forEach(([x, , z, s, c]) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(s, s * 0.85, s),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })
    );
    box.position.set(x, s * 0.425 - 0.7, z);
    box.rotation.y = x;
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(s * 1.02, s * 0.88, s * 0.14),
      new THREE.MeshStandardMaterial({ color: 0xf2d28b, roughness: 0.4, metalness: 0.4 })
    );
    box.add(ribbon);
    treeGroup.add(box);
  });

// Ground
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(7, 64),
  new THREE.MeshStandardMaterial({ color: 0xe3efeb, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.75;
scene.add(ground);

// Snow
const SNOW = 1400;
const snowPos = new Float32Array(SNOW * 3);
for (let i = 0; i < SNOW; i++) {
  snowPos[i * 3] = (Math.random() - 0.5) * 24;
  snowPos[i * 3 + 1] = Math.random() * 14 - 0.7;
  snowPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })));

// =====================================
// WISH ORNAMENTS
// =====================================

const wishGroup = new THREE.Group();
treeGroup.add(wishGroup);

const ornamentColors = [0xd7263d, 0xf2d28b, 0x3a86ff, 0xe8eef0, 0x9b5de5, 0xff7b00];
const ornamentGeo = new THREE.SphereGeometry(0.2, 28, 18);
const capGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.07, 10);
const capMat = new THREE.MeshStandardMaterial({ color: 0xf2d28b, metalness: 0.8, roughness: 0.3 });
const clock = new THREE.Clock();
let shownCount = 0;

function renderWishes(wishes) {
  while (wishGroup.children.length) wishGroup.remove(wishGroup.children[0]);

  const now = clock.getElapsedTime();

  wishes.forEach((wish, index) => {
    // Position depends only on index, so existing ornaments never move
    const y = 0.8 + ((index * 0.61803) % 1) * 4.9;
    const a = index * 2.39996;
    const r = 2.4 * (1 - y / 6.7) + 0.32;

    const color = ornamentColors[index % ornamentColors.length];
    const ball = new THREE.Mesh(
      ornamentGeo,
      new THREE.MeshStandardMaterial({ color, metalness: 0.75, roughness: 0.2, emissive: color, emissiveIntensity: 0.18 })
    );
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.22;

    const g = new THREE.Group();
    g.add(ball, cap);
    g.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.userData.name = wish.display_name;
    g.userData.born = index >= shownCount ? now + Math.min(index - shownCount, 60) * 0.05 : -10;
    g.scale.setScalar(g.userData.born > now ? 0.001 : 1);
    wishGroup.add(g);
  });

  shownCount = wishes.length;
  wishCount.textContent = wishes.length;
}

// =====================================
// INTERACTION: drag to rotate, tap for names
// =====================================

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let dragging = false, moved = 0, lastX = 0, velocity = 0, activeOrnament = null;

function pick(clientX, clientY) {
  pointer.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(wishGroup.children, true)[0];
  if (!hit) return null;
  let o = hit.object;
  while (o && !o.userData.name) o = o.parent;
  return o || null;
}

function showTooltip(ornament) {
  activeOrnament = ornament;
  if (!ornament) { tooltip.classList.remove("show"); return; }
  tooltip.textContent = ornament.userData.name;
  tooltip.classList.add("show");
}

function placeTooltip() {
  if (!activeOrnament) return;
  const p = new THREE.Vector3();
  activeOrnament.getWorldPosition(p);
  p.project(camera);
  tooltip.style.left = ((p.x + 1) / 2) * window.innerWidth + "px";
  tooltip.style.top = ((1 - p.y) / 2) * window.innerHeight + "px";
}

canvas.addEventListener("pointerdown", e => {
  dragging = true; moved = 0; lastX = e.clientX; velocity = 0;
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", e => {
  if (dragging) {
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    velocity = dx * 0.008;
    treeGroup.rotation.y += velocity;
    if (moved > 5) showTooltip(null);
  } else if (e.pointerType === "mouse") {
    const o = pick(e.clientX, e.clientY);
    showTooltip(o);
    canvas.style.cursor = o ? "pointer" : "grab";
  }
});

canvas.addEventListener("pointerup", e => {
  dragging = false;
  if (moved < 6) showTooltip(pick(e.clientX, e.clientY));
});

// =====================================
// ANIMATION LOOP
// =====================================

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (!dragging) {
    velocity *= 0.95;
    treeGroup.rotation.y += velocity + (reduceMotion ? 0 : 0.0025);
  }

  star.rotation.y = t * 0.8;
  starLight.intensity = 1.5 + Math.sin(t * 2) * 0.35;

  fairy.forEach(m => {
    m.scale.setScalar(0.75 + 0.55 * Math.max(0, Math.sin(t * 2.2 + m.userData.phase)));
  });

  wishGroup.children.forEach(g => {
    const k = t - g.userData.born;
    if (k < 0) return;
    if (k < 0.7) {
      const c1 = 1.70158, c3 = c1 + 1, x = k / 0.7;
      g.scale.setScalar(Math.max(0.001, 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)));
    } else if (g.scale.x !== 1) {
      g.scale.setScalar(1);
    }
    g.rotation.z = Math.sin(t * 1.4 + g.position.y * 3) * 0.05;
  });

  if (!reduceMotion) {
    const p = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW; i++) {
      p[i * 3 + 1] -= 0.012 + (i % 5) * 0.003;
      p[i * 3] += Math.sin(t + i) * 0.002;
      if (p[i * 3 + 1] < -0.7) p[i * 3 + 1] = 13.3;
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  placeTooltip();
  renderer.render(scene, camera);
}
animate();

// =====================================
// LOAD WISHES FROM SUPABASE
// =====================================

async function loadWishes() {
  const { data, error } = await supabaseClient
    .from("tree_names")
    .select("id, display_name, ornament, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Loading error:", error);
    return;
  }
  renderWishes(data);
}

// =====================================
// OPEN AND CLOSE FORM
// =====================================

addButton.addEventListener("click", () => { modal.style.display = "flex"; });
closeButton.addEventListener("click", () => { modal.style.display = "none"; });
modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });
document.addEventListener("keydown", e => { if (e.key === "Escape") modal.style.display = "none"; });

// =====================================
// SUBMIT A CHRISTMAS WISH
// =====================================

wishForm.addEventListener("submit", async event => {
  event.preventDefault();

  const name = document.getElementById("visitorName").value.trim();
  const message = document.getElementById("visitorWish").value.trim();

  if (!name || !message) {
    alert("Please complete both fields!");
    return;
  }

  const submitButton = wishForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Hanging your wish...";

  try {
    const { error } = await supabaseClient.rpc("submit_wish", {
      p_name: name,
      p_ornament: "star",
      p_message: message
    });
    if (error) throw error;

    wishForm.reset();
    modal.style.display = "none";
    await loadWishes();
  } catch (error) {
    console.error("Submission error:", error);
    alert("Error: " + (error.message || JSON.stringify(error)));
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Hang my wish";
  }
});

loadWishes();
