// search-results-page.js - Trang hiển thị kết quả tìm kiếm

// Inject CSS cho trang search results
function injectSearchCSS() {
    if (!document.getElementById('search-results-styles')) {
        const style = document.createElement('style');
        style.id = 'search-results-styles';
        style.textContent = `
            .search-results {
                padding: 40px 0;
                min-height: 80vh;
                background: #f5f5f5;
            }

            .search-header {
                margin-bottom: 30px;
                padding: 30px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
                color: white;
            }

            .search-header h2 {
                font-size: 28px;
                font-weight: 600;
                margin: 0 0 10px 0;
                text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
            }

            .search-count {
                font-size: 16px;
                opacity: 0.9;
                margin: 0;
            }

            .search-filters {
                display: flex;
                gap: 15px;
                margin-bottom: 30px;
                flex-wrap: wrap;
            }

            .filter-btn {
                padding: 12px 24px;
                border: 2px solid #ddd;
                background: white;
                border-radius: 25px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.3s ease;
                color: #333;
            }

            .filter-btn:hover {
                border-color: #4CAF50;
                background: #f0f9f0;
                transform: translateY(-2px);
            }

            .filter-btn.active {
                background: #4CAF50;
                border-color: #4CAF50;
                color: white;
                box-shadow: 0 4px 15px rgba(76, 175, 80, 0.3);
            }

            /* Product Card Styling - Giống trang Products */
            .search-results .search-product-card {
                background: white;
                border-radius: 12px;
                overflow: hidden;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                transition: all 0.3s ease;
                display: flex;
                flex-direction: column;
                height: 100%;
                text-decoration: none;
                color: inherit;
            }

            .search-results .search-product-card:hover {
                transform: translateY(-8px);
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
            }

            .search-results .search-product-img {
                width: 100%;
                padding-top: 100%;
                background-size: contain;
                background-position: center;
                background-repeat: no-repeat;
                background-color: #f9f9f9;
                position: relative;
            }

            .search-results .search-product-body {
                padding: 20px;
                flex: 1;
                display: flex;
                flex-direction: column;
            }

            .search-results .search-product-name {
                font-size: 16px;
                font-weight: 600;
                color: #333;
                margin: 0 0 10px 0;
                min-height: 48px;
                line-height: 1.5;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .search-results .search-product-price {
                margin: 10px 0;
            }

            .search-results .search-product-price-current {
                font-size: 22px;
                font-weight: 700;
                color: #ee4d2d;
                margin-right: 10px;
            }

            .search-results .search-product-price-old {
                font-size: 16px;
                color: #999;
                text-decoration: line-through;
            }

            .search-results .search-product-meta {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin: 10px 0;
                padding: 10px 0;
                border-top: 1px solid #f0f0f0;
                font-size: 13px;
                color: #666;
            }

            .search-results .search-product-rating {
                display: flex;
                align-items: center;
                gap: 3px;
            }

            .search-results .search-product-rating i {
                color: #ffc107;
                font-size: 14px;
            }

            .search-results .search-product-badge {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                padding: 4px 10px;
                background: #4CAF50;
                color: white;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
            }

            .search-results .search-product-btn {
                width: 100%;
                padding: 12px;
                background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%);
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 15px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                margin-top: auto;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .search-results .search-product-btn:hover {
                background: linear-gradient(135deg, #F7931E 0%, #FF6B35 100%);
                transform: scale(1.02);
                box-shadow: 0 4px 12px rgba(255, 107, 53, 0.3);
            }

            .search-results .search-product-discount {
                position: absolute;
                top: 10px;
                right: 10px;
                background: linear-gradient(135deg, #ee4d2d 0%, #ff6347 100%);
                color: white;
                padding: 6px 12px;
                border-radius: 8px;
                font-weight: 700;
                font-size: 14px;
                box-shadow: 0 2px 8px rgba(238, 77, 45, 0.3);
                z-index: 1;
            }

            .search-empty {
                text-align: center;
                padding: 80px 20px;
                background: white;
                border-radius: 15px;
                box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
            }

            .search-empty img {
                margin-bottom: 30px;
            }

            .search-empty h3 {
                font-size: 24px;
                color: #333;
                margin-bottom: 15px;
            }

            .search-empty p {
                font-size: 16px;
                color: #666;
                margin-bottom: 25px;
            }

            .search-error {
                text-align: center;
                padding: 80px 20px;
                background: white;
                border-radius: 15px;
                box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
            }

            .search-error h2 {
                font-size: 24px;
                color: #f44336;
                margin-bottom: 15px;
            }

            .loading {
                text-align: center;
                padding: 60px 20px;
                font-size: 18px;
                color: #666;
            }

            .loading::after {
                content: '';
                display: inline-block;
                width: 20px;
                height: 20px;
                margin-left: 10px;
                border: 3px solid #f3f3f3;
                border-top: 3px solid #4CAF50;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }

            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }

            @media (max-width: 768px) {
                .search-header {
                    padding: 20px;
                }
                .search-header h2 {
                    font-size: 22px;
                }
                .search-product-name {
                    font-size: 14px !important;
                    min-height: 42px !important;
                }
                .search-product-price-current {
                    font-size: 18px !important;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ✅ Export function để spa_navigation.js có thể gọi
window.renderSearchResultsPage = function () {
    injectSearchCSS();
    console.log('🔍 renderSearchResultsPage called');

    // Lấy keyword từ URL
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const keyword = urlParams.get('q');

    console.log('🔍 Search keyword:', keyword);

    const contentDiv = document.getElementById('app-content');

    if (!contentDiv) {
        console.error('❌ #app-content not found');
        return;
    }

    if (!keyword) {
        contentDiv.innerHTML = `
            <div class="search-results">
                <div class="grid wide">
                    <div class="search-empty">
                        <h2>Vui lòng nhập từ khóa tìm kiếm</h2>
                        <a href="#/" class="btn btn--primary">Về trang chủ</a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // Hiển thị loading
    contentDiv.innerHTML = `
        <div class="search-results">
            <div class="grid wide">
                <div class="search-header">
                    <h2>Kết quả tìm kiếm cho: "${keyword}"</h2>
                </div>
                <div class="loading">Đang tìm kiếm...</div>
            </div>
        </div>
    `;

    // Gọi API tìm kiếm
    console.log('📡 Calling API:', `http://localhost:3000/api/products/search?q=${keyword}`);

    fetch(`http://localhost:3000/api/products/search?q=${encodeURIComponent(keyword)}`)
        .then(response => {
            console.log('📡 API Response status:', response.status);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.json();
        })
        .then(products => {
            console.log('📦 Products found:', products.length);
            console.log('📦 Products data:', products); // ⭐ Thêm log để xem data

            if (products.length === 0) {
                console.warn('⚠️ No products found for keyword:', keyword);
                console.log('💡 Tip: Check if API search is case-sensitive or requires exact match');
            }

            displaySearchResults(products, keyword);
        })
        .catch(error => {
            console.error('❌ Lỗi khi tìm kiếm:', error);
            contentDiv.innerHTML = `
                <div class="search-results">
                    <div class="grid wide">
                        <div class="search-error">
                            <h2>Có lỗi xảy ra khi tìm kiếm</h2>
                            <p>${error.message}</p>
                            <a href="#/" class="btn btn--primary">Về trang chủ</a>
                        </div>
                    </div>
                </div>
            `;
        });
}

function displaySearchResults(products, keyword) {
    const contentDiv = document.getElementById('app-content');

    if (products.length === 0) {
        contentDiv.innerHTML = `
            <div class="search-results">
                <div class="grid wide">
                    <div class="search-header">
                        <h2>Kết quả tìm kiếm cho: "${keyword}"</h2>
                    </div>
                    <div class="search-empty">
                        <img src="/Access/Images/no-result.png" alt="Không tìm thấy" style="max-width: 300px; opacity: 0.6;">
                        <h3>Không tìm thấy sản phẩm nào</h3>
                        <p>Vui lòng thử với từ khóa khác</p>
                        <a href="#/" class="btn btn--primary" style="display: inline-block; padding: 12px 30px; background: #4CAF50; color: white; text-decoration: none; border-radius: 25px; margin-top: 20px;">Về trang chủ</a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    const productsHTML = products.map(product => {
        const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;
        return `
        <div class="col l-3 m-4 c-6">
            <div class="search-product-card">
                <div class="search-product-img" style="background-image: url('${product.image || '/Access/Images/default.jpg'}'); position: relative;">
                    ${discount > 0 ? `<div class="search-product-discount">-${discount}%</div>` : ''}
                </div>
                <div class="search-product-body">
                    <h4 class="search-product-name">${product.name}</h4>
                    <div class="search-product-price">
                        <span class="search-product-price-current">${formatPrice(product.price)}</span>
                        ${product.original_price ? `<span class="search-product-price-old">${formatPrice(product.original_price)}</span>` : ''}
                    </div>
                    <div class="search-product-meta">
                        <div class="search-product-rating">
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                        </div>
                        <div class="search-product-badge">
                            <i class="fa-solid fa-check"></i>
                            Chính hãng
                        </div>
                    </div>
                    <button class="search-product-btn" onclick="window.location.hash='product/${product.id}'">
                        Xem chi tiết
                    </button>
                </div>
            </div>
        </div>
        `;
    }).join('');

    contentDiv.innerHTML = `
        <div class="search-results">
            <div class="grid wide">
                <div class="search-header">
                    <h2>Kết quả tìm kiếm cho: "<strong style="color: #4CAF50;">${keyword}</strong>"</h2>
                    <p class="search-count">🔍 Tìm thấy ${products.length} sản phẩm</p>
                </div>
                
                <div class="search-filters">
                    <button class="filter-btn active" data-sort="default">Mặc định</button>
                    <button class="filter-btn" data-sort="price-asc">Giá thấp đến cao</button>
                    <button class="filter-btn" data-sort="price-desc">Giá cao đến thấp</button>
                    <button class="filter-btn" data-sort="name">Tên A-Z</button>
                </div>

                <div class="row" id="search-products-container">
                    ${productsHTML}
                </div>
            </div>
        </div>
    `;

    // Xử lý sắp xếp
    setupSortingFilters(products);
}

function setupSortingFilters(products) {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const container = document.getElementById('search-products-container');

    if (!filterBtns.length || !container) {
        console.warn('⚠️ Filter buttons or container not found');
        return;
    }

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            console.log('🔄 Sorting by:', this.dataset.sort);

            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Sort products
            const sortType = this.dataset.sort;
            let sortedProducts = [...products];

            switch (sortType) {
                case 'price-asc':
                    sortedProducts.sort((a, b) => a.price - b.price);
                    break;
                case 'price-desc':
                    sortedProducts.sort((a, b) => b.price - a.price);
                    break;
                case 'name':
                    sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                default:
                    // Keep original order
                    break;
            }

            // Re-render products
            const productsHTML = sortedProducts.map(product => {
                const discount = product.original_price ? Math.round((1 - product.price / product.original_price) * 100) : 0;
                return `
                <div class="col l-3 m-4 c-6">
                    <div class="search-product-card">
                        <div class="search-product-img" style="background-image: url('${product.image || '/Access/Images/default.jpg'}'); position: relative;">
                            ${discount > 0 ? `<div class="search-product-discount">-${discount}%</div>` : ''}
                        </div>
                        <div class="search-product-body">
                            <h4 class="search-product-name">${product.name}</h4>
                            <div class="search-product-price">
                                <span class="search-product-price-current">${formatPrice(product.price)}</span>
                                ${product.original_price ? `<span class="search-product-price-old">${formatPrice(product.original_price)}</span>` : ''}
                            </div>
                            <div class="search-product-meta">
                                <div class="search-product-rating">
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                    <i class="fa-solid fa-star"></i>
                                </div>
                                <div class="search-product-badge">
                                    <i class="fa-solid fa-check"></i>
                                    Chính hãng
                                </div>
                            </div>
                            <button class="search-product-btn" onclick="window.location.hash='product/${product.id}'">
                                Xem chi tiết
                            </button>
                        </div>
                    </div>
                </div>
                `;
            }).join('');

            container.innerHTML = productsHTML;
        });
    });
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

// ✅ Log để confirm file đã load
console.log('✅ Search Results Page module loaded');