/* === DETALLE: datos desde API (fallback productsData) + añadir al carrito === */

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id') || 'performer';

    let product = null;
    try {
        const res = await fetch(winkeyApiUrl('/productos/' + encodeURIComponent(productId)));
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok && data.producto) {
            product = data.producto;
        }
    } catch (e) {
        console.warn('API producto no disponible, se usa datos locales si existen.', e);
    }

    if (!product && typeof productsData !== 'undefined') {
        product = productsData[productId];
    }

    if (!product) {
        window.location.href = 'catalogo.html';
        return;
    }

    renderProduct(product);
    initInteractions(product);
    loadFeedback(productId);
});

// Variables globales para paginación
let allReviews = [];
let allQuestions = [];
let reviewsLimit = 3;
let questionsLimit = 3;

async function loadFeedback(productId) {
    // 1. Cargar Reseñas
    try {
        const res = await fetch(winkeyApiUrl(`/productos/${productId}/resenas`));
        const data = await res.json();
        if (data.ok) {
            allReviews = data.resenas;
            renderReviewsList(allReviews.slice(0, reviewsLimit), allReviews.length);
            updateAverageRating(allReviews);
        }
    } catch (e) {
        console.error('Error cargando reseñas:', e);
    }

    // 2. Cargar Preguntas
    try {
        const res = await fetch(winkeyApiUrl(`/productos/${productId}/preguntas`));
        const data = await res.json();
        if (data.ok) {
            allQuestions = data.preguntas;
            renderQuestionsList(allQuestions.slice(0, questionsLimit), allQuestions.length);
        }
    } catch (e) {
        console.error('Error cargando preguntas:', e);
    }
}

function updateAverageRating(resenas) {
    const total = resenas.length;
    const avg = total > 0 ? (resenas.reduce((acc, r) => acc + r.puntuacion, 0) / total) : 0;
    const rounded = Math.round(avg * 10) / 10;

    // 1. Actualizar números principales
    const avgText = document.getElementById('average-rating-text');
    if (avgText) avgText.textContent = total > 0 ? rounded : "0.0";

    const totalText = document.getElementById('total-reviews-text');
    if (totalText) totalText.textContent = `${total} reseñas`;

    // 2. Actualizar estrellas en cabecera y resumen
    const starsContainer = document.getElementById('product-stars');
    const summaryStars = document.getElementById('summary-stars');
    
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(avg)) {
            starsHtml += '<i class="fas fa-star"></i>';
        } else if (i - 0.5 <= avg) {
            starsHtml += '<i class="fas fa-star-half-alt"></i>';
        } else {
            starsHtml += '<i class="far fa-star"></i>';
        }
    }
    
    if (starsContainer) starsContainer.innerHTML = starsHtml;
    if (summaryStars) summaryStars.innerHTML = starsHtml;

    // 3. Actualizar Barras de Progreso
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    resenas.forEach(r => {
        if (counts[r.puntuacion] !== undefined) counts[r.puntuacion]++;
    });

    for (let i = 1; i <= 5; i++) {
        const barFill = document.getElementById(`bar-${i}`);
        const countSpan = document.getElementById(`count-${i}`);
        if (barFill && countSpan) {
            const pct = total > 0 ? (counts[i] / total) * 100 : 0;
            barFill.style.width = `${pct}%`;
            countSpan.textContent = counts[i];
        }
    }

    const ratingText = document.getElementById('product-rating-text');
    if (ratingText) {
        const vendidos = ratingText.textContent.split('|')[1] || '0 vendidos';
        ratingText.textContent = `| ${vendidos.trim()}`;
    }
}

function renderReviewsList(resenas, totalFullCount) {
    const container = document.getElementById('reviews-list');
    const tabBtn = document.querySelector('.tab-btn[data-tab="reviews-list"]');
    const pagination = document.getElementById('reviews-pagination');
    
    if (tabBtn) tabBtn.textContent = `Reseñas (${totalFullCount})`;
    if (!container) return;

    if (totalFullCount === 0) {
        container.innerHTML = '<p class="empty-msg">Aún no hay reseñas para este producto.</p>';
        if (pagination) pagination.style.display = 'none';
        return;
    }

    // Mostrar/ocultar botón de "Mostrar más"
    if (pagination) {
        pagination.style.display = (totalFullCount > resenas.length) ? 'block' : 'none';
    }

    container.innerHTML = resenas.map(r => `
        <div class="review-card glass">
            <div class="review-user-info">
                <img src="${r.usuario_avatar || '../assets/img/perfil.jpg'}" alt="User" class="user-avatar">
                <div class="user-meta">
                    <span class="user-name">${r.usuario_nombre}</span>
                    <span class="review-date">${r.creado_en}</span>
                </div>
            </div>
            <div class="review-content">
                <div class="stars small">
                    ${Array(5).fill(0).map((_, i) => `
                        <i class="${i < r.puntuacion ? 'fas' : 'far'} fa-star"></i>
                    `).join('')}
                </div>
                <h4>${r.titulo}</h4>
                <p>${r.contenido}</p>
            </div>
        </div>
    `).join('');
}

function renderQuestionsList(preguntas, totalFullCount) {
    const container = document.getElementById('questions-list');
    const tabBtn = document.querySelector('.tab-btn[data-tab="questions-list"]');
    const pagination = document.getElementById('questions-pagination');
    
    if (tabBtn) tabBtn.textContent = `Preguntas (${totalFullCount})`;
    if (!container) return;

    // Mostrar/ocultar botón de "Mostrar más"
    if (pagination) {
        pagination.style.display = (totalFullCount > preguntas.length) ? 'block' : 'none';
    }

    let html = `
        <div class="ask-question-box">
            <textarea id="pregunta-input" placeholder="¿Tienes alguna duda sobre este producto? Pregunta aquí..."></textarea>
            <button id="btn-send-question" class="btn-outline">Hacer pregunta</button>
        </div>
        <div class="questions-items">
    `;

    if (preguntas.length === 0) {
        html += '<p class="empty-msg">No hay preguntas aún. ¡Sé el primero en preguntar!</p>';
    } else {
        html += preguntas.map(p => `
            <div class="question-card glass">
                <div class="question-header">
                    <span class="user-name">${p.usuario_nombre}</span>
                    <span class="date">${p.creado_en}</span>
                </div>
                <div class="question-main">
                    <p class="question-text"><strong>P:</strong> ${p.pregunta}</p>
                    <button class="btn-reply-toggle" data-qid="${p.id}"><i class="fas fa-reply"></i> Responder</button>
                </div>
                
                <!-- Formulario para responder (oculto por defecto) -->
                <div class="reply-form" id="reply-form-${p.id}" style="display:none;">
                    <textarea placeholder="Escribe tu respuesta..."></textarea>
                    <button class="btn-send-reply" data-qid="${p.id}">Enviar respuesta</button>
                </div>

                <!-- Lista de respuestas -->
                <div class="answers-list">
                    ${(p.respuestas || []).map(r => `
                        <div class="answer-item">
                            <div class="answer-meta">
                                <span class="answer-user">${r.usuario_nombre}</span>
                                <span class="answer-date">${r.creado_en}</span>
                            </div>
                            <p class="answer-text"><strong>R:</strong> ${r.respuesta}</p>
                        </div>
                    `).join('')}
                    ${(!p.respuestas || p.respuestas.length === 0) ? '<p class="no-answers">Sin respuestas aún.</p>' : ''}
                </div>
            </div>
        `).join('');
    }

    html += '</div>';
    container.innerHTML = html;

    // --- Listeners ---

    // 1. Enviar nueva pregunta
    const btnQ = document.getElementById('btn-send-question');
    if (btnQ) {
        btnQ.addEventListener('click', async () => {
            const txt = document.getElementById('pregunta-input').value.trim();
            if (!txt) return;

            const urlParams = new URLSearchParams(window.location.search);
            const pid = urlParams.get('id') || 'performer';

            const res = await fetch(winkeyApiUrl(`/productos/${pid}/preguntas`), {
                method: 'POST',
                headers: winkeyAuthHeaders(),
                body: JSON.stringify({ pregunta: txt })
            });

            const data = await res.json();
            if (data.ok) {
                alert('Pregunta enviada con éxito');
                loadFeedback(pid);
            } else {
                alert(data.error || 'Debes iniciar sesión para preguntar');
                if (res.status === 401) window.location.href = '../auth/auth.html';
            }
        });
    }

    // 2. Mostrar/ocultar formulario de respuesta
    container.querySelectorAll('.btn-reply-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const qid = btn.getAttribute('data-qid');
            const form = document.getElementById(`reply-form-${qid}`);
            if (form) {
                form.style.display = form.style.display === 'none' ? 'flex' : 'none';
            }
        });
    });

    // 3. Enviar respuesta a una pregunta
    container.querySelectorAll('.btn-send-reply').forEach(btn => {
        btn.addEventListener('click', async () => {
            const qid = btn.getAttribute('data-qid');
            const form = document.getElementById(`reply-form-${qid}`);
            const txt = form.querySelector('textarea').value.trim();
            
            if (!txt) return;

            const res = await fetch(winkeyApiUrl(`/preguntas/${qid}/respuestas`), {
                method: 'POST',
                headers: winkeyAuthHeaders(),
                body: JSON.stringify({ respuesta: txt })
            });

            const data = await res.json();
            if (data.ok) {
                alert('Respuesta publicada');
                const urlParams = new URLSearchParams(window.location.search);
                const pid = urlParams.get('id') || 'performer';
                loadFeedback(pid);
            } else {
                alert(data.error || 'Error al responder');
                if (res.status === 401) window.location.href = '../auth/auth.html';
            }
        });
    });
}

function fillDetailAccordions(p) {
    const sinDatos =
        'Ficha ampliada no disponible. Activa el servidor Flask y, si faltan columnas en MySQL, ejecuta backend/migrations/migrate_productos_detalle_textos.sql.';
    function setBlock(id, valor) {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = '';
        const text = valor != null && String(valor).trim() !== '' ? String(valor).trim() : sinDatos;
        const node = document.createElement('p');
        node.className = 'accordion-text-body';
        node.style.whiteSpace = 'pre-line';
        node.textContent = text;
        el.appendChild(node);
    }
    setBlock('accordion-caracteristicas', p.textoCaracteristicas);
    setBlock('accordion-diseno', p.texto_diseno || p.textoDiseno);
    setBlock('accordion-paquete', p.texto_paquete || p.textoPaquete);
    setBlock('accordion-software', p.texto_software || p.textoSoftware);
}

function renderProduct(p) {
    document.title = `WinKey | ${p.name}`;
    const breadcrumb = document.getElementById('breadcrumb-current');
    if (breadcrumb) breadcrumb.textContent = p.name;

    const title = document.getElementById('product-title');
    if (title) title.textContent = p.name;

    const mainImg = document.getElementById('main-product-img');
    if (mainImg) {
        const first = winkeyProductImgSrcFirst(p.id);
        mainImg.src = first;
        mainImg.alt = p.name;
        mainImg.setAttribute('data-pid', p.id);
        mainImg.setAttribute('data-legacy-src', p.mainImg || '');
        mainImg.setAttribute('data-img-step', '0');
        mainImg.onerror = function () {
            winkeyProductImgOnError(this);
        };
    }

    const thumbList = document.getElementById('thumb-list');
    if (thumbList) {
        thumbList.style.display = 'flex';
        const first = winkeyProductImgSrcFirst(p.id);
        const legacy = typeof winkeyEscapeAttr === 'function' ? winkeyEscapeAttr(p.mainImg || '') : '';
        thumbList.innerHTML = `
            <div class="thumb active" data-img="${first}">
                <img src="${first}" alt="Miniatura" data-pid="${String(p.id).replace(/"/g, '&quot;')}" data-legacy-src="${legacy}" data-img-step="0" onerror="winkeyProductImgOnError(this)">
            </div>
        `;
    }

    // Estrellas iniciales (luego se sobreescriben con loadFeedback si hay reseñas)
    const starsContainer = document.getElementById('product-stars');
    if (starsContainer) {
        let starsHtml = '';
        const r = Number(p.rating);
        for (let i = 1; i <= 5; i++) {
            if (i <= Math.floor(r)) {
                starsHtml += '<i class="fas fa-star"></i>';
            } else if (i - 0.5 <= r) {
                starsHtml += '<i class="fas fa-star-half-alt"></i>';
            } else {
                starsHtml += '<i class="far fa-star"></i>';
            }
        }
        starsContainer.innerHTML = starsHtml;
    }

    const ratingText = document.getElementById('product-rating-text');
    if (ratingText) ratingText.textContent = `${p.rating} | ${p.sold} vendidos`;

    const priceAmount = document.getElementById('product-price-amount');
    if (priceAmount) priceAmount.textContent = Number(p.price).toLocaleString('es-CO');

    const bulletsList = document.getElementById('product-bullets');
    if (bulletsList && p.bullets) {
        const bullets = typeof p.bullets === 'string' ? JSON.parse(p.bullets) : p.bullets;
        bulletsList.innerHTML = bullets
            .map((b) => `<li><i class="${b.icon}"></i> ${b.text}</li>`)
            .join('');
    }

    const stockLabel = document.getElementById('stock-label');
    if (stockLabel) stockLabel.textContent = `Stock (${p.stock})`;

    const qtyInput = document.getElementById('qty-input');
    if (qtyInput) qtyInput.max = p.stock;

    const optionsLabel = document.getElementById('options-label');
    if (optionsLabel) optionsLabel.textContent = p.category === 'audio' ? 'Tipo' : 'Color';

    const optionsContainer = document.getElementById('options-selector-container');
    if (optionsContainer && p.options) {
        const options = typeof p.options === 'string' ? JSON.parse(p.options) : p.options;
        optionsContainer.innerHTML = options
            .map(
                (opt, idx) => `
            <button type="button" class="type-btn ${idx === 0 ? 'active' : ''}" data-type="${String(opt).replace(/"/g, '&quot;')}">${opt}</button>
        `
            )
            .join('');
    }

    fillDetailAccordions(p);
    
    // Desactivar botones si no hay stock
    updateStockDisplay(p);
}

function updateStockDisplay(p) {
    const stockLabel = document.getElementById('stock-label');
    const addBtn = document.querySelector('.btn-add-cart');
    const buyBtn = document.querySelector('.btn-buy-now');
    const qtyInput = document.getElementById('qty-input');
    
    if (stockLabel) {
        if (p.stock <= 0) {
            stockLabel.textContent = 'AGOTADO';
            stockLabel.style.color = '#ff4d4d';
            stockLabel.style.fontWeight = '800';
            stockLabel.style.textShadow = '0 0 10px rgba(255, 77, 77, 0.3)';
        } else {
            stockLabel.textContent = `En Stock (${p.stock})`;
            stockLabel.style.color = 'var(--brand-cyan)';
            stockLabel.style.fontWeight = '600';
            stockLabel.style.textShadow = 'none';
        }
    }


    if (p.stock <= 0) {
        if (addBtn) {
            addBtn.disabled = true;
            addBtn.innerHTML = '<i class="fas fa-ban"></i> AGOTADO';
            addBtn.style.opacity = '0.5';
            addBtn.style.cursor = 'not-allowed';
        }
        if (buyBtn) {
            buyBtn.disabled = true;
            buyBtn.innerHTML = 'SIN STOCK';
            buyBtn.style.opacity = '0.5';
            buyBtn.style.cursor = 'not-allowed';
        }
        if (qtyInput) qtyInput.value = '0';
    } else {
        if (addBtn) {
            addBtn.disabled = false;
            addBtn.innerHTML = '<i class="fas fa-shopping-cart"></i> AÑADIR AL CARRITO';
            addBtn.style.opacity = '1';
            addBtn.style.cursor = 'pointer';
        }
        if (buyBtn) {
            buyBtn.disabled = false;
            buyBtn.innerHTML = 'COMPRAR AHORA';
            buyBtn.style.opacity = '1';
            buyBtn.style.cursor = 'pointer';
        }
    }
}

function initInteractions(product) {
    const mainImg = document.getElementById('main-product-img');
    const thumbnails = document.querySelectorAll('.thumb');

    thumbnails.forEach((thumb) => {
        thumb.addEventListener('click', () => {
            thumbnails.forEach((t) => t.classList.remove('active'));
            thumb.classList.add('active');
            const newSrc = thumb.getAttribute('data-img');
            if (mainImg) {
                mainImg.style.opacity = '0';
                setTimeout(() => {
                    mainImg.src = newSrc;
                    mainImg.style.opacity = '1';
                }, 300);
            }
        });
    });

    const qtyInput = document.getElementById('qty-input');
    const btnPlus = document.getElementById('qty-plus');
    const btnMinus = document.getElementById('qty-minus');

    if (btnPlus && qtyInput) {
        btnPlus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value, 10);
            const max = parseInt(qtyInput.getAttribute('max'), 10);
            if (val < max) qtyInput.value = String(val + 1);
        });
    }

    if (btnMinus && qtyInput) {
        btnMinus.addEventListener('click', () => {
            let val = parseInt(qtyInput.value, 10);
            const min = parseInt(qtyInput.getAttribute('min'), 10);
            if (val > min) qtyInput.value = String(val - 1);
        });
    }

    const optionsContainer = document.getElementById('options-selector-container');
    if (optionsContainer) {
        optionsContainer.addEventListener('click', (e) => {
            if (e.target.classList.contains('type-btn')) {
                const btns = optionsContainer.querySelectorAll('.type-btn');
                btns.forEach((b) => b.classList.remove('active'));
                e.target.classList.add('active');
            }
        });
    }

    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            tabButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            tabPanes.forEach((pane) => {
                pane.classList.remove('active');
                if (pane.id === target) pane.classList.add('active');
            });
        });
    });

    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach((header) => {
        header.addEventListener('click', () => {
            header.parentElement.classList.toggle('active');
        });
    });

    const modal = document.getElementById('review-modal');
    const openBtn = document.getElementById('open-review-modal');
    const closeBtns = document.querySelectorAll('.close-modal-btn');

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            const u = winkeyGetStoredUser();
            if (!u || !u.token) {
                alert('Debes iniciar sesión para escribir una reseña.');
                window.location.href = '../auth/auth.html';
                return;
            }
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    closeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            if (modal) modal.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal && modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    const starInput = document.querySelectorAll('.star-rating-input i');
    let currentRating = 0;

    starInput.forEach((star) => {
        star.addEventListener('click', () => {
            const val = parseInt(star.getAttribute('data-val'), 10);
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
            const val = parseInt(star.getAttribute('data-val'), 10);
            starInput.forEach((s, idx) => {
                if (idx < val) s.style.transform = 'scale(1.2)';
            });
        });
    });

    // Listeners para "Mostrar más"
    const btnMoreReviews = document.getElementById('btn-load-more-reviews');
    if (btnMoreReviews) {
        btnMoreReviews.addEventListener('click', () => {
            reviewsLimit = allReviews.length; // Mostrar todas
            renderReviewsList(allReviews, allReviews.length);
        });
    }

    const btnMoreQuestions = document.getElementById('btn-load-more-questions');
    if (btnMoreQuestions) {
        btnMoreQuestions.addEventListener('click', () => {
            questionsLimit = allQuestions.length; // Mostrar todas
            renderQuestionsList(allQuestions, allQuestions.length);
        });
    }

    const reviewForm = document.getElementById('review-form');
    if (reviewForm) {
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (currentRating === 0) {
                alert('⚠️ Por favor, selecciona una calificación (estrellas) antes de enviar.');
                return;
            }

            const payload = {
                puntuacion: currentRating,
                titulo: document.getElementById('review-title').value,
                contenido: document.getElementById('review-content').value,
                es_anonimo: document.getElementById('review-anon').checked
            };

            const res = await fetch(winkeyApiUrl(`/productos/${product.id}/resenas`), {
                method: 'POST',
                headers: winkeyAuthHeaders(),
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.ok) {
                alert('🚀 ¡Muchas gracias por tu reseña! Tu opinión ayuda a nuestra comunidad WinKey.');
                if (modal) modal.classList.remove('active');
                document.body.style.overflow = '';
                reviewForm.reset();
                currentRating = 0;
                starInput.forEach((s) => {
                    s.classList.remove('fas');
                    s.classList.add('far');
                });
                loadFeedback(product.id);
            } else {
                alert(data.error || 'Error al enviar reseña');
            }
        });
    }

    const addBtn = document.querySelector('.btn-add-cart');
    if (addBtn) {
        addBtn.addEventListener('click', async () => {
            const qtyEl = document.getElementById('qty-input');
            const qty = qtyEl ? Math.max(1, parseInt(qtyEl.value, 10) || 1) : 1;
            const optBtn = document.querySelector('#options-selector-container .type-btn.active');
            const opcion = optBtn ? optBtn.getAttribute('data-type') || '' : '';

            const r = await winkeyAddToCart(product.id, qty, opcion);
            if (r.needLogin) {
                alert(r.error + '\n\nTe llevamos a iniciar sesión.');
                window.location.href = '../auth/auth.html';
                return;
            }
            if (!r.ok) {
                alert(r.error || 'No se pudo añadir al carrito.');
                return;
            }
            
            // Reducir stock localmente para feedback inmediato
            if (product.stock > 0) {
                product.stock -= qty;
                updateStockDisplay(product);
            }
            
            alert('✅ Producto añadido al carrito.');
        });
    }

    const buyBtn = document.querySelector('.btn-buy-now');
    if (buyBtn) {
        buyBtn.addEventListener('click', async () => {
            const qtyEl = document.getElementById('qty-input');
            const qty = qtyEl ? Math.max(1, parseInt(qtyEl.value, 10) || 1) : 1;
            const optBtn = document.querySelector('#options-selector-container .type-btn.active');
            const opcion = optBtn ? optBtn.getAttribute('data-type') || '' : '';

            const r = await winkeyAddToCart(product.id, qty, opcion);
            if (r.needLogin) {
                alert(r.error + '\n\nTe llevamos a iniciar sesión.');
                window.location.href = '../auth/auth.html';
                return;
            }
            if (!r.ok) {
                alert(r.error || 'No se pudo continuar.');
                return;
            }
            window.location.href = '../carrito/carrito.html';
        });
    }
}
