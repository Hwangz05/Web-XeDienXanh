/**
 * ============================================================
 * HEADER CART - Mini giỏ hàng trong header (FIXED - No Auto-Init)
 * ============================================================
 */

// ===== DEBUG: CHẠY NGAY KHI FILE LOAD =====
console.log("🔥🔥🔥 header-cart.js BẮT ĐẦU CHẠY");
console.log("🔍 Thời điểm:", new Date().toISOString());
console.log("🔍 Document ready state:", document.readyState);

const API_BASE_URL = 'http://localhost:3000/api';

// ===== STATE =====
let isHeaderCartInitialized = false;
let isHeaderCartInitializing = false;

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// Get current user - WITH ERROR HANDLING
function getCurrentUser() {
    try {
        const userStr = localStorage.getItem('currentUser');
        if (!userStr) {
            console.log('ℹ️ No user in localStorage');
            return null;
        }
        const user = JSON.parse(userStr);
        console.log('✅ User found:', user.email || user.username);
        return user;
    } catch (error) {
        console.error('❌ Error getting current user:', error);
        return null;
    }
}

// Fetch cart count
async function fetchCartCount(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch cart');
        const items = await response.json();
        return items.length;
    } catch (error) {
        console.error('Error fetching cart count:', error);
        return 0;
    }
}

// Fetch cart items for header
async function fetchHeaderCartItems(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/cart/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch cart');
        return await response.json();
    } catch (error) {
        console.error('Error fetching cart items:', error);
        return [];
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

// Render header cart - WITH BETTER ERROR HANDLING
async function renderHeaderCart() {
    try {
        const user = getCurrentUser();
        const cartContainer = document.querySelector('.header__cart-list');

        if (!cartContainer) {
            console.warn('⚠️ Header cart container not found');
            return;
        }

        // User chưa login - hiển thị thông báo
        if (!user) {
            cartContainer.classList.add('header__cart-list--no-product');
            cartContainer.innerHTML = `
                <img src="/Access/Images/no-cart.png" alt="no cart" class="header__cart-list--no-product-img">
                <span class="header__cart-list-no-car-msg">
                    Vui lòng đăng nhập để xem giỏ hàng
                </span>
            `;
            updateCartBadge(0);
            return;
        }

        // Fetch cart items
        const cartItems = await fetchHeaderCartItems(user.id);

        // Giỏ hàng trống
        if (cartItems.length === 0) {
            cartContainer.classList.add('header__cart-list--no-product');
            cartContainer.innerHTML = `
                <img src="/Access/Images/no-cart.png" alt="no cart" class="header__cart-list--no-product-img">
                <span class="header__cart-list-no-car-msg">
                    Chưa Có Sản Phẩm
                </span>
            `;
            updateCartBadge(0);
            return;
        }

        // Có sản phẩm - render list
        cartContainer.classList.remove('header__cart-list--no-product');

        // Chỉ hiển thị tối đa 4 items trong header
        const displayItems = cartItems.slice(0, 4);

        let cartHTML = `<h3 class="header__cart-heading">Sản Phẩm Đã Thêm (${cartItems.length})</h3>`;
        cartHTML += '<ul class="header__cart-list-item">';

        displayItems.forEach(item => {
            cartHTML += `
                <li class="header__cart-item" data-id="${item.product_id}">
                    <img src="${item.image || '/Access/Images/no-image.png'}" 
                         alt="${item.name}" 
                         class="header__cart-img"
                         onerror="this.src='/Access/Images/no-image.png'">
                    <div class="header__cart-item-body">
                        <div class="header__cart-item-info">
                            <div class="header__cart-item-name" title="${item.name}">
                                ${truncateText(item.name, 40)}
                            </div>
                            <div class="header__cart-item-price">${formatPrice(item.price)}</div>
                        </div>
                        <div class="header__cart-item-footer">
                            <span class="header__cart-item-total">Số Lượng: x${item.quantity}</span>
                            <button class="header__cart-item-delete" data-id="${item.product_id}" title="Xóa">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </div>
                </li>
            `;
        });

        cartHTML += '</ul>';

        // Nút xem giỏ hàng
        cartHTML += `
            <div class="header__cart-footer">
                <button class="btn btn--car" onclick="window.location.hash='cart'">
                    <i class="fas fa-shopping-cart"></i> Xem Giỏ Hàng
                </button>
            </div>
        `;

        cartContainer.innerHTML = cartHTML;

        // Update badge
        updateCartBadge(cartItems.length);

        // Setup delete buttons
        setupHeaderCartDeleteButtons();
    } catch (error) {
        console.error('❌ Error rendering header cart:', error);
    }
}

// Truncate text
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Update cart badge
function updateCartBadge(count) {
    try {
        let badge = document.querySelector('.header__cart-badge');

        if (count > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'header__cart-badge';
                const cartIcon = document.querySelector('.header__cart .header__navbar-item-link');
                if (cartIcon) {
                    cartIcon.style.position = 'relative';
                    cartIcon.appendChild(badge);
                }
            }
            badge.textContent = count > 99 ? '99+' : count;
            badge.style.display = 'flex';
        } else {
            if (badge) {
                badge.style.display = 'none';
            }
        }
    } catch (error) {
        console.error('❌ Error updating badge:', error);
    }
}

// Setup delete buttons in header cart
function setupHeaderCartDeleteButtons() {
    try {
        const user = getCurrentUser();
        if (!user) return;

        document.querySelectorAll('.header__cart-item-delete').forEach(btn => {
            btn.addEventListener('click', async function (e) {
                e.stopPropagation();
                e.preventDefault();

                const productId = parseInt(this.dataset.id);

                if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
                    const result = await deleteCartItem(user.id, productId);

                    if (result) {
                        // Remove item from UI
                        const cartItem = this.closest('.header__cart-item');
                        if (cartItem) {
                            cartItem.style.opacity = '0';
                            setTimeout(() => {
                                cartItem.remove();

                                // Check if cart is empty
                                const remainingItems = document.querySelectorAll('.header__cart-item');
                                if (remainingItems.length === 0) {
                                    renderHeaderCart();
                                } else {
                                    // Update count
                                    const heading = document.querySelector('.header__cart-heading');
                                    if (heading) {
                                        heading.textContent = `Sản Phẩm Đã Thêm (${remainingItems.length})`;
                                    }
                                    updateCartBadge(remainingItems.length);
                                }
                            }, 300);
                        }

                        console.log('✅ Đã xóa sản phẩm khỏi giỏ hàng');

                        // Dispatch event
                        window.dispatchEvent(new CustomEvent('cartUpdated'));
                    } else {
                        alert('Không thể xóa sản phẩm. Vui lòng thử lại!');
                    }
                }
            });
        });
    } catch (error) {
        console.error('❌ Error setting up delete buttons:', error);
    }
}

// Click cart icon to navigate
function setupCartIconClick() {
    try {
        const cartLink = document.querySelector('.header__cart .header__navbar-item-link');
        if (cartLink) {
            // Remove existing listeners
            const newCartLink = cartLink.cloneNode(true);
            cartLink.parentNode.replaceChild(newCartLink, cartLink);

            newCartLink.addEventListener('click', function (e) {
                e.preventDefault();
                console.log('🛒 Navigating to cart page...');
                window.location.hash = 'cart';
            });
        }
    } catch (error) {
        console.error('❌ Error setting up cart icon click:', error);
    }
}

// Auto refresh header cart when user logs in/out
function watchAuthChanges() {
    try {
        // Listen for storage changes (login/logout in other tabs)
        window.addEventListener('storage', (e) => {
            if (e.key === 'currentUser') {
                console.log('🔄 User changed, refreshing header cart...');
                renderHeaderCart();
            }
        });

        // Listen for custom auth events
        window.addEventListener('userLoggedIn', () => {
            console.log('🔄 User logged in, refreshing header cart...');
            renderHeaderCart();
        });

        window.addEventListener('userLoggedOut', () => {
            console.log('🔄 User logged out, refreshing header cart...');
            renderHeaderCart();
        });
    } catch (error) {
        console.error('❌ Error watching auth changes:', error);
    }
}

// Listen for custom cart update events
window.addEventListener('cartUpdated', () => {
    console.log('🔄 Cart updated, refreshing header cart...');
    renderHeaderCart();
});

// ============================================================
// MAIN INIT FUNCTION - ✅ KHÔNG TỰ ĐỘNG CHẠY
// ============================================================
async function initHeaderCart() {
    // Prevent multiple initializations
    if (isHeaderCartInitialized) {
        console.log('⏭️ Header cart already initialized');
        return true;
    }

    if (isHeaderCartInitializing) {
        console.log('⏳ Header cart is already initializing');
        return false;
    }

    console.log('🛍️ Initializing header cart...');
    isHeaderCartInitializing = true;

    try {
        // Wait for cart container
        const cartContainer = document.querySelector('.header__cart-list');
        if (!cartContainer) {
            throw new Error('Cart container not found');
        }

        // Render cart
        await renderHeaderCart();

        // Setup interactions
        setupCartIconClick();
        watchAuthChanges();

        isHeaderCartInitialized = true;
        isHeaderCartInitializing = false;

        console.log('✅ Header cart initialized successfully');
        return true;

    } catch (error) {
        isHeaderCartInitializing = false;
        console.error('❌ Error initializing header cart:', error);
        throw error; // Re-throw để init.js catch được
    }
}

// ============================================================
// ⭐ EXPORTS - QUAN TRỌNG - PHẢI CHẠY NGAY
// ============================================================
console.log("🔥 Bắt đầu export functions...");

window.renderHeaderCart = renderHeaderCart;
window.initHeaderCart = initHeaderCart;
window.getCurrentUser = getCurrentUser;
window.updateCartBadge = updateCartBadge;

console.log("✅ Đã export window.initHeaderCart:", typeof window.initHeaderCart);
console.log("✅ Đã export window.renderHeaderCart:", typeof window.renderHeaderCart);
console.log("✅ header-cart.js loaded (waiting for init.js to call)");
console.log("🔥🔥🔥 header-cart.js KẾT THÚC CHẠY");