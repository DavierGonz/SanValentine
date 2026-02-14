// ====== Config ======
const START_DATE = new Date(2025, 5, 10, 0, 0, 0); // 10 de junio de 2025 (mes 5 = junio)

const FINAL_TEXT =
  "Mañana pasaremos nuestro primer San Valentín juntos y te quería decir que soy el hombre más feliz por estar contigo. No esperaba encontrar a alguien tan increíble en tan poco tiempo, y espero que ese contador dure mucho más, porque una cosa que tengo clara en mi vida es que quiero que tú estés en ella. Te amo mucho.\n\natt: Tu caramelo.";

// ====== Elementos ======
const screenQuestion = document.getElementById("screen-question");
const screenFinal = document.getElementById("screen-final");

const questionTitle = document.getElementById("questionTitle");
const subTitle = document.getElementById("subTitle");

const btnYes = document.getElementById("btnYes");
const btnNo = document.getElementById("btnNo");

const typewriterEl = document.getElementById("typewriter");
const sinceTextEl = document.getElementById("sinceText");

const canvas = document.getElementById("treeCanvas");
const ctx = canvas.getContext("2d");

// ====== Lógica “No -> segura? -> sí más grande” ======
let noCount = 0;
let yesScale = 1;

btnNo.addEventListener("click", () => {
  noCount++;

  questionTitle.textContent = "¿Segura? 😳";
  subTitle.textContent = "piénsalo bien...";

  // Crece el botón Sí
  yesScale = Math.min(yesScale + 0.25, 3.2);
  btnYes.style.transform = `scale(${yesScale})`;
  btnYes.classList.remove("pulse");
  void btnYes.offsetWidth; // reflow para reiniciar animación
  btnYes.classList.add("pulse");

  // Reduce un poquito el “No”
  const noScale = Math.max(1 - noCount * 0.08, 0.55);
  btnNo.style.transform = `scale(${noScale})`;
  btnNo.style.opacity = String(Math.max(1 - noCount * 0.08, 0.45));
});

btnYes.addEventListener("click", () => {
  goFinal();
});

// ====== Transición a final ======
function goFinal() {
  screenQuestion.classList.remove("active");
  screenFinal.classList.add("active");

  drawTreeScene();
  startTypewriter(FINAL_TEXT, typewriterEl, 26);

  updateSince();
  setInterval(updateSince, 1000);
}

// ====== Typewriter ======
function startTypewriter(text, el, speedMs) {
  el.textContent = "";
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += text[i] ?? "";
    i++;
    if (i >= text.length) clearInterval(timer);
  }, speedMs);
}

// ====== Contador desde fecha ======
function updateSince() {
  const now = new Date();

  if (now < START_DATE) {
    sinceTextEl.textContent = "0 días (aún no llega esa fecha)";
    return;
  }

  const diff = now - START_DATE;
  const totalSeconds = Math.floor(diff / 1000);

  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const totalHours = Math.floor(totalMinutes / 60);
  const hours = totalHours % 24;

  const totalDays = Math.floor(totalHours / 24);

  // Aproximación “humana”: 365 días/año, 30 días/mes
  const years = Math.floor(totalDays / 365);
  const daysAfterYears = totalDays % 365;
  const months = Math.floor(daysAfterYears / 30);
  const days = daysAfterYears % 30;

  const parts = [];
  if (years) parts.push(`${years} año${years === 1 ? "" : "s"}`);
  if (months) parts.push(`${months} mes${months === 1 ? "" : "es"}`);
  parts.push(`${days} día${days === 1 ? "" : "s"}`);
  parts.push(`${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`);

  sinceTextEl.textContent = parts.join(" • ");
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

// ====== Canvas: árbol + corazones ======
let treeAnimationStarted = false;

function drawTreeScene() {
  if (treeAnimationStarted) return;
  treeAnimationStarted = true;

  resizeCanvasForDevicePixelRatio();

  let hearts = makeHearts(140);              // muchos corazones en el árbol
  const fallingHearts = makeFallingHearts(22); // corazones cayendo

  let t = 0;

  function frame() {
    t++;

    // Ajuste de tamaño (rotación / viewport)
    resizeCanvasForDevicePixelRatio();

    // ✅ SIEMPRE dibujar en coordenadas CSS (no mezclar con canvas.width/height)
    const rect = canvas.getBoundingClientRect();
    const cw = rect.width || 420;
    const ch = rect.height || 520;

    ctx.clearRect(0, 0, cw, ch);

    // Fondo
    const grad = ctx.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, "rgba(255,255,255,0.06)");
    grad.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    // Suelo
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(cw * 0.52, ch * 0.92, cw * 0.38, ch * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tronco + ramas
    drawTrunkAndBranches();

    // Corazones del árbol
    const shown = Math.min(hearts.length, Math.floor(t * 1.6));
    for (let i = 0; i < shown; i++) {
      const heart = hearts[i];
      drawHeart(heart.x, heart.y, heart.size, heart.rot, heart.alpha);
    }

    // Corazones cayendo
    updateFallingHearts(fallingHearts, cw, ch);
    drawFallingHearts(fallingHearts);

    // Brillo
    if (shown >= hearts.length) drawGlow(cw, ch);

    // Recalcula la copa a veces (por si cambia tamaño móvil)
    if (t % 45 === 0) hearts = makeHearts(140);

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  window.addEventListener("resize", () => {
    resizeCanvasForDevicePixelRatio();
  });
}

// Ajusta tamaño real del canvas a DPR pero dibujamos usando unidades CSS
function resizeCanvasForDevicePixelRatio() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();

  const cssW = rect.width || 420;
  const cssH = rect.height || 520;

  const nextW = Math.floor(cssW * dpr);
  const nextH = Math.floor(cssH * dpr);

  if (canvas.width !== nextW || canvas.height !== nextH) {
    canvas.width = nextW;
    canvas.height = nextH;
  }

  // Esto hace que 1 unidad en canvas = 1px CSS
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawTrunkAndBranches() {
  const rect = canvas.getBoundingClientRect();
  const cw = rect.width || 420;
  const ch = rect.height || 520;

  // 👇 pequeño ajuste en móvil para bajar un poquito todo
  const isMobile = cw < 520;
  const yShift = isMobile ? ch * 0.08 : 0;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Tronco
  ctx.strokeStyle = "rgba(90, 50, 30, 0.95)";
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(cw * 0.52, ch * 0.90 + yShift);
  ctx.bezierCurveTo(cw * 0.50, ch * 0.74 + yShift, cw * 0.57, ch * 0.62 + yShift, cw * 0.52, ch * 0.46 + yShift);
  ctx.stroke();

  // Rama izquierda
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(cw * 0.52, ch * 0.60 + yShift);
  ctx.bezierCurveTo(cw * 0.44, ch * 0.56 + yShift, cw * 0.38, ch * 0.50 + yShift, cw * 0.34, ch * 0.40 + yShift);
  ctx.stroke();

  // Rama derecha
  ctx.beginPath();
  ctx.moveTo(cw * 0.52, ch * 0.58 + yShift);
  ctx.bezierCurveTo(cw * 0.60, ch * 0.54 + yShift, cw * 0.68, ch * 0.48 + yShift, cw * 0.73, ch * 0.38 + yShift);
  ctx.stroke();

  // Ramitas
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cw * 0.44, ch * 0.52 + yShift);
  ctx.bezierCurveTo(cw * 0.40, ch * 0.50 + yShift, cw * 0.37, ch * 0.46 + yShift, cw * 0.36, ch * 0.44 + yShift);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cw * 0.61, ch * 0.50 + yShift);
  ctx.bezierCurveTo(cw * 0.64, ch * 0.48 + yShift, cw * 0.68, ch * 0.44 + yShift, cw * 0.70, ch * 0.41 + yShift);
  ctx.stroke();

  // Brillo del tronco
  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cw * 0.50, ch * 0.88 + yShift);
  ctx.bezierCurveTo(cw * 0.49, ch * 0.74 + yShift, cw * 0.55, ch * 0.64 + yShift, cw * 0.50, ch * 0.48 + yShift);
  ctx.stroke();

  ctx.restore();
}

function makeHearts(n) {
  const rect = canvas.getBoundingClientRect();
  const cw = rect.width || 420;
  const ch = rect.height || 520;

  const isMobile = cw < 520;
  const crownCenterY = isMobile ? ch * 0.46 : ch * 0.42; // más abajo en móvil

  const list = [];
  let guard = 0;

  while (list.length < n && guard < n * 30) {
    guard++;

    const rx = cw * 0.30;
    const ry = ch * 0.23;

    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());

    const x = cw * 0.52 + Math.cos(a) * rx * r;
    const y = crownCenterY + Math.sin(a) * ry * r;

    // Recorte para copa (evitar que se vayan arriba y se corten)
    if (y > ch * 0.72) continue;
    if (y < ch * 0.06) continue;

    const size = 8 + Math.random() * 18;
    const rot = (Math.random() - 0.5) * 0.9;
    const alpha = 0.65 + Math.random() * 0.30;

    list.push({ x, y, size, rot, alpha });
  }

  return list;
}

function drawHeart(x, y, size, rot, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(255, 45, 85, 0.95)";
  ctx.beginPath();

  const s = size;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(0, -s * 0.15, -s * 0.65, -s * 0.15, -s * 0.65, s * 0.35);
  ctx.bezierCurveTo(-s * 0.65, s * 0.85, 0, s * 1.05, 0, s * 1.30);
  ctx.bezierCurveTo(0, s * 1.05, s * 0.65, s * 0.85, s * 0.65, s * 0.35);
  ctx.bezierCurveTo(s * 0.65, -s * 0.15, 0, -s * 0.15, 0, s * 0.35);

  ctx.fill();

  // Brillito
  ctx.globalAlpha = alpha * 0.35;
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.ellipse(-s * 0.18, s * 0.15, s * 0.18, s * 0.12, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGlow(cw, ch) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  const g = ctx.createRadialGradient(cw * 0.52, ch * 0.45, 10, cw * 0.52, ch * 0.45, cw * 0.35);
  g.addColorStop(0, "rgba(255, 90, 170, 0.9)");
  g.addColorStop(1, "rgba(255, 90, 170, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cw, ch);
  ctx.restore();
}

// ====== Corazones cayendo (cámara lenta) ======
function makeFallingHearts(count) {
  const rect = canvas.getBoundingClientRect();
  const cw = rect.width || 420;
  const ch = rect.height || 520;

  const arr = [];
  for (let i = 0; i < count; i++) {
    arr.push(spawnFallingHeart(cw, ch, true));
  }
  return arr;
}

function spawnFallingHeart(cw, ch, randomY = false) {
  const x = cw * (0.18 + Math.random() * 0.68);
  const y = randomY ? ch * (Math.random() * 0.55) : -20 - Math.random() * 80;

  return {
    x,
    y,
    size: 8 + Math.random() * 16,
    rot: (Math.random() - 0.5) * 0.8,
    rotSpeed: (Math.random() - 0.5) * 0.006,
    drift: (Math.random() - 0.5) * 0.12,
    speed: 0.25 + Math.random() * 0.55,
    alpha: 0.35 + Math.random() * 0.35,
  };
}

function updateFallingHearts(falling, cw, ch) {
  for (const h of falling) {
    h.y += h.speed;
    h.x += h.drift;
    h.rot += h.rotSpeed;

    if (h.y > ch + 30 || h.x < -40 || h.x > cw + 40) {
      const nh = spawnFallingHeart(cw, ch, false);
      h.x = nh.x;
      h.y = nh.y;
      h.size = nh.size;
      h.rot = nh.rot;
      h.rotSpeed = nh.rotSpeed;
      h.drift = nh.drift;
      h.speed = nh.speed;
      h.alpha = nh.alpha;
    }
  }
}

function drawFallingHearts(falling) {
  for (const h of falling) {
    drawHeart(h.x, h.y, h.size, h.rot, h.alpha);
  }
}