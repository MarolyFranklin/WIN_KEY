document.addEventListener('DOMContentLoaded', () => {
    renderPromos();
});

function renderPromos() {
    const promoGrid = document.getElementById('promo-grid');
    const promoCount = document.getElementById('promo-count');
    
    if (!promoGrid || !productsData) return;

    // Filtrar productos que tienen el campo 'discount'
    const promoProducts = Object.values(productsData).filter(p => p.discount);
    
    // Actualizar el contador
    if (promoCount) promoCount.textContent = promoProducts.length;

    // Renderizar las tarjetas
    promoGrid.innerHTML = promoProducts.map(p => `
        <div class="product-card">
            <span class="discount-badge">${p.discount}</span>
            <div class="product-img-container">
                <div class="product-overlay">
                    <a href="detalle-producto.html?id=${p.id}" class="btn-view-detail">
                        <i class="fas fa-eye"></i>
                    </a>
                </div>
                <img src="${p.mainImg}" alt="${p.name}">
            </div>
            <div class="product-info">
                <span class="brand">${p.brand}</span>
                <h4>${p.name}</h4>
                <div class="price-container">
                    <span class="old-price">$${p.oldPrice.toLocaleString()}</span>
                    <p class="price">$${p.price.toLocaleString()}</p>
                </div>
                <button class="btn-add">Añadir Compra</button>
            </div>
        </div>
    `).join('');
}
