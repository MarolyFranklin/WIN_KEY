/* === LÓGICA DE FILTRADO - WINKEY === */

document.addEventListener('DOMContentLoaded', () => {
    const filterCheckboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
    const btnApply = document.querySelector('.btn-apply');
    const productCards = document.querySelectorAll('.product-card');
    const productCountText = document.getElementById('product-count');
    const sortBy = document.getElementById('sortBy');
    const priceMinInput = document.getElementById('priceMin');
    const priceMaxInput = document.getElementById('priceMax');

    // 0. Prevención de Negativos en Tiempo Real
    const preventNegatives = (e) => {
        if (e.target.value < 0) e.target.value = 0;
    };
    priceMinInput.addEventListener('input', preventNegatives);
    priceMaxInput.addEventListener('input', preventNegatives);

    // 1. Función Principal de Filtrado
    function applyFilters() {
        const activeCategories = Array.from(document.querySelectorAll('input[name="cat"]:checked')).map(cb => cb.value);
        const activeBrands = Array.from(document.querySelectorAll('input[name="brand"]:checked')).map(cb => cb.value.toLowerCase());
        
        const minPrice = parseInt(priceMinInput.value) || 0;
        const maxPrice = parseInt(priceMaxInput.value) || Infinity;

        let visibleCount = 0;

        productCards.forEach(card => {
            const title = card.querySelector('h4').textContent.toLowerCase();
            const brand = card.querySelector('.brand').textContent.toLowerCase();
            const category = card.getAttribute('data-category');
            const price = parsePrice(card);

            const isCategoryMatch = activeCategories.length === 0 || activeCategories.includes(category);
            const isBrandMatch = activeBrands.length === 0 || activeBrands.includes(brand);
            const isPriceMatch = price >= minPrice && price <= maxPrice;

            if (isCategoryMatch && isBrandMatch && isPriceMatch) {
                card.style.display = 'flex';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        productCountText.textContent = visibleCount;
    }

    // 2. Listeners
    btnApply.addEventListener('click', applyFilters);

    // 3. Lógica de Ordenamiento (Simulada)
    sortBy.addEventListener('change', () => {
        const grid = document.querySelector('.products-grid');
        const cardsArray = Array.from(productCards);

        if (sortBy.value === 'price-low') {
            cardsArray.sort((a, b) => parsePrice(a) - parsePrice(b));
        } else if (sortBy.value === 'price-high') {
            cardsArray.sort((a, b) => parsePrice(b) - parsePrice(a));
        }

        // Re-insertar en el DOM en el nuevo orden
        grid.innerHTML = '';
        cardsArray.forEach(card => grid.appendChild(card));
    });

    function parsePrice(card) {
        const priceStr = card.querySelector('.price').textContent;
        return parseInt(priceStr.replace(/[^0-9]/g, ''));
    }

    // 4. Botón "Añadir Compra"
    productCards.forEach(card => {
        const btnAdd = card.querySelector('.btn-add');
        btnAdd.addEventListener('click', () => {
            const name = card.querySelector('h4').textContent;
            alert(`✅ ${name} ha sido añadido al carrito.`);
        });
    });

    // Ejecutar filtro inicial
    applyFilters();
});
