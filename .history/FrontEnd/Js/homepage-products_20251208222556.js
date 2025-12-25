// homepage-products.js - Load products dynamically from database
// ⚠️ QUAN TRỌNG: Kiểm tra API URL và CORS

const API_URL = 'http://127.0.0.1:3000/api'; // Sử dụng 127.0.0.1 thay vì localhost

// Format price to VND
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// Create product HTML
function createProductHTML(product) {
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
    const container = document.querySelector(containerId);

    if (!container) {
        console.error(`❌ Container ${containerId} not found`);
        return;
    }

    try {
        console.log(`🔄 Loading products for category ${categoryId} from ${API_URL}/products`);

        const response = await fetch(`${API_URL}/products`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        console.log('📡 Response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const products = await response.json();
        console.log('📦 All products received:', products);
        console.log('📦 Total products:', products.length);

        // Filter by category
        const filteredProducts = products.filter(p => {
            console.log(`Product ${p.id}: category_id = ${p.category_id}`);
            return p.category_id === categoryId;
        });

        console.log(`✅ Filtered ${filteredProducts.length} products for category ${categoryId}`);

        // Limit number of products
        const limitedProducts = filteredProducts.slice(0, limit);

        // Clear existing content
        container.innerHTML = '';

        // Render products
        if (limitedProducts.length === 0) {
            container.innerHTML = `
                <div class="col l-12" style="text-align: center; padding: 40px 20px;">
                    <p style="color: #666; font-size: 16px;">
                        Không có sản phẩm nào trong danh mục này<br>
                        <small style="color: #999;">Category ID: ${categoryId}</small>
                    </p>
                </div>
            `;
            return;
        }

        // Render each product
        limitedProducts.forEach(product => {
            container.innerHTML += createProductHTML(product);
        });

        console.log(`✅ Successfully rendered ${limitedProducts.length} products in ${containerId}`);

    } catch (error) {
        console.error('❌ Error loading products:', error);
        console.error('❌ Error details:', {
            message: error.message,
            stack: error.stack,
            url: `${API_URL}/products`
        });

        container.innerHTML = `
            <div class="col l-12" style="text-align: center; padding: 40px 20px;">
                <p style="color: #e74c3c; font-size: 16px; margin-bottom: 10px;">
                    ⚠️ Không thể tải sản phẩm
                </p>
                <p style="color: #999; font-size: 14px;">
                    <strong>Lỗi:</strong> ${error.message}<br>
                    <strong>API URL:</strong> ${API_URL}/products<br>
                    <strong>Hướng dẫn:</strong> Kiểm tra Console (F12) để xem chi tiết
                </p>
                <button onclick="location.reload()" style="
                    margin-top: 15px;
                    padding: 10px 20px;
                    background: #3498db;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                ">Tải lại trang</button>
            </div>
        `;
    }
}

// Initialize homepage products
function initializeHomepageProducts() {
    console.log('🚀 ========================================');
    console.log('🚀 Initializing homepage products...');
    console.log('🚀 API URL:', API_URL);
    console.log('🚀 ========================================');

    // Kiểm tra containers có tồn tại không
    const motorbikeContainer = document.querySelector('#motorbike-products');
    const bicycleContainer = document.querySelector('#bicycle-products');

    console.log('📍 Motorbike container:', motorbikeContainer ? '✅ Found' : '❌ Not found');
    console.log('📍 Bicycle container:', bicycleContainer ? '✅ Found' : '❌ Not found');

    if (!motorbikeContainer || !bicycleContainer) {
        console.error('❌ Containers not found! Check HTML structure.');
        return;
    }

    // Load motorcycles (category_id = 1)
    console.log('🏍️ Loading motorcycles (category_id = 1)...');
    loadProductsByCategory(1, '#motorbike-products', 9);

    // Load bicycles (category_id = 2)
    console.log('🚲 Loading bicycles (category_id = 2)...');
    loadProductsByCategory(2, '#bicycle-products', 8);
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    console.log('⏳ Waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', function () {
        console.log('✅ DOMContentLoaded fired');
        initializeHomepageProducts();
    });
} else {
    console.log('✅ DOM already loaded');
    initializeHomepageProducts();
}

// Test API connection
async function testAPIConnection() {
    console.log('🧪 Testing API connection...');
    try {
        const response = await fetch(`${API_URL}/products`);
        console.log('✅ API Response Status:', response.status);
        const data = await response.json();
        console.log('✅ API Data:', data);
        return true;
    } catch (error) {
        console.error('❌ API Connection Failed:', error);
        return false;
    }
}

// Auto test on load
testAPIConnection();

// Export for debugging
window.ProductLoader = {
    loadProductsByCategory,
    testAPIConnection,
    formatPrice,
    API_URL
};

console.log('📝 Debug commands available:');
console.log('  - ProductLoader.testAPIConnection()');
console.log('  - ProductLoader.loadProductsByCategory(1, "#motorbike-products", 9)');