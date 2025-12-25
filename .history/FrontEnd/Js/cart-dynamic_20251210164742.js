console.log("✅ cart-dynamic.js đã chạy");

// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + ' ₫';
}

// Get current user from localStorage
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Fetch cart items for user
async function fetchCartItems(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch cart');
        return await response.json();
    } catch (error) {
        console.error('Error fetching cart:', error);
        return [];
    }
}

// Update cart quantity
async function updateCartQuantity(userId, productId, quantity) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: userId,
                product_id: productId,
                quantity: quantity
            })
        });

        if (!response.ok) throw new Error('Failed to update cart');
        return await response.json();
    } catch (error) {
        console.error('Error updating cart:', error);
        return null;
    }
}

// Delete cart item
async function deleteCartItem(userId, productId) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                user_id: userId,
                product_id: productId
            })
        });

        if (!response.ok) throw new Error('Failed to delete item');
        return await response.json();
    } catch (error) {
        console.error('Error deleting item:', error);
        return null;
    }
}

// Render cart items
async function renderCartItems() {
    const user = getCurrentUser();

    if (!user) {
        showLoginRequired();
        return;
    }

    const cartContainer = document.querySelector('.cart-container');
    if (!cartContainer) return;

    // Show loading
    cartContainer.innerHTML = `
        <div style="text-align: center; padding: 50px;">
            <div class="loading-spinner"></div>
            <p>Đang tải giỏ hàng...</p>
        </div>
    `;

    const cartItems = await fetchCartItems(user.id);

    if (cartItems.length === 0) {
        showEmptyCart();
        return;
    }

    // Render cart UI
    let cartHTML = `
        <h2 style="margin-bottom: 20px;">Giỏ hàng của bạn</h2>
        <div class="cart-header">
            <div><input type="checkbox" id="select-all"></div>
            <div>Sản phẩm</div>
            <div>Đơn giá</div>
            <div>Số lượng</div>
            <div>Thành tiền</div>
            <div>Thao tác</div>
        </div>
    `;

    cartItems.forEach(item => {
        const subtotal = item.price * item.quantity;
        cartHTML += `
            <div class="cart-item" data-id="${item.product_id}" data-price="${item.price}">
                <div class="item-checkbox">
                    <input type="checkbox" class="item-check" data-id="${item.product_id}">
                </div>
                <div class="item-info">
                    <img src="${item.image || 'https://via.placeholder.com/80'}" 
                         alt="${item.name}"
                         onerror="this.src='https://via.placeholder.com/80?text=No+Image'">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <p class="item-category">Danh mục: ${getCategoryName(item.category_id)}</p>
                    </div>
                </div>
                <div class="item-price">${formatPrice(item.price)}</div>
                <div class="qty-box">
                    <button class="qty-btn minus" data-id="${item.product_id}">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="qty-input" value="${item.quantity}" min="1" 
                           data-id="${item.product_id}" readonly>
                    <button class="qty-btn plus" data-id="${item.product_id}">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <div class="item-subtotal">${formatPrice(subtotal)}</div>
                <div class="item-actions">
                    <button class="delete-btn" data-id="${item.product_id}" title="Xóa">
                        <i class="fas fa-trash-alt"></i> Xóa
                    </button>
                </div>
            </div>
        `;
    });

    cartHTML += `
        <div class="cart-footer">
            <div class="cart-summary">
                <div class="summary-row">
                    <label>
                        <input type="checkbox" id="select-all-bottom"> 
                        Chọn tất cả (${cartItems.length})
                    </label>
                    <button class="delete-selected-btn" disabled>
                        <i class="fas fa-trash"></i> Xóa đã chọn
                    </button>
                </div>
                <div class="summary-row total-row">
                    <div class="total-label">
                        Tổng thanh toán (<span id="selected-count">0</span> sản phẩm):
                    </div>
                    <div class="total-price" id="total-price">0₫</div>
                </div>
                <button class="checkout-btn" id="checkout-btn" disabled>
                    <i class="fas fa-shopping-cart"></i> Mua hàng
                </button>
            </div>
        </div>
    `;

    cartContainer.innerHTML = cartHTML;

    // Setup event listeners
    setupCartEventListeners();
}

// Get category name
function getCategoryName(categoryId) {
    const categories = {
        1: 'Xe Máy Điện',
        2: 'Xe Đạp Điện',
        3: 'Phụ Kiện'
    };
    return categories[categoryId] || 'Khác';
}

// Show login required
function showLoginRequired() {
    const cartContainer = document.querySelector('.cart-container');
    if (!cartContainer) return;

    cartContainer.innerHTML = `
        <div class="empty-cart">
            <i class="fas fa-user-lock" style="font-size: 80px; color: #999; margin-bottom: 20px;"></i>
            <h2>Vui lòng đăng nhập</h2>
            <p>Bạn cần đăng nhập để xem giỏ hàng</p>
            <button onclick="showLoginModal()" class="login-btn">
                <i class="fas fa-sign-in-alt"></i> Đăng nhập
            </button>
        </div>
    `;
}

// Show empty cart
function showEmptyCart() {
    const cartContainer = document.querySelector('.cart-container');
    if (!cartContainer) return;

    cartContainer.innerHTML = `
        <div class="empty-cart">
            <i class="fas fa-shopping-cart" style="font-size: 80px; color: #999; margin-bottom: 20px;"></i>
            <h2>Giỏ hàng trống</h2>
            <p>Chưa có sản phẩm nào trong giỏ hàng của bạn</p>
            <a href="#products" class="shop-now-btn">
                <i class="fas fa-shopping-bag"></i> Mua sắm ngay
            </a>
        </div>
    `;
}

// Setup cart event listeners
function setupCartEventListeners() {
    const user = getCurrentUser();
    if (!user) return;

    // Select all checkboxes
    const selectAllTop = document.getElementById('select-all');
    const selectAllBottom = document.getElementById('select-all-bottom');

    if (selectAllTop) {
        selectAllTop.addEventListener('change', function () {
            const checked = this.checked;
            document.querySelectorAll('.item-check').forEach(chk => {
                chk.checked = checked;
            });
            if (selectAllBottom) selectAllBottom.checked = checked;
            updateCartTotal();
        });
    }

    if (selectAllBottom) {
        selectAllBottom.addEventListener('change', function () {
            const checked = this.checked;
            document.querySelectorAll('.item-check').forEach(chk => {
                chk.checked = checked;
            });
            if (selectAllTop) selectAllTop.checked = checked;
            updateCartTotal();
        });
    }

    // Individual item checkboxes
    document.querySelectorAll('.item-check').forEach(chk => {
        chk.addEventListener('change', updateCartTotal);
    });

    // Quantity buttons
    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
        btn.addEventListener('click', async function () {
            const productId = parseInt(this.dataset.id);
            const qtyInput = document.querySelector(`.qty-input[data-id="${productId}"]`);
            const newQty = parseInt(qtyInput.value) + 1;

            const result = await updateCartQuantity(user.id, productId, newQty);
            if (result) {
                qtyInput.value = newQty;
                updateItemSubtotal(productId);
                updateCartTotal();
            }
        });
    });

    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
        btn.addEventListener('click', async function () {
            const productId = parseInt(this.dataset.id);
            const qtyInput = document.querySelector(`.qty-input[data-id="${productId}"]`);
            const currentQty = parseInt(qtyInput.value);

            if (currentQty > 1) {
                const newQty = currentQty - 1;
                const result = await updateCartQuantity(user.id, productId, newQty);
                if (result) {
                    qtyInput.value = newQty;
                    updateItemSubtotal(productId);
                    updateCartTotal();
                }
            }
        });
    });

    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async function () {
            const productId = parseInt(this.dataset.id);

            if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
                const result = await deleteCartItem(user.id, productId);
                if (result) {
                    const cartItem = document.querySelector(`.cart-item[data-id="${productId}"]`);
                    if (cartItem) {
                        cartItem.remove();
                        updateCartTotal();

                        // Check if cart is empty
                        const remainingItems = document.querySelectorAll('.cart-item');
                        if (remainingItems.length === 0) {
                            showEmptyCart();
                        }
                    }
                }
            }
        });
    });

    // Delete selected button
    const deleteSelectedBtn = document.querySelector('.delete-selected-btn');
    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', async function () {
            const selectedItems = document.querySelectorAll('.item-check:checked');

            if (selectedItems.length === 0) {
                alert('Vui lòng chọn sản phẩm để xóa');
                return;
            }

            if (confirm(`Bạn có chắc muốn xóa ${selectedItems.length} sản phẩm đã chọn?`)) {
                for (const item of selectedItems) {
                    const productId = parseInt(item.dataset.id);
                    await deleteCartItem(user.id, productId);

                    const cartItem = document.querySelector(`.cart-item[data-id="${productId}"]`);
                    if (cartItem) cartItem.remove();
                }

                // Check if cart is empty
                const remainingItems = document.querySelectorAll('.cart-item');
                if (remainingItems.length === 0) {
                    showEmptyCart();
                } else {
                    updateCartTotal();
                }
            }
        });
    }

    // Checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function () {
            const selectedItems = document.querySelectorAll('.item-check:checked');

            if (selectedItems.length === 0) {
                alert('Vui lòng chọn sản phẩm để thanh toán');
                return;
            }

            // Get selected items data
            const orderItems = [];
            selectedItems.forEach(item => {
                const productId = parseInt(item.dataset.id);
                const cartItem = document.querySelector(`.cart-item[data-id="${productId}"]`);
                const qty = parseInt(cartItem.querySelector('.qty-input').value);
                const price = parseInt(cartItem.dataset.price);

                orderItems.push({
                    productId,
                    quantity: qty,
                    price
                });
            });

            // Store order data and navigate to checkout
            localStorage.setItem('pendingOrder', JSON.stringify(orderItems));
            alert('Chuyển đến trang thanh toán...\n(Tính năng đang phát triển)');
            // window.location.hash = 'checkout';
        });
    }
}

// Update item subtotal
function updateItemSubtotal(productId) {
    const cartItem = document.querySelector(`.cart-item[data-id="${productId}"]`);
    if (!cartItem) return;

    const price = parseInt(cartItem.dataset.price);
    const qty = parseInt(cartItem.querySelector('.qty-input').value);
    const subtotal = price * qty;

    const subtotalEl = cartItem.querySelector('.item-subtotal');
    if (subtotalEl) {
        subtotalEl.textContent = formatPrice(subtotal);
    }
}

// Update cart total
function updateCartTotal() {
    const selectedItems = document.querySelectorAll('.item-check:checked');
    let total = 0;
    let count = 0;

    selectedItems.forEach(item => {
        const productId = item.dataset.id;
        const cartItem = document.querySelector(`.cart-item[data-id="${productId}"]`);
        if (cartItem) {
            const price = parseInt(cartItem.dataset.price);
            const qty = parseInt(cartItem.querySelector('.qty-input').value);
            total += price * qty;
            count++;
        }
    });

    // Update total display
    const totalPriceEl = document.getElementById('total-price');
    if (totalPriceEl) {
        totalPriceEl.textContent = formatPrice(total);
    }

    // Update selected count
    const selectedCountEl = document.getElementById('selected-count');
    if (selectedCountEl) {
        selectedCountEl.textContent = count;
    }

    // Enable/disable checkout button
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.disabled = count === 0;
    }

    // Enable/disable delete selected button
    const deleteSelectedBtn = document.querySelector('.delete-selected-btn');
    if (deleteSelectedBtn) {
        deleteSelectedBtn.disabled = count === 0;
    }
}

// Initialize cart page
async function initCartPage() {
    console.log('🛒 Initializing cart page...');

    try {
        await renderCartItems();
        console.log('✅ Cart page initialized');
    } catch (error) {
        console.error('❌ Error initializing cart page:', error);
    }
}

// Export for SPA
window.initCartPage = initCartPage;
console.log('✅ cart-dynamic.js loaded - initCartPage available');