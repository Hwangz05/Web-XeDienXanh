console.log("✅ homepage-products.js đã chạy");

// Configuration
const PRODUCTS_API_BASE_URL = 'http://localhost:3000/api';

// Utility Functions
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

function getDefaultProductImage(categoryId) {
    // Ảnh mặc định khác nhau theo loại sản phẩm
    const defaults = {
        1: '/Access/Images/default-motorbike.jpg',  // Xe máy
        2: '/Access/Images/default-bicycle.jpg',    // Xe đạp
    };

    return defaults[categoryId] || '/Access/Images/default-product.jpg';
}

// Sử dụng:
const imageUrl = product.image || getDefaultProductImage(product.category_id);

// API Functions
async function fetchProductsByCategory(categoryId) {
    try {
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();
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
        console.error('❌ Motorbike container not found');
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

    container.innerHTML = productList.slice(0, 9).map(product => renderProductItem(product)).join('');
    console.log(`✅ Đã render ${Math.min(productList.length, 9)} xe máy điện`);
}

function renderBicycleProducts(productList) {
    const container = document.querySelector('.bicycle .row.app__container');

    if (!container) {
        console.error('❌ Bicycle container not found');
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

    container.innerHTML = productList.slice(0, 8).map(product => renderProductItem(product)).join('');
    console.log(`✅ Đã render ${Math.min(productList.length, 8)} xe đạp điện`);
}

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
        console.log('🛒 Bắt đầu load products...');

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
        console.error('❌ Error initializing homepage products:', error);
    }
}

// ✅✅✅ QUAN TRỌNG: EXPORT NGAY LẬP TỨC ✅✅✅
window.initHomePageProducts = initHomePageProducts;
console.log('✅ homepage-products.js đã export - typeof:', typeof window.initHomePageProducts);