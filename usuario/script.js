/* === LÓGICA DE PERFIL DE USUARIO === */

document.addEventListener('DOMContentLoaded', () => {
    initProfileActions();
});

function initProfileActions() {
    const editForm = document.getElementById('editProfileForm');

    // 1. Manejo del Formulario de Edición
    if (editForm) {
        editForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Simular guardado
            const btnSave = editForm.querySelector('.btn-save');
            const originalText = btnSave.textContent;
            
            btnSave.disabled = true;
            btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
            
            // Simulación de delay de red
            setTimeout(() => {
                const updatedUser = {
                    name: document.getElementById('nombre').value,
                    email: document.getElementById('email').value,
                    phone: document.getElementById('telefono').value,
                    gender: document.getElementById('genero').value
                };

                // Actualizar localStorage si existe
                const existingUser = JSON.parse(localStorage.getItem('winkey_user')) || {};
                localStorage.setItem('winkey_user', JSON.stringify({ ...existingUser, ...updatedUser }));

                // Feedback visual
                btnSave.innerHTML = '<i class="fas fa-check"></i> ¡Guardado!';
                btnSave.style.background = 'var(--brand-green)';
                btnSave.style.borderColor = 'var(--brand-green)';

                setTimeout(() => {
                    btnSave.disabled = false;
                    btnSave.textContent = originalText;
                    btnSave.style.background = ''; // Reset
                    btnSave.style.borderColor = ''; // Reset
                    
                    // Opcional: Recargar header si el nombre cambió
                    window.location.reload();
                }, 2000);
            }, 1500);
        });
    }

    // 2. Manejo del Formulario de Direcciones
    const addressForm = document.getElementById('addressForm');
    const btnAddAddress = document.querySelector('.btn-add-address-gradient');

    if (addressForm) {
        addressForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btnSave = addressForm.querySelector('.btn-save');
            const originalText = btnSave.textContent;

            btnSave.disabled = true;
            btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

            setTimeout(() => {
                btnSave.innerHTML = '<i class="fas fa-check"></i> ¡Dirección Guardada!';
                btnSave.style.background = 'var(--brand-green)';
                btnSave.style.borderColor = 'var(--brand-green)';
                
                // Feedback visual en consola
                console.log('📍 Dirección guardada:', {
                    address: document.getElementById('address').value,
                    city: document.getElementById('city').value
                });

                setTimeout(() => {
                    btnSave.disabled = false;
                    btnSave.textContent = originalText;
                    btnSave.style.background = '';
                    btnSave.style.borderColor = '';
                    addressForm.reset();
                }, 2000);
            }, 1000);
        });
    }

    if (btnAddAddress && addressForm) {
        btnAddAddress.addEventListener('click', () => {
            addressForm.scrollIntoView({ behavior: 'smooth' });
            addressForm.classList.add('highlight-form');
            setTimeout(() => addressForm.classList.remove('highlight-form'), 1000);
        });
    }

    // 3. Manejo de Acciones en Tarjetas de Dirección
    const deleteButtons = document.querySelectorAll('.btn-icon-delete');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm('¿Estás seguro de que deseas eliminar esta dirección?')) {
                const card = btn.closest('.address-card');
                card.style.opacity = '0.5';
                card.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    card.remove();
                    alert('🗑️ Dirección eliminada correctamente.');
                }, 500);
            }
        });
    });

    // 3. Simulación de Navegación del Sidebar
    const navItems = document.querySelectorAll('.sidebar-menu li');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            // Si es logout, no hacer prevent default
            if (item.classList.contains('logout')) return;
            
            // Si no tiene un link real (como Pedidos por ahora)
            const link = item.querySelector('a').getAttribute('href');
            if (link === '#' || link === '') {
                e.preventDefault();
                alert('🚀 Próximamente: Sección de ' + item.querySelector('span').textContent + ' en desarrollo.');
            }
        });
    });
}
