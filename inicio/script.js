/* === INTERACTIVIDAD INICIO === */

// 1. Header Sticky: Cambia el fondo al hacer scroll
const header = document.getElementById('main-header');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.style.background = 'rgba(15, 12, 41, 0.95)';
        header.style.boxShadow = '0 5px 20px rgba(0,0,0,0.5)';
    } else {
        header.style.background = 'var(--bg-header)';
        header.style.boxShadow = 'none';
    }
});

// 2. Lógica del Carrusel de Productos
const track = document.querySelector('.carousel-track');
const slides = Array.from(track.children);
const nextButton = document.querySelector('.carousel-next');
const prevButton = document.querySelector('.carousel-prev');
const dotsNav = document.querySelector('.carousel-nav');
const dots = Array.from(dotsNav.children);

let currentSlideIndex = 0;

const updateCarousel = (index) => {
    // Calculamos el desplazamiento (ancho de una tarjeta + gap)
    const slideWidth = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${index * slideWidth}px)`;

    // Actualizar dots
    dots.forEach(dot => dot.classList.remove('active'));
    dots[index].classList.add('active');
};

// Evento Siguiente
nextButton.addEventListener('click', () => {
    if (currentSlideIndex < slides.length - 1) {
        currentSlideIndex++;
        updateCarousel(currentSlideIndex);
    }
});

// Evento Anterior
prevButton.addEventListener('click', () => {
    if (currentSlideIndex > 0) {
        currentSlideIndex--;
        updateCarousel(currentSlideIndex);
    }
});

// Evento en Dots
dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        currentSlideIndex = index;
        updateCarousel(currentSlideIndex);
    });
});

// 3. Dropdowns (Simulados para el MVP)
const navLinks = document.querySelectorAll('.nav-links a');
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        if (link.textContent.includes('▼')) {
            e.preventDefault();
            alert('Esta sección se activará con la base de datos de productos.');
        }
    });
});
