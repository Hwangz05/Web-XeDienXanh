// homepage-products.js - Load products dynamically from database
// Pattern tương tự homepage-news.js

// Configuration
const API_BASE_URL = 'http://localhost:3000/api'; // Full URL để tránh conflict

// Utility Functions
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// function getDefaultProductImage() {
//     return '/Access/Images/default-product.jpg';
// }

// API Functions
async function fetchProductsByCategory(categoryId) {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();

        // Filter by category
        return data.filter(product => product.category_id === categoryId);
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

// Render Functions
function renderProductItem(product) {
    const imageUrl = product.image || getDefaultProductImage();

    return `
        <div class="col l-3 m-6 c-12">
            <a href="#product-detail?id=${product.id}" class="home__product-items">
                <div class="home__product-item">
                    <div class="home__product-item-img">
                        <img src="${imageUrl}" 
                             alt="${product.name}"
                             class="home__product-item-link"
                             onerror="this.src='${getDefaultProductImage()}'">
                    </div>
                    <h4 class="home__product-item-name">${product.name}</h4>
                    <div class="home__product-item-price">${formatPrice(product.price)}</div>
                    <div class="home__product-offer">
                        <h4 class="home__product-offer-name">Ưu đãi</h4>
                        <span class="home__product-offer-item">Trả góp 0%</span>
                        <span class="home__product-offer-item">Miễn phí giao hàng</span>
                        <span class="home__product-offer-item">Tặng 1 năm bảo hành</span>
                    </div>
                </div>
            </a>
        </div>
    `;
}

function renderMotorbikeProducts(productList) {
    const container = document.querySelector('.motorbike .row.app__container');

    if (!container) {
        console.error('Motorbike container not found');
        return;
    }

    if (productList.length === 0) {
        container.innerHTML = `
            <div class="col l-12">
                <p style="text-align: center; padding: 40px 0; color: #999;">
                    Chưa có sản phẩm xe máy điện nào.
                </p>
            </div>
        `;
        return;
    }

    // Render product items (limit to 9)
    container.innerHTML = productList.slice(0, 9).map(product => renderProductItem(product)).join('');
}

function renderBicycleProducts(productList) {
    const container = document.querySelector('.bicycle .row.app__container');

    if (!container) {
        console.error('Bicycle container not found');
        return;
    }

    if (productList.length === 0) {
        container.innerHTML = `
            <div class="col l-12">
                <p style="text-align: center; padding: 40px 0; color: #999;">
                    Chưa có sản phẩm xe đạp điện nào.
                </p>
            </div>
        `;
        return;
    }

    // Render product items (limit to 8)
    container.innerHTML = productList.slice(0, 8).map(product => renderProductItem(product)).join('');
}

// Update "Xem tất cả" links
function updateViewAllLinks() {
    const motorbikeLink = document.querySelector('.motorbike .home__product-more');
    if (motorbikeLink) {
        motorbikeLink.href = '#products?category=1';
    }

    const bicycleLink = document.querySelector('.bicycle .home__product-more');
    if (bicycleLink) {
        bicycleLink.href = '#products?category=2';
    }
}

// Initialize products section
async function initHomePageProducts() {
    try {
        // Load xe máy điện (category_id = 1)
        const motorbikeProducts = await fetchProductsByCategory(1);
        renderMotorbikeProducts(motorbikeProducts);

        // Load xe đạp điện (category_id = 2)
        const bicycleProducts = await fetchProductsByCategory(2);
        renderBicycleProducts(bicycleProducts);

        // Update view all links
        updateViewAllLinks();

        console.log('✅ Products loaded successfully');
    } catch (error) {
        console.error('Error initializing homepage products:', error);
    }
}

// Auto-run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomePageProducts);
} else {
    initHomePageProducts();
}

// Export for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { initHomePageProducts };
}