/**
 * ============================================================
 * HEADER CART - Mini giỏ hàng trong header
 * ============================================================
 */

console.log("✅ header-cart.js đã chạy");

const API_BASE_URL = 'http://localhost:3000/api';

// Format price
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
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

// Render header cart
async function renderHeaderCart() {
    const user = getCurrentUser();
    const cartContainer = document.querySelector('.header__car-list');

    if (!cartContainer) {
        console.warn('⚠️ Header cart container not found');
        return;
    }

    // User chưa login - hiển thị thông báo
    if (!user) {
        cartContainer.classList.add('header__car-list--no-product');
        cartContainer.innerHTML = `
            <img src="/Access/Images/no-cart.png" alt="no cart" class="header__car-list--no-product-img">
            <span class="header__car-list-no-car-msg">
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
        cartContainer.classList.add('header__car-list--no-product');
        cartContainer.innerHTML = `
            <img src="/Access/Images/no-cart.png" alt="no cart" class="header__car-list--no-product-img">
            <span class="header__car-list-no-car-msg">
                Chưa Có Sản Phẩm
            </span>
        `;
        updateCartBadge(0);
        return;
    }

    // Có sản phẩm - render list
    cartContainer.classList.remove('header__car-list--no-product');

    // Chỉ hiển thị tối đa 4 items trong header
    const displayItems = cartItems.slice(0, 4);

    let cartHTML = `<h3 class="header__car-heading">Sản Phẩm Đã Thêm (${cartItems.length})</h3>`;
    cartHTML += '<ul class="header__car-list-item">';

    displayItems.forEach(item => {
        cartHTML += `
            <li class="header__car-item" data-id="${item.product_id}">
                <img src="${item.image || '/Access/Images/no-image.png'}" 
                     alt="${item.name}" 
                     class="header__car-img"
                     onerror="this.src='/Access/Images/no-image.png'">
                <div class="header__car-item-body">
                    <div class="header__car-item-info">
                        <div class="header__car-item-name" title="${item.name}">
                            ${truncateText(item.name, 40)}
                        </div>
                        <div class="header__car-item-price">${formatPrice(item.price)}</div>
                    </div>
                    <div class="header__car-item-footer">
                        <span class="header__car-item-total">Số Lượng: x${item.quantity}</span>
                        <button class="header__car-item-delete" data-id="${item.product_id}" title="Xóa">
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
        <div class="header__car-footer">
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
}

// Truncate text
function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Update cart badge
function updateCartBadge(count) {
    let badge = document.querySelector('.header__cart-badge');

    if (count > 0) {
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'header__cart-badge';
            const cartIcon = document.querySelector('.header__car .header__navbar-item-link');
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
}

// Setup delete buttons in header cart
function setupHeaderCartDeleteButtons() {
    const user = getCurrentUser();
    if (!user) return;

    document.querySelectorAll('.header__car-item-delete').forEach(btn => {
        btn.addEventListener('click', async function (e) {
            e.stopPropagation();
            e.preventDefault();

            const productId = parseInt(this.dataset.id);

            if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
                const result = await deleteCartItem(user.id, productId);

                if (result) {
                    // Remove item from UI
                    const cartItem = this.closest('.header__car-item');
                    if (cartItem) {
                        cartItem.style.opacity = '0';
                        setTimeout(() => {
                            cartItem.remove();

                            // Check if cart is empty
                            const remainingItems = document.querySelectorAll('.header__car-item');
                            if (remainingItems.length === 0) {
                                renderHeaderCart();
                            } else {
                                // Update count
                                const heading = document.querySelector('.header__car-heading');
                                if (heading) {
                                    heading.textContent = `Sản Phẩm Đã Thêm (${remainingItems.length})`;
                                }
                                updateCartBadge(remainingItems.length);
                            }
                        }, 300);
                    }

                    console.log('✅ Đã xóa sản phẩm khỏi giỏ hàng');
                } else {
                    alert('Không thể xóa sản phẩm. Vui lòng thử lại!');
                }
            }
        });
    });
}

// Click cart icon to navigate
function setupCartIconClick() {
    const cartLink = document.querySelector('.header__car .header__navbar-item-link');
    if (cartLink) {
        cartLink.addEventListener('click', function (e) {
            e.preventDefault();
            window.location.hash = 'cart';
        });
    }
}

// Initialize header cart
async function initHeaderCart() {
    console.log('🛒 Initializing header cart...');

    try {
        await renderHeaderCart();
        setupCartIconClick();
        console.log('✅ Header cart initialized');
    } catch (error) {
        console.error('❌ Error initializing header cart:', error);
    }
}

// Auto refresh header cart when user logs in/out
function watchAuthChanges() {
    // Listen for storage changes (login/logout in other tabs)
    window.addEventListener('storage', (e) => {
        if (e.key === 'currentUser') {
            console.log('🔄 User changed, refreshing header cart...');
            renderHeaderCart();
        }
    });
}

// Listen for custom cart update events
window.addEventListener('cartUpdated', () => {
    console.log('🔄 Cart updated, refreshing header cart...');
    renderHeaderCart();
});

// Export functions
window.renderHeaderCart = renderHeaderCart;
window.initHeaderCart = initHeaderCart;

// Auto-init when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initHeaderCart();
        watchAuthChanges();
    });
} else {
    initHeaderCart();
    watchAuthChanges();
}

console.log('✅ header-cart.js loaded');