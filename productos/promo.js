document.addEventListener('DOMContentLoaded', async () => {
    let promoProducts = [];
    try {
        const res = await fetch(winkeyApiUrl('/productos'));
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok && Array.isArray(data.productos)) {
            promoProducts = data.productos.filter((p) => p.discount || p.oldPrice);
        }
    } catch (e) {
        console.warn('Promo: API no disponible, usando datos locales.', e);
    }

    if (!promoProducts.length && typeof productsData !== 'undefined') {
        promoProducts = Object.values(productsData).filter((p) => p.discount);
    }

    // Inicializar el tiempo de expiración basado en el producto (guardándolo para que no se reinicie)
    promoProducts.forEach(p => {
        const savedTime = localStorage.getItem(`promo_${p.id}`);
        const savedDuration = localStorage.getItem(`promo_duration_${p.id}`);
        
        // Primero, calculamos cuántos minutos tiene asignados actualmente
        let minutosActuales = 5; // Por defecto 5
        if (p.promoDuration) {
            minutosActuales = p.promoDuration;
        } else if (typeof productsData !== 'undefined' && productsData[p.id] && productsData[p.id].promoDuration) {
            minutosActuales = productsData[p.id].promoDuration;
        }

        // Usamos el tiempo guardado SOLO si existe y la duración configurada sigue siendo la misma
        if (savedTime && savedDuration && parseInt(savedDuration, 10) === minutosActuales) {
            p.expireTime = parseInt(savedTime, 10);
        } else {
            // Si es la primera vez, o si le cambiaste el número en productsData.js, se reinicia
            p.expireTime = Date.now() + (minutosActuales * 60 * 1000);
            localStorage.setItem(`promo_${p.id}`, p.expireTime);
            localStorage.setItem(`promo_duration_${p.id}`, minutosActuales);
        }
    });

    renderPromos(promoProducts);

    // Actualizar el contador cada segundo
    setInterval(() => updateTimers(promoProducts), 1000);
});

function updateTimers(promoProducts) {
    const now = Date.now();
    document.querySelectorAll('.product-card').forEach(card => {
        const id = card.getAttribute('data-product-id');
        const p = promoProducts.find(prod => prod.id === id);
        if (!p || !p.expireTime) return;

        const timerElem = card.querySelector('.promo-timer');
        if (!timerElem) return;

        const diff = p.expireTime - now;

        if (diff <= 0) {
            // El tiempo terminó
            timerElem.innerHTML = '<i class="fas fa-times-circle"></i> Promoción terminada';
            timerElem.style.background = 'rgba(255, 0, 0, 0.8)';

            // Ocultar descuento y precio tachado
            const badge = card.querySelector('.discount-badge');
            if (badge) badge.style.display = 'none';

            const oldPriceElem = card.querySelector('.old-price');
            if (oldPriceElem) oldPriceElem.style.display = 'none';

            // Restaurar el precio normal (oldPrice es el original, si no existe dejamos el que tiene)
            const priceElem = card.querySelector('.price');
            if (priceElem && p.oldPrice) {
                priceElem.innerHTML = `$${Number(p.oldPrice).toLocaleString('es-CO')}`;
            }
        } else {
            // Aún hay tiempo
            const totalSegundos = Math.floor(diff / 1000);
            const dias = Math.floor(totalSegundos / (3600 * 24));
            const horas = Math.floor((totalSegundos % (3600 * 24)) / 3600);
            const minutos = Math.floor((totalSegundos % 3600) / 60);
            const segundos = totalSegundos % 60;
            
            let timeStr = "";
            if (dias > 0) {
                timeStr += `${dias}d `;
            }
            if (horas > 0 || dias > 0) {
                timeStr += `${horas < 10 ? '0' : ''}${horas}:`;
            }
            timeStr += `${minutos < 10 && (horas > 0 || dias > 0) ? '0' : ''}${minutos}:${segundos < 10 ? '0' : ''}${segundos}`;

            timerElem.innerHTML = `<i class="fas fa-clock"></i> ${timeStr}`;
        }
    });
}

function renderPromos(promoProducts) {
    const promoGrid = document.getElementById('promo-grid');
    const promoCount = document.getElementById('promo-count');

    if (!promoGrid) return;

    if (promoCount) promoCount.textContent = String(promoProducts.length);

    if (!promoProducts.length) {
        promoGrid.innerHTML =
            '<p class="promo-empty">No hay promociones cargadas. ¿Está el servidor y la base de datos activos?</p>';
        return;
    }

    promoGrid.innerHTML = promoProducts
        .map((p) => {
            const oldLine =
                p.oldPrice != null
                    ? `<span class="old-price">$${Number(p.oldPrice).toLocaleString('es-CO')}</span>`
                    : '';
            const badge = p.discount ? `<span class="discount-badge">${p.discount}</span>` : '';
            const imgFirst = winkeyProductImgSrcFirst(p.id);
            const leg = typeof winkeyEscapeAttr === 'function' ? winkeyEscapeAttr(p.mainImg || '') : '';
            return `
        <div class="product-card" data-product-id="${p.id}">
            ${badge}
            <div class="promo-timer" style="position: absolute; top: 20px; left: 20px; background: rgba(192, 1, 255, 0.8); color: white; padding: 5px 12px; border-radius: 12px; font-weight: bold; z-index: 10; font-size: 0.85rem; box-shadow: 0 0 10px rgba(192, 1, 255, 0.4); backdrop-filter: blur(5px);">
                <i class="fas fa-clock"></i> 5:00
            </div>
            <div class="product-img-container">
                <div class="product-overlay">
                    <a href="detalle-producto.html?id=${encodeURIComponent(p.id)}" class="btn-view-detail">
                        <i class="fas fa-eye"></i>
                    </a>
                </div>
                <img src="${imgFirst}" alt="${String(p.name).replace(/"/g, '&quot;')}" data-pid="${String(p.id).replace(/"/g, '&quot;')}" data-legacy-src="${leg}" data-img-step="0" onerror="winkeyProductImgOnError(this)" loading="lazy">
            </div>

            <div class="product-info">
                <span class="brand">${p.brand}</span>
                <h4>${p.name}</h4>
                <div class="price-container">
                    ${oldLine}
                    <p class="price">$${Number(p.price).toLocaleString('es-CO')}</p>
                </div>
                <button type="button" class="btn-add" data-product-id="${p.id}">Añadir Compra</button>
            </div>
        </div>
    `;
        })
        .join('');

    promoGrid.querySelectorAll('.btn-add').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-product-id');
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
