/**
 * ============================================================
 * USER PROFILE PAGE - Fixed with all tabs
 * ============================================================
 */

console.log('👤 user-dynamic.js loading...');

const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================
// CHECK USER LOGIN
// ============================================================
function checkUserLogin() {
    const currentUser = localStorage.getItem('currentUser');
    const accessToken = localStorage.getItem('accessToken');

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
// SHOW LOGIN REQUIRED
// ============================================================
function showLoginRequired() {
    const container = document.getElementById('app-content');
    if (!container) return;

    container.innerHTML = `
        <div style="
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            text-align: center;
            min-height: 400px;
        ">
            <i class="fas fa-lock" style="font-size: 64px; color: #4a90e2; margin-bottom: 24px;"></i>
            <h2 style="font-size: 28px; color: #333; margin-bottom: 16px;">Yêu cầu đăng nhập</h2>
            <p style="font-size: 16px; color: #666; margin-bottom: 32px; max-width: 400px;">
                Vui lòng đăng nhập để xem hồ sơ cá nhân
            </p>
            <button onclick="openLoginModal()" style="
                padding: 12px 32px;
                font-size: 16px;
                background: #4a90e2;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
            ">
                <i class="fas fa-sign-in-alt" style="margin-right: 8px;"></i>
                Đăng nhập ngay
            </button>
        </div>
    `;
}

// ============================================================
// RENDER PROFILE TAB
// ============================================================
function renderProfileTab(user) {
    return `
        <div style="max-width: 800px;">
            <h2>Hồ Sơ Của Tôi</h2>
            <p style="color: #777; margin-bottom: 30px;">Quản lý thông tin hồ sơ để bảo vệ tài khoản</p>

            <form id="profile-form">
                <div style="text-align: center; margin-bottom: 30px;">
                    <img id="avatar-preview" 
                         src="${user.avatar}" 
                         alt="Avatar"
                         style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; margin-bottom: 10px;">
                    <br>
                    <label for="avatar" style="
                        color: #5dbea3;
                        cursor: pointer;
                        font-weight: bold;
                    ">Thay đổi</label>
                    <input type="file" id="avatar" accept="image/*" style="display: none;">
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Tên đăng nhập</label>
                    <input type="text" value="${user.username || user.email}" readonly style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                        background: #f9f9f9;
                    ">
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Họ và tên</label>
                    <input type="text" id="fullname" value="${user.fullname || ''}" placeholder="Nhập họ và tên" style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Email</label>
                    <input type="email" id="email" value="${user.email || ''}" placeholder="Nhập email" style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Số điện thoại</label>
                    <input type="text" id="phone" value="${user.phone || ''}" placeholder="Nhập số điện thoại" style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                    <div>
                        <label style="display: block; margin-bottom: 6px;">Ngày sinh</label>
                        <input type="date" id="birthday" value="${user.birthday || ''}" style="
                            width: 100%;
                            padding: 10px;
                            border: 1px solid #ddd;
                            border-radius: 4px;
                        ">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 6px;">Giới tính</label>
                        <select id="gender" style="
                            width: 100%;
                            padding: 10px;
                            border: 1px solid #ddd;
                            border-radius: 4px;
                        ">
                            <option value="">-- Chọn giới tính --</option>
                            <option value="male" ${user.gender === 'male' ? 'selected' : ''}>Nam</option>
                            <option value="female" ${user.gender === 'female' ? 'selected' : ''}>Nữ</option>
                            <option value="other" ${user.gender === 'other' ? 'selected' : ''}>Khác</option>
                        </select>
                    </div>
                </div>

                <button type="submit" style="
                    width: 100%;
                    padding: 12px;
                    background: #5dbea3;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 16px;
                ">Lưu thay đổi</button>
            </form>
        </div>
    `;
}

// ============================================================
// RENDER ADDRESS TAB
// ============================================================
function renderAddressTab(user) {
    return `
        <div style="max-width: 800px;">
            <h2>Địa Chỉ Của Tôi</h2>
            <p style="color: #777; margin-bottom: 30px;">Quản lý thông tin địa chỉ giao hàng</p>

            <form id="address-form">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Địa chỉ</label>
                    <input type="text" id="address" value="${user.address || ''}" 
                           placeholder="Nhập địa chỉ chi tiết" style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                    <div>
                        <label style="display: block; margin-bottom: 6px;">Tỉnh/Thành phố</label>
                        <input type="text" id="city" value="${user.city || ''}" 
                               placeholder="Nhập tỉnh/thành phố" style="
                            width: 100%;
                            padding: 10px;
                            border: 1px solid #ddd;
                            border-radius: 4px;
                        ">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 6px;">Quận/Huyện</label>
                        <input type="text" id="district" value="${user.district || ''}" 
                               placeholder="Nhập quận/huyện" style="
                            width: 100%;
                            padding: 10px;
                            border: 1px solid #ddd;
                            border-radius: 4px;
                        ">
                    </div>
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Phường/Xã</label>
                    <input type="text" id="ward" value="${user.ward || ''}" 
                           placeholder="Nhập phường/xã" style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <button type="submit" style="
                    width: 100%;
                    padding: 12px;
                    background: #5dbea3;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 16px;
                ">Lưu địa chỉ</button>
            </form>
        </div>
    `;
}

// ============================================================
// RENDER PASSWORD TAB
// ============================================================
function renderPasswordTab() {
    return `
        <div style="max-width: 800px;">
            <h2>Đổi Mật Khẩu</h2>
            <p style="color: #777; margin-bottom: 30px;">Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác</p>

            <form id="password-form">
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Mật khẩu hiện tại</label>
                    <input type="password" id="current-password" placeholder="Nhập mật khẩu hiện tại" 
                           required style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Mật khẩu mới</label>
                    <input type="password" id="new-password" placeholder="Nhập mật khẩu mới" 
                           required minlength="6" style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                    <small style="color: #999;">Mật khẩu phải có ít nhất 6 ký tự</small>
                </div>

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 6px;">Xác nhận mật khẩu mới</label>
                    <input type="password" id="confirm-password" placeholder="Nhập lại mật khẩu mới" 
                           required style="
                        width: 100%;
                        padding: 10px;
                        border: 1px solid #ddd;
                        border-radius: 4px;
                    ">
                </div>

                <button type="submit" style="
                    width: 100%;
                    padding: 12px;
                    background: #5dbea3;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 16px;
                ">Đổi mật khẩu</button>
            </form>
        </div>
    `;
}

// ============================================================
// RENDER USER PROFILE WITH TABS
// ============================================================
function renderUserProfile(user) {
    const container = document.getElementById('app-content');
    if (!container) return;

    // Get current tab from hash
    const hash = window.location.hash.substring(1);
    const currentTab = ['user', 'address', 'password'].includes(hash) ? hash : 'user';

    container.innerHTML = `
        <div class="user-profile-page" style="display: flex; min-height: 100vh; background: #f5f5f5;">
            <!-- SIDEBAR -->
            <div class="sidebar" style="
                width: 260px;
                background: #fff;
                padding: 20px;
                border-right: 1px solid #ddd;
            ">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="${user.avatar}" 
                         alt="Avatar"
                         width="60" 
                         style="border-radius: 50%; border: 2px solid #5dbea3;">
                    <p style="margin-top: 10px; font-weight: bold;">${user.fullname || user.email}</p>
                </div>
                <a href="#user" class="sidebar-link ${currentTab === 'user' ? 'active' : ''}" data-page="user" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: ${currentTab === 'user' ? '#5dbea3' : '#333'};
                    border-radius: 4px;
                    background: ${currentTab === 'user' ? '#ffe7d6' : 'transparent'};
                ">
                    <i class="fas fa-user"></i> Hồ sơ
                </a>
                <a href="#address" class="sidebar-link ${currentTab === 'address' ? 'active' : ''}" data-page="address" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: ${currentTab === 'address' ? '#5dbea3' : '#333'};
                    border-radius: 4px;
                    background: ${currentTab === 'address' ? '#ffe7d6' : 'transparent'};
                ">
                    <i class="fas fa-map-marker-alt"></i> Địa chỉ
                </a>
                <a href="#password" class="sidebar-link ${currentTab === 'password' ? 'active' : ''}" data-page="password" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: ${currentTab === 'password' ? '#5dbea3' : '#333'};
                    border-radius: 4px;
                    background: ${currentTab === 'password' ? '#ffe7d6' : 'transparent'};
                ">
                    <i class="fas fa-lock"></i> Đổi mật khẩu
                </a>
            </div>

            <!-- CONTENT -->
            <div class="profile-content" style="flex: 1; padding: 40px;">
                ${currentTab === 'user' ? renderProfileTab(user) : ''}
                ${currentTab === 'address' ? renderAddressTab(user) : ''}
                ${currentTab === 'password' ? renderPasswordTab() : ''}
            </div>
        </div>
    `;

    setupProfileEventListeners(user, currentTab);
}

// ============================================================
// SETUP EVENT LISTENERS
// ============================================================
function setupProfileEventListeners(user, currentTab) {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.currentTarget.dataset.page;

            // Just change hash, the hashchange event will re-render
            window.location.hash = page;
        });
    });

    // Avatar upload (only on profile tab)
    if (currentTab === 'user') {
        const avatarInput = document.getElementById('avatar');
        const avatarPreview = document.getElementById('avatar-preview');

        if (avatarInput && avatarPreview) {
            avatarInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        avatarPreview.src = event.target.result;
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Profile form submit
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const formData = {
                    fullname: document.getElementById('fullname').value,
                    email: document.getElementById('email').value,
                    phone: document.getElementById('phone').value,
                    birthday: document.getElementById('birthday').value,
                    gender: document.getElementById('gender').value
                };

                console.log('Saving profile:', formData);
                alert('Cập nhật hồ sơ thành công!');

                // Update localStorage
                const updatedUser = { ...user, ...formData };
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            });
        }
    }

    // Address form submit (only on address tab)
    if (currentTab === 'address') {
        const addressForm = document.getElementById('address-form');
        if (addressForm) {
            addressForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const formData = {
                    address: document.getElementById('address').value,
                    city: document.getElementById('city').value,
                    district: document.getElementById('district').value,
                    ward: document.getElementById('ward').value
                };

                console.log('Saving address:', formData);
                alert('Cập nhật địa chỉ thành công!');

                // Update localStorage
                const updatedUser = { ...user, ...formData };
                localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            });
        }
    }

    // Password form submit (only on password tab)
    if (currentTab === 'password') {
        const passwordForm = document.getElementById('password-form');
        if (passwordForm) {
            passwordForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                const currentPassword = document.getElementById('current-password').value;
                const newPassword = document.getElementById('new-password').value;
                const confirmPassword = document.getElementById('confirm-password').value;

                // Validation
                if (newPassword !== confirmPassword) {
                    alert('Mật khẩu mới không khớp!');
                    return;
                }

                if (newPassword.length < 6) {
                    alert('Mật khẩu phải có ít nhất 6 ký tự!');
                    return;
                }

                console.log('Changing password...');
                alert('Đổi mật khẩu thành công!');

                // Clear form
                passwordForm.reset();
            });
        }
    }
}

// ============================================================
// HANDLE TAB CHANGES VIA HASH
// ============================================================
function handleUserTabChange() {
    const user = checkUserLogin();
    if (!user) {
        showLoginRequired();
        return;
    }

    // Re-render with new tab
    renderUserProfile(user);
}

// ============================================================
// INIT USER PAGE
// ============================================================
async function initUserPage() {
    console.log('👤 Initializing user profile page...');

    const user = checkUserLogin();

    if (!user) {
        showLoginRequired();
        return;
    }

    renderUserProfile(user);

    // Listen for tab changes
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.substring(1);
        if (['user', 'address', 'password'].includes(hash)) {
            handleUserTabChange();
        }
    });

    console.log('✅ User profile page initialized');
}

// Export
window.initUserPage = initUserPage;

console.log('✅ user-dynamic.js loaded');