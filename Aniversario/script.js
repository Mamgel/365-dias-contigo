/* =========================================================
   1. LIENZO NOCTURNO: ESTRELLAS, LUCIÉRNAGAS Y ESTRELLAS FUGACES
   ========================================================= */
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let stars = [];
let fireflies = [];
let shootingStars = [];

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
  resizeCanvas();
  initSky();
});
resizeCanvas();

// Distribución uniforme de estrellas y luciérnagas en toda la pantalla
function initSky() {
  const cols = 9;
  const rows = 12;
  const cellW = width / cols;
  const cellH = height / rows;
  stars = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      stars.push({
        x: c * cellW + Math.random() * cellW,
        y: r * cellH + Math.random() * cellH,
        r: Math.random() * 1.35 + 0.35,
        alpha: Math.random() * 0.8 + 0.15,
        speed: Math.random() * 0.014 + 0.004
      });
    }
  }

  const totalFireflies = 28;
  fireflies = Array.from({ length: totalFireflies }, (_, i) => {
    const startX = i % 2 === 0
      ? Math.random() * (width * 0.5)
      : width * 0.5 + Math.random() * (width * 0.5);
    return createFirefly(startX, Math.random() * height, false);
  });
}

function createFirefly(x = Math.random() * width, y = Math.random() * height, burst = false) {
  const isGold = Math.random() > 0.38;
  return {
    x,
    y,
    vx: (Math.random() - 0.5) * (burst ? 3.2 : 0.42),
    vy: (Math.random() - 0.5) * (burst ? 3.2 : 0.42) - (burst ? 0.8 : 0.08),
    r: Math.random() * 2.2 + 1.1,
    color: isGold ? '#facc15' : '#2dd4bf',
    alpha: burst ? 1 : Math.random() * 0.75 + 0.25,
    life: burst ? 90 : Infinity
  };
}

function spawnFireflyBurst(x, y, count = 18) {
  for (let i = 0; i < count; i++) {
    fireflies.push(createFirefly(x, y, true));
  }
}

function triggerShootingStars() {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      shootingStars.push({
        x: Math.random() * width * 0.8,
        y: Math.random() * height * 0.35,
        len: Math.random() * 90 + 60,
        speed: Math.random() * 9 + 8,
        alpha: 1
      });
    }, i * 280);
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, width, height);

  // Estrellas
  for (const s of stars) {
    s.alpha += s.speed;
    if (s.alpha > 1 || s.alpha < 0.15) s.speed *= -1;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
    ctx.fill();
  }

  // Luciérnagas
  for (let i = fireflies.length - 1; i >= 0; i--) {
    const f = fireflies[i];
    f.x += f.vx;
    f.y += f.vy;

    if (f.life !== Infinity) {
      f.life--;
      f.alpha = Math.max(0, f.life / 90);
      if (f.life <= 0) {
        fireflies.splice(i, 1);
        continue;
      }
    } else {
      if (f.x < 0) f.x = width;
      if (f.x > width) f.x = 0;
      if (f.y < 0) f.y = height;
      if (f.y > height) f.y = 0;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = f.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = f.color;
    ctx.globalAlpha = f.alpha;
    ctx.fill();
    ctx.restore();
  }

  // Estrellas fugaces
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const st = shootingStars[i];
    st.x += st.speed;
    st.y += st.speed * 0.55;
    st.alpha -= 0.018;

    if (st.alpha <= 0) {
      shootingStars.splice(i, 1);
      continue;
    }

    const grad = ctx.createLinearGradient(st.x, st.y, st.x - st.len, st.y - st.len * 0.55);
    grad.addColorStop(0, `rgba(254, 240, 138, ${st.alpha})`);
    grad.addColorStop(1, 'rgba(254, 240, 138, 0)');

    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(st.x - st.len, st.y - st.len * 0.55);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  requestAnimationFrame(animateCanvas);
}

initSky();
animateCanvas();

/* =========================================================
   2. NAVEGACIÓN ENTRE PANTALLAS E INTERACCIONES
   ========================================================= */
let currentScreen = 0;

function goToScreen(index) {
  document.querySelectorAll('.screen').forEach((sec, i) => {
    sec.classList.toggle('active', i === index);
  });
  currentScreen = index;
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (index === 2) {
    const orchid = document.getElementById('orchidSvg');
    if (orchid) {
      orchid.classList.remove('bloom-enter');
      void orchid.offsetWidth;
      orchid.classList.add('bloom-enter');
    }
    setTimeout(() => {
      spawnFireflyBurst(width * 0.5, height * 0.55, 26);
    }, 650);
  }
}

// Capítulo I: Iluminar fotogramas y abrir recuerdos secretos
function unlockCard(index) {
  const segment = document.querySelector(`.film-segment[data-index="${index}"]`);
  if (segment && !segment.classList.contains('unlocked')) {
    segment.classList.add('unlocked');
    const rect = segment.getBoundingClientRect();
    spawnFireflyBurst(rect.left + rect.width / 2, rect.top + 80, 16);
  }
}

function toggleSecret(index) {
  const segment = document.querySelector(`.film-segment[data-index="${index}"]`);
  if (segment) {
    segment.classList.add('unlocked');
    const rect = segment.getBoundingClientRect();
    spawnFireflyBurst(rect.left + rect.width / 2, rect.top + 80, 14);
  }
  const box = document.getElementById(`secret-${index}`);
  if (box) {
    box.classList.toggle('open');
  }
}

// Capítulo II: Interacción táctil con la Orquídea
const orchidSvg = document.getElementById('orchidSvg');

if (orchidSvg) {
  orchidSvg.addEventListener('click', (e) => {
    orchidSvg.classList.add('burst');
    setTimeout(() => orchidSvg.classList.remove('burst'), 450);

    const clientX = e.clientX || width / 2;
    const clientY = e.clientY || height * 0.52;
    spawnFireflyBurst(clientX, clientY, 20);
  });
}

// Capítulo III: Promesas interactivas
const promisesList = [
  "Prometo seguir escuchándote, ser comprensivo y celebrar cada uno de tus logros como si fueran míos.",
  "Prometo que nunca nos faltarán risas espontáneas, besos ni  abrazos que lo curen todo.",
  "Prometo cuidar nuestro amor con la misma paciencia y dedicación con la que florece una orquídea.",
  "Prometo construir contigo muchos más aniversarios llenos de aprendizajes, amor y felicidad."
];

function revealPromise(idx, btnEl) {
  document.querySelectorAll('.promise-orb').forEach((b) => b.classList.remove('active'));
  btnEl.classList.add('active');

  const display = document.getElementById('promiseDisplay');
  display.textContent = `“${promisesList[idx]}”`;

  const rect = btnEl.getBoundingClientRect();
  spawnFireflyBurst(rect.left + rect.width / 2, rect.top, 12);
}

/* =========================================================
   3. REPRODUCTOR AUTOMÁTICO EN LOOP
   ========================================================= */
const bgMusic = document.getElementById('bgMusic');
let isPlayingMusic = false;

if (bgMusic) {
  bgMusic.volume = 0.65;
  bgMusic.loop = true;
}

function startMusic() {
  if (!bgMusic || isPlayingMusic) return;
  bgMusic.play().then(() => {
    isPlayingMusic = true;
    document.removeEventListener('touchstart', startMusic);
    document.removeEventListener('click', startMusic);
  }).catch(() => {
    isPlayingMusic = false;
  });
}

window.addEventListener('DOMContentLoaded', startMusic);
document.addEventListener('touchstart', startMusic, { once: true });
document.addEventListener('click', startMusic, { once: true });