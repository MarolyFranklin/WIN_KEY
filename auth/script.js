/* === LÓGICA MÓDULO AUTH (conexión a API + MySQL vía Flask) === */

function apiUrl(path) {
    const base = (window.WINKEY_API_BASE || 'http://127.0.0.1:5000/api').replace(/\/$/, '');
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${base}${p}`;
}

function saveSessionFromApiUser(user, token) {
    const payload = {
        name: user.name || user.nombre,
        email: user.email,
        avatar: user.avatar || '../assets/img/perfil.jpg',
        token,
    };
    localStorage.setItem('winkey_user', JSON.stringify(payload));
}

document.addEventListener('DOMContentLoaded', () => {

    const authSections = document.querySelectorAll('.auth-content');

    function showAuthSection(targetId) {
        authSections.forEach((section) => section.classList.add('hidden'));
        const target = document.getElementById(targetId);
        if (target) target.classList.remove('hidden');
    }

    function applyHashToAuthView() {
        const h = (window.location.hash || '').toLowerCase();
        if (h === '#register' || h === '#signup' || h === '#registro') {
            showAuthSection('register-form');
        } else if (h === '#recover' || h === '#recuperar') {
            showAuthSection('recover-form');
        } else {
            showAuthSection('login-form');
        }
    }

    applyHashToAuthView();
    window.addEventListener('hashchange', applyHashToAuthView);

    const toggleButtons = document.querySelectorAll('.btn-toggle');

    toggleButtons.forEach((button) => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = button.getAttribute('data-to');
            showAuthSection(targetId);
        });
    });

    const passToggles = document.querySelectorAll('.toggle-pass');

    passToggles.forEach((toggle) => {
        toggle.addEventListener('click', () => {
            const inputId = toggle.getAttribute('data-target');
            const input = document.getElementById(inputId);

            if (input.type === 'password') {
                input.type = 'text';
                toggle.classList.remove('fa-eye-slash');
                toggle.classList.add('fa-eye');
            } else {
                input.type = 'password';
                toggle.classList.remove('fa-eye');
                toggle.classList.add('fa-eye-slash');
            }
        });
    });

    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-pass').value;
            const btn = formLogin.querySelector('button[type="submit"]');
            const prevText = btn ? btn.textContent : '';

            if (btn) {
                btn.disabled = true;
                btn.textContent = 'Entrando...';
            }

            try {
                const res = await fetch(apiUrl('/auth/login'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password }),
                });
                const data = await res.json().catch(() => ({}));

                if (!res.ok || !data.ok) {
                    const msg = [data.error, data.hint, data.detail].filter(Boolean).join('\n\n');
                    alert(msg || 'No se pudo iniciar sesión. Revisa correo y contraseña.');
                    return;
                }

                saveSessionFromApiUser(data.user, data.token);
                window.location.href = '../inicio/index.html';
            } catch (err) {
                console.error(err);
                alert(
                    'No hay conexión con el servidor. ¿Está ejecutándose Flask (python app.py) en el puerto 5000?'
                );
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = prevText;
                }
            }
        });
    }

    const formRegister = document.getElementById('form-register');
    if (formRegister) {
        formRegister.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nombreEl = document.getElementById('register-nombre');
            const nombre = nombreEl ? nombreEl.value.trim() : '';
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-pass').value;
            const confirm_password = document.getElementById('register-pass-confirm').value;

            if (password !== confirm_password) {
                alert('Las contraseñas no coinciden.');
                return;
            }

            const btn = formRegister.querySelector('button[type="submit"]');
            const prevText = btn ? btn.textContent : '';

            if (btn) {
                btn.disabled = true;
                btn.textContent = 'Registrando...';
            }

            try {
                const res = await fetch(apiUrl('/auth/register'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        nombre: nombre || undefined,
                        email,
                        password,
                        confirm_password,
                    }),
                });
                const data = await res.json().catch(() => ({}));

                if (!res.ok || !data.ok) {
                    const msg = [data.error, data.hint, data.detail].filter(Boolean).join('\n\n');
                    alert(msg || 'No se pudo registrar.');
                    return;
                }

                saveSessionFromApiUser(data.user, data.token);
                alert('¡Cuenta creada! Ya iniciaste sesión.');
                window.location.href = '../inicio/index.html';
            } catch (err) {
                console.error(err);
                alert(
                    'No hay conexión con el servidor. ¿Está ejecutándose Flask (python app.py) en el puerto 5000?'
                );
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = prevText;
                }
            }
        });
    }

    /* ─────────────────────────────────────────────────────────
       LOGIN SOCIAL SIMULADO  (modal de selección de cuentas)
    ───────────────────────────────────────────────────────── */

    function closeWinkeySocialPickModal() {
        document.getElementById('winkey-social-account-modal')?.remove();
        document.body.style.overflow = '';
    }

    const WINKEY_SOCIAL_MOCK = {
        google: {
            subtitle: 'Continuar con Google',
            iconClass: 'fa-brands fa-google',
            endpoint: '/auth/google',
            useUsername: false,
            accounts: [
                { nombre: 'Usuario demo',      email: 'usuario1@gmail.com' },
                { nombre: 'María (Registrada)', email: 'maria@gmail.com'    },
                { nombre: 'Cuenta Nueva (No registrada)', email: 'desconocido@gmail.com' },
            ],
        },
        apple: {
            subtitle: 'Continuar con Apple',
            iconClass: 'fa-brands fa-apple',
            endpoint: '/auth/apple',
            useUsername: false,
            accounts: [{ nombre: 'Cliente Apple', email: 'usuario@icloud.com' }],
        },
        facebook: {
            subtitle: 'Continuar con Facebook',
            iconClass: 'fa-brands fa-facebook-f',
            endpoint: '/auth/facebook',
            useUsername: false,
            accounts: [{ nombre: 'Usuario Facebook', email: 'usuario.fb@gmail.com' }],
        },
        twitter: {
            subtitle: 'Continuar con X',
            iconClass: 'fa-brands fa-x-twitter',
            endpoint: '/auth/x',
            useUsername: true,
            accounts: [
                { nombre: 'Usuario X',  username: 'usuario123' },
                { nombre: 'Gamer MX',   username: 'gamer_mx'   },
            ],
        },
    };

    /* --- REGISTRO: crea la cuenta si no existe --- */
    async function submitSimulatedAccount(provider, acc, cfg) {
        let body;
        if (cfg.useUsername) {
            body = JSON.stringify({ nombre: acc.nombre, username: String(acc.username || '').replace(/^@/, '') });
        } else {
            body = JSON.stringify({ nombre: acc.nombre, email: acc.email });
        }
        try {
            const res  = await fetch(apiUrl(cfg.endpoint), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body,
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.ok) {
                alert([data.error].filter(Boolean).join('\n') || 'No se pudo iniciar sesión.');
                return;
            }
            closeWinkeySocialPickModal();
            saveSessionFromApiUser(data.user, data.token);
            window.location.href = '../inicio/index.html';
        } catch (e) {
            console.error(e);
            alert('Sin conexión con el servidor.');
        }
    }

    /* --- LOGIN: solo entra si el correo ya está registrado --- */
    async function submitSimulatedAccountLogin(provider, acc, cfg) {
        let body;
        if (cfg.useUsername) {
            body = JSON.stringify({ provider, username: String(acc.username || '').replace(/^@/, '') });
        } else {
            body = JSON.stringify({ provider, email: acc.email });
        }
        try {
            const res  = await fetch(apiUrl('/auth/social-login-check'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body,
            });
            const data = await res.json().catch(() => ({}));

            if (res.status === 404 && data.registered === false) {
                // Cuenta no registrada → preguntar si quiere registrarse
                closeWinkeySocialPickModal();
                const goReg = await window.winkeyConfirm(
                    '⚠️ No encontramos una cuenta vinculada a ese correo.\n\n' +
                    '¿Deseas ir al formulario de registro para crear tu cuenta?'
                );
                if (goReg) showAuthSection('register-form');
                return;
            }

            if (!res.ok || !data.ok) {
                alert(data.error || 'No se pudo iniciar sesión.');
                return;
            }

            closeWinkeySocialPickModal();
            saveSessionFromApiUser(data.user, data.token);
            window.location.href = '../inicio/index.html';
        } catch (e) {
            console.error(e);
            alert('Sin conexión con el servidor.');
        }
    }

    /* --- Abre el picker de cuentas (modo login o registro) --- */
    function openSimulatedSocialPicker(provider, mode) {
        const cfg = WINKEY_SOCIAL_MOCK[provider];
        if (!cfg) return;

        closeWinkeySocialPickModal();

        const isLogin = mode === 'login';

        const overlay = document.createElement('div');
        overlay.id = 'winkey-social-account-modal';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-labelledby', 'winkey-social-pick-title');
        Object.assign(overlay.style, {
            position:       'fixed',
            inset:          '0',
            background:     'rgba(0,0,0,0.72)',
            zIndex:         '100000',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            padding:        '16px',
            fontFamily:     'system-ui, Segoe UI, sans-serif',
        });
        overlay.addEventListener('click', (ev) => {
            if (ev.target === overlay) closeWinkeySocialPickModal();
        });

        const card = document.createElement('div');
        Object.assign(card.style, {
            background:   '#1e1e26',
            color:        '#f0f0f5',
            maxWidth:     '420px',
            width:        '100%',
            borderRadius: '14px',
            boxShadow:    '0 12px 40px rgba(0,0,0,0.55), 0 0 0 1px rgba(0,238,255,0.12)',
            padding:      '28px 24px 24px',
            position:     'relative',
        });

        // Botón cerrar
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'Cerrar');
        closeBtn.textContent = '×';
        Object.assign(closeBtn.style, {
            position:   'absolute',
            top:        '10px',
            right:      '14px',
            border:     'none',
            background: 'none',
            color:      '#888',
            fontSize:   '28px',
            lineHeight: '1',
            cursor:     'pointer',
            padding:    '4px 8px',
        });
        closeBtn.addEventListener('click', closeWinkeySocialPickModal);

        // Ícono del proveedor
        const providerIcon = document.createElement('div');
        providerIcon.innerHTML = `<i class="${cfg.iconClass}" style="font-size:2rem;display:block;text-align:center;margin-bottom:10px;opacity:.85;"></i>`;

        // Título
        const h2 = document.createElement('h2');
        h2.id          = 'winkey-social-pick-title';
        h2.textContent = 'Selecciona una cuenta';
        Object.assign(h2.style, { margin: '0 0 4px', fontSize: '1.2rem', fontWeight: '700', textAlign: 'center' });

        // Subtítulo (con indicación de modo)
        const sub = document.createElement('p');
        sub.textContent = isLogin
            ? `${cfg.subtitle} · Solo cuentas ya registradas`
            : cfg.subtitle;
        Object.assign(sub.style, { margin: '0 0 20px', fontSize: '0.88rem', color: '#a0a0b8', textAlign: 'center' });

        // Lista de cuentas
        const list = document.createElement('div');
        cfg.accounts.forEach((acc) => {
            const row = document.createElement('button');
            row.type = 'button';
            Object.assign(row.style, {
                width:         '100%',
                display:       'flex',
                alignItems:    'center',
                gap:           '12px',
                padding:       '12px 14px',
                marginBottom:  '8px',
                background:    '#2a2a35',
                border:        '1px solid #3d3d4a',
                borderRadius:  '10px',
                color:         'inherit',
                cursor:        'pointer',
                textAlign:     'left',
                fontSize:      '0.95rem',
                transition:    'background .15s, border-color .15s',
            });
            row.addEventListener('mouseenter', () => {
                row.style.background    = '#333344';
                row.style.borderColor   = '#00eeff55';
            });
            row.addEventListener('mouseleave', () => {
                row.style.background    = '#2a2a35';
                row.style.borderColor   = '#3d3d4a';
            });

            // Ícono
            const iconWrap = document.createElement('span');
            iconWrap.innerHTML = `<i class="${cfg.iconClass}" aria-hidden="true" style="font-size:1.35rem;width:28px;text-align:center;"></i>`;

            // Nombre + email/username
            const textWrap = document.createElement('div');
            const line1 = document.createElement('div');
            line1.textContent   = acc.nombre;
            line1.style.fontWeight = '600';
            const line2 = document.createElement('div');
            line2.style.fontSize   = '0.83rem';
            line2.style.color      = '#a0a0b8';
            line2.style.marginTop  = '2px';
            line2.textContent = cfg.useUsername
                ? '@' + String(acc.username || '').replace(/^@/, '')
                : acc.email;
            textWrap.appendChild(line1);
            textWrap.appendChild(line2);

            row.appendChild(iconWrap);
            row.appendChild(textWrap);

            // Click: login o registro según modo
            if (isLogin) {
                row.addEventListener('click', () => void submitSimulatedAccountLogin(provider, acc, cfg));
            } else {
                row.addEventListener('click', () => void submitSimulatedAccount(provider, acc, cfg));
            }

            list.appendChild(row);
        });

        card.appendChild(closeBtn);
        card.appendChild(providerIcon);
        card.appendChild(h2);
        card.appendChild(sub);
        card.appendChild(list);
        overlay.appendChild(card);
        document.body.appendChild(overlay);
        document.body.style.overflow = 'hidden';
    }

    /* --- Wire todos los botones sociales (login Y registro) --- */
    document.querySelectorAll('.social-btn[data-provider]').forEach((btn) => {
        btn.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            const provider = btn.getAttribute('data-provider');
            const mode     = btn.getAttribute('data-mode') || 'register';
            if (provider) openSimulatedSocialPicker(provider, mode);
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && document.getElementById('winkey-social-account-modal')) {
            closeWinkeySocialPickModal();
        }
    });
});
