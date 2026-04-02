/* === LÓGICA DE INTERACCIÓN DETALLE DE PRODUCTO (DINÁMICO) === */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Obtener el ID del producto desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id') || 'performer'; // Default a performer si no hay ID
    
    // 2. Buscar datos del producto
    const product = productsData[productId];
    
    if (!product) {
        // Manejo de error: Si el producto no existe, redirigir al catálogo
        window.location.href = 'catalogo.html';
        return;
    }

    // 3. Inyectar datos en el DOM
    renderProduct(product);

    // 4. Inicializar interacción (Galería, Cantidad, Filtros, etc.)
    initInteractions();

});

/**
 * Renderiza la información del producto en el DOM
 */
function renderProduct(p) {
    // Título y Breadcrumb
    document.title = `WinKey | ${p.name}`;
    const breadcrumb = document.getElementById('breadcrumb-current');
    if (breadcrumb) breadcrumb.textContent = p.name;
    
    const title = document.getElementById('product-title');
    if (title) title.textContent = p.name;

    // Imágenes y Galería
    const mainImg = document.getElementById('main-product-img');
    if (mainImg) {
        mainImg.src = p.mainImg;
        mainImg.alt = p.name;
    }

    const thumbList = document.getElementById('thumb-list');
    if (thumbList) {
        thumbList.style.display = 'flex';
        thumbList.innerHTML = p.thumbnails.map((img, idx) => `
            <div class="thumb ${idx === 0 ? 'active' : ''}" data-img="${img}">
                <img src="${img}" alt="Thumb ${idx + 1}">
            </div>
            <div class="thumb ${idx === 0 ? 'active' : ''}" data-img="${img}">
                <img src="${img}" alt="Thumb ${idx + 1}">
            </div>
        `).join('');
    }

    // Rating y Ventas
    const starsContainer = document.getElementById('product-stars');
    if (starsContainer) {
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(p.rating)) {
                starsHtml += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= p.rating) {
                starsHtml += '<i class="fas fa-star-half-alt"></i>';
            } else {
                starsHtml += '<i class="far fa-star"></i>';
            }
        }
        starsContainer.innerHTML = starsHtml;
    }
    
    const ratingText = document.getElementById('product-rating-text');
    if (ratingText) ratingText.textContent = `${p.rating} | ${p.sold} vendidos`;

    // Precio
    const priceAmount = document.getElementById('product-price-amount');
    if (priceAmount) priceAmount.textContent = p.price.toLocaleString('es-CO');

    // Características (Bullets)
    const bulletsList = document.getElementById('product-bullets');
    if (bulletsList) {
        bulletsList.innerHTML = p.bullets.map(b => `
            <li><i class="${b.icon}"></i> ${b.text}</li>
        `).join('');
    }

    // Stock y Opciones
    const stockLabel = document.getElementById('stock-label');
    if (stockLabel) stockLabel.textContent = `Stock (${p.stock})`;
    
    const qtyInput = document.getElementById('qty-input');
    if (qtyInput) qtyInput.max = p.stock;

    const optionsLabel = document.getElementById('options-label');
    if (optionsLabel) optionsLabel.textContent = p.category === 'audio' ? 'Tipo' : 'Color';

    const optionsContainer = document.getElementById('options-selector-container');
    if (optionsContainer) {
        optionsContainer.innerHTML = p.options.map((opt, idx) => `
            <button class="type-btn ${idx === 0 ? 'active' : ''}" data-type="${opt}">${opt}</button>
        `).join('');
    }
}

/**
 * Inicializa los eventos de la página de detalle
 */
function initInteractions() {
    /* --- 1. Galería de Imágenes --- */
    const mainImg = document.getElementById('main-product-img');
    const thumbnails = document.querySelectorAll('.thumb');

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => {
            thumbnails.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
            const newSrc = thumb.getAttribute('data-img');
            mainImg.style.opacity = '0';
            setTimeout(() => {
                mainImg.src = newSrc;
                mainImg.style.opacity = '1';
            }, 300);
        });
    });

    /* --- 2. Selector de Cantidad --- */
    const qtyInput = document.getElementById('qty-input');
    const btnPlus = document.getElementById('qty-plus');
    const btnMinus = document.getElementById('qty-minus');

    if (btnPlus && qtyInput) {
        btnPlus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value);
            let max = parseInt(qtyInput.getAttribute('max'));
            if (val < max) qtyInput.value = val + 1;
        });
    }

    if (btnMinus && qtyInput) {
        btnMinus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value);
            let min = parseInt(qtyInput.getAttribute('min'));
            if (val > min) qtyInput.value = val - 1;
        });
    }

    /* --- 3. Selector de Tipo/Opciones --- */
    const optionsContainer = document.getElementById('options-selector-container');
    if (optionsContainer) {
        optionsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('type-btn')) {
                const btns = optionsContainer.querySelectorAll('.type-btn');
                btns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
            }
        });
    }

    /* --- 4. Sistema de Pestañas (Tabs) --- */
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            tabPanes.forEach(pane => {
                pane.classList.remove('active');
                if (pane.id === target) pane.classList.add('active');
            });
        });
    });

    /* --- 5. Acordeones --- */
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            header.parentElement.classList.toggle('active');
        });
    });

    /* --- 6. Modal de Reseña --- */
    const modal = document.getElementById('review-modal');
    const openBtn = document.getElementById('open-review-modal');
    const closeBtns = document.querySelectorAll('.close-modal-btn');

    if (openBtn) {
        openBtn.addEventListener('click', () => {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    /* --- 7. Rating Interactivo en Modal --- */
    const starInput = document.querySelectorAll('.star-rating-input i');
    let currentRating = 0;
    
    starInput.forEach(star => {
        star.addEventListener('click', () => {
            const val = parseInt(star.getAttribute('data-val'));
            currentRating = val;
            starInput.forEach((s, idx) => {
                if (idx < val) {
                    s.classList.remove('far');
                    s.classList.add('fas');
                } else {
                    s.classList.remove('fas');
                    s.classList.add('far');
                }
            });
        });
        star.addEventListener('mouseover', () => {
            const val = parseInt(star.getAttribute('data-val'));
            starInput.forEach((s, idx) => {
                if (idx < val) s.style.transform = 'scale(1.2)';
            });
        });
        star.addEventListener('mouseout', () => {
            starInput.forEach(s => s.style.transform = '');
        });
    });

    /* --- 8. Simulación de Envío de Formulario con Validación --- */
    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (currentRating === 0) {
                alert('⚠️ Por favor, selecciona una calificación (estrellas) antes de enviar.');
                return;
            }
            alert('🚀 ¡Muchas gracias por tu reseña! Tu opinión ayuda a nuestra comunidad WinKey.');
            modal.classList.remove('active');
            document.body.style.overflow = '';
            reviewForm.reset();
            currentRating = 0;
            starInput.forEach(s => {
                s.classList.remove('fas');
                s.classList.add('far');
            });
        });
    }
}
