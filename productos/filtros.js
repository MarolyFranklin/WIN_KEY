/* === CATÁLOGO: GET /api/productos con filtros (sidebar + precio + q + color + fmt) y tarjetas con añadir al carrito === */

let allProducts = [];
let currentIndex = 0;
let itemsPerPage = 10;

/**
 * Arma la query string que entiende backend/routes_productos.py (_sql_list_filters).
 */
function buildProductosQueryParams() {
    const params = new URLSearchParams();

    document.querySelectorAll('input[name="cat"]:checked').forEach((cb) => {
        if (cb && cb.value) params.append('cat', cb.value);
    });
    document.querySelectorAll('input[name="brand"]:checked').forEach((cb) => {
        if (cb && cb.value) params.append('brand', cb.value.toLowerCase());
    });

    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    const minV = priceMin && priceMin.value !== '' ? parseInt(priceMin.value, 10) : null;
    const maxV = priceMax && priceMax.value !== '' ? parseInt(priceMax.value, 10) : null;
    if (minV !== null && !Number.isNaN(minV)) params.set('precio_min', String(minV));
    if (maxV !== null && !Number.isNaN(maxV)) params.set('precio_max', String(maxV));

    const sortBy = document.getElementById('sortBy');
    if (sortBy && sortBy.value && sortBy.value !== 'relevance') {
        params.set('sort', sortBy.value);
    }

    const searchInput = document.getElementById('header-search-input');
    const q = searchInput && searchInput.value.trim();
    if (q) params.set('q', q);

    document.querySelectorAll('.swatch[data-color].selected').forEach((el) => {
        params.append('color', el.getAttribute('data-color'));
    });
    document.querySelectorAll('.size-btn[data-fmt].active').forEach((el) => {
        params.append('fmt', el.getAttribute('data-fmt'));
    });

    return params;
}

function formatCatalogPrice(num) {
    return '$' + Number(num).toLocaleString('es-CO');
}

/* Esta parte es la que renderiza los productos en el HTML  */
function renderProductCard(p) {
    const first = winkeyProductImgSrcFirst(p.id);
    const legacy = typeof winkeyEscapeAttr === 'function' ? winkeyEscapeAttr(p.mainImg || '') : '';
    const nameEsc = String(p.name).replace(/"/g, '&quot;');

    const isOutOfStock = p.stock <= 0;
    const btnClass = isOutOfStock ? 'btn-add out-of-stock' : 'btn-add';
    const btnLabel = isOutOfStock ? 'AGOTADO' : 'Añadir Compra';
    const btnDisabled = isOutOfStock ? 'disabled' : '';

    return `
        <div class="product-card" data-category="${p.category}" data-product-id="${p.id}">
            ${isOutOfStock ? '<span class="stock-tag out">SIN STOCK</span>' : ''}
            <div class="product-img-container">
                <div class="product-overlay">
                    <a href="detalle-producto.html?id=${encodeURIComponent(p.id)}" class="btn-view-detail"><i class="fas fa-eye"></i></a>
                </div>
                <img src="${first}" alt="${nameEsc}" data-pid="${typeof winkeyEscapeAttr === 'function' ? winkeyEscapeAttr(p.id) : String(p.id).replace(/"/g, '&quot;')}" data-legacy-src="${legacy}" data-img-step="0" onerror="winkeyProductImgOnError(this)" loading="lazy">
            </div>
            <div class="product-info">
                <span class="brand">${p.brand}</span>
                <h4>${p.name}</h4>
                <div class="price-stock-row">
                    <p class="price">${formatCatalogPrice(p.price)}</p>
                </div>
                <button type="button" class="${btnClass}" data-product-id="${p.id}" ${btnDisabled}>${btnLabel}</button>
            </div>
        </div>
    `;
}

function syncSwatchAria() {
    document.querySelectorAll('.swatch[data-color]').forEach((el) => {
        el.setAttribute('aria-pressed', el.classList.contains('selected') ? 'true' : 'false');
    });
}

/**
 * Pide el listado a GET /api/productos?… y inicializa el renderizado por bloques.
 */
async function loadProductosFromApi() {
    const grid = document.querySelector('.products-grid');
    const countEl = document.getElementById('product-count');
    const statusEl = document.getElementById('catalog-status');

    if (!grid) return;

    if (statusEl) {
        statusEl.textContent = 'Cargando productos…';
        statusEl.style.display = 'block';
    }

    /*Construye los parametros de la query string*/
    const qs = buildProductosQueryParams().toString();
    const url = winkeyApiUrl('/productos') + (qs ? `?${qs}` : '');

    let list = [];
    try {
        /*Arma la peticion a la api*/
        const res = await fetch(url);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
            throw new Error([data.error, data.hint].filter(Boolean).join(' ') || 'Error al cargar productos');
        }
        list = data.productos || [];
    } catch (e) {
        console.error(e);
        grid.innerHTML = '';
        if (statusEl) {
            statusEl.textContent = 'No se pudo conectar con el servidor.';
            statusEl.style.display = 'block';
        }
        if (countEl) countEl.textContent = '0';
        return;
    }

    if (list.length === 0) {
        if (statusEl) {
            statusEl.textContent = 'No hay productos que coincidan con estos filtros.';
            statusEl.style.display = 'block';
        }
    } else if (statusEl) {
        statusEl.textContent = '';
        statusEl.style.display = 'none';
    }

    allProducts = list;
    currentIndex = 0;

    if (countEl) countEl.innerHTML = `0 de ${list.length}`;

    // Determinar items por página según el ancho de pantalla
    itemsPerPage = window.innerWidth >= 1024 ? 9 : 10;

    renderProductsChunk(true); // true = reset grid

    const path = (window.location.pathname || '') + (qs ? `?${qs}` : '');
    try {
        window.history.replaceState({}, '', path);
    } catch (e) {
        console.warn('History API not supported or restricted', e);
    }

    syncSwatchAria();
}

/**
 * Renderiza el siguiente bloque de productos
 * @param {boolean} reset - Si es true, limpia el grid antes de renderizar
 */
function renderProductsChunk(reset = false) {
    const grid = document.querySelector('.products-grid');
    const loadMoreBtn = document.getElementById('btn-load-more');
    if (!grid) return;

    if (reset) {
        grid.innerHTML = '';
        currentIndex = 0;
    }

    const nextBatch = allProducts.slice(currentIndex, currentIndex + itemsPerPage);

    /*Añade los productos al html*/
    const html = nextBatch.map(renderProductCard).join('');
    grid.insertAdjacentHTML('beforeend', html);

    currentIndex += nextBatch.length;

    // Actualizar el contador dinámico (evitando duplicar "Mostrando")
    const countEl = document.getElementById('product-count');
    if (countEl) {
        countEl.innerHTML = `${currentIndex} de ${allProducts.length}`;
    }

    // Mostrar/ocultar botón "Mostrar más"
    if (loadMoreBtn) {
        if (currentIndex >= allProducts.length) {
            loadMoreBtn.classList.add('hidden');
        } else {
            loadMoreBtn.classList.remove('hidden');
        }
    }

    attachAddToCartEvents(grid);
}

function attachAddToCartEvents(container) {
    container.querySelectorAll('.btn-add').forEach((btn) => {
        if (btn.getAttribute('data-listener')) return;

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
        btn.setAttribute('data-listener', 'true');
    });
}

function applyUrlParamsToFilters() {
    const params = new URLSearchParams(window.location.search);
    const cats = params.getAll('cat');
    document.querySelectorAll('input[name="cat"]').forEach((el) => {
        if (cats.includes(el.value)) el.checked = true;
    });
    const brandSet = new Set(params.getAll('brand').map((b) => b.toLowerCase()));
    document.querySelectorAll('input[name="brand"]').forEach((el) => {
        if (brandSet.has(el.value.toLowerCase())) el.checked = true;
    });
    const q = params.get('q');
    const searchInput = document.getElementById('header-search-input');
    if (q && searchInput) searchInput.value = q;

    const sort = params.get('sort');
    const sortBy = document.getElementById('sortBy');
    if (sort && sortBy && ['relevance', 'price-low', 'price-high'].includes(sort)) {
        sortBy.value = sort;
    }

    const pmin = params.get('precio_min');
    const pmax = params.get('precio_max');
    const priceMin = document.getElementById('priceMin');
    const priceMax = document.getElementById('priceMax');
    if (pmin && priceMin) priceMin.value = pmin;
    if (pmax && priceMax) priceMax.value = pmax;

    const colors = params.getAll('color');
    document.querySelectorAll('.swatch[data-color]').forEach((el) => {
        const k = el.getAttribute('data-color');
        el.classList.toggle('selected', colors.includes(k));
    });
    const fmts = params.getAll('fmt');
    document.querySelectorAll('.size-btn[data-fmt]').forEach((el) => {
        const k = el.getAttribute('data-fmt');
        el.classList.toggle('active', fmts.includes(k));
    });
    syncSwatchAria();
}

document.addEventListener('DOMContentLoaded', () => {
    const btnApply = document.querySelector('.btn-apply');
    const sortBy = document.getElementById('sortBy');
    const priceMinInput = document.getElementById('priceMin');
    const priceMaxInput = document.getElementById('priceMax');

    let priceDebounce = null;
    const debouncedLoad = () => {
        clearTimeout(priceDebounce);
        priceDebounce = setTimeout(() => loadProductosFromApi(), 450);
    };

    if (priceMinInput) {
        priceMinInput.addEventListener('input', (e) => {
            if (e.target.value < 0) e.target.value = 0;
            debouncedLoad();
        });
    }
    if (priceMaxInput) {
        priceMaxInput.addEventListener('input', (e) => {
            if (e.target.value < 0) e.target.value = 0;
            debouncedLoad();
        });
    }

    document.querySelectorAll('.swatch[data-color]').forEach((el) => {
        el.addEventListener('click', () => {
            el.classList.toggle('selected');
            syncSwatchAria();
            loadProductosFromApi();
        });
    });

    document.querySelectorAll('.size-btn[data-fmt]').forEach((el) => {
        el.addEventListener('click', () => {
            el.classList.toggle('active');
            loadProductosFromApi();
        });
    });

    document.querySelectorAll('input[name="cat"], input[name="brand"]').forEach((el) => {
        el.addEventListener('change', () => loadProductosFromApi());
    });

    applyUrlParamsToFilters();

    if (btnApply) btnApply.addEventListener('click', () => loadProductosFromApi());
    if (sortBy) sortBy.addEventListener('change', () => loadProductosFromApi());

    const btnLoadMore = document.getElementById('btn-load-more');
    if (btnLoadMore) {
        btnLoadMore.addEventListener('click', () => renderProductsChunk());
    }

    loadProductosFromApi();
});
