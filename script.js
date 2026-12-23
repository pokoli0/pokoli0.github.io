// Seleccionamos el botón y el body
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Comprobamos si el usuario ya tenía guardado el modo oscuro
if (localStorage.getItem('theme') === 'dark') {
  body.classList.add('dark-mode');
  themeToggle.textContent = '☀️';
}

// Escuchamos el clic en el botón
themeToggle.addEventListener('click', () => {
  body.classList.toggle('dark-mode');
  
  // Cambiamos el icono y guardamos la preferencia
  if (body.classList.contains('dark-mode')) {
    themeToggle.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  } else {
    themeToggle.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  }
});

// Control de botones para el carrusel de proyectos
const carousel = document.getElementById('projects-carousel');
const btnLeft = document.getElementById('scroll-left');
const btnRight = document.getElementById('scroll-right');

if (carousel && btnLeft && btnRight) {
  btnLeft.addEventListener('click', () => {
    carousel.scrollBy({ left: -344, behavior: 'smooth' });
  });

  btnRight.addEventListener('click', () => {
    carousel.scrollBy({ left: 344, behavior: 'smooth' });
  });
}

// Barra lateral de XP y contador de Nivel (LVL 1 a LVL 5)
const xpFill = document.getElementById('xp-fill');
const xpLevel = document.getElementById('xp-level');
const xpPercent = document.getElementById('xp-percent');
let currentLevel = 1;

function updateXPBar() {
  if (!xpFill || !xpLevel || !xpPercent) return;

  const scrollTop = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
  const percent = Math.round(progress * 100);

  xpFill.style.height = `${percent}%`;
  xpPercent.textContent = `${percent}%`;

  // Calcula nivel del 1 al 5
  let newLevel = 1;
  if (percent >= 90) newLevel = 5;
  else if (percent >= 65) newLevel = 4;
  else if (percent >= 40) newLevel = 3;
  else if (percent >= 15) newLevel = 2;

  if (newLevel !== currentLevel) {
    currentLevel = newLevel;
    xpLevel.textContent = `LVL ${currentLevel}`;
    // Pequeño efecto de rebote al subir de nivel
    xpLevel.classList.remove('level-up');
    void xpLevel.offsetWidth; // Reinicia la animación
    xpLevel.classList.add('level-up');
    setTimeout(() => xpLevel.classList.remove('level-up'), 220);
  }
}

window.addEventListener('scroll', updateXPBar, { passive: true });
window.addEventListener('resize', updateXPBar);
updateXPBar();

// Modo Debug / Wireframe (bounding boxes + FPS real + coordenadas del ratón)
const debugToggle = document.getElementById('debug-toggle');
const debugHud = document.getElementById('debug-hud');
const debugFps = document.getElementById('debug-fps');
const debugMouse = document.getElementById('debug-mouse');
const debugViewport = document.getElementById('debug-viewport');

let debugActive = false;
let fpsFrameId = null;
let frameCount = 0;
let lastFpsTime = performance.now();

function updateViewportSize() {
  if (debugViewport) {
    debugViewport.textContent = `${window.innerWidth} × ${window.innerHeight}`;
  }
}

function trackFps(now) {
  if (!debugActive) return;
  frameCount++;
  const delta = now - lastFpsTime;

  if (delta >= 500) {
    const fps = Math.round((frameCount * 1000) / delta);
    if (debugFps) debugFps.textContent = fps;
    frameCount = 0;
    lastFpsTime = now;
  }

  fpsFrameId = requestAnimationFrame(trackFps);
}

function onDebugMouseMove(e) {
  if (debugActive && debugMouse) {
    debugMouse.textContent = `X: ${e.clientX} | Y: ${e.clientY}`;
  }
}

if (debugToggle && debugHud) {
  debugToggle.addEventListener('click', () => {
    debugActive = !debugActive;
    document.body.classList.toggle('debug-mode', debugActive);
    debugHud.hidden = !debugActive;
    debugToggle.textContent = debugActive ? '</> DEBUG: ON' : '</> DEBUG: OFF';

    if (debugActive) {
      updateViewportSize();
      frameCount = 0;
      lastFpsTime = performance.now();
      fpsFrameId = requestAnimationFrame(trackFps);
    } else if (fpsFrameId) {
      cancelAnimationFrame(fpsFrameId);
      fpsFrameId = null;
    }
  });

  window.addEventListener('mousemove', onDebugMouseMove, { passive: true });
  window.addEventListener('resize', updateViewportSize);
}

// Tooltips / burbujas de diálogo estilo RPG con efecto de escritura
const rpgTooltip = document.getElementById('rpg-tooltip');
const rpgTooltipTitle = document.getElementById('rpg-tooltip-title');
const rpgTooltipText = document.getElementById('rpg-tooltip-text');
let typingTimer = null;

function positionRpgTooltip(target) {
  if (!rpgTooltip) return;
  const rect = target.getBoundingClientRect();
  const tipRect = rpgTooltip.getBoundingClientRect();

  // Por defecto aparece centrado encima del elemento
  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  let top = rect.top - tipRect.height - 14;

  // Evita salirse por los lados
  const margin = 12;
  if (left < margin) left = margin;
  if (left + tipRect.width > window.innerWidth - margin) {
    left = window.innerWidth - tipRect.width - margin;
  }

  // Si no cabe arriba, lo coloca debajo
  if (top < margin) {
    top = rect.bottom + 14;
  }

  rpgTooltip.style.left = `${left}px`;
  rpgTooltip.style.top = `${top}px`;
}

function showRpgTooltip(target) {
  if (!rpgTooltip || !rpgTooltipTitle || !rpgTooltipText) return;

  const message = target.getAttribute('data-tooltip');
  if (!message) return;

  // Usa el texto del propio elemento como título pequeño (ej. "C++")
  const title = target.getAttribute('data-tooltip-title') || target.textContent.trim().slice(0, 28);
  rpgTooltipTitle.textContent = title;
  rpgTooltipText.textContent = '';

  rpgTooltip.hidden = false;
  rpgTooltip.classList.add('visible');

  // Limpia cualquier escritura anterior si cambias rápido de skill
  if (typingTimer) clearInterval(typingTimer);

  // Colocamos el recuadro antes y durante la escritura
  rpgTooltipText.textContent = message;
  positionRpgTooltip(target);
  rpgTooltipText.textContent = '';

  let index = 0;
  typingTimer = setInterval(() => {
    rpgTooltipText.textContent += message.charAt(index);
    index++;
    if (index >= message.length) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, 20); // Velocidad en ms por letra (bájalo a 12 si lo quieres más rápido)
}

function hideRpgTooltip() {
  if (!rpgTooltip) return;
  if (typingTimer) {
    clearInterval(typingTimer);
    typingTimer = null;
  }
  rpgTooltip.classList.remove('visible');
  rpgTooltip.hidden = true;
}

document.querySelectorAll('[data-tooltip]').forEach((el) => {
  el.addEventListener('mouseenter', () => showRpgTooltip(el));
  el.addEventListener('mouseleave', hideRpgTooltip);
  el.addEventListener('focus', () => showRpgTooltip(el));
  el.addEventListener('blur', hideRpgTooltip);
});

window.addEventListener('scroll', hideRpgTooltip, { passive: true });