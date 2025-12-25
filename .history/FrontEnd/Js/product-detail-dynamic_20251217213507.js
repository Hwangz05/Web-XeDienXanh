// Configuration
const PRODUCTS_API_BASE_URL = 'http://localhost:3000/api';

// Get product ID from URL - FIXED VERSION
function getProductIdFromURL() {
    const hash = window.location.hash;
    console.log('🔍 Current hash:', hash);

    // Support both formats:
    // 1. #product/123 (path-based)
    // 2. #product-detail?id=123 (query-based)

    // Try path-based first
    if (hash.includes('product/')) {
        const match = hash.match(/product\/(\d+)/);
        if (match && match[1]) {
            console.log('✅ Found product ID (path-based):', match[1]);
            return match[1];
        }
    }

    // Try query-based
    const params = new URLSearchParams(hash.split('?')[1]);
    const id = params.get('id');
    if (id) {
        console.log('✅ Found product ID (query-based):', id);
        return id;
    }

    console.log('❌ No product ID found in URL');
    return null;
}

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Fetch single product
async function fetchProductById(productId) {
    try {
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/products/${productId}`);
        if (!response.ok) throw new Error('Product not found');
        return await response.json();
    } catch (error) {
        console.error('Error fetching product:', error);
        return null;
    }
}

// Fetch related products (same category)
async function fetchRelatedProducts(categoryId, currentProductId, limit = 3) {
    try {
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();

        return data
            .filter(p => p.category_id === categoryId && p.id != currentProductId)
            .slice(0, limit);
    } catch (error) {
        console.error('Error fetching related products:', error);
        return [];
    }
}

// Render product detail page
async function renderProductDetail(product) {
    const imageUrl = product.image || 'https://via.placeholder.com/500x500?text=No+Image';
    const stockStatus = product.stock > 0
        ? '<span class="status-value con-hang">Còn hàng</span>'
        : '<span class="status-value het-hang">Hết hàng</span>';

    const categoryNames = {
        1: 'Xe Máy Điện',
        2: 'Xe Đạp Điện',
        3: 'Phụ Kiện'
    };

    // Update product images
    const mainImage = document.querySelector('.main-image img');
    if (mainImage) {
        mainImage.src = imageUrl;
        mainImage.alt = product.name;
    }

    // Update product header
    const productHeader = document.querySelector('.product-header h1');
    if (productHeader) {
        productHeader.textContent = product.name;
    }

    // Update status
    const statusValue = document.querySelector('.status-value');
    if (statusValue) {
        statusValue.outerHTML = stockStatus;
    }

    // Update brand/category
    const brandLink = document.querySelector('.brand-link');
    if (brandLink) {
        brandLink.textContent = categoryNames[product.category_id] || 'Sản phẩm';
        brandLink.href = `#products?category=${product.category_id}`;
    }

    // Update price
    const priceContainer = document.querySelector('.price-container');
    if (priceContainer) {
        const originalPrice = product.original_price || product.price * 1.1;
        priceContainer.innerHTML = `
            <span class="current-price">${formatPrice(product.price)}</span>
            ${product.original_price ? `<span class="original-price">${formatPrice(originalPrice)}</span>` : ''}
        `;
    }

    // Update description
    const productDescription = document.querySelector('.product-description p');
    if (productDescription && product.description) {
        productDescription.innerHTML = product.description;
    }

    // Update specs
    const specsTable = document.querySelector('.specs-table');
    if (specsTable) {
        if (product.specifications) {
            try {
                const specs = typeof product.specifications === 'string'
                    ? JSON.parse(product.specifications)
                    : product.specifications;

                if (specs && Object.keys(specs).length > 0) {
                    let specsHTML = '';
                    for (const [key, value] of Object.entries(specs)) {
                        specsHTML += `
                            <tr>
                                <td class="spec-name">${key}:</td>
                                <td class="spec-value">${value}</td>
                            </tr>
                        `;
                    }
                    specsTable.innerHTML = specsHTML;
                } else {
                    specsTable.innerHTML = `
                        <tr>
                            <td colspan="2" style="text-align: center; color: #999;">
                                Chưa có thông số kỹ thuật
                            </td>
                        </tr>
                    `;
                }
            } catch (e) {
                console.warn('Could not parse specifications:', e);
                specsTable.innerHTML = `
                    <tr>
                        <td colspan="2" style="text-align: center; color: #999;">
                            Không thể hiển thị thông số kỹ thuật
                        </td>
                    </tr>
                `;
            }
        } else {
            specsTable.innerHTML = `
                <tr>
                    <td colspan="2" style="text-align: center; color: #999;">
                        Chưa có thông số kỹ thuật
                    </td>
                </tr>
            `;
        }
    }

    // Load related products
    const relatedProducts = await fetchRelatedProducts(product.category_id, product.id);
    const relatedProductsGrid = document.querySelector('.products-grid');
    if (relatedProductsGrid && relatedProducts.length > 0) {
        relatedProductsGrid.innerHTML = relatedProducts.map(p => `
            <div class="product-card">
                <img src="${p.image || 'https://via.placeholder.com/150x150?text=Product'}" 
                     alt="${p.name}"
                     onerror="this.src='https://via.placeholder.com/150x150?text=Error'">
                <h4>${p.name}</h4>
                <p class="price">${formatPrice(p.price)}</p>
                <a href="#product/${p.id}" class="link">Xem chi tiết</a>
            </div>
        `).join('');
    }

    // Setup quantity controls
    setupQuantityControls();

    // Setup color buttons (if available)
    setupColorButtons();

    // Setup action buttons
    setupActionButtons(product);
}

// Setup quantity controls
function setupQuantityControls() {
    const minusBtn = document.querySelector('.qty-btn.minus');
    const plusBtn = document.querySelector('.qty-btn.plus');
    const qtyInput = document.querySelector('.qty-input');

    if (minusBtn && plusBtn && qtyInput) {
        minusBtn.addEventListener('click', () => {
            const currentValue = parseInt(qtyInput.value);
            if (currentValue > 1) {
                qtyInput.value = currentValue - 1;
            }
        });

        plusBtn.addEventListener('click', () => {
            const currentValue = parseInt(qtyInput.value);
            qtyInput.value = currentValue + 1;
        });

        qtyInput.addEventListener('change', () => {
            if (qtyInput.value < 1) qtyInput.value = 1;
        });
    }
}

// Setup color buttons
function setupColorButtons() {
    const colorButtons = document.querySelectorAll('.color-btn');
    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            colorButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
}

// Setup action buttons (Add to cart, Buy now)
function setupActionButtons(product) {
    const addToCartBtn = document.querySelector('.btn-cart');
    const buyNowBtn = document.querySelector('.btn-buy');
    const qtyInput = document.querySelector('.qty-input');

    if (addToCartBtn) {
        // 🛒 Thêm vào giỏ hàng - Ở lại trang hiện tại
        addToCartBtn.onclick = () => {
            const quantity = parseInt(qtyInput?.value || 1);
            addToCart(product, quantity, false);
        };
    }

    if (buyNowBtn) {
        // 💳 Mua ngay - Chuyển đến trang thanh toán
        buyNowBtn.onclick = () => {
            const quantity = parseInt(qtyInput?.value || 1);
            buyNowCheckout(product, quantity);
        };
    }
}

// 🛒 Add to cart (Stay on current page)
async function addToCart(product, quantity, showNotification = true) {
    try {
        const user = getCurrentUser();

        if (!user) {
            alert('Vui lòng đăng nhập để thêm vào giỏ hàng!');
            // TODO: Show login modal
            return;
        }

        // Check stock
        if (product.stock <= 0) {
            alert('Sản phẩm đã hết hàng!');
            return;
        }

        if (quantity > product.stock) {
            alert(`Chỉ còn ${product.stock} sản phẩm trong kho!`);
            return;
        }

        // Call API to add to cart
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: user.id,
                product_id: product.id,
                quantity: quantity
            })
        });

        if (!response.ok) {
            throw new Error('Failed to add to cart');
        }

        const result = await response.json();
        console.log('✅ Added to cart:', result);

        // Show success message
        if (showNotification) {
            alert(`✅ Đã thêm ${quantity} ${product.name} vào giỏ hàng!`);
        }

        // Update cart count in header if exists
        updateCartCount(user.id);

        return true;

    } catch (error) {
        console.error('❌ Error adding to cart:', error);
        alert('Có lỗi xảy ra khi thêm vào giỏ hàng. Vui lòng thử lại!');
        return false;
    }
}

// 💳 Buy now - Go to checkout (New function)
async function buyNowCheckout(product, quantity) {
    try {
        const user = getCurrentUser();

        if (!user) {
            alert('Vui lòng đăng nhập để mua hàng!');
            // TODO: Show login modal
            return;
        }

        // Check stock
        if (product.stock <= 0) {
            alert('Sản phẩm đã hết hàng!');
            return;
        }

        if (quantity > product.stock) {
            alert(`Chỉ còn ${product.stock} sản phẩm trong kho!`);
            return;
        }

        console.log('🛍️ Processing buy now...');

        // Step 1: Add to cart (silent, no alert)
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/cart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: user.id,
                product_id: product.id,
                quantity: quantity
            })
        });

        if (!response.ok) {
            throw new Error('Failed to add to cart');
        }

        const result = await response.json();
        console.log('✅ Product added to cart:', result);

        // Step 2: Update cart count
        updateCartCount(user.id);

        // Step 3: Redirect to checkout page
        console.log('💳 Redirecting to checkout...');

        // Optional: Store selected items for checkout
        localStorage.setItem('checkoutItems', JSON.stringify([{
            cart_id: result.cart_id || result.id,
            product_id: product.id,
            quantity: quantity
        }]));

        // Redirect to checkout page
        window.location.hash = 'checkout';

    } catch (error) {
        console.error('❌ Error processing buy now:', error);
        alert('Có lỗi xảy ra. Vui lòng thử lại!');
    }
}

// Update cart count in header
async function updateCartCount(userId) {
    try {
        const response = await fetch(`${PRODUCTS_API_BASE_URL}/cart/${userId}/count`);
        if (response.ok) {
            const data = await response.json();
            const cartBadge = document.querySelector('.header__cart-notice');
            if (cartBadge) {
                cartBadge.textContent = data.totalItems || 0;
                cartBadge.style.display = data.totalItems > 0 ? 'block' : 'none';
            }
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Setup thumbnail images
function setupThumbnails() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.querySelector('.main-image img');

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', () => {
            thumbnails.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');

            if (mainImage) {
                mainImage.src = thumb.src.replace('80x80', '500x500');
            }
        });
    });
}

// Initialize product detail page
async function initProductDetailPage() {
    try {
        console.log('🔍 Loading product detail page...');

        const productId = getProductIdFromURL();

        if (!productId) {
            console.error('❌ No product ID in URL');
            const container = document.querySelector('.container') || document.querySelector('#app-content');
            if (container) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 100px 20px;">
                        <h2>Không tìm thấy sản phẩm</h2>
                        <p>Vui lòng chọn sản phẩm từ danh sách.</p>
                        <button onclick="window.location.hash='products'" style="margin-top: 20px; padding: 10px 20px;">
                            Quay lại danh sách
                        </button>
                    </div>
                `;
            }
            return;
        }

        console.log('📦 Fetching product ID:', productId);
        const product = await fetchProductById(productId);

        if (!product) {
            console.error('❌ Product not found');
            const container = document.querySelector('.container') || document.querySelector('#app-content');
            if (container) {
                container.innerHTML = `
                    <div style="text-align: center; padding: 100px 20px;">
                        <h2>Sản phẩm không tồn tại</h2>
                        <p>Sản phẩm bạn tìm kiếm không còn tồn tại hoặc đã bị xóa.</p>
                        <button onclick="window.location.hash='products'" style="margin-top: 20px; padding: 10px 20px;">
                            Quay lại danh sách
                        </button>
                    </div>
                `;
            }
            return;
        }

        console.log('✅ Product fetched:', product.name);
        await renderProductDetail(product);
        setupThumbnails();

        // Update cart count on page load
        const user = getCurrentUser();
        if (user) {
            updateCartCount(user.id);
        }

        console.log('✅ Product detail loaded successfully:', product.name);

    } catch (error) {
        console.error('❌ Error loading product detail:', error);
    }
}

// Export for SPA
window.initProductDetailPage = initProductDetailPage;
console.log('✅ product-detail-dynamic.js loaded - initProductDetailPage available');