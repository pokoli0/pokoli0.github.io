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