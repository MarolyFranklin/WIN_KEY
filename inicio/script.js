/* === INTERACTIVIDAD INICIO === */

// 1. Header Sticky: Cambia el fondo al hacer scroll
const header = document.getElementById('main-header');

if (header) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.style.background = 'rgba(15, 12, 41, 0.95)';
            header.style.boxShadow = '0 5px 20px rgba(0,0,0,0.5)';
        } else {
            header.style.background = 'var(--bg-header)';
            header.style.boxShadow = 'none';
        }
    });
}

// 2. Lógica del Carrusel de Productos
function initCarousel() {
    const track = document.querySelector('.carousel-track');
    const nextButton = document.querySelector('.carousel-next');
    const prevButton = document.querySelector('.carousel-prev');
    const dotsNav = document.querySelector('.carousel-nav');
    
    if (!track || !nextButton || !prevButton || !dotsNav) return;

    const slides = Array.from(track.children);
    const dots = Array.from(dotsNav.children);
    
    if (slides.length === 0) return;

    let currentSlideIndex = 0;

    const updateCarousel = (index) => {
        const slideWidth = slides[0].getBoundingClientRect().width;
        track.style.transform = `translateX(-${index * slideWidth}px)`;

        dots.forEach(dot => dot.classList.remove('active'));
        if (dots[index]) dots[index].classList.add('active');
    };

    nextButton.addEventListener('click', () => {
        if (currentSlideIndex < slides.length - 1) {
            currentSlideIndex++;
            updateCarousel(currentSlideIndex);
        }
    });

    prevButton.addEventListener('click', () => {
        if (currentSlideIndex > 0) {
            currentSlideIndex--;
            updateCarousel(currentSlideIndex);
        }
    });

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentSlideIndex = index;
            updateCarousel(currentSlideIndex);
        });
    });
}

// Hero: con sesión iniciada, CTA → catálogo
function initHeroCta() {
    const el = document.getElementById('hero-cta');
    if (!el || typeof winkeyGetStoredUser !== 'function') return;
    const u = winkeyGetStoredUser();
    if (u && u.token) {
        el.textContent = 'Comprar ahora';
        el.setAttribute('href', '../productos/catalogo.html');
    }
}

/**
 * Carrusel "Productos destacados": botones con data-product-id llaman a winkeyAddToCart → POST /api/carrito (como filtros.js).
 */
function initFeaturedAddToCart() {
    if (typeof winkeyAddToCart !== 'function') return;
    document.querySelectorAll('.featured-products .btn-add[data-product-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-product-id');
            if (!id) return;
            const r = await winkeyAddToCart(id, 1, '');
            if (r.needLogin) {
                alert(r.error + '\n\nTe llevamos a iniciar sesión.');
                window.location.href = '../auth/auth.html';
                return;
            }
            if (!r.ok) {
                alert(r.error || 'No se pudo añadir');
                return;
            }
            alert('Producto añadido al carrito.');
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initCarousel();
    initHeroCta();
    initFeaturedAddToCart();
    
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
});
