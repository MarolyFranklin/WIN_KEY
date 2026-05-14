/**
 * Helpers comunes para llamar a la API Flask (misma base que auth y usuario).
 *
 * Catálogo: el listado y filtros van por GET /productos desde productos/filtros.js (no pasan por este archivo).
 * Carrito: winkeyAddToCart y winkeyClearCart llaman a POST /carrito y DELETE /carrito con JWT del localStorage.
 */

function winkeyApiUrl(path) {
    const base = (window.WINKEY_API_BASE || 'http://127.0.0.1:5000/api').replace(/\/$/, '');
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${base}${p}`;
}

function winkeyGetStoredUser() {
    try {
        const raw = localStorage.getItem('winkey_user');
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (e) {
        return null;
    }
}

function winkeyAuthHeaders(extra) {
    const u = winkeyGetStoredUser();
    const h = Object.assign({ 'Content-Type': 'application/json' }, extra || {});
    if (u && u.token) {
        h.Authorization = `Bearer ${u.token}`;
    }
    return h;
}

function winkeyFormatMoneyCop(val) {
    const n = Number(val);
    if (Number.isNaN(n)) return '$0';
    return '$' + n.toLocaleString('es-CO');
}

/**
 * Añade al carrito del usuario logueado → POST /api/carrito (lo usan filtros.js, inicio/script.js, promo.js, detalle).
 */
async function winkeyAddToCart(productId, cantidad, opcion) {
    const u = winkeyGetStoredUser();
    if (!u || !u.token) {
        return { ok: false, needLogin: true, error: 'Debes iniciar sesión para usar el carrito.' };
    }
    const body = {
        product_id: productId,
        cantidad: cantidad || 1,
    };
    if (opcion !== undefined && opcion !== null && String(opcion).trim() !== '') {
        body.opcion = String(opcion).trim();
    }
    const res = await fetch(winkeyApiUrl('/carrito'), {
        method: 'POST',
        headers: winkeyAuthHeaders(),
        body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
        return {
            ok: false,
            error: [data.error, data.hint, data.detail].filter(Boolean).join('\n') || 'No se pudo añadir al carrito.',
        };
    }
    return { ok: true, data };
}

/**
 * Vacía el carrito → DELETE /api/carrito (p. ej. flujo de pago en carrito/carrito.js).
 */
async function winkeyClearCart() {
    const u = winkeyGetStoredUser();
    if (!u || !u.token) {
        return { ok: false, needLogin: true, error: 'Debes iniciar sesión.' };
    }
    const res = await fetch(winkeyApiUrl('/carrito'), {
        method: 'DELETE',
        headers: winkeyAuthHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
        return {
            ok: false,
            error: [data.error, data.detail].filter(Boolean).join(' ') || 'No se pudo vaciar el carrito.',
        };
    }
    return { ok: true, data };
}

/**
 * GET /me — perfil del usuario logueado (nombre, email, teléfono, avatar…).
 */
async function winkeyFetchMeUser() {
    const res = await fetch(winkeyApiUrl('/me'), { headers: winkeyAuthHeaders() });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
        throw new Error([data.error, data.detail].filter(Boolean).join(' ') || 'No se pudo cargar el perfil');
    }
    return data.user;
}

/**
 * GET /direcciones — lista de direcciones (mismo formato que usuario/script.js).
 */
async function winkeyFetchDirecciones() {
    const res = await fetch(winkeyApiUrl('/direcciones'), { headers: winkeyAuthHeaders() });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
        throw new Error([data.error, data.detail].filter(Boolean).join(' ') || 'No se pudieron cargar las direcciones');
    }
    return data.direcciones || [];
}

/**
 * Imagen de producto en páginas bajo /productos/: primero assets/img/<id>.png, luego .jpg, luego mainImg de la API (legacy).
 * Así coinciden archivos como g502x.png o razer-strider-xxl.jpg sin prefijo "prod-".
 */
function winkeyProductImgSrcFirst(productId) {
    const id = encodeURIComponent(productId);
    return `../assets/img/${id}.png`;
}

/**
 * Llamar desde onerror del <img>: intenta .jpg, luego data-legacy-src (mainImg de BD), luego logo.
 */
function winkeyProductImgOnError(img) {
    const step = parseInt(img.getAttribute('data-img-step') || '0', 10);
    const pid = img.getAttribute('data-pid') || '';
    const legacy = img.getAttribute('data-legacy-src') || '';

    if (step === 0) {
        img.setAttribute('data-img-step', '1');
        img.src = `../assets/img/${encodeURIComponent(pid)}.jpg`;
        return;
    }
    if (step === 1 && legacy) {
        img.setAttribute('data-img-step', '2');
        img.src = legacy;
        return;
    }
    img.onerror = null;
    img.src = '../assets/img/logo.png';
}

function winkeyEscapeAttr(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;');
}
