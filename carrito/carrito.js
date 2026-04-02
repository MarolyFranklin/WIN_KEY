/* === LÓGICA DEL CARRITO - WINKEY === */

document.addEventListener('DOMContentLoaded', () => {
    // Referencias DOM
    const cartStep = document.getElementById('cart-step');
    const checkoutStep = document.getElementById('checkout-step');
    const btnContinue = document.getElementById('btn-continue');
    const btnPay = document.getElementById('btn-pay');
    
    // Breadcrumbs Dynamic
    const bcCarro = document.getElementById('bc-carro');
    const bcCheckoutSegments = document.querySelector('.bc-checkout-segments');
    const pageTitle = document.querySelector('.page-title');

    // Cantidades y Totales
    const btnMinus = document.querySelector('.minus');
    const btnPlus = document.querySelector('.plus');
    const qtyVal = document.querySelector('.qty-val');
    const subtotalItem = document.querySelector('.subtotal-val');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryTotal = document.getElementById('summary-total');

    const unitPrice = 889000;
    const shipping = 11000;
    let quantity = 1;

    // --- Funciones de Cálculo ---
    function formatPrice(val) {
        return '$' + val.toLocaleString('es-CO');
    }

    function updateAllTotals() {
        const subtotal = unitPrice * quantity;
        const total = subtotal + shipping;

        // Vista de Carro
        qtyVal.textContent = quantity;
        subtotalItem.textContent = formatPrice(subtotal);
        summarySubtotal.textContent = formatPrice(subtotal);
        summaryTotal.textContent = formatPrice(total);

        // Actualizar mini resumen en checkout si existe (basado en IDs o clases)
        const miniQty = document.querySelector('.mini-qty');
        const miniTotalItem = document.querySelector('.mini-total-item');
        if(miniQty) miniQty.textContent = `x${quantity}`;
        if(miniTotalItem) miniTotalItem.textContent = formatPrice(subtotal);
    }

    // --- Listeners de Cantidad ---
    btnMinus.addEventListener('click', () => {
        if (quantity > 1) {
            quantity--;
            updateAllTotals();
        }
    });

    btnPlus.addEventListener('click', () => {
        quantity++;
        updateAllTotals();
    });

    // --- Transición de Pasos ---
    btnContinue.addEventListener('click', () => {
        // Cambiar Vistas
        cartStep.classList.remove('active');
        checkoutStep.classList.add('active');

        // Actualizar Breadcrumbs
        bcCarro.classList.remove('active');
        bcCheckoutSegments.style.display = 'inline';
        const bcFinalizacion = document.getElementById('bc-finalizacion');
        bcFinalizacion.classList.add('active');

        // Cambiar Título de la página (opcional, basado en el mockup que mantiene el mismo título pero el BC cambia)
        // pageTitle.textContent = "Finalización de compra"; // El mockup muestra "Mi carro de compra" en ambos
        
        window.scrollTo(0, 0);
    });

    // Permitir volver al hacer clic en el breadcrumb "Mi carro"
    bcCarro.addEventListener('click', () => {
        if (checkoutStep.classList.contains('active')) {
            checkoutStep.classList.remove('active');
            cartStep.classList.add('active');
            bcCarro.classList.add('active');
            bcCheckoutSegments.style.display = 'none';
        }
    });

    // --- Simulación de Pago ---
    btnPay.addEventListener('click', () => {
        alert('🚀 ¡Procesando Pago! Serás redirigido a la pasarela segura.');
        // Aquí iría la integración con Stripe/PayPal/etc.
    });

    // Inicializar
    updateAllTotals();
});
