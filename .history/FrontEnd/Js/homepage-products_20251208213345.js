// homepage-products.js - Load products dynamically from database

const API_URL = 'http://localhost:3000/api'; // ⚠️ Thay đổi URL này theo backend của bạn

// Format price to VND
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// Create product HTML
function createProductHTML(product) {
    // Xử lý image URL
    const imageUrl = product.image && product.image.trim() !== ''
        ? product.image
        : '/Access/Images/default-product.jpg';

    return `
        <div class="col l-3 m-6 c-12">
            <a href="#/product/${product.id}" class="home__product-items">
                <div class="home__product-item">
                    <div class="home__product-item-img">
                        <img src="${imageUrl}" 
                             alt="${product.name}"
                             class="home__product-item-link"
                             onerror="this.src='/Access/Images/default-product.jpg'">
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

// Load products by category
async function loadProductsByCategory(categoryId, containerId, limit = 8) {
    try {
        console.log(`🔄 Loading products for category ${categoryId}...`);

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const products = await response.json();
        console.log('📦 All products:', products);

        // Filter by category
        const filteredProducts = products.filter(p => p.category_id === categoryId);
        console.log(`✅ Filtered ${filteredProducts.length} products for category ${categoryId}`);

        // Limit number of products
        const limitedProducts = filteredProducts.slice(0, limit);

        // Get container
        const container = document.querySelector(containerId);

        if (!container) {
            console.error(`❌ Container ${containerId} not found`);
            return;
        }

        // Clear existing content (including loading spinner)
        container.innerHTML = '';

        // Render products
        if (limitedProducts.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; width: 100%;">
                    <p style="color: #666; font-size: 16px;">Không có sản phẩm nào trong danh mục này</p>
                </div>
            `;
            return;
        }

        // Render each product
        limitedProducts.forEach(product => {
            container.innerHTML += createProductHTML(product);
        });

        console.log(`✅ Rendered ${limitedProducts.length} products in ${containerId}`);

    } catch (error) {
        console.error('❌ Error loading products:', error);
        const container = document.querySelector(containerId);
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; width: 100%;">
                    <p style="color: #e74c3c; font-size: 16px;">
                        ⚠️ Không thể tải sản phẩm. Vui lòng kiểm tra kết nối API.<br>
                        <small style="color: #999;">Error: ${error.message}</small>
                    </p>
                </div>
            `;
        }
    }
}

// Load all products (for search or general display)
async function loadAllProducts(containerId, limit = null) {
    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        const products = await response.json();

        // Limit if specified
        const displayProducts = limit ? products.slice(0, limit) : products;

        // Get container
        const container = document.querySelector(containerId);

        if (!container) {
            console.error(`Container ${containerId} not found`);
            return;
        }

        // Clear existing content
        container.innerHTML = '';

        // Render products
        if (displayProducts.length === 0) {
            container.innerHTML = '<p class="no-products">Không có sản phẩm nào</p>';
            return;
        }

        displayProducts.forEach(product => {
            container.innerHTML += createProductHTML(product);
        });

        console.log(`Loaded ${displayProducts.length} products`);

    } catch (error) {
        console.error('Error loading products:', error);
        const container = document.querySelector(containerId);
        if (container) {
            container.innerHTML = '<p class="error-message">Không thể tải sản phẩm. Vui lòng thử lại sau.</p>';
        }
    }
}

// Search products
async function searchProducts(keyword, containerId) {
    try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
            throw new Error('Failed to fetch products');
        }

        const products = await response.json();

        // Filter by keyword
        const filteredProducts = products.filter(p =>
            p.name.toLowerCase().includes(keyword.toLowerCase()) ||
            (p.description && p.description.toLowerCase().includes(keyword.toLowerCase()))
        );

        // Get container
        const container = document.querySelector(containerId);

        if (!container) {
            console.error(`Container ${containerId} not found`);
            return;
        }

        // Clear existing content
        container.innerHTML = '';

        // Render products
        if (filteredProducts.length === 0) {
            container.innerHTML = `<p class="no-products">Không tìm thấy sản phẩm cho từ khóa "${keyword}"</p>`;
            return;
        }

        filteredProducts.forEach(product => {
            container.innerHTML += createProductHTML(product);
        });

        console.log(`Found ${filteredProducts.length} products for "${keyword}"`);

    } catch (error) {
        console.error('Error searching products:', error);
        const container = document.querySelector(containerId);
        if (container) {
            container.innerHTML = '<p class="error-message">Không thể tìm kiếm sản phẩm. Vui lòng thử lại sau.</p>';
        }
    }
}

// Initialize homepage products
function initializeHomepageProducts() {
    console.log('🚀 Initializing homepage products...');

    // ⚠️ Thay đổi category_id theo database của bạn
    // Load motorcycles (xe máy điện - giả sử category_id = 1)
    loadProductsByCategory(1, '#motorbike-products', 9);

    // Load bicycles (xe đạp điện - giả sử category_id = 2)
    loadProductsByCategory(2, '#bicycle-products', 8);
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeHomepageProducts);
} else {
    // DOM already loaded
    initializeHomepageProducts();
}

// Setup search functionality when DOM is ready
document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.querySelector('.header__search-input');
    const searchIcon = document.querySelector('.header__search-icon');

    if (searchInput && searchIcon) {
        searchIcon.addEventListener('click', function () {
            const keyword = searchInput.value.trim();
            if (keyword) {
                console.log('🔍 Search for:', keyword);
                // Redirect to search page or show results
                // window.location.href = `#/search?q=${encodeURIComponent(keyword)}`;
            }
        });

        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                const keyword = searchInput.value.trim();
                if (keyword) {
                    console.log('🔍 Search for:', keyword);
                    // window.location.href = `#/search?q=${encodeURIComponent(keyword)}`;
                }
            }
        });
    }
});

// Export functions for use in other scripts
window.ProductLoader = {
    loadProductsByCategory,
    loadAllProducts,
    searchProducts,
    formatPrice
};