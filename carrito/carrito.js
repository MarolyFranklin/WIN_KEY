/* === CARRITO: GET/PUT/DELETE /api/carrito (JWT). Lista, cantidades, totales y modales de pago === */

const WINKEY_SHIPPING = 11000;

/** Estado del cupón activo (null si no hay ninguno aplicado) */
let _activeCoupon = null;   // { codigo, descuento, descripcion }


const CHECKOUT_PAY_LABELS = {
    tarjeta: 'Tarjeta débito / crédito (Visa, Mastercard, Amex)',
    pse: 'PSE (transferencia desde tu banco)',
    nequi: 'Nequi',
    daviplata: 'Daviplata',
    googlepay: 'Google Pay',
    efecty: 'Efecty (efectivo)',
    gana: 'Gana (efectivo)',
    'su-red': 'Su Red (efectivo)',
};

const MODAL_PAY_LABELS = CHECKOUT_PAY_LABELS;

function updateModalBodyScroll() {
    const pay = document.getElementById('modal-payment');
    const ok = document.getElementById('modal-success');
    const lock =
        (pay && pay.classList.contains('is-open')) || (ok && ok.classList.contains('is-open'));
    document.body.style.overflow = lock ? 'hidden' : '';
}

function setPaymentModalOpen(open) {
    const el = document.getElementById('modal-payment');
    if (!el) return;
    el.classList.toggle('is-open', open);
    el.setAttribute('aria-hidden', open ? 'false' : 'true');
    updateModalBodyScroll();
}

function setSuccessModalOpen(open) {
    const el = document.getElementById('modal-success');
    if (!el) return;
    el.classList.toggle('is-open', open);
    el.setAttribute('aria-hidden', open ? 'false' : 'true');
    updateModalBodyScroll();
}

function syncModalTotalFromSummary() {
    const src = document.getElementById('summary-total');
    const dst = document.getElementById('modal-pay-total-display');
    if (src && dst) dst.textContent = src.textContent.trim() || '$0';
}

function escHtml(s) {
    if (s == null || s === '') return '';
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatMoney(n) {
    return winkeyFormatMoneyCop(n);
}

function renderCheckoutUserCard(user, direcciones) {
    const root = document.getElementById('checkout-profile-root');
    if (!root) return;

    const avatarSrc =
        typeof resolveWinkeyAvatarUrl === 'function'
            ? resolveWinkeyAvatarUrl(user.avatar)
            : user.avatar || '../assets/img/perfil.jpg';

    window.currentDirecciones = direcciones || [];
    let addrBlock = '';

    if (window.currentDirecciones.length > 0) {
        let optionsHtml = window.currentDirecciones.map((addr, idx) => {
            const barrio = addr.barrio ? ` - ${escHtml(addr.barrio)}` : '';
            return `<option value="${idx}">${escHtml(addr.address)}${barrio} (${escHtml(addr.city)})</option>`;
        }).join('');
        
        addrBlock = `
            <p class="checkout-addr-heading" style="margin-bottom: 5px;">Envío a:</p>
            <select id="checkout-address-select" class="address-select-dropdown" style="width: 100%; padding: 8px; border-radius: 6px; background: rgba(0,0,0,0.5); color: white; border: 1px solid var(--morado); margin-bottom: 10px;">
                ${optionsHtml}
            </select>
            <div id="checkout-address-details" class="user-address-line" style="font-size: 0.9rem; color: #ccc;">
                <!-- Se llena con JS -->
            </div>
        `;
    } else {
        addrBlock =
            '<p class="checkout-no-address" style="color: #ff4444;">No hay dirección de envío. <a href="../usuario/direcciones.html" style="color: var(--cian); text-decoration: underline;">Agrega una dirección</a> para completar el pedido.</p>';
    }

    root.innerHTML = `
        <div class="user-card-content">
            <div class="user-avatar">
                <img src="${escHtml(avatarSrc)}" alt="">
            </div>
            <div class="user-info-text" style="flex: 1;">
                <h3 class="user-name">${escHtml(user.nombre || user.name || 'Usuario')}</h3>
                <p class="user-mail">${escHtml(user.email || '')}</p>
                <p class="user-phone">${escHtml(user.telefono || 'Sin teléfono en el perfil')}</p>
                <div style="margin-top: 15px;">
                    ${addrBlock}
                </div>
            </div>
            <div class="card-icons">
                <img src="../assets/img/co.png" alt="" class="flag-img">
                <a href="../usuario/direcciones.html" class="btn-edit-card" title="Gestionar direcciones" aria-label="Gestionar direcciones"><i class="fas fa-pencil-alt"></i></a>
            </div>
        </div>
    `;

    // Lógica para actualizar los detalles cuando cambia el select
    const selectEl = document.getElementById('checkout-address-select');
    const detailsEl = document.getElementById('checkout-address-details');
    if (selectEl && detailsEl && window.currentDirecciones.length > 0) {
        const updateDetails = () => {
            const addr = window.currentDirecciones[selectEl.value];
            if (!addr) return;
            const cp = addr.codigo_postal ? ` · CP ${escHtml(addr.codigo_postal)}` : '';
            detailsEl.innerHTML = `
                ${escHtml(addr.dept || '')}, ${escHtml(addr.city || '')}<br>
                ${escHtml(addr.country || 'Colombia')}${cp}
            `;
        };
        selectEl.addEventListener('change', updateDetails);
        updateDetails(); // Inicializar
    }
}

async function loadCheckoutProfile() {
    const root = document.getElementById('checkout-profile-root');
    if (!root) return;
    const u = winkeyGetStoredUser();
    if (!u || !u.token) {
        root.innerHTML =
            '<p class="checkout-no-address">Inicia sesión para ver tus datos de envío al pagar.</p>';
        return;
    }
    root.innerHTML = '<p class="checkout-loading-msg">Cargando tu información…</p>';
    try {
        const [me, dirs] = await Promise.all([
            winkeyFetchMeUser(),
            winkeyFetchDirecciones().catch(() => []),
        ]);
        renderCheckoutUserCard(me, dirs);
    } catch (e) {
        console.error(e);
        root.innerHTML = `<p class="checkout-error-msg">${escHtml(e.message || 'No se pudo cargar el perfil')}</p>`;
    }
}

/** Carga el carrito del usuario logueado → GET /api/carrito (misma ruta que protege routes_carrito.ver_carrito). */
async function fetchCarrito() {
    const res = await fetch(winkeyApiUrl('/carrito'), {
        headers: winkeyAuthHeaders({ 'Content-Type': 'application/json' }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error([data.error, data.detail].filter(Boolean).join(' ') || 'Error al cargar el carrito');
    }
    return data;
}

function renderCartLine(item) {
    const p = item.producto;
    const imgFirst = typeof winkeyProductImgSrcFirst === 'function' ? winkeyProductImgSrcFirst(p.id) : p.mainImg || '../assets/img/logo.png';
    const leg = typeof winkeyEscapeAttr === 'function' ? winkeyEscapeAttr(p.mainImg || '') : '';
    const name = p.name;
    const color = item.opcion || 'N/A';
    const unit = Number(p.price);
    const sub = Number(item.subtotal);
    return `
        <div class="cart-item glass" data-line-id="${item.line_id}">
            <div class="item-info">
                <div class="item-img">
                    <img src="${imgFirst}" alt="" data-pid="${String(p.id).replace(/"/g, '&quot;')}" data-legacy-src="${leg}" data-img-step="0" onerror="winkeyProductImgOnError(this)">
                </div>
                <div class="item-details">
                    <h3>${name}</h3>
                </div>
            </div>
            <div class="item-color">
                <span class="color-val">${color}</span>
            </div>
            <div class="item-qty">
                <div class="qty-control">
                    <button type="button" class="btn-qty minus" data-line-id="${item.line_id}" aria-label="Reducir">-</button>
                    <span class="qty-val">${item.cantidad}</span>
                    <button type="button" class="btn-qty plus" data-line-id="${item.line_id}" aria-label="Aumentar">+</button>
                </div>
            </div>
            <div class="item-price">
                <span class="price-val">${formatMoney(unit)}</span>
            </div>
            <div class="item-subtotal">
                <span class="subtotal-val">${formatMoney(sub)}</span>
            </div>
            <div class="item-actions">
                <button type="button" class="btn-delete" data-line-id="${item.line_id}" aria-label="Eliminar"><i class="far fa-trash-alt"></i></button>
            </div>
        </div>
    `;
}

function renderMiniCheckout(items) {
    const box = document.getElementById('checkout-mini-summary');
    if (!box) return;
    if (!items || !items.length) {
        box.innerHTML = '<p class="empty-msg">No hay productos en el carrito.</p>';
        return;
    }
    box.innerHTML = items
        .map((item) => {
            const p = item.producto;
            const imgFirst = typeof winkeyProductImgSrcFirst === 'function' ? winkeyProductImgSrcFirst(p.id) : p.mainImg || '../assets/img/logo.png';
            const leg = typeof winkeyEscapeAttr === 'function' ? winkeyEscapeAttr(p.mainImg || '') : '';
            const name = item.opcion ? `${p.name} (${item.opcion})` : p.name;
            const unit = Number(p.price);
            const sub = Number(item.subtotal);
            return `
            <div class="mini-item">
                <div class="mini-img">
                    <img src="${imgFirst}" alt="" data-pid="${String(p.id).replace(/"/g, '&quot;')}" data-legacy-src="${leg}" data-img-step="0" onerror="winkeyProductImgOnError(this)">
                </div>
                <div class="mini-details">
                    <h4>${name}</h4>
                    <span class="mini-qty">x${item.cantidad}</span>
                </div>
                <div class="mini-pricing">
                    <p class="mini-single">${formatMoney(unit)}</p>
                    <p class="mini-total-item">${formatMoney(sub)}</p>
                </div>
            </div>
        `;
        })
        .join('');
}

function updateAllMoneyDisplays(subtotal) {
    const descuento = _activeCoupon ? _activeCoupon.descuento : 0;
    const totalBase = subtotal + WINKEY_SHIPPING;
    const total     = Math.max(0, totalBase - descuento);

    const ids = [
        ['summary-subtotal',          subtotal],
        ['summary-total',             total],
        ['summary-shipping',          WINKEY_SHIPPING],
        ['checkout-summary-subtotal', subtotal],
        ['checkout-summary-total',    total],
        ['checkout-summary-shipping', WINKEY_SHIPPING],
        ['summary-discount',         -descuento],
        ['checkout-summary-discount',-descuento],
    ];
    ids.forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = formatMoney(val);
    });

    // Mostrar/ocultar fila de descuento en ambos sidebars
    const rowDiscount         = document.getElementById('row-coupon-discount');
    const rowCheckoutDiscount = document.getElementById('checkout-row-coupon-discount');
    const hasDiscount = descuento > 0;
    if (rowDiscount)         rowDiscount.style.display         = hasDiscount ? '' : 'none';
    if (rowCheckoutDiscount) rowCheckoutDiscount.style.display = hasDiscount ? '' : 'none';
}

/** Aplica un cupón dado su código (viene del modal). */
async function applyCoupon(codigo, subtotal) {
    if (!codigo) return;
    const user = winkeyGetStoredUser();
    if (!user || !user.token) {
        alert('Inicia sesión para usar cupones.');
        return;
    }
    try {
        const res  = await fetch(winkeyApiUrl('/cupones/validar'), {
            method: 'POST',
            headers: winkeyAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ codigo: codigo.toUpperCase(), subtotal }),
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
            _activeCoupon = null;
            _syncCouponLabels();
            alert(data.error || 'Cupón no válido.');
            return;
        }

        _activeCoupon = {
            codigo:      data.cupon.codigo,
            descuento:   data.descuento,
            descripcion: data.mensaje,
        };
        _syncCouponLabels();
        updateAllMoneyDisplays(subtotal);
        setCuponModalOpen(false);   // cerrar el modal al aplicar
    } catch (err) {
        console.error(err);
        alert('Error de red al validar el cupón.');
    }
}

/** Quita el cupón activo y recalcula totales. */
function removeCoupon() {
    _activeCoupon = null;
    _syncCouponLabels();
    const subtotalEl = document.getElementById('summary-subtotal');
    const rawText    = subtotalEl ? subtotalEl.textContent.replace(/[^0-9]/g, '') : '0';
    updateAllMoneyDisplays(parseInt(rawText, 10) || 0);
}

/** Abre/cierra el modal de selección de cupones. */
function setCuponModalOpen(open) {
    const el = document.getElementById('modal-cupones');
    if (!el) return;
    el.classList.toggle('is-open', open);
    el.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) loadCuponesModal();
}

/** Carga y pinta los cupones disponibles en el modal usando elementos DOM directos. */
async function loadCuponesModal() {
    const list = document.getElementById('modal-cupones-list');
    if (!list) return;

    const user = winkeyGetStoredUser();
    if (!user || !user.token) {
        list.innerHTML = '<p class="modal-cupones-empty">Inicia sesión para ver tus cupones.</p>';
        return;
    }

    // Spinner de carga
    list.innerHTML = '<div class="modal-cupones-loading"><i class="fas fa-spinner fa-spin"></i> Cargando cupones…</div>';

    try {
        const res  = await fetch(winkeyApiUrl('/cupones/disponibles'), { headers: winkeyAuthHeaders() });
        const data = await res.json().catch(() => ({}));

        list.innerHTML = '';   // limpiar siempre antes de renderizar

        if (!res.ok || !data.ok) {
            const p = document.createElement('p');
            p.className = 'modal-cupones-empty';
            p.textContent = data.error || 'No se pudieron cargar los cupones.';
            list.appendChild(p);
            return;
        }

        const cupones = data.cupones || [];
        if (cupones.length === 0) {
            const p = document.createElement('p');
            p.className = 'modal-cupones-empty';
            p.innerHTML = '<i class="fas fa-ticket-alt"></i> No tienes cupones disponibles en este momento.';
            list.appendChild(p);
            return;
        }

        // Leer subtotal actual del carrito
        const subtotalEl = document.getElementById('summary-subtotal');
        const subtotal   = parseInt((subtotalEl ? subtotalEl.textContent : '0').replace(/[^0-9]/g, ''), 10) || 0;

        // Crear cada tarjeta como elemento DOM con listener directo en el botón
        cupones.forEach(c => {
            const card = _buildCuponCard(c, subtotal);
            list.appendChild(card);
        });

    } catch (err) {
        console.error('loadCuponesModal:', err);
        list.innerHTML = '<p class="modal-cupones-empty">Error de red al cargar cupones.</p>';
    }
}

/** Construye el elemento DOM de una tarjeta de cupón (botón siempre visible). */
function _buildCuponCard(c, subtotal) {
    const fmtCop   = v => '$' + Number(v).toLocaleString('es-CO');
    const disabled = Number(c.minimo_compra) > 0 && subtotal < Number(c.minimo_compra);
    const descuento = c.tipo === 'porcentaje'
        ? Math.round(subtotal * Number(c.valor) / 100)
        : Math.min(Number(c.valor), subtotal);

    /* ── Tarjeta raíz ── */
    const card = document.createElement('div');
    card.className = 'mcitem' + (disabled ? ' mcitem--disabled' : '');
    card.dataset.codigo = c.codigo;

    /* ══ ENCABEZADO: badge + botón Usar (siempre visibles) ══ */
    const header = document.createElement('div');
    header.className = 'mcitem-header' + (disabled ? ' mcitem-header--disabled' : '');

    const badgePill = document.createElement('span');
    badgePill.className = 'mcitem-badge-pill';
    badgePill.textContent = c.tipo === 'porcentaje' ? `${c.valor}% OFF` : `${fmtCop(c.valor)} OFF`;
    header.appendChild(badgePill);

    const useBtn = document.createElement('button');
    useBtn.type = 'button';
    useBtn.innerHTML = '<i class="fas fa-check"></i> Usar';

    if (disabled) {
        useBtn.className = 'mcitem-use-btn mcitem-use-btn--disabled';
        useBtn.disabled  = true;
        useBtn.title     = `Requiere mínimo ${fmtCop(c.minimo_compra)}`;
    } else {
        useBtn.className = 'mcitem-use-btn';
        useBtn.addEventListener('click', function () {
            const el  = document.getElementById('summary-subtotal');
            const sub = parseInt((el ? el.textContent : '0').replace(/[^0-9]/g, ''), 10) || 0;
            applyCoupon(c.codigo, sub);
        });
    }
    header.appendChild(useBtn);
    card.appendChild(header);

    /* ══ CONTENIDO ══ */
    const content = document.createElement('div');
    content.className = 'mcitem-content';

    // Fila: código + ahorro
    const row = document.createElement('div');
    row.className = 'mcitem-row';

    const codeSpan = document.createElement('span');
    codeSpan.className = 'mcitem-codigo';
    codeSpan.textContent = c.codigo;
    row.appendChild(codeSpan);

    const ahorroSpan = document.createElement('span');
    const hasAhorro  = subtotal > 0 && descuento > 0 && !disabled;
    ahorroSpan.className = 'mcitem-ahorro' + (hasAhorro ? ' mcitem-ahorro--ok' : '');
    ahorroSpan.textContent = hasAhorro
        ? `Ahorras ${fmtCop(descuento)}`
        : (c.tipo === 'porcentaje' ? `${c.valor}% de descuento` : `${fmtCop(c.valor)} de descuento`);
    row.appendChild(ahorroSpan);
    content.appendChild(row);

    // Descripción
    if (c.descripcion) {
        const desc = document.createElement('p');
        desc.className = 'mcitem-desc';
        desc.textContent = c.descripcion;
        content.appendChild(desc);
    }

    // Meta: mínimo + expiración
    const meta = document.createElement('div');
    meta.className = 'mcitem-meta';

    if (disabled) {
        const warn = document.createElement('span');
        warn.className = 'mcitem-warning';
        warn.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Mínimo ${fmtCop(c.minimo_compra)}`;
        meta.appendChild(warn);
    }
    if (c.es_limitado && c.expira_en) {
        const exp = document.createElement('span');
        exp.className = 'mcitem-expira';
        exp.innerHTML = `<i class="fas fa-clock"></i> Hasta ${c.expira_en}`;
        meta.appendChild(exp);
    }
    if (meta.children.length > 0) content.appendChild(meta);

    card.appendChild(content);
    return card;
}


/** Actualiza las etiquetas de cupón en el sidebar y checkout. */
function _syncCouponLabels() {
    const activeName = document.getElementById('coupon-active-name');
    const btnSelect  = document.getElementById('btn-select-coupon');
    const btnRemove  = document.getElementById('btn-remove-coupon');
    const label1     = document.getElementById('coupon-code-label');
    const label2     = document.getElementById('checkout-coupon-label');
    const label2b    = document.getElementById('checkout-coupon-code-label');

    if (_activeCoupon) {
        // Nombre inline junto al label "Cupón"
        if (activeName) activeName.textContent = _activeCoupon.codigo;
        // Botón cambia a "Cambiar"
        if (btnSelect)  btnSelect.innerHTML   = '<i class="fas fa-exchange-alt"></i> Cambiar';
        // Mostrar icono basurita
        if (btnRemove)  btnRemove.style.display = '';
        // Fila de descuento
        if (label1) label1.textContent = _activeCoupon.codigo;
        // Checkout sidebar
        if (label2)  label2.textContent  = `✔ ${_activeCoupon.codigo}`;
        if (label2b) label2b.textContent = _activeCoupon.codigo;
    } else {
        if (activeName) activeName.textContent = '';
        if (btnSelect)  btnSelect.innerHTML   = '<i class="fas fa-ticket-alt"></i> Seleccionar';
        if (btnRemove)  btnRemove.style.display = 'none';
        if (label1) label1.textContent = '';
        if (label2)  label2.textContent  = 'Sin cupón';
        if (label2b) label2b.textContent = '';
    }
}


document.addEventListener('DOMContentLoaded', () => {
    const cartStep = document.getElementById('cart-step');
    const checkoutStep = document.getElementById('checkout-step');
    const btnContinue = document.getElementById('btn-continue');
    const btnPay = document.getElementById('btn-pay');
    const bcCarro = document.getElementById('bc-carro');
    const bcCheckoutSegments = document.querySelector('.bc-checkout-segments');
    const container = document.getElementById('cart-items-container');
    const statusEl = document.getElementById('cart-status');
    const loginHint = document.getElementById('cart-login-hint');

    const user = winkeyGetStoredUser();
    const profileRoot = document.getElementById('checkout-profile-root');
    if (user && user.token && loginHint) loginHint.hidden = true;

    if (!user || !user.token) {
        if (loginHint) loginHint.hidden = false;
        if (container) {
            container.innerHTML =
                '<p class="cart-empty-msg">Inicia sesión para ver y guardar tu carrito.</p>';
        }
        if (profileRoot) {
            profileRoot.innerHTML =
                '<p class="checkout-no-address">Inicia sesión para ver tus datos al finalizar la compra.</p>';
        }
        updateAllMoneyDisplays(0);
        if (statusEl) statusEl.textContent = '';
    }

    async function refreshCart() {
        if (!user || !user.token) return;
        if (statusEl) statusEl.textContent = 'Cargando carrito…';
        let data;
        try {
            data = await fetchCarrito();
        } catch (e) {
            console.error(e);
            if (statusEl) statusEl.textContent = 'No se pudo cargar el carrito. ¿Flask y MySQL activos?';
            return;
        } finally {
            if (statusEl) statusEl.textContent = '';
        }

        const items = data.items || [];
        window.currentCartItems = items; // Guardamos globalmente para el pago
        if (!container) return;

        if (items.length === 0) {
            container.innerHTML = '<p class="cart-empty-msg">Tu carrito está vacío. <a href="../productos/catalogo.html">Ir al catálogo</a></p>';
            renderMiniCheckout([]);
            updateAllMoneyDisplays(0);
            return;
        }

        let calculatedSubtotal = 0;

        // Ajustar precios si la promoción ya expiró según el temporizador local
        items.forEach(item => {
            const p = item.producto;
            let unit = Number(p.price);
            const savedTime = localStorage.getItem(`promo_${p.id}`);
            
            if (savedTime && Date.now() >= parseInt(savedTime, 10)) {
                // El tiempo expiró. Si existe el precio original (oldPrice), revertimos a ese.
                if (p.oldPrice) {
                    unit = Number(p.oldPrice);
                } else if (p.old_price) {
                    unit = Number(p.old_price);
                }
            }
            
            p.price = unit;
            item.subtotal = unit * item.cantidad;
            calculatedSubtotal += item.subtotal;
        });

        container.innerHTML = items.map(renderCartLine).join('');
        renderMiniCheckout(items);
        updateAllMoneyDisplays(calculatedSubtotal);
    }

    if (user && user.token) {
        refreshCart();
        loadCheckoutProfile();
    }

    if (container) {
        container.addEventListener('click', async (e) => {
            if (!user || !user.token) return;

            const del = e.target.closest('.btn-delete');
            if (del) {
                const lineId = del.getAttribute('data-line-id');
                if (!lineId) return;
                try {
                    const res = await fetch(winkeyApiUrl(`/carrito/${lineId}`), {
                        method: 'DELETE',
                        headers: winkeyAuthHeaders(),
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok || !data.ok) {
                        alert(data.error || 'No se pudo eliminar');
                        return;
                    }
                    await refreshCart();
                } catch (err) {
                    console.error(err);
                    alert('Error de red');
                }
                return;
            }

            const minus = e.target.closest('.btn-qty.minus');
            const plus = e.target.closest('.btn-qty.plus');
            const row = e.target.closest('.cart-item');
            if (!row) return;
            const lineId = row.getAttribute('data-line-id');
            const qtyEl = row.querySelector('.qty-val');
            if (!lineId || !qtyEl) return;

            let qty = parseInt(qtyEl.textContent, 10) || 1;
            if (minus) {
                if (qty <= 1) return;
                qty -= 1;
            } else if (plus) {
                qty += 1;
            } else {
                return;
            }

            try {
                const res = await fetch(winkeyApiUrl(`/carrito/${lineId}`), {
                    method: 'PUT',
                    headers: winkeyAuthHeaders(),
                    body: JSON.stringify({ cantidad: qty }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.ok) {
                    alert(data.error || 'No se pudo actualizar');
                    return;
                }
                await refreshCart();
            } catch (err) {
                console.error(err);
                alert('Error de red');
            }
        });
    }

    // ── Modal de cupones ──────────────────────────────────────────────
    const btnSelectCoupon  = document.getElementById('btn-select-coupon');
    const btnRemoveCoupon  = document.getElementById('btn-remove-coupon');
    const modalCupones     = document.getElementById('modal-cupones');
    const modalCuponesClose = document.getElementById('modal-cupones-close');

    if (btnSelectCoupon) {
        btnSelectCoupon.addEventListener('click', () => {
            if (!user || !user.token) {
                alert('Inicia sesión para usar cupones.');
                return;
            }
            setCuponModalOpen(true);
        });
    }
    if (btnRemoveCoupon) {
        btnRemoveCoupon.addEventListener('click', removeCoupon);
    }
    if (modalCuponesClose) {
        modalCuponesClose.addEventListener('click', () => setCuponModalOpen(false));
    }
    if (modalCupones) {
        modalCupones.addEventListener('click', (e) => {
            if (e.target === modalCupones) setCuponModalOpen(false);
        });
    }

    // (Los botones "Usar este cupón" tienen listeners directos adjuntados en _buildCuponCard)

    if (btnContinue) {

        btnContinue.addEventListener('click', () => {
            if (!user || !user.token) {
                alert('Inicia sesión para continuar la compra.');
                window.location.href = '../auth/auth.html';
                return;
            }
            const hasItems = container && container.querySelector('.cart-item');
            if (!hasItems) {
                alert('Tu carrito está vacío.');
                return;
            }
            
            // Validar de forma estricta que haya una dirección cargada
            const addressLine = document.querySelector('.user-address-line');
            if (!addressLine) {
                const loadingMsg = document.querySelector('.checkout-loading-msg');
                if (loadingMsg) {
                    alert('Por favor espera un momento a que carguen tus datos de envío.');
                    return;
                }
                alert('Debes tener una dirección de envío agregada en tu perfil para poder realizar el pedido.');
                window.location.href = '../usuario/direcciones.html';
                return;
            }

            // Cambiar de la vista de carrito a la vista inline de checkout
            const cartStep = document.getElementById('cart-step');
            const checkoutStep = document.getElementById('checkout-step');
            if (cartStep && checkoutStep) {
                cartStep.classList.remove('active');
                checkoutStep.classList.remove('cart-checkout-inline-hidden');
                checkoutStep.classList.add('active');

                // Actualizar breadcrumbs (migas de pan)
                const bcCarro = document.getElementById('bc-carro');
                const bcSegments = document.querySelector('.bc-checkout-segments');
                const bcFinal = document.getElementById('bc-finalizacion');
                if (bcCarro) bcCarro.classList.remove('active');
                if (bcSegments) bcSegments.style.display = 'inline';
                if (bcFinal) bcFinal.classList.add('active');

                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                syncModalTotalFromSummary();
                setPaymentModalOpen(true);
            }
        });
    }

    // El botón 'btn-pay' de la vista inline de checkout
    const btnPayInline = document.getElementById('btn-pay');
    if (btnPayInline) {
        btnPayInline.addEventListener('click', async () => {
            if (!user || !user.token) {
                alert('Tu sesión expiró.');
                return;
            }
            
            const addressLine = document.querySelector('.user-address-line');
            if (!addressLine) {
                alert('Hubo un problema verificando tu dirección de envío.');
                return;
            }

            const sel = document.querySelector('input[name="checkout_payment"]:checked');
            const val = sel ? sel.value : 'tarjeta';
            const label = MODAL_PAY_LABELS[val] || val;

            btnPayInline.disabled = true;

            // 1. Aplicar cupón en el backend si hay uno activo
            if (_activeCoupon) {
                const subtotalEl = document.getElementById('checkout-summary-subtotal');
                const rawText = subtotalEl ? subtotalEl.textContent.replace(/[^0-9]/g, '') : '0';
                const subtotal = parseInt(rawText, 10) || 0;
                try {
                    await fetch(winkeyApiUrl('/cupones/aplicar'), {
                        method: 'POST',
                        headers: winkeyAuthHeaders({ 'Content-Type': 'application/json' }),
                        body: JSON.stringify({ codigo: _activeCoupon.codigo, subtotal }),
                    });
                } catch (_) {}
            }

            // 2. Enviar el pedido al backend (esto actualiza stock y sold en MySQL)
            try {
                const totalEl = document.getElementById('checkout-summary-total');
                const totalValue = totalEl ? parseInt(totalEl.textContent.replace(/[^0-9]/g, ''), 10) : 0;
                
                const currentAddress = window.currentDirecciones ? window.currentDirecciones[document.getElementById('checkout-address-select')?.value || 0] : null;

                const orderPayload = {
                    items: window.currentCartItems,
                    total: totalValue,
                    metodo_pago: label,
                    direccion: currentAddress
                };

                // Llamada crucial para STOCK y VENDIDOS
                const orderRes = await fetch(winkeyApiUrl('/pedidos'), {
                    method: 'POST',
                    headers: winkeyAuthHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify(orderPayload)
                });

                const orderData = await orderRes.json().catch(() => ({}));

                if (!orderRes.ok || !orderData.ok) {
                    alert(orderData.error || 'No se pudo procesar el pedido en el servidor.');
                    btnPayInline.disabled = false;
                    return;
                }

                // Guardar en LOCALSTORAGE para que el usuario lo vea en su perfil (mockup persistente)
                const sessionUser = typeof winkeyGetStoredUser === 'function' ? winkeyGetStoredUser() : null;
                const orderKey = sessionUser && sessionUser.email ? `winkey_orders_${sessionUser.email}` : 'winkey_orders';
                const orders = JSON.parse(localStorage.getItem(orderKey) || '[]');
                const newOrder = {
                    id: orderData.pedido_id ? `WF-${orderData.pedido_id}` : 'WF-' + Math.floor(Math.random() * 90000 + 10000),
                    date: new Date().toLocaleDateString('es-CO'),
                    timestamp: Date.now(),
                    items: window.currentCartItems,
                    total: totalValue,
                    status: 'Pedido',
                    payMethod: label,
                    shippingAddress: currentAddress
                };
                orders.unshift(newOrder);
                localStorage.setItem(orderKey, JSON.stringify(orders));

                _activeCoupon = null;
                _syncCouponLabels();

                if (modalSuccessMethod) {
                    modalSuccessMethod.textContent = `Pagaste con: ${label}`;
                    modalSuccessMethod.hidden = false;
                }
                setSuccessModalOpen(true);
                await refreshCart();

            } catch (err) {
                console.error('Error al procesar el pedido:', err);
                alert('Ocurrió un error inesperado al realizar el pedido.');
                btnPayInline.disabled = false;
            }

        });
    }

    const modalPay = document.getElementById('modal-payment');
    const modalPayClose = document.getElementById('modal-pay-close');
    const modalBtnPagar = document.getElementById('modal-btn-pagar');
    const modalSuccess = document.getElementById('modal-success');
    const modalSuccessOk = document.getElementById('modal-success-ok');
    const modalSuccessMethod = document.getElementById('modal-success-method');

    if (modalPayClose) {
        modalPayClose.addEventListener('click', () => setPaymentModalOpen(false));
    }
    if (modalPay) {
        modalPay.addEventListener('click', (e) => {
            if (e.target === modalPay) setPaymentModalOpen(false);
        });
    }

    if (modalBtnPagar) {
        modalBtnPagar.addEventListener('click', async () => {
            if (!user || !user.token) {
                alert('Tu sesión expiró. Vuelve a iniciar sesión.');
                window.location.href = '../auth/auth.html';
                return;
            }
            
            // Doble validación estricta de dirección en el pago final
            const addressLine = document.querySelector('.user-address-line');
            if (!addressLine) {
                alert('Hubo un problema verificando tu dirección de envío. Por favor agrégala.');
                setPaymentModalOpen(false);
                window.location.href = '../usuario/direcciones.html';
                return;
            }

            const sel = document.querySelector('input[name="modal_payment"]:checked');
            const val = sel ? sel.value : 'tarjeta';
            const label = MODAL_PAY_LABELS[val] || val;

            modalBtnPagar.disabled = true;

            // 1. Aplicar cupón en el backend si hay uno activo
            if (_activeCoupon) {
                const subtotalEl = document.getElementById('checkout-summary-subtotal');
                const rawText    = subtotalEl ? subtotalEl.textContent.replace(/[^0-9]/g, '') : '0';
                const subtotal   = parseInt(rawText, 10) || 0;
                try {
                    await fetch(winkeyApiUrl('/cupones/aplicar'), {
                        method: 'POST',
                        headers: winkeyAuthHeaders({ 'Content-Type': 'application/json' }),
                        body: JSON.stringify({ codigo: _activeCoupon.codigo, subtotal }),
                    });
                } catch (_) { }
            }

            // 2. Enviar el pedido al backend (esto actualiza stock y sold en MySQL)
            try {
                const totalEl = document.getElementById('summary-total');
                const totalValue = totalEl ? parseInt(totalEl.textContent.replace(/[^0-9]/g, ''), 10) : 0;
                
                const currentAddress = window.currentDirecciones ? window.currentDirecciones[document.getElementById('checkout-address-select')?.value || 0] : null;

                const orderPayload = {
                    items: window.currentCartItems,
                    total: totalValue,
                    metodo_pago: label,
                    direccion: currentAddress
                };

                // Llamada crucial para STOCK y VENDIDOS
                const orderRes = await fetch(winkeyApiUrl('/pedidos'), {
                    method: 'POST',
                    headers: winkeyAuthHeaders({ 'Content-Type': 'application/json' }),
                    body: JSON.stringify(orderPayload)
                });

                const orderData = await orderRes.json().catch(() => ({}));

                if (!orderRes.ok || !orderData.ok) {
                    alert(orderData.error || 'No se pudo procesar el pedido en el servidor.');
                    modalBtnPagar.disabled = false;
                    return;
                }

                // Guardar en LOCALSTORAGE para que el usuario lo vea en su perfil (mockup persistente)
                const sessionUser = typeof winkeyGetStoredUser === 'function' ? winkeyGetStoredUser() : null;
                const orderKey = sessionUser && sessionUser.email ? `winkey_orders_${sessionUser.email}` : 'winkey_orders';
                const orders = JSON.parse(localStorage.getItem(orderKey) || '[]');
                const newOrder = {
                    id: orderData.pedido_id ? `WF-${orderData.pedido_id}` : 'WF-' + Math.floor(Math.random() * 90000 + 10000),
                    date: new Date().toLocaleDateString('es-CO'),
                    timestamp: Date.now(),
                    items: window.currentCartItems,
                    total: totalValue,
                    status: 'Pedido',
                    payMethod: label,
                    shippingAddress: currentAddress
                };
                orders.unshift(newOrder);
                localStorage.setItem(orderKey, JSON.stringify(orders));

                _activeCoupon = null;
                _syncCouponLabels();

                setPaymentModalOpen(false);
                if (modalSuccessMethod) {
                    modalSuccessMethod.textContent = `Pagaste con: ${label}`;
                    modalSuccessMethod.hidden = false;
                }
                setSuccessModalOpen(true);
                await refreshCart();

            } catch (err) {
                console.error('Error al procesar el pedido:', err);
                alert('Ocurrió un error inesperado al realizar el pedido.');
                modalBtnPagar.disabled = false;
            }
        });
    }


    if (modalSuccessOk) {
        modalSuccessOk.addEventListener('click', () => {
            setSuccessModalOpen(false);
            if (modalSuccessMethod) {
                modalSuccessMethod.textContent = '';
                modalSuccessMethod.hidden = true;
            }
            window.location.href = '../productos/catalogo.html';
        });
    }
    if (modalSuccess) {
        modalSuccess.addEventListener('click', (e) => {
            if (e.target === modalSuccess) {
                setSuccessModalOpen(false);
                if (modalSuccessMethod) {
                    modalSuccessMethod.textContent = '';
                    modalSuccessMethod.hidden = true;
                }
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (modalCupones && modalCupones.classList.contains('is-open')) setCuponModalOpen(false);
        else if (modalPay && modalPay.classList.contains('is-open')) setPaymentModalOpen(false);
        else if (modalSuccess && modalSuccess.classList.contains('is-open')) {
            setSuccessModalOpen(false);
            if (modalSuccessMethod) {
                modalSuccessMethod.textContent = '';
                modalSuccessMethod.hidden = true;
            }
        }
    });

    /* Búsqueda del header: main.js → winkeyCatalogUrlWithQuery (todas las páginas). */
});
