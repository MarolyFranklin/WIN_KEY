/* === LÓGICA GLOBAL DE WINKEY (SESIÓN Y HEADER) === */

/* === REEMPLAZO GLOBAL DE ALERTAS DEL NAVEGADOR === */
window.alert = function(message) {
    const existing = document.getElementById('winkey-custom-alert');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'winkey-custom-alert';
    overlay.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(0,0,0,0.7); backdrop-filter: blur(8px);
        display: flex; align-items: center; justify-content: center;
        z-index: 999999; opacity: 0; transition: opacity 0.3s ease;
    `;

    const box = document.createElement('div');
    box.style.cssText = `
        background: #0a0a0a; border: 1px solid var(--morado, #C001FF);
        border-radius: 16px; padding: 30px 40px; min-width: 320px; max-width: 90%;
        text-align: center; color: white; font-family: 'Inter', sans-serif;
        box-shadow: 0 10px 40px rgba(192, 1, 255, 0.2), inset 0 0 20px rgba(0,238,255,0.05);
        transform: translateY(20px) scale(0.95); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;

    const iconBox = document.createElement('div');
    iconBox.style.cssText = `
        width: 60px; height: 60px; border-radius: 50%; background: rgba(0, 238, 255, 0.1);
        display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;
        border: 1px solid rgba(0, 238, 255, 0.3); box-shadow: 0 0 15px rgba(0, 238, 255, 0.2);
    `;
    const icon = document.createElement('i');
    icon.className = 'fas fa-exclamation';
    icon.style.cssText = 'color: var(--cian, #00EEFF); font-size: 1.8rem;';
    iconBox.appendChild(icon);
    
    const text = document.createElement('p');
    text.textContent = message;
    text.style.cssText = 'font-size: 1.15rem; line-height: 1.6; margin-bottom: 25px; font-weight: 300; letter-spacing: 0.5px;';

    const btn = document.createElement('button');
    btn.textContent = 'Aceptar';
    btn.style.cssText = `
        background: transparent; border: 1px solid var(--cian, #00EEFF);
        color: white; padding: 12px 30px; border-radius: 8px; font-weight: 600;
        cursor: pointer; transition: 0.3s; font-size: 1.05rem; width: 100%; text-transform: uppercase; letter-spacing: 1px;
    `;
    btn.onmouseover = () => { 
        btn.style.background = 'rgba(0,238,255,0.1)'; 
        btn.style.boxShadow = '0 0 15px rgba(0, 238, 255, 0.2)';
    };
    btn.onmouseout = () => { 
        btn.style.background = 'transparent'; 
        btn.style.boxShadow = 'none';
    };

    const closeAlert = () => {
        overlay.style.opacity = '0';
        box.style.transform = 'translateY(15px) scale(0.95)';
        setTimeout(() => overlay.remove(), 300);
    };

    btn.onclick = closeAlert;
    overlay.onclick = (e) => { if(e.target === overlay) closeAlert(); };

    box.appendChild(iconBox);
    box.appendChild(text);
    box.appendChild(btn);
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
        overlay.style.opacity = '1';
        box.style.transform = 'translateY(0) scale(1)';
    });
};

/* === REEMPLAZO CUSTOM PARA CONFIRMACIONES === */
window.winkeyConfirm = function(message) {
    return new Promise((resolve) => {
        const existing = document.getElementById('winkey-custom-confirm');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.id = 'winkey-custom-confirm';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0,0,0,0.7); backdrop-filter: blur(8px);
            display: flex; align-items: center; justify-content: center;
            z-index: 999999; opacity: 0; transition: opacity 0.3s ease;
        `;

        const box = document.createElement('div');
        box.style.cssText = `
            background: #0a0a0a; border: 1px solid var(--morado, #C001FF);
            border-radius: 16px; padding: 30px 40px; min-width: 320px; max-width: 90%;
            text-align: center; color: white; font-family: 'Inter', sans-serif;
            box-shadow: 0 10px 40px rgba(192, 1, 255, 0.2), inset 0 0 20px rgba(0,238,255,0.05);
            transform: translateY(20px) scale(0.95); transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        `;

        const iconBox = document.createElement('div');
        iconBox.style.cssText = `
            width: 60px; height: 60px; border-radius: 50%; background: rgba(192, 1, 255, 0.1);
            display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;
            border: 1px solid rgba(192, 1, 255, 0.3); box-shadow: 0 0 15px rgba(192, 1, 255, 0.2);
        `;
        const icon = document.createElement('i');
        icon.className = 'fas fa-question';
        icon.style.cssText = 'color: var(--morado, #C001FF); font-size: 1.8rem;';
        iconBox.appendChild(icon);
        
        const text = document.createElement('p');
        text.textContent = message;
        text.style.cssText = 'font-size: 1.15rem; line-height: 1.6; margin-bottom: 25px; font-weight: 300; letter-spacing: 0.5px;';

        const btnContainer = document.createElement('div');
        btnContainer.style.cssText = 'display: flex; gap: 15px; justify-content: center;';

        const btnCancel = document.createElement('button');
        btnCancel.textContent = 'Cancelar';
        btnCancel.style.cssText = `
            background: transparent; border: 1px solid #555;
            color: #ccc; padding: 10px 20px; border-radius: 8px; font-weight: 600;
            cursor: pointer; transition: 0.3s; font-size: 1rem; flex: 1;
        `;
        btnCancel.onmouseover = () => { btnCancel.style.background = 'rgba(255,255,255,0.05)'; };
        btnCancel.onmouseout = () => { btnCancel.style.background = 'transparent'; };

        const btnOk = document.createElement('button');
        btnOk.textContent = 'Aceptar';
        btnOk.style.cssText = `
            background: var(--morado, #C001FF); border: 1px solid var(--morado, #C001FF);
            color: white; padding: 10px 20px; border-radius: 8px; font-weight: 600;
            cursor: pointer; transition: 0.3s; font-size: 1rem; flex: 1; box-shadow: 0 0 10px rgba(192, 1, 255, 0.3);
        `;
        btnOk.onmouseover = () => { btnOk.style.boxShadow = '0 0 20px rgba(192, 1, 255, 0.6)'; };
        btnOk.onmouseout = () => { btnOk.style.boxShadow = '0 0 10px rgba(192, 1, 255, 0.3)'; };

        const closeConfirm = (result) => {
            overlay.style.opacity = '0';
            box.style.transform = 'translateY(15px) scale(0.95)';
            setTimeout(() => {
                overlay.remove();
                resolve(result);
            }, 300);
        };

        btnCancel.onclick = () => closeConfirm(false);
        btnOk.onclick = () => closeConfirm(true);
        overlay.onclick = (e) => { if(e.target === overlay) closeConfirm(false); };

        btnContainer.appendChild(btnCancel);
        btnContainer.appendChild(btnOk);

        box.appendChild(iconBox);
        box.appendChild(text);
        box.appendChild(btnContainer);
        overlay.appendChild(box);
        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            box.style.transform = 'translateY(0) scale(1)';
        });
    });
};

function resolveWinkeyAvatarUrl(avatar) {
    if (!avatar) return '../assets/img/perfil.jpg';
    if (/^https?:\/\//i.test(avatar)) return avatar;
    const base = window.WINKEY_API_BASE || 'http://127.0.0.1:5000/api';
    if (avatar.startsWith('/')) {
        const origin = base.replace(/\/?api\/?$/i, '').replace(/\/$/, '') || 'http://127.0.0.1:5000';
        return origin + avatar;
    }
    return avatar;
}

/**
 * Ruta al catálogo con ?q= según la carpeta actual (inicio, usuario, productos, etc.).
 * Ese parámetro q lo lee productos/filtros.js y el backend en GET /api/productos (_sql_list_filters).
 */
function winkeyCatalogUrlWithQuery(q) {
    const path = (window.location.pathname || '').replace(/\\/g, '/').toLowerCase();
    const inProductos = path.indexOf('/productos/') !== -1;
    const needUp =
        path.indexOf('/usuario/') !== -1 ||
        path.indexOf('/carrito/') !== -1 ||
        path.indexOf('/auth/') !== -1 ||
        path.indexOf('/informacion/') !== -1 ||
        path.indexOf('/inicio/') !== -1;

    let base = inProductos ? 'catalogo.html' : 'productos/catalogo.html';
    if (needUp && !inProductos) {
        base = '../productos/catalogo.html';
    }

    const query = (q || '').trim();
    const onCatalogo = path.indexOf('catalogo.html') !== -1;

    if (onCatalogo) {
        const cur = new URLSearchParams(window.location.search);
        if (query) cur.set('q', query);
        else cur.delete('q');
        const s = cur.toString();
        return s ? `${base}?${s}` : base;
    }

    if (!query) {
        return base;
    }
    return `${base}?q=${encodeURIComponent(query)}`;
}

/**
 * Barra de búsqueda del header: al buscar redirige al catálogo con ?q=… (integrado con filtros.js + API productos).
 */
function initWinkeyGlobalSearch() {
    document.querySelectorAll('.search-bar').forEach((bar) => {
        const input = bar.querySelector(
            'input[type="text"], input[type="search"], input:not([type])'
        );
        const btn = bar.querySelector('button');
        if (!input) {
            return;
        }

        const navigate = () => {
            window.location.href = winkeyCatalogUrlWithQuery(input.value);
        };

        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                navigate();
            });
        }
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                navigate();
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    checkUserSession();
    initMegamenu();
    initMobileMenu();
    initWinkeyGlobalSearch();
    initCatalogFiltersMobile();
});

function initMegamenu() {
    const megamenuItems = document.querySelectorAll('.has-megamenu');
    
    megamenuItems.forEach(item => {
        const trigger = item.querySelector('a');
        const menu = item.querySelector('.megamenu');
        
        if (trigger && menu) {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const isActive = menu.classList.contains('active');

                // Cerrar todos los demás megamenús antes de abrir el actual
                megamenuItems.forEach(otherItem => {
                    const otherMenu = otherItem.querySelector('.megamenu');
                    if (otherMenu) otherMenu.classList.remove('active');
                });

                // Alternar el actual solo si no estaba activo
                if (!isActive) {
                    menu.classList.add('active');
                }
            });
            
            // Evitar cierre al interactuar dentro del menú
            menu.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }
    });

    // Cerrar todo al hacer clic fuera
    document.addEventListener('click', () => {
        document.querySelectorAll('.megamenu').forEach(menu => {
            menu.classList.remove('active');
        });
    });
}

function initCatalogFiltersMobile() {
    const filterBtn = document.getElementById('filter-toggle-btn');
    const closeBtn = document.getElementById('close-filters-btn');
    const filterSidebar = document.querySelector('.filters-sidebar');
    const overlay = document.getElementById('filter-overlay');
    const applyBtn = document.querySelector('.btn-apply');

    if (!filterBtn || !filterSidebar || !overlay) return;

    const toggleFilters = () => {
        filterSidebar.classList.toggle('active');
        overlay.classList.toggle('active');
        document.body.classList.toggle('no-scroll');
    };

    filterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFilters();
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', toggleFilters);
    }

    overlay.addEventListener('click', () => {
        if (filterSidebar.classList.contains('active')) {
            toggleFilters();
        }
    });

    // Cerrar al aplicar filtros en móvil
    if (applyBtn) {
        applyBtn.addEventListener('click', () => {
            if (window.innerWidth < 1024 && filterSidebar.classList.contains('active')) {
                toggleFilters();
            }
        });
    }
}



function checkUserSession() {
    let user = null;
    try {
        const raw = localStorage.getItem('winkey_user');
        if (raw) user = JSON.parse(raw);
    } catch (e) {
        user = null;
    }
    const authContainer = document.querySelector('.auth-buttons');
    const userActions = document.querySelector('.user-actions');

    if (user && authContainer) {
        // 1. Ocultar botones de Login/Signup
        authContainer.style.display = 'none';

        // 2. Crear el componente de Perfil de Usuario
        const userProfile = document.createElement('div');
        userProfile.className = 'user-profile-nav';
        const isAtUserFolder = window.location.pathname.includes('/usuario/');
        const pedidosPath = isAtUserFolder ? 'pedidos.html' : '../usuario/pedidos.html';
        const perfilPath = isAtUserFolder ? 'perfil.html' : '../usuario/perfil.html';   

        userProfile.innerHTML = `
            <div class="user-info-trigger" id="userMenuTrigger">
                <img src="${resolveWinkeyAvatarUrl(user.avatar)}" alt="Perfil" class="nav-avatar">
                <span class="nav-username">Hola, ${user.name}</span>
                <i class="fas fa-chevron-down"></i>
            </div>
            <div class="user-dropdown glass" id="userDropdown">
                <ul>
                    <li><a href="${perfilPath}"><i class="fas fa-user-edit"></i> Mi Perfil</a></li>
                    <li><a href="${pedidosPath}"><i class="fas fa-box"></i> Mis Pedidos</a></li>
                    <li class="divider"></li>
                    <li><a href="#" id="btnLogout"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a></li>
                </ul>
            </div>
        `;

        // Insertar antes del carrito
        userActions.insertBefore(userProfile, userActions.querySelector('.cart-icon'));

        // 3. Lógica del Dropdown
        const trigger = document.getElementById('userMenuTrigger');
        const dropdown = document.getElementById('userDropdown');

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('active');
        });

        document.addEventListener('click', () => {
            dropdown.classList.remove('active');
        });

        // 4. Lógica de Logout
        const btnLogout = document.getElementById('btnLogout');
        if (btnLogout) {
            btnLogout.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('winkey_user');
                window.location.reload();
            });
        }
    }
}

/* === MENÚ MÓVIL (HAMBURGUESA) === */
function initMobileMenu() {
    const header = document.querySelector('.header-container');
    if (!header) return;

    if (window.mobileMenuInitialized) return;

    // 1. Crear el botón hamburguesa al FINAL del header (extremo derecho)
    if (!document.querySelector('.menu-toggle')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'menu-toggle';
        toggleBtn.setAttribute('aria-label', 'Abrir menú');
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        toggleBtn.style.display = 'none'; // Visible solo en móvil/tablet por CSS
        header.appendChild(toggleBtn);
    }

    // 2. Crear el Drawer si no existe
    let drawer = document.querySelector('.mobile-menu');
    if (!drawer) {
        drawer = document.createElement('div');
        drawer.className = 'mobile-menu';

        // Calcular rutas relativas según la página actual
        const path = (window.location.pathname || '').replace(/\\/g, '/').toLowerCase();
        const needUp =
            path.includes('/inicio/') || path.includes('/productos/') ||
            path.includes('/carrito/') || path.includes('/usuario/') ||
            path.includes('/auth/')    || path.includes('/informacion/');
        const prefix = needUp ? '../' : '';

        const carritoUrl  = `${prefix}carrito/carrito.html`;
        const loginUrl    = `${prefix}auth/auth.html`;
        const registerUrl = `${prefix}auth/auth.html#register`;
        const inicioUrl   = `${prefix}inicio/index.html`;
        const perfilUrl   = `${prefix}usuario/perfil.html`;
        const pedidosUrl  = `${prefix}usuario/pedidos.html`;

        // Detectar página activa
        const currentPage = path.split('/').filter(Boolean).pop() || '';

        // Construir links de navegación (desde el nav escritorio + Inicio manual)
        const navLinks = document.querySelector('.nav-links ul');
        let navHtml = '';

        // Inicio (no está en el nav de escritorio, lo añadimos manualmente)
        const inicioActive = currentPage === 'index.html' || path.includes('/inicio/');
        navHtml += `
            <div class="mobile-nav-item">
                <a href="${inicioUrl}" class="mobile-link${inicioActive ? ' active' : ''}">Inicio</a>
            </div>
        `;

        if (navLinks) {
            const items = navLinks.querySelectorAll('li');
            items.forEach(li => {
                const link = li.querySelector('a');
                if (!link) return;

                const megamenu = li.querySelector('.megamenu');
                const hasSub = li.classList.contains('has-megamenu') && megamenu;
                const linkHref = link.getAttribute('href') || '#';
                const linkText = link.childNodes[0]?.nodeValue?.trim() || link.textContent.trim().replace(/[\u00C0-\u024F]/g, m => m);

                // Detectar si es el link activo
                const isActive = currentPage && linkHref.includes(currentPage);

                navHtml += `
                    <div class="mobile-nav-item">
                        <a href="${linkHref}" class="mobile-link${isActive ? ' active' : ''}">
                            ${link.childNodes[0]?.nodeValue?.trim() || link.textContent.split(' ')[0]}
                            ${hasSub ? '<i class="fas fa-chevron-down"></i>' : ''}
                        </a>
                        ${hasSub ? `
                            <div class="mobile-submenu">
                                ${megamenu.querySelector('.megamenu-grid').innerHTML}
                            </div>
                        ` : ''}
                    </div>
                `;
            });
        }

        // Detectar sesión activa
        let user = null;
        try {
            const raw = localStorage.getItem('winkey_user');
            if (raw) user = JSON.parse(raw);
        } catch (e) {}

        // Sección de cuenta (distinta si está logueado o no)
        const accountSubmenuHtml = user ? `
            <div class="mobile-account-submenu" id="mobileAccountSubmenu">
                <a href="${perfilUrl}"><i class="fas fa-user-edit"></i> Mi Perfil</a>
                <a href="${pedidosUrl}"><i class="fas fa-box"></i> Mis Pedidos</a>
                <a href="#" id="mobileLogout"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a>
            </div>
        ` : `
            <div class="mobile-account-submenu" id="mobileAccountSubmenu">
                <div class="mobile-auth-buttons">
                    <a href="${registerUrl}" class="btn-signup">Sing Up</a>
                    <a href="${loginUrl}" class="btn-login">Login</a>
                </div>
            </div>
        `;

        drawer.innerHTML = `
            <div class="mobile-menu-header">
                <span class="mobile-menu-title">Menú</span>
                <div class="mobile-menu-close" id="mobileMenuClose"><i class="fas fa-times"></i></div>
            </div>

            <div class="mobile-search-bar">
                <input type="text" placeholder="¿Qué buscas?" id="mobileSearchInput">
                <button type="button" id="mobileSearchBtn"><i class="fas fa-search"></i></button>
            </div>

            <nav class="mobile-nav-links">
                ${navHtml}
            </nav>

            <div class="mobile-menu-divider"></div>

            <div class="mobile-menu-actions">
                <a href="${carritoUrl}" class="mobile-action-link">
                    <span class="mobile-action-icon">
                        <i class="fas fa-shopping-cart"></i>
                        <span class="mobile-cart-badge" id="mobileCartBadge" data-count="0">0</span>
                    </span>
                    Mi carrito
                </a>

                <div class="mobile-action-link mobile-account-trigger" id="mobileAccountTrigger">
                    <span class="mobile-action-icon"><i class="fas fa-user-circle"></i></span>
                    <span>Mi cuenta</span>
                    <i class="fas fa-chevron-down mobile-chevron" id="mobileAccountChevron"></i>
                </div>
                ${accountSubmenuHtml}
            </div>
        `;

        document.body.appendChild(drawer);
    }

    window.mobileMenuInitialized = true;

    // 3. Referencias
    const toggleBtn  = document.querySelector('.menu-toggle');
    const closeBtn   = document.getElementById('mobileMenuClose');

    // Abrir / cerrar drawer
    if (toggleBtn)  toggleBtn.addEventListener('click',  () => drawer.classList.add('active'));
    if (closeBtn)   closeBtn.addEventListener('click',   () => drawer.classList.remove('active'));

    // Acordeón de submenús de navegación
    drawer.querySelectorAll('.mobile-link').forEach(trigger => {
        const submenu = trigger.nextElementSibling;
        if (submenu && submenu.classList.contains('mobile-submenu')) {
            trigger.addEventListener('click', e => {
                e.preventDefault();
                submenu.classList.toggle('active');
                const icon = trigger.querySelector('i');
                if (icon) {
                    icon.classList.toggle('fa-chevron-down');
                    icon.classList.toggle('fa-chevron-up');
                }
            });
        }
    });

    // Acordeón "Mi cuenta"
    const accountTrigger = document.getElementById('mobileAccountTrigger');
    const accountSubmenu = document.getElementById('mobileAccountSubmenu');
    const accountChevron = document.getElementById('mobileAccountChevron');

    if (accountTrigger && accountSubmenu) {
        accountTrigger.addEventListener('click', () => {
            accountSubmenu.classList.toggle('active');
            if (accountChevron) {
                accountChevron.classList.toggle('fa-chevron-down');
                accountChevron.classList.toggle('fa-chevron-up');
            }
        });
    }

    // Logout desde el drawer
    const logoutBtn = document.getElementById('mobileLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', e => {
            e.preventDefault();
            localStorage.removeItem('winkey_user');
            window.location.reload();
        });
    }

    // Buscador del drawer
    const mobileInput     = document.getElementById('mobileSearchInput');
    const mobileSearchBtn = document.getElementById('mobileSearchBtn');
    if (mobileInput) {
        const navigateMobile = () => {
            if (typeof winkeyCatalogUrlWithQuery === 'function') {
                window.location.href = winkeyCatalogUrlWithQuery(mobileInput.value);
            }
        };
        if (mobileSearchBtn) mobileSearchBtn.addEventListener('click', e => { e.preventDefault(); navigateMobile(); });
        mobileInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); navigateMobile(); } });
    }

    // Badge del carrito: leer desde localStorage si existe
    const badge = document.getElementById('mobileCartBadge');
    if (badge) {
        try {
            const cart = JSON.parse(localStorage.getItem('winkey_cart') || '[]');
            const total = cart.reduce((s, i) => s + (i.cantidad || i.qty || 1), 0);
            badge.textContent = total;
            badge.dataset.count = total;
        } catch (_) {
            badge.dataset.count = '0';
        }
    }

    // Cerrar al hacer clic fuera
    document.addEventListener('click', e => {
        if (
            drawer.classList.contains('active') &&
            !drawer.contains(e.target) &&
            toggleBtn && !toggleBtn.contains(e.target)
        ) {
            drawer.classList.remove('active');
        }
    });
}

/* --- Preloader Lógica (Apple Style) --- */
(function() {
    // Detectar si estamos en la página de inicio (index.html)
    const path = window.location.pathname;
    const isIndex = path.endsWith('index.html') || path.endsWith('/') || path.includes('/inicio/');
    
    // Duración: 4s para index, 2s para el resto
    const MIN_LOAD_TIME = isIndex ? 4000 : 2000; 
    const startTime = Date.now();

    // Bloquear scroll inmediatamente
    document.body.classList.add('no-scroll-preloader');

    window.addEventListener('load', () => {
        const preloader = document.getElementById('winkey-preloader');
        if (!preloader) {
            document.body.classList.remove('no-scroll-preloader');
            return;
        }

        const currentTime = Date.now();
        const elapsed = currentTime - startTime;
        const remaining = Math.max(0, MIN_LOAD_TIME - elapsed);

        setTimeout(() => {
            preloader.classList.add('fade-out');
            document.body.classList.remove('no-scroll-preloader');
        }, remaining);
    });
})();
