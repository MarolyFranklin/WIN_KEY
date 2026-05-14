/* === PERFIL Y DIRECCIONES (datos desde API / MySQL) === */

function apiUrl(path) {
    const base = (window.WINKEY_API_BASE || 'http://127.0.0.1:5000/api').replace(/\/$/, '');
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${base}${p}`;
}

function uploadsOrigin() {
    const b = window.WINKEY_API_BASE || 'http://127.0.0.1:5000/api';
    return b.replace(/\/?api\/?$/i, '').replace(/\/$/, '') || 'http://127.0.0.1:5000';
}

/** Rutas relativas del sitio o URL absoluta del servidor de fotos (Flask /uploads/...). */
function resolveAvatarUrl(avatar) {
    if (!avatar) return '../assets/img/perfil.jpg';
    if (/^https?:\/\//i.test(avatar)) return avatar;
    if (avatar.startsWith('/')) return uploadsOrigin() + avatar;
    return avatar;
}

function getWinkeySession() {
    try {
        const raw = localStorage.getItem('winkey_user');
        if (!raw) return null;
        const u = JSON.parse(raw);
        if (!u || !u.token) return null;
        return u;
    } catch (e) {
        return null;
    }
}

function authHeaders() {
    const s = getWinkeySession();
    if (!s) return null;
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${s.token}`,
    };
}

function redirectToLogin() {
    window.location.href = '../auth/auth.html';
}

function mergeSessionFromApiUser(user) {
    const s = getWinkeySession() || {};
    Object.assign(s, {
        name: user.name || user.nombre,
        email: user.email,
        avatar: user.avatar || s.avatar || '../assets/img/perfil.jpg',
        phone: user.telefono != null ? user.telefono : s.phone,
        telefono: user.telefono != null ? user.telefono : s.telefono,
        gender: user.genero != null ? user.genero : s.gender,
    });
    localStorage.setItem('winkey_user', JSON.stringify(s));
}

function setSelectValue(selectId, value) {
    const sel = document.getElementById(selectId);
    if (!sel || value == null || value === '') return;
    const str = String(value);
    const exists = [...sel.options].some((o) => o.value === str);
    if (exists) {
        sel.value = str;
        return;
    }
    const opt = document.createElement('option');
    opt.value = str;
    opt.textContent = str;
    sel.appendChild(opt);
    sel.value = str;
}

function countryFlagSrc(country) {
    const c = (country || '').toLowerCase();
    if (c.includes('colombia')) return '../assets/img/co.png';
    return '../assets/img/co.png';
}

function initProfileForm() {
    const editForm = document.getElementById('editProfileForm');
    if (!editForm) return;

    const headers = authHeaders();
    if (!headers) {
        alert('Inicia sesión para ver tu perfil.');
        redirectToLogin();
        return;
    }

    fetch(apiUrl('/me'), { headers: { Authorization: headers.Authorization } })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
            if (!ok || !d.ok) {
                if (d.error && String(d.error).includes('Token')) {
                    redirectToLogin();
                    return;
                }
                alert(d.error || 'No se pudo cargar el perfil.');
                return;
            }
            const u = d.user;
            document.getElementById('nombre').value = u.nombre || '';
            document.getElementById('email').value = u.email || '';
            document.getElementById('telefono').value = u.telefono != null ? u.telefono : '';
            const gen = u.genero || 'masculino';
            setSelectValue('genero', gen);
            const side = document.getElementById('sidebarAvatarImg');
            if (side) side.src = resolveAvatarUrl(u.avatar);
        })
        .catch(() => {
            alert('No se pudo conectar con el servidor (¿Flask en marcha?).');
        });

    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const h = authHeaders();
        if (!h) {
            redirectToLogin();
            return;
        }

        const body = {
            nombre: document.getElementById('nombre').value.trim(),
            email: document.getElementById('email').value.trim(),
            telefono: document.getElementById('telefono').value.trim(),
            genero: document.getElementById('genero').value,
        };

        const btnSave = editForm.querySelector('.btn-save');
        const originalText = btnSave.textContent;
        btnSave.disabled = true;
        btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

        try {
            const res = await fetch(apiUrl('/me'), {
                method: 'PUT',
                headers: h,
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) {
                alert([data.error, data.hint].filter(Boolean).join('\n') || 'Error al guardar.');
                return;
            }
            mergeSessionFromApiUser(data.user);
            btnSave.innerHTML = '<i class="fas fa-check"></i> ¡Guardado!';
            btnSave.style.background = 'var(--brand-green)';
            btnSave.style.borderColor = 'var(--brand-green)';
            setTimeout(() => window.location.reload(), 1200);
        } catch (err) {
            console.error(err);
            alert('Error de red al guardar el perfil.');
            btnSave.disabled = false;
            btnSave.textContent = originalText;
            btnSave.innerHTML = originalText;
        }
    });
}

function openPasswordModal() {
    const modal = document.getElementById('passwordModal');
    if (!modal) return;
    ['pwCurrent', 'pwNew', 'pwConfirm'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('pwCurrent')?.focus();
}

function closePasswordModal() {
    const modal = document.getElementById('passwordModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function initPasswordModal() {
    const modal = document.getElementById('passwordModal');
    const openBtn = document.getElementById('btnOpenPasswordModal');
    if (!modal || !openBtn) return;

    openBtn.addEventListener('click', () => {
        if (!getWinkeySession()?.token) {
            alert('Inicia sesión.');
            redirectToLogin();
            return;
        }
        openPasswordModal();
    });

    document.getElementById('passwordModalClose')?.addEventListener('click', closePasswordModal);
    document.getElementById('passwordModalBackdrop')?.addEventListener('click', closePasswordModal);
    document.getElementById('passwordModalCancel')?.addEventListener('click', closePasswordModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closePasswordModal();
        }
    });

    document.getElementById('passwordModalSubmit')?.addEventListener('click', async () => {
        const headers = authHeaders();
        if (!headers) {
            redirectToLogin();
            return;
        }

        const current_password = document.getElementById('pwCurrent')?.value || '';
        const new_password = document.getElementById('pwNew')?.value || '';
        const confirm_password = document.getElementById('pwConfirm')?.value || '';

        if (!current_password || !new_password) {
            alert('Completa la contraseña actual y la nueva.');
            return;
        }
        if (new_password !== confirm_password) {
            alert('La nueva contraseña y la confirmación no coinciden.');
            return;
        }

        const submitBtn = document.getElementById('passwordModalSubmit');
        const prevText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Actualizando...';
        }

        try {
            const res = await fetch(apiUrl('/me/password'), {
                method: 'PUT',
                headers,
                body: JSON.stringify({
                    current_password,
                    new_password,
                    confirm_password,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) {
                alert([data.error, data.hint].filter(Boolean).join('\n') || 'No se pudo actualizar la contraseña.');
                return;
            }
            alert(data.message || 'Contraseña actualizada correctamente.');
            closePasswordModal();
        } catch (err) {
            console.error(err);
            alert('Error de red al contactar el servidor.');
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = prevText;
            }
        }
    });
}

function renderAddressCard(addr, displayName, phoneLine) {
    const esc = (s) =>
        String(s ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/"/g, '&quot;');
    const flag = countryFlagSrc(addr.country);
    return `
        <div class="address-card" data-address-id="${addr.id}">
            <div class="address-card-header">
                <span class="address-user-name">${esc(displayName)}</span>
                <img src="${esc(flag)}" alt="" class="address-flag">
            </div>
            <div class="address-card-body">
                <div class="address-avatar"><i class="fas fa-user-circle"></i></div>
                <div class="address-details">
                    <p><i class="fas fa-phone"></i> ${esc(phoneLine)}</p>
                    <p><i class="fas fa-map"></i> ${esc(addr.dept)}</p>
                    <p><i class="fas fa-city"></i> ${esc(addr.city)}</p>
                    <p><i class="fas fa-hashtag"></i> CP: ${esc(addr.codigo_postal || '—')}</p>
                    <p><i class="fas fa-location-dot"></i> ${esc(addr.address)} <span class="tag-neighborhood">${esc(addr.barrio)}</span></p>
                </div>
                <div class="address-actions">
                    <button type="button" class="btn-icon-edit" title="Editar" data-id="${addr.id}"><i class="fas fa-pencil-alt"></i></button>
                    <button type="button" class="btn-icon-delete" title="Eliminar" data-id="${addr.id}"><i class="fas fa-trash-alt"></i></button>
                </div>
            </div>
        </div>`;
}

function loadAddressesList() {
    const container = document.getElementById('savedAddressesList');
    if (!container) return;

    const h = authHeaders();
    if (!h) {
        alert('Inicia sesión para ver tus direcciones.');
        redirectToLogin();
        return;
    }

    const session = getWinkeySession();
    const displayName = session.name || 'Usuario';
    const rawPhone = (session.phone || session.telefono || '').toString().replace(/\s/g, '');
    const phoneLine = rawPhone ? (rawPhone.startsWith('+') ? rawPhone : `+57 ${rawPhone}`) : '—';

    fetch(apiUrl('/direcciones'), { headers: { Authorization: h.Authorization } })
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
            if (!ok || !d.ok) {
                if (d.error && String(d.error).includes('Token')) redirectToLogin();
                else alert(d.error || 'No se pudieron cargar las direcciones.');
                return;
            }
            const list = d.direcciones || [];
            if (list.length === 0) {
                container.innerHTML =
                    '<p class="no-addresses-msg" style="opacity:.85;padding:1rem;">Aún no tienes direcciones guardadas. Completa el formulario y pulsa Guardar.</p>';
                return;
            }
            container.innerHTML = list.map((a) => renderAddressCard(a, displayName, phoneLine)).join('');
        })
        .catch(() => {
            alert('No se pudo conectar con el servidor (¿Flask en marcha?).');
        });
}

function fillAddressForm(addr) {
    const countryHidden = document.getElementById('country');
    if (countryHidden) countryHidden.value = 'Colombia';
    const deptEl = document.getElementById('dept');
    if (deptEl) deptEl.value = addr.dept || '';
    document.getElementById('address').value = addr.address || '';
    const cityEl = document.getElementById('city');
    const barrioEl = document.getElementById('barrio');
    const cpEl = document.getElementById('codigoPostal');
    if (cityEl) cityEl.value = addr.city || '';
    if (barrioEl) barrioEl.value = addr.barrio || '';
    if (cpEl) cpEl.value = addr.codigo_postal || '';
}

function clearAddressForm() {
    const form = document.getElementById('addressForm');
    if (!form) return;
    delete form.dataset.editingId;
    form.reset();
    const country = document.getElementById('country');
    const dept = document.getElementById('dept');
    const city = document.getElementById('city');
    const barrio = document.getElementById('barrio');
    const cp = document.getElementById('codigoPostal');
    if (country) country.value = 'Colombia';
    if (dept) dept.value = '';
    if (city) city.value = '';
    if (barrio) barrio.value = '';
    if (cp) cp.value = '';
}

function initAddressForm() {
    const addressForm = document.getElementById('addressForm');
    const container = document.getElementById('savedAddressesList');
    if (!addressForm || !container) return;

    const h = authHeaders();
    if (!h) {
        redirectToLogin();
        return;
    }

    loadAddressesList();

    addressForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const headers = authHeaders();
        if (!headers) {
            redirectToLogin();
            return;
        }

        const city = (document.getElementById('city') || {}).value?.trim() || '';
        const barrio = (document.getElementById('barrio') || {}).value?.trim() || '';
        const codigo_postal = (document.getElementById('codigoPostal') || {}).value?.trim() || '';

        const body = {
            country: 'Colombia',
            dept: (document.getElementById('dept') || {}).value?.trim() || '',
            address: (document.getElementById('address') || {}).value?.trim() || '',
            city,
            barrio,
            codigo_postal,
        };

        if (!body.dept || !body.address || !city || !barrio) {
            alert('Completa departamento, dirección, ciudad y barrio (obligatorios). El país es Colombia.');
            return;
        }

        const editingId = addressForm.dataset.editingId;
        const url = editingId ? apiUrl(`/direcciones/${editingId}`) : apiUrl('/direcciones');
        const method = editingId ? 'PUT' : 'POST';

        const btnSave = addressForm.querySelector('.btn-save');
        const originalText = btnSave.textContent;
        btnSave.disabled = true;
        btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

        try {
            const res = await fetch(url, {
                method,
                headers,
                body: JSON.stringify(body),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) {
                alert([data.error, data.hint].filter(Boolean).join('\n') || 'Error al guardar la dirección.');
                btnSave.disabled = false;
                btnSave.textContent = originalText;
                btnSave.innerHTML = originalText;
                return;
            }
            btnSave.innerHTML = '<i class="fas fa-check"></i> ¡Guardado!';
            btnSave.style.background = 'var(--brand-green)';
            clearAddressForm();
            loadAddressesList();
            setTimeout(() => {
                btnSave.textContent = originalText;
                btnSave.innerHTML = originalText;
                btnSave.style.background = '';
                btnSave.disabled = false;
            }, 1500);
        } catch (err) {
            console.error(err);
            alert('Error de red al guardar la dirección.');
            btnSave.disabled = false;
            btnSave.textContent = originalText;
            btnSave.innerHTML = originalText;
        }
    });

    container.addEventListener('click', async (e) => {
        const delBtn = e.target.closest('.btn-icon-delete');
        const editBtn = e.target.closest('.btn-icon-edit');
        const headers = authHeaders();
        if (!headers) return;

        if (delBtn) {
            const id = delBtn.getAttribute('data-id');
            if (!id || !(await window.winkeyConfirm('¿Seguro que deseas eliminar esta dirección?'))) return;
            try {
                const res = await fetch(apiUrl(`/direcciones/${id}`), {
                    method: 'DELETE',
                    headers,
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.ok) {
                    alert(data.error || 'No se pudo eliminar.');
                    return;
                }
                loadAddressesList();
            } catch (err) {
                alert('Error de red al eliminar.');
            }
        }

        if (editBtn) {
            const id = editBtn.getAttribute('data-id');
            const card = container.querySelector(`.address-card[data-address-id="${id}"]`);
            if (!card) return;
            const res = await fetch(apiUrl('/direcciones'), { headers: { Authorization: headers.Authorization } });
            const data = await res.json();
            if (!data.ok || !data.direcciones) return;
            const addr = data.direcciones.find((x) => String(x.id) === String(id));
            if (!addr) return;
            addressForm.dataset.editingId = String(id);
            fillAddressForm(addr);
            addressForm.scrollIntoView({ behavior: 'smooth' });
        }
    });

    const btnAddAddress = document.querySelector('.btn-add-address-gradient');
    if (btnAddAddress) {
        btnAddAddress.addEventListener('click', () => {
            clearAddressForm();
            addressForm.scrollIntoView({ behavior: 'smooth' });
            addressForm.classList.add('highlight-form');
            setTimeout(() => addressForm.classList.remove('highlight-form'), 1000);
        });
    }
}

function initSidebarAvatarFromSession() {
    const img = document.getElementById('sidebarAvatarImg');
    const s = getWinkeySession();
    if (img && s && s.avatar) {
        img.src = resolveAvatarUrl(s.avatar);
    }
}

function initAvatarCamera() {
    const btn = document.getElementById('avatarCameraBtn');
    const input = document.getElementById('avatarFileInput');
    const preview = document.getElementById('sidebarAvatarImg');
    if (!btn || !input || !preview) return;

    const openPicker = () => {
        const h = authHeaders();
        if (!h) {
            alert('Inicia sesión para cambiar tu foto.');
            redirectToLogin();
            return;
        }
        input.click();
    };

    btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPicker();
    });
    btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
        }
    });

    input.addEventListener('change', async () => {
        const file = input.files && input.files[0];
        input.value = '';
        if (!file) return;

        const h = authHeaders();
        if (!h) {
            alert('Inicia sesión para cambiar tu foto.');
            redirectToLogin();
            return;
        }

        const fd = new FormData();
        fd.append('photo', file);

        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.7';

        try {
            const res = await fetch(apiUrl('/me/avatar'), {
                method: 'POST',
                headers: { Authorization: h.Authorization },
                body: fd,
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) {
                alert([data.error, data.hint].filter(Boolean).join('\n') || 'No se pudo subir la imagen.');
                return;
            }
            mergeSessionFromApiUser(data.user);
            const url = resolveAvatarUrl(data.avatar || data.user.avatar);
            preview.src = url;
            const nav = document.querySelector('.nav-avatar');
            if (nav) nav.src = url;
        } catch (err) {
            console.error(err);
            alert('No hay conexión con el servidor (¿Flask en marcha?).');
        } finally {
            btn.style.pointerEvents = '';
            btn.style.opacity = '';
        }
    });
}

function initSidebarNav() {
    const navItems = document.querySelectorAll('.sidebar-menu li');
    navItems.forEach((item) => {
        item.addEventListener('click', (e) => {
            if (item.classList.contains('logout')) return;
            const link = item.querySelector('a');
            if (!link) return;
            const href = link.getAttribute('href');
            if (href === '#' || href === '') {
                e.preventDefault();
                alert('Próximamente: ' + (item.querySelector('span')?.textContent || ''));
            }
        });
    });
}

function initOrders() {
    const ordersContainer = document.querySelector('.orders-container');
    const historyTbody = document.querySelector('.history-mockup-table tbody');
    
    if (!ordersContainer && !historyTbody) return; // No estamos en las páginas de pedidos

    const userSession = getWinkeySession();
    const orderKey = userSession && userSession.email ? `winkey_orders_${userSession.email}` : 'winkey_orders';
    const orders = JSON.parse(localStorage.getItem(orderKey) || '[]');
    
    if (orders.length === 0) {
        if (ordersContainer) ordersContainer.innerHTML = '<p style="padding: 2rem; text-align: center; color: white;">No tienes pedidos activos aún.</p>';
        if (historyTbody) historyTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:2rem;">No tienes historial de compras.</td></tr>';
        return;
    }

    // Renderizar página de pedidos en progreso
    if (ordersContainer) {
        ordersContainer.innerHTML = orders.map(order => {
            const firstItem = order.items[0];
            const name = firstItem ? firstItem.producto.name + (order.items.length > 1 ? ` y ${order.items.length - 1} más` : '') : 'Varios productos';
            const img = firstItem && firstItem.producto.mainImg ? firstItem.producto.mainImg : '../assets/img/logo.png';
            
            // Calculo dinamico del tiempo para el seguimiento (cada paso son 3 horas)
            const orderTime = order.timestamp || Date.now();
            const elapsedHours = (Date.now() - orderTime) / (1000 * 60 * 60);

            let step1 = "step-item active", step2 = "step-item", step3 = "step-item", step4 = "step-item";
            let progress = "0%";

            if (elapsedHours >= 9) {
                step2 = "step-item active";
                step3 = "step-item active";
                step4 = "step-item active success";
                progress = "100%";
            } else if (elapsedHours >= 6) {
                step2 = "step-item active";
                step3 = "step-item active";
                step4 = "step-item next-step";
                progress = "66%";
            } else if (elapsedHours >= 3) {
                step2 = "step-item active";
                step3 = "step-item next-step";
                progress = "33%";
            } else {
                step2 = "step-item next-step";
                progress = "10%";
            }

            return `
            <div class="order-card-tracking">
                <div class="order-card-header">
                    <span class="order-id">Pedido ${order.id}</span>
                </div>
                <div class="order-card-body">
                    <div class="order-product-info">
                        <div class="order-product-image">
                            <img src="${img}" alt="Producto">
                        </div>
                        <div class="order-details-text">
                            <h2 class="order-product-name">${name}</h2>
                            <div class="order-stepper">
                                <div class="stepper-track">
                                    <div class="stepper-progress" style="width: ${progress};"></div>
                                </div>
                                <div class="stepper-steps">
                                    <div class="${step1}">
                                        <div class="step-node"></div>
                                        <span class="step-label">Pedido</span>
                                    </div>
                                    <div class="${step2}">
                                        <div class="step-node"></div>
                                        <span class="step-label">Preparacion</span>
                                    </div>
                                    <div class="${step3}">
                                        <div class="step-node"></div>
                                        <span class="step-label">Transito</span>
                                    </div>
                                    <div class="${step4}">
                                        <div class="step-node"></div>
                                        <span class="step-label">Entregado</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="order-card-footer">
                        <button class="btn-order-details">Pagado con ${order.payMethod} ($${Number(order.total).toLocaleString('es-CO')})</button>
                    </div>
                </div>
            </div>`;
        }).join('');
    }

    // Renderizar historial de tabla
    if (historyTbody) {
        historyTbody.innerHTML = orders.map(order => {
            const firstItem = order.items[0];
            const name = firstItem ? firstItem.producto.name + (order.items.length > 1 ? ` (+${order.items.length - 1})` : '') : 'Productos';
            const img = firstItem && firstItem.producto.mainImg ? firstItem.producto.mainImg : '../assets/img/logo.png';
            const qty = order.items.reduce((acc, it) => acc + it.cantidad, 0);
            
            // Calculo para la tabla
            const orderTime = order.timestamp || Date.now();
            const elapsedHours = (Date.now() - orderTime) / (1000 * 60 * 60);
            
            let statusText = "Recibido";
            let statusClass = "pending";
            if (elapsedHours >= 9) {
                statusText = "Entregado";
                statusClass = "delivered";
            } else if (elapsedHours >= 6) {
                statusText = "En tránsito";
                statusClass = "pending";
            } else if (elapsedHours >= 3) {
                statusText = "En preparación";
                statusClass = "pending";
            }
            
            return `
            <tr>
                <td class="col-codigo">${order.id}</td>
                <td class="col-producto">
                    <span class="product-name-mini">${name}</span>
                    <div class="product-img-box">
                        <img src="${img}" alt="Producto">
                    </div>
                </td>
                <td class="col-fecha">${order.date}</td>
                <td class="col-cantidad">x${qty}</td>
                <td class="col-precio">$${Number(order.total).toLocaleString('es-CO')}</td>
                <td class="col-estado ${statusClass}">${statusText}</td>
            </tr>`;
        }).join('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initSidebarAvatarFromSession();
    initProfileForm();
    initPasswordModal();
    initAddressForm();
    initAvatarCamera();
    initSidebarNav();
    initCupones();
    initOrders();
});

// ─── CUPONES ─────────────────────────────────────────────────────────────────

function _fmtCop(valor) {
    return '$' + Number(valor).toLocaleString('es-CO');
}

function _renderCuponCard(c) {
    const tipoLabel = c.tipo === 'porcentaje'
        ? `${c.valor}% de descuento`
        : `${_fmtCop(c.valor)} de descuento`;

    const minimoLabel = c.minimo_compra > 0
        ? `<span class="cupon-minimo">Mínimo de compra: ${_fmtCop(c.minimo_compra)}</span>`
        : '';

    const expiraLabel = c.es_limitado && c.expira_en
        ? `<span class="cupon-expira cupon-expira--limited"><i class="fas fa-clock"></i> Válido hasta ${c.expira_en}</span>`
        : `<span class="cupon-expira">Sin fecha de expiración</span>`;

    return `
    <div class="cupon-card glass">
        <div class="cupon-badge">${tipoLabel}</div>
        <div class="cupon-body">
            <p class="cupon-desc">${c.descripcion || 'Cupón de descuento WinKey'}</p>
            ${minimoLabel}
            ${expiraLabel}
        </div>
        <div class="cupon-footer">
            <span class="cupon-codigo" id="cod-${c.codigo}">${c.codigo}</span>
            <button class="btn-copy-cupon" onclick="copiarCupon('${c.codigo}')" title="Copiar código">
                <i class="fas fa-copy"></i> Copiar
            </button>
        </div>
    </div>`;
}

function _renderCuponUsado(c) {
    const tipoLabel = c.tipo === 'porcentaje'
        ? `${c.valor}% de descuento`
        : `${_fmtCop(c.valor)} de descuento`;

    return `
    <div class="cupon-card cupon-card--usado glass">
        <div class="cupon-badge cupon-badge--usado">${tipoLabel}</div>
        <div class="cupon-body">
            <p class="cupon-desc">${c.descripcion || 'Cupón usado'}</p>
            <span class="cupon-expira"><i class="fas fa-check-circle"></i> Usado el ${c.usado_en}</span>
        </div>
        <div class="cupon-footer">
            <span class="cupon-codigo cupon-codigo--usado">${c.codigo}</span>
            <span class="cupon-usado-badge"><i class="fas fa-lock"></i> Usado</span>
        </div>
    </div>`;
}

function copiarCupon(codigo) {
    navigator.clipboard.writeText(codigo).then(() => {
        alert(`✔ Código "${codigo}" copiado. ¡Úsalo en el carrito!`);
    }).catch(() => {
        // Fallback para navegadores sin clipboard API
        const el = document.getElementById(`cod-${codigo}`);
        if (el) {
            const range = document.createRange();
            range.selectNode(el);
            window.getSelection().removeAllRanges();
            window.getSelection().addRange(range);
            document.execCommand('copy');
            alert(`✔ Código "${codigo}" copiado.`);
        }
    });
}

async function loadCuponesDisponibles() {
    const container = document.getElementById('cupones-disponibles-list');
    if (!container) return;

    const h = authHeaders();
    if (!h) {
        container.innerHTML = '<p class="cupones-empty">Inicia sesión para ver tus cupones.</p>';
        return;
    }

    try {
        const res  = await fetch(apiUrl('/cupones/disponibles'), {
            headers: { Authorization: h.Authorization },
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
            container.innerHTML = `<p class="cupones-empty">${data.error || 'No se pudieron cargar los cupones.'}</p>`;
            return;
        }

        const cupones = data.cupones || [];
        if (cupones.length === 0) {
            container.innerHTML = '<p class="cupones-empty"><i class="fas fa-ticket-alt"></i> No tienes cupones disponibles por el momento.</p>';
            return;
        }
        container.innerHTML = cupones.map(_renderCuponCard).join('');
    } catch {
        container.innerHTML = '<p class="cupones-empty">No se pudo conectar con el servidor.</p>';
    }
}

async function loadCuponesUsados() {
    const container = document.getElementById('cupones-usados-list');
    if (!container) return;

    const h = authHeaders();
    if (!h) { return; }

    try {
        const res  = await fetch(apiUrl('/cupones/mis-usados'), {
            headers: { Authorization: h.Authorization },
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok || !data.ok) {
            container.innerHTML = `<p class="cupones-empty">${data.error || 'Error al cargar historial.'}</p>`;
            return;
        }

        const usados = data.usados || [];
        if (usados.length === 0) {
            container.innerHTML = '<p class="cupones-empty">Aún no has usado ningún cupón.</p>';
            return;
        }
        container.innerHTML = usados.map(_renderCuponUsado).join('');
    } catch {
        container.innerHTML = '<p class="cupones-empty">No se pudo conectar con el servidor.</p>';
    }
}

function initCupones() {
    const tabs    = document.querySelectorAll('.coupon-tab');
    const panelD  = document.getElementById('panel-disponibles');
    const panelU  = document.getElementById('panel-usados');
    if (!tabs.length) return;   // No estamos en historial.html

    // Cambio de pestaña
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            tabs.forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            const target = tab.dataset.tab;
            if (panelD) panelD.style.display = target === 'disponibles' ? '' : 'none';
            if (panelU) panelU.style.display = target === 'usados'      ? '' : 'none';
        });
    });

    // Cargar ambos en paralelo
    loadCuponesDisponibles();
    loadCuponesUsados();
}
