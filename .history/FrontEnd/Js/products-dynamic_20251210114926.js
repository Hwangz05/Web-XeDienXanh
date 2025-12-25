console.log("✅ products-dynamic.js đã chạy");

// Configuration
const PRODUCTS_API_BASE_URL = 'http://localhost:3000/api';

// Get category from URL
function getCategoryFromURL() {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.split('?')[1]);
    return params.get('category') || null;
}

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + ' VND';
}

// Fetch products by category
async function fetchProducts(categoryId = null) {
    try {
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();

        // Filter by category if provided
        if (categoryId) {
            return data.filter(product => product.category_id == categoryId);
        }
        return data;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
}

// Render single product card
function renderProductCard(product) {
    const imageUrl = product.image || 'https://via.placeholder.com/300x300?text=No+Image';
    const badge = product.is_new ? '<div class="badge">MỚI</div>' : '';

    return `
        <div class="product-card" data-product-id="${product.id}">
            ${badge}
            <img src="${imageUrl}" 
                 alt="${product.name}"
                 onerror="this.src='https://via.placeholder.com/300x300?text=Error'">
            <div class="product-name">${product.name}</div>
            <div class="price">${formatPrice(product.price)}</div>
            <button class="buy-btn" onclick="window.location.hash='product-detail?id=${product.id}'">
                CHỌN MUA SẢN PHẨM
            </button>
        </div>
    `;
}

// Render products by category
function renderProductsByCategory(products, categoryId, categoryName) {
    const filteredProducts = products.filter(p => p.category_id == categoryId);

    if (filteredProducts.length === 0) {
        return `
            <div class="category-section">
                <div class="home__prodcut-title">
                    <h3 class="home__product-heading">${categoryName}</h3>
                </div>
                <div class="product-grid">
                    <p style="text-align: center; padding: 40px; color: #999;">
                        Chưa có sản phẩm trong danh mục này.
                    </p>
                </div>
            </div>
        `;
    }

    return `
        <div class="category-section">
            <div class="home__prodcut-title">
                <h3 class="home__product-heading">${categoryName}</h3>
            </div>
            <div class="product-grid">
                ${filteredProducts.map(product => renderProductCard(product)).join('')}
            </div>
        </div>
    `;
}

// Render all products (filter by category if specified)
async function renderProductsPage() {
    try {
        console.log('🛒 Loading products page...');

        const categoryId = getCategoryFromURL();
        const products = await fetchProducts();

        // Get containers
        const motorbikeContainer = document.querySelector('.motorbike');
        const bicycleContainer = document.querySelector('.bicycle');

        if (!motorbikeContainer && !bicycleContainer) {
            console.error('❌ Product containers not found');
            return;
        }

        // If category specified, show only that category
        if (categoryId) {
            console.log('📦 Filtering by category:', categoryId);

            const filteredProducts = products.filter(p => p.category_id == categoryId);
            const categoryNames = {
                '1': 'Xe Máy Điện',
                '2': 'Xe Đạp Điện',
                '3': 'Phụ Kiện Xe Điện'
            };

            const html = `
                <div class="home__prodcut-title">
                    <h3 class="home__product-heading">${categoryNames[categoryId] || 'Sản Phẩm'}</h3>
                </div>
                <div class="product-grid">
                    ${filteredProducts.length > 0
                    ? filteredProducts.map(product => renderProductCard(product)).join('')
                    : '<p style="text-align: center; padding: 40px; color: #999;">Chưa có sản phẩm.</p>'
                }
                </div>
            `;

            // Clear all containers and show only filtered category
            if (motorbikeContainer) {
                if (categoryId == '1') {
                    motorbikeContainer.innerHTML = html;
                    motorbikeContainer.style.display = 'block';
                } else {
                    motorbikeContainer.style.display = 'none';
                }
            }

            if (bicycleContainer) {
                if (categoryId == '2') {
                    bicycleContainer.innerHTML = html;
                    bicycleContainer.style.display = 'block';
                } else {
                    bicycleContainer.style.display = 'none';
                }
            }

        } else {
            // Show all categories
            console.log('📦 Showing all categories');

            // Render Xe Máy Điện
            if (motorbikeContainer) {
                const motorbikeProducts = products.filter(p => p.category_id == 1);
                const motorbikeGrid = motorbikeContainer.querySelector('.product-grid');
                if (motorbikeGrid) {
                    motorbikeGrid.innerHTML = motorbikeProducts.length > 0
                        ? motorbikeProducts.map(product => renderProductCard(product)).join('')
                        : '<p style="text-align: center; padding: 40px; color: #999;">Chưa có sản phẩm.</p>';
                }
                motorbikeContainer.style.display = 'block';
            }

            // Render Xe Đạp Điện
            if (bicycleContainer) {
                const bicycleProducts = products.filter(p => p.category_id == 2);
                const bicycleGrid = bicycleContainer.querySelector('.product-grid');
                if (bicycleGrid) {
                    bicycleGrid.innerHTML = bicycleProducts.length > 0
                        ? bicycleProducts.map(product => renderProductCard(product)).join('')
                        : '<p style="text-align: center; padding: 40px; color: #999;">Chưa có sản phẩm.</p>';
                }
                bicycleContainer.style.display = 'block';
            }
        }

        console.log('✅ Products page loaded successfully');

    } catch (error) {
        console.error('❌ Error rendering products page:', error);
    }
}

// Initialize products page
async function initProductsPage() {
    await renderProductsPage();
}

// Export for SPA
window.initProductsPage = initProductsPage;
console.log('✅ products-dynamic.js loaded - initProductsPage available');