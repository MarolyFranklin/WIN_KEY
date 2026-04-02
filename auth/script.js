/* === LÓGICA MÓDULO AUTH === */

document.addEventListener('DOMContentLoaded', () => {

    // 1. Alternar entre Login / Registro / Recuperar
    const toggleButtons = document.querySelectorAll('.btn-toggle');
    const authSections = document.querySelectorAll('.auth-content');

    toggleButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = button.getAttribute('data-to');

            // Ocultar todas las secciones
            authSections.forEach(section => {
                section.classList.add('hidden');
            });

            // Mostrar la sección destino
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.remove('hidden');
            }
        });
    });

    // 2. Mostrar/Ocultar Contraseña
    const passToggles = document.querySelectorAll('.toggle-pass');

    passToggles.forEach(toggle => {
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

    // 3. Validación de Formularios (Simulada para el Frontend con datos de Derek)
    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const pass = document.getElementById('login-pass').value;

            // Datos "Quemados" solicitados por el USER
            if (email === 'derek@fet.edu.co' && pass === 'derek12345') {
                const userData = {
                    name: 'Derek',
                    email: 'derek@fet.edu.co',
                    avatar: '../assets/img/perfil.jpg'
                };
                localStorage.setItem('winkey_user', JSON.stringify(userData));
                window.location.href = '../inicio/index.html';
            } else {
                alert('Credenciales incorrectas. Intenta con: derek@fet.edu.co / derek12345');
            }
        });
    }

    const formRegister = document.getElementById('form-register');
    if (formRegister) {
        formRegister.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('¡Registro simulado con éxito! Ahora puedes iniciar sesión.');
            // Volver al login para que pruebe sus credenciales
            const loginSection = document.getElementById('login-form');
            const regSection = document.getElementById('register-form');
            regSection.classList.add('hidden');
            loginSection.classList.remove('hidden');
        });
    }

});
