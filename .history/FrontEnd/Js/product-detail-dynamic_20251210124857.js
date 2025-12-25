console.log("✅ product-detail-dynamic.js đã chạy");

// Configuration
const PRODUCTS_API_BASE_URL = 'http://localhost:3000/api';

// Get product ID from URL
function getProductIdFromURL() {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.split('?')[1]);
    return params.get('id');
}

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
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

    // ✅ FIX: Update specs - XỬ LÝ CẢ KHI CÓ VÀ KHÔNG CÓ SPECIFICATIONS
    const specsTable = document.querySelector('.specs-table');
    if (specsTable) {
        // ✅ Nếu có specifications
        if (product.specifications) {
            try {
                const specs = typeof product.specifications === 'string'
                    ? JSON.parse(product.specifications)
                    : product.specifications;

                // ✅ Check xem có data không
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
                    // ✅ Specifications rỗng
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
                // ✅ Lỗi parse JSON
                specsTable.innerHTML = `
                    <tr>
                        <td colspan="2" style="text-align: center; color: #999;">
                            Không thể hiển thị thông số kỹ thuật
                        </td>
                    </tr>
                `;
            }
        } else {
            // ✅ Không có specifications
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
                <a href="#product-detail?id=${p.id}" class="link">Xem chi tiết</a>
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
        addToCartBtn.onclick = () => {
            const quantity = parseInt(qtyInput?.value || 1);
            addToCart(product, quantity);
        };
    }

    if (buyNowBtn) {
        buyNowBtn.onclick = () => {
            const quantity = parseInt(qtyInput?.value || 1);
            addToCart(product, quantity);
            window.location.hash = 'cart';
        };
    }
}

// Add to cart (localStorage)
function addToCart(product, quantity) {
    try {
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');

        // Check if product already in cart
        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: quantity
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));

        // Show notification
        alert(`Đã thêm ${quantity} ${product.name} vào giỏ hàng!`);

        console.log('✅ Added to cart:', { product: product.name, quantity });
    } catch (error) {
        console.error('❌ Error adding to cart:', error);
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
            document.querySelector('.container').innerHTML = `
                <div style="text-align: center; padding: 100px 20px;">
                    <h2>Không tìm thấy sản phẩm</h2>
                    <p>Vui lòng chọn sản phẩm từ danh sách.</p>
                    <button onclick="window.location.hash='products'" style="margin-top: 20px; padding: 10px 20px;">
                        Quay lại danh sách
                    </button>
                </div>
            `;
            return;
        }

        const product = await fetchProductById(productId);

        if (!product) {
            console.error('❌ Product not found');
            document.querySelector('.container').innerHTML = `
                <div style="text-align: center; padding: 100px 20px;">
                    <h2>Sản phẩm không tồn tại</h2>
                    <p>Sản phẩm bạn tìm kiếm không còn tồn tại hoặc đã bị xóa.</p>
                    <button onclick="window.location.hash='products'" style="margin-top: 20px; padding: 10px 20px;">
                        Quay lại danh sách
                    </button>
                </div>
            `;
            return;
        }

        await renderProductDetail(product);
        setupThumbnails();

        console.log('✅ Product detail loaded successfully:', product.name);

    } catch (error) {
        console.error('❌ Error loading product detail:', error);
    }
}

// Export for SPA
window.initProductDetailPage = initProductDetailPage;
console.log('✅ product-detail-dynamic.js loaded - initProductDetailPage available');