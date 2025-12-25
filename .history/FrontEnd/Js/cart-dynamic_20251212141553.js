/**
 * ============================================================
 * CART PAGE - Trang giỏ hàng (với kiểm tra đăng nhập) - FIXED
 * ============================================================
 */

console.log('🛒 cart-dynamic.js loading...');

const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================
// KIỂM TRA USER ĐĂNG NHẬP
// ============================================================
function checkUserLogin() {
    const currentUser = localStorage.getItem('currentUser');
    const accessToken = localStorage.getItem('accessToken');

    console.log('🔍 Checking login status...');
    console.log('- currentUser:', currentUser ? 'Found' : 'Not found');
    console.log('- accessToken:', accessToken ? 'Found' : 'Not found');

    if (!currentUser || !accessToken) {
        console.warn('⚠️ User not logged in!');
        return null;
    }

    try {
        const user = JSON.parse(currentUser);
        console.log('✅ User logged in:', user.email);
        return user;
    } catch (error) {
        console.error('❌ Error parsing user data:', error);
        localStorage.removeItem('currentUser');
        localStorage.removeItem('accessToken');
        return null;
    }
}

// ============================================================
// GET CART CONTAINER
// ============================================================
function getCartContainer() {
    let container = document.getElementById('app-content');
    if (!container) {
        container = document.querySelector('.cart-container');
    }
    console.log('📦 Container found:', container ? container.className || container.id : 'NONE');
    return container;
}

// ============================================================
// SHOW LOGIN REQUIRED MESSAGE
// ============================================================
function showLoginRequired() {
    const container = getCartContainer();
    if (!container) {
        console.error('❌ No container found for login required message');
        return;
    }

    container.innerHTML = `
        <div class="cart-login-required" style="
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            text-align: center;
            min-height: 400px;
        ">
            <i class="fas fa-lock" style="
                font-size: 64px;
                color: #4a90e2;
                margin-bottom: 24px;
            "></i>
            <h2 style="
                font-size: 28px;
                color: #333;
                margin-bottom: 16px;
            ">Yêu cầu đăng nhập</h2>
            <p style="
                font-size: 16px;
                color: #666;
                margin-bottom: 32px;
                max-width: 400px;
            ">
                Vui lòng đăng nhập để xem và quản lý giỏ hàng của bạn
            </p>
            <button onclick="openLoginModal()" style="
                padding: 12px 32px;
                font-size: 16px;
                background: #4a90e2;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.3s;
            " onmouseover="this.style.background='#357abd'" onmouseout="this.style.background='#4a90e2'">
                <i class="fas fa-sign-in-alt" style="margin-right: 8px;"></i>
                Đăng nhập ngay
            </button>
        </div>
    `;
}

// ============================================================
// OPEN LOGIN MODAL
// ============================================================
window.openLoginModal = function () {
    const modal = document.querySelector('.modal');
    const loginForm = document.querySelector('.Login');
    const registerForm = document.querySelector('.Register');

    if (modal && loginForm && registerForm) {
        registerForm.style.display = "none";
        loginForm.style.display = "block";
        loginForm.style.opacity = "1";
        modal.style.display = "flex";
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    }
    window.location.hash = '';
};

// ============================================================
// FORMAT PRICE
// ============================================================
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// ============================================================
// FETCH CART ITEMS
// ============================================================
async function fetchCartItems(userId) {
    try {
        console.log(`📡 Fetching cart for user ${userId}...`);
        const response = await fetch(`${API_BASE_URL}/cart/user/${userId}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const items = await response.json();
        console.log(`✅ Cart items loaded: ${items.length} items`);
        return items;
    } catch (error) {
        console.error('❌ Error fetching cart:', error);
        throw error;
    }
}

// ============================================================
// UPDATE CART ITEM QUANTITY - FIXED
// ============================================================
async function updateCartQuantity(cartId, newQuantity) {
    try {
        console.log(`📝 Updating cart ${cartId} to quantity ${newQuantity}`);

        // ✅ Sửa: Gọi đúng endpoint PUT /cart/:id
        const response = await fetch(`${API_BASE_URL}/cart/${cartId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                quantity: newQuantity
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update quantity');
        }

        const result = await response.json();
        console.log('✅ Quantity updated:', result);
        return result;
    } catch (error) {
        console.error('❌ Error updating quantity:', error);
        return null;
    }
}

// ============================================================
// DELETE CART ITEM - FIXED
// ============================================================
async function deleteCartItem(cartId) {
    try {
        console.log(`🗑️ Deleting cart item ${cartId}`);

        // ✅ Sửa: Gọi đúng endpoint DELETE /cart/:id
        const response = await fetch(`${API_BASE_URL}/cart/${cartId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (!response.ok) {
            throw new Error('Failed to delete item');
        }

        const result = await response.json();
        console.log('✅ Item deleted:', result);
        return result;
    } catch (error) {
        console.error('❌ Error deleting item:', error);
        return null;
    }
}

// ============================================================
// RENDER CART
// ============================================================
async function renderCart(user) {
    const container = getCartContainer();
    if (!container) {
        console.error('❌ No container found for rendering cart');
        return;
    }

    try {
        // Show loading
        container.innerHTML = `
            <div class="cart-loading" style="text-align: center; padding: 60px 20px;">
                <i class="fas fa-spinner fa-spin" style="font-size: 48px; color: #4a90e2;"></i>
                <p style="margin-top: 20px; font-size: 16px; color: #666;">Đang tải giỏ hàng...</p>
            </div>
        `;

        // Fetch cart items
        const cartItems = await fetchCartItems(user.id);

        // Empty cart
        if (cartItems.length === 0) {
            container.innerHTML = `
                <div class="cart-empty" style="
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 60px 20px;
                    text-align: center;
                ">
                    <img src="/Access/Images/no-cart.png" alt="Empty cart" style="
                        width: 200px;
                        margin-bottom: 24px;
                        opacity: 0.7;
                    " onerror="this.style.display='none'">
                    <h2 style="font-size: 24px; color: #333; margin-bottom: 12px;">
                        Giỏ hàng trống
                    </h2>
                    <p style="font-size: 16px; color: #666; margin-bottom: 32px;">
                        Hãy thêm sản phẩm vào giỏ hàng để mua sắm
                    </p>
                    <button onclick="window.location.hash='products'" style="
                        padding: 12px 32px;
                        font-size: 16px;
                        background: #4a90e2;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                    ">
                        <i class="fas fa-shopping-bag" style="margin-right: 8px;"></i>
                        Mua sắm ngay
                    </button>
                </div>
            `;
            return;
        }

        // Render cart items
        let cartHTML = `
            <div class="cart-page" style="padding: 40px 20px;">
                <div class="grid wide">
                    <h1 style="font-size: 32px; margin-bottom: 32px; color: #333;">
                        <i class="fas fa-shopping-cart" style="margin-right: 12px; color: #4a90e2;"></i>
                        Giỏ hàng của bạn
                    </h1>
                    
                    <div class="cart-items">
        `;

        let total = 0;

        cartItems.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            cartHTML += `
                <div class="cart-item" data-cart-id="${item.cart_id}" style="
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    padding: 20px;
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                    margin-bottom: 16px;
                ">
                    <img src="${item.image_url || '/Access/Images/no-image.png'}" 
                         alt="${item.name}"
                         style="width: 120px; height: 120px; object-fit: cover; border-radius: 8px;"
                         onerror="this.src='/Access/Images/no-image.png'">
                    
                    <div style="flex: 1;">
                        <h3 style="font-size: 18px; color: #333; margin-bottom: 8px;">
                            ${item.name}
                        </h3>
                        <p style="font-size: 16px; color: #4a90e2; font-weight: 600;">
                            ${formatPrice(item.price)}
                        </p>
                    </div>
                    
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <button class="qty-btn qty-minus" data-cart-id="${item.cart_id}" data-quantity="${item.quantity}" style="
                            width: 32px;
                            height: 32px;
                            border: 1px solid #ddd;
                            background: white;
                            border-radius: 4px;
                            cursor: pointer;
                            font-size: 18px;
                        ">-</button>
                        
                        <input type="number" 
                               value="${item.quantity}" 
                               min="1"
                               readonly
                               style="
                                   width: 60px;
                                   text-align: center;
                                   border: 1px solid #ddd;
                                   padding: 8px;
                                   border-radius: 4px;
                               ">
                        
                        <button class="qty-btn qty-plus" data-cart-id="${item.cart_id}" data-quantity="${item.quantity}" style="
                            width: 32px;
                            height: 32px;
                            border: 1px solid #ddd;
                            background: white;
                            border-radius: 4px;
                            cursor: pointer;
                            font-size: 18px;
                        ">+</button>
                    </div>
                    
                    <div style="text-align: right; min-width: 120px;">
                        <p style="font-size: 18px; font-weight: 600; color: #333;">
                            ${formatPrice(itemTotal)}
                        </p>
                    </div>
                    
                    <button class="delete-btn" data-cart-id="${item.cart_id}" style="
                        width: 36px;
                        height: 36px;
                        border: none;
                        background: #ff4444;
                        color: white;
                        border-radius: 50%;
                        cursor: pointer;
                        font-size: 16px;
                    " title="Xóa sản phẩm">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });

        cartHTML += `
                    </div>
                    
                    <div class="cart-summary" style="
                        margin-top: 32px;
                        padding: 24px;
                        background: white;
                        border-radius: 8px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                        text-align: right;
                    ">
                        <div style="margin-bottom: 16px;">
                            <span style="font-size: 18px; color: #666;">Tổng cộng:</span>
                            <span style="font-size: 28px; font-weight: 700; color: #4a90e2; margin-left: 20px;">
                                ${formatPrice(total)}
                            </span>
                        </div>
                        
                        <button onclick="proceedToCheckout()" style="
                            padding: 16px 48px;
                            font-size: 18px;
                            background: #4a90e2;
                            color: white;
                            border: none;
                            border-radius: 8px;
                            cursor: pointer;
                            transition: all 0.3s;
                        " onmouseover="this.style.background='#357abd'" onmouseout="this.style.background='#4a90e2'">
                            <i class="fas fa-credit-card" style="margin-right: 8px;"></i>
                            Thanh toán
                        </button>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = cartHTML;

        // Setup event listeners
        setupCartEventListeners(user);

    } catch (error) {
        console.error('❌ Error rendering cart:', error);
        container.innerHTML = `
            <div class="cart-error" style="text-align: center; padding: 60px 20px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ff4444;"></i>
                <h2 style="font-size: 24px; color: #333; margin: 20px 0;">Có lỗi xảy ra</h2>
                <p style="color: #666;">Không thể tải giỏ hàng. Vui lòng thử lại!</p>
                <button onclick="window.location.reload()" style="
                    margin-top: 20px;
                    padding: 12px 24px;
                    background: #4a90e2;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                ">Tải lại trang</button>
            </div>
        `;
    }
}

// ============================================================
// SETUP EVENT LISTENERS - FIXED
// ============================================================
function setupCartEventListeners(user) {
    // Quantity minus buttons
    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', async function () {
            // ✅ Sửa: Lấy cart_id thay vì product_id
            const cartId = parseInt(this.dataset.cartId);
            const currentQty = parseInt(this.dataset.quantity);

            if (currentQty > 1) {
                const newQty = currentQty - 1;
                const result = await updateCartQuantity(cartId, newQty);

                if (result) {
                    renderCart(user);
                    window.dispatchEvent(new CustomEvent('cartUpdated'));
                }
            } else {
                alert('Số lượng tối thiểu là 1. Dùng nút xóa để xóa sản phẩm.');
            }
        });
    });

    // Quantity plus buttons
    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', async function () {
            // ✅ Sửa: Lấy cart_id thay vì product_id
            const cartId = parseInt(this.dataset.cartId);
            const currentQty = parseInt(this.dataset.quantity);
            const newQty = currentQty + 1;

            const result = await updateCartQuantity(cartId, newQty);

            if (result) {
                renderCart(user);
                window.dispatchEvent(new CustomEvent('cartUpdated'));
            }
        });
    });

    // Delete buttons
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async function () {
            if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
                // ✅ Sửa: Lấy cart_id thay vì product_id
                const cartId = parseInt(this.dataset.cartId);
                const result = await deleteCartItem(cartId);

                if (result) {
                    renderCart(user);
                    window.dispatchEvent(new CustomEvent('cartUpdated'));
                }
            }
        });
    });
}

// ============================================================
// PROCEED TO CHECKOUT
// ============================================================
window.proceedToCheckout = function () {
    console.log('💳 Proceeding to checkout...');
    window.location.hash = 'checkout';
};

// ============================================================
// INIT CART PAGE
// ============================================================
async function initCartPage() {
    console.log('🛒 Initializing cart page...');

    const user = checkUserLogin();

    if (!user) {
        console.warn('⚠️ User not logged in, showing login required message');
        showLoginRequired();
        return;
    }

    await renderCart(user);
    console.log('✅ Cart page initialized');
}

// Export for SPA navigation
window.initCartPage = initCartPage;

console.log('✅ cart-dynamic.js loaded');