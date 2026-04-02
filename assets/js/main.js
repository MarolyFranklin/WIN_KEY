/* === LÓGICA GLOBAL DE WINKEY (SESIÓN Y HEADER) === */

document.addEventListener('DOMContentLoaded', () => {
    checkUserSession();
    initMegamenu();
    initMobileMenu();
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

function checkUserSession() {
    const user = JSON.parse(localStorage.getItem('winkey_user'));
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
                <img src="../assets/img/perfil.jpg" alt="Perfil" class="nav-avatar">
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
        document.getElementById('btnLogout').addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('winkey_user');
            window.location.reload();
        });
    }
}

/* === MENÚ MÓVIL (HAMBURGUESA) === */
function initMobileMenu() {
    const header = document.querySelector('.header-container');
    if (!header) return;

    // Evitar doble inicialización de eventos
    if (window.mobileMenuInitialized) return;

    // 1. Crear el botón de hamburguesa si no existe
    if (!document.querySelector('.menu-toggle')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'menu-toggle';
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        toggleBtn.style.display = 'none'; // Visible solo en móvil por CSS
        header.prepend(toggleBtn);
    }

    // 2. Crear el Drawer Móvil si no existe
    let drawer = document.querySelector('.mobile-menu');
    if (!drawer) {
        drawer = document.createElement('div');
        drawer.className = 'mobile-menu';
        
        const navLinks = document.querySelector('.nav-links ul');
        let navHtml = '';
        if (navLinks) {
            const items = navLinks.querySelectorAll('li');
            items.forEach(li => {
                const link = li.querySelector('a');
                if (!link) return;

                const megamenu = li.querySelector('.megamenu');
                const hasSub = li.classList.contains('has-megamenu') && megamenu;
                
                navHtml += `
                    <div class="mobile-nav-item">
                        <a href="${link.getAttribute('href')}" class="mobile-link">
                            ${link.textContent.trim()} 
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

        drawer.innerHTML = `
            <div class="mobile-menu-close"><i class="fas fa-times"></i></div>
            <div class="mobile-nav-links">
                ${navHtml}
            </div>
            <div class="mobile-auth-btns">
                <a href="../auth/auth.html" class="btn-signup">Sign Up</a>
                <a href="../auth/auth.html" class="btn-login">Login</a>
            </div>
        `;
        document.body.appendChild(drawer);
    }

    // Marcar como inicializado para no duplicar listeners
    window.mobileMenuInitialized = true;

    // 3. Lógica de Interacción
    const toggleBtn = document.querySelector('.menu-toggle');
    const closeBtn = document.querySelector('.mobile-menu-close');

    if (toggleBtn && drawer && closeBtn) {
        toggleBtn.addEventListener('click', () => drawer.classList.add('active'));
        closeBtn.addEventListener('click', () => drawer.classList.remove('active'));
    }

    // Acordeón para submenús
    const subTriggers = document.querySelectorAll('.mobile-link');
    subTriggers.forEach(trigger => {
        const submenu = trigger.nextElementSibling;
        if (submenu && submenu.classList.contains('mobile-submenu')) {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                submenu.classList.toggle('active');
                trigger.querySelector('i').classList.toggle('fa-chevron-up');
            });
        }
    });

    // Cerrar al hacer clic fuera del drawer
    document.addEventListener('click', (e) => {
        if (drawer.classList.contains('active') && !drawer.contains(e.target) && !toggleBtn.contains(e.target)) {
            drawer.classList.remove('active');
        }
    });
}
