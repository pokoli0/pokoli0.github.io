'use strict';

// Utilidad segura para localStorage (evita errores en modos privados restrictivos)
const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignora silenciosamente si el almacenamiento no está disponible
    }
  }
};

/* --------------------------------------------------------------------------
   1. Tema claro / oscuro
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const themeToggle = document.getElementById('theme-toggle');
  if (!themeToggle) return;

  const applyTheme = (isDark) => {
    document.body.classList.toggle('dark-mode', isDark);
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
  };

  applyTheme(storage.get('theme') === 'dark');

  themeToggle.addEventListener('click', () => {
    const isDark = !document.body.classList.contains('dark-mode');
    applyTheme(isDark);
    storage.set('theme', isDark ? 'dark' : 'light');
  });
}

/* --------------------------------------------------------------------------
   2. Menú desplegable en móvil
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (!navToggle || !navLinks) return;

  const setOpen = (isOpen) => {
    navLinks.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
    navToggle.textContent = isOpen ? '✕' : '☰';
  };

  navToggle.addEventListener('click', () => {
    setOpen(!navLinks.classList.contains('is-open'));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Librito interactivo (Qué he trabajado en la carrera)
   -------------------------------------------------------------------------- */
function initStudyBook() {
  const book = document.getElementById('study-book');
  const btnPrev = document.getElementById('book-prev');
  const btnNext = document.getElementById('book-next');
  const btnOpen = document.getElementById('book-open');
  const btnResetBack = document.getElementById('book-reset-back');
  const statusEl = document.getElementById('book-status');

  if (!book || !btnPrev || !btnNext || !statusEl) return;

  const sheets = Array.from(book.querySelectorAll('.book-sheet'));
  const pages = Array.from(book.querySelectorAll('.book-page'));
  const totalSheets = sheets.length;     // 5 hojas físicas (índices 0..4)
  const totalPages = pages.length;       // 10 caras: portada (0), áreas (1..8), contraportada (9)
  const mobileQuery = window.matchMedia('(max-width: 768px)');

  // Estado para escritorio (pliegos 0..5) y para móvil (páginas 0..9)
  let spread = 0;
  let mobilePage = 0;

  function renderDesktop() {
    book.classList.toggle('is-cover', spread === 0);
    book.classList.toggle('is-open', spread > 0 && spread < totalSheets);
    book.classList.toggle('is-back', spread === totalSheets);

    sheets.forEach((sheet, index) => {
      const flipped = index < spread;
      sheet.classList.toggle('is-flipped', flipped);
      // Mantiene arriba la hoja más cercana al pliego activo en ambos lados
      sheet.style.zIndex = String(flipped ? index + 1 : totalSheets - index);
    });

    // Actualiza accesibilidad: solo las caras visibles quedan expuestas
    const visiblePages = new Set(
      spread === 0
        ? [0]
        : spread === totalSheets
          ? [totalPages - 1]
          : [spread * 2 - 1, spread * 2]
    );

    pages.forEach((page) => {
      const num = Number(page.dataset.page);
      page.classList.remove('is-mobile-active');
      page.setAttribute('aria-hidden', String(!visiblePages.has(num)));
    });

    if (spread === 0) {
      statusEl.textContent = 'Portada';
    } else if (spread === totalSheets) {
      statusEl.textContent = 'Contraportada';
    } else {
      statusEl.textContent = `Págs. ${spread * 2 - 1}–${spread * 2} de 8`;
    }

    btnPrev.disabled = spread === 0;
    btnNext.disabled = spread === totalSheets;
  }

  function renderMobile() {
    book.classList.remove('is-cover', 'is-open', 'is-back');
    sheets.forEach((sheet) => {
      sheet.classList.remove('is-flipped');
      sheet.style.zIndex = '';
    });

    pages.forEach((page) => {
      const isCurrent = Number(page.dataset.page) === mobilePage;
      page.classList.toggle('is-mobile-active', isCurrent);
      page.setAttribute('aria-hidden', String(!isCurrent));
    });

    if (mobilePage === 0) {
      statusEl.textContent = 'Portada';
    } else if (mobilePage === totalPages - 1) {
      statusEl.textContent = 'Contraportada';
    } else {
      statusEl.textContent = `Pág. ${mobilePage} de 8`;
    }

    btnPrev.disabled = mobilePage === 0;
    btnNext.disabled = mobilePage === totalPages - 1;
  }

  function render() {
    if (mobileQuery.matches) {
      renderMobile();
    } else {
      renderDesktop();
    }
  }

  function goNext() {
    if (mobileQuery.matches) {
      if (mobilePage < totalPages - 1) {
        mobilePage++;
        render();
      }
    } else if (spread < totalSheets) {
      spread++;
      render();
    }
  }

  function goPrev() {
    if (mobileQuery.matches) {
      if (mobilePage > 0) {
        mobilePage--;
        render();
      }
    } else if (spread > 0) {
      spread--;
      render();
    }
  }

  function resetToCover() {
    spread = 0;
    mobilePage = 0;
    render();
  }

  btnNext.addEventListener('click', goNext);
  btnPrev.addEventListener('click', goPrev);
  if (btnOpen) btnOpen.addEventListener('click', goNext);
  if (btnResetBack) btnResetBack.addEventListener('click', resetToCover);

  // En escritorio, hacer clic en la cara derecha avanza y en la izquierda retrocede
  book.addEventListener('click', (e) => {
    if (mobileQuery.matches) return;
    if (e.target.closest('button, a')) return;

    if (e.target.closest('.book-page-front')) {
      goNext();
    } else if (e.target.closest('.book-page-back')) {
      goPrev();
    }
  });

  // Navegación con flechas cuando el foco está dentro del libro
  book.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  });

  // Sincroniza la página al cruzar el punto de corte móvil / escritorio
  mobileQuery.addEventListener('change', (e) => {
    if (e.matches) {
      mobilePage = spread === 0 ? 0 : spread === totalSheets ? totalPages - 1 : spread * 2 - 1;
    } else {
      spread = mobilePage === 0 ? 0 : mobilePage === totalPages - 1 ? totalSheets : Math.ceil(mobilePage / 2);
    }
    render();
  });

  render();
}

/* --------------------------------------------------------------------------
   4. Barra lateral de XP y contador de nivel (LVL 1 a LVL 5)
   -------------------------------------------------------------------------- */
function initXPBar() {
  const xpFill = document.getElementById('xp-fill');
  const xpLevel = document.getElementById('xp-level');
  const xpPercent = document.getElementById('xp-percent');
  if (!xpFill || !xpLevel || !xpPercent) return;

  let currentLevel = 1;

  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
    const percent = Math.round(progress * 100);

    xpFill.style.height = `${percent}%`;
    xpPercent.textContent = `${percent}%`;

    let newLevel = 1;
    if (percent >= 90) newLevel = 5;
    else if (percent >= 65) newLevel = 4;
    else if (percent >= 40) newLevel = 3;
    else if (percent >= 15) newLevel = 2;

    if (newLevel !== currentLevel) {
      currentLevel = newLevel;
      xpLevel.textContent = `LVL ${currentLevel}`;
      xpLevel.classList.remove('level-up');
      void xpLevel.offsetWidth; // Fuerza reflujo para reiniciar el rebote
      xpLevel.classList.add('level-up');
      window.setTimeout(() => xpLevel.classList.remove('level-up'), 220);
    }
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* --------------------------------------------------------------------------
   5. Modo Debug / Wireframe (HUD con FPS, ratón y viewport)
   -------------------------------------------------------------------------- */
function initDebugMode() {
  const debugToggle = document.getElementById('debug-toggle');
  const debugHud = document.getElementById('debug-hud');
  const debugFps = document.getElementById('debug-fps');
  const debugMouse = document.getElementById('debug-mouse');
  const debugViewport = document.getElementById('debug-viewport');
  if (!debugToggle || !debugHud) return;

  let debugActive = false;
  let fpsFrameId = null;
  let frameCount = 0;
  let lastFpsTime = performance.now();

  const updateViewportSize = () => {
    if (debugViewport) {
      debugViewport.textContent = `${window.innerWidth} × ${window.innerHeight}`;
    }
  };

  const trackFps = (now) => {
    if (!debugActive) return;
    frameCount++;
    const delta = now - lastFpsTime;

    if (delta >= 500) {
      if (debugFps) debugFps.textContent = String(Math.round((frameCount * 1000) / delta));
      frameCount = 0;
      lastFpsTime = now;
    }

    fpsFrameId = window.requestAnimationFrame(trackFps);
  };

  debugToggle.addEventListener('click', () => {
    debugActive = !debugActive;
    document.body.classList.toggle('debug-mode', debugActive);
    debugHud.hidden = !debugActive;
    debugHud.setAttribute('aria-hidden', String(!debugActive));
    debugToggle.setAttribute('aria-pressed', String(debugActive));
    debugToggle.textContent = debugActive ? '</> DEBUG: ON' : '</> DEBUG: OFF';

    if (debugActive) {
      updateViewportSize();
      frameCount = 0;
      lastFpsTime = performance.now();
      fpsFrameId = window.requestAnimationFrame(trackFps);
    } else if (fpsFrameId !== null) {
      window.cancelAnimationFrame(fpsFrameId);
      fpsFrameId = null;
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (debugActive && debugMouse) {
      debugMouse.textContent = `X: ${e.clientX} | Y: ${e.clientY}`;
    }
  }, { passive: true });

  window.addEventListener('resize', updateViewportSize);
}

/* --------------------------------------------------------------------------
   6. Tooltips RPG con efecto máquina de escribir
   -------------------------------------------------------------------------- */
function initRpgTooltips() {
  const tooltip = document.getElementById('rpg-tooltip');
  const titleEl = document.getElementById('rpg-tooltip-title');
  const textEl = document.getElementById('rpg-tooltip-text');
  if (!tooltip || !titleEl || !textEl) return;

  let typingTimer = null;
  let activeTarget = null;
  const isTouchDevice = () => window.matchMedia('(hover: none)').matches;

  function positionTooltip(target) {
    const rect = target.getBoundingClientRect();
    const tipRect = tooltip.getBoundingClientRect();
    const margin = 12;

    let left = rect.left + rect.width / 2 - tipRect.width / 2;
    let top = rect.top - tipRect.height - 14;

    if (left < margin) left = margin;
    if (left + tipRect.width > window.innerWidth - margin) {
      left = window.innerWidth - tipRect.width - margin;
    }
    if (top < margin) {
      top = rect.bottom + 14;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function hideTooltip() {
    if (typingTimer !== null) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }
    if (activeTarget) {
      activeTarget.removeAttribute('aria-describedby');
      activeTarget = null;
    }
    tooltip.classList.remove('visible');
    tooltip.hidden = true;
    tooltip.setAttribute('aria-hidden', 'true');
  }

  function showTooltip(target) {
    const message = target.getAttribute('data-tooltip');
    if (!message) return;

    if (typingTimer !== null) {
      window.clearInterval(typingTimer);
      typingTimer = null;
    }
    if (activeTarget && activeTarget !== target) {
      activeTarget.removeAttribute('aria-describedby');
    }

    activeTarget = target;
    target.setAttribute('aria-describedby', 'rpg-tooltip');

    const title = target.getAttribute('data-tooltip-title') || target.textContent.trim().slice(0, 28);
    titleEl.textContent = title;

    // Inserta el texto completo un instante para medir bien la caja antes de animar
    textEl.textContent = message;
    tooltip.hidden = false;
    tooltip.setAttribute('aria-hidden', 'false');
    positionTooltip(target);
    tooltip.classList.add('visible');

    textEl.textContent = '';
    let index = 0;
    typingTimer = window.setInterval(() => {
      textEl.textContent += message.charAt(index);
      index++;
      if (index >= message.length) {
        window.clearInterval(typingTimer);
        typingTimer = null;
      }
    }, 18);
  }

  document.querySelectorAll('[data-tooltip]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      if (!isTouchDevice()) showTooltip(el);
    });
    el.addEventListener('mouseleave', () => {
      if (!isTouchDevice()) hideTooltip();
    });
    el.addEventListener('focus', () => showTooltip(el));
    el.addEventListener('blur', hideTooltip);
    el.addEventListener('click', (e) => {
      if (!isTouchDevice()) return;
      e.stopPropagation();
      if (activeTarget === el) {
        hideTooltip();
      } else {
        showTooltip(el);
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (activeTarget && !e.target.closest('[data-tooltip]')) {
      hideTooltip();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideTooltip();
  });

  window.addEventListener('scroll', hideTooltip, { passive: true });
  window.addEventListener('resize', hideTooltip);
}

/* Inicialización general */
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileNav();
  initStudyBook();
  initXPBar();
  initDebugMode();
  initRpgTooltips();
});