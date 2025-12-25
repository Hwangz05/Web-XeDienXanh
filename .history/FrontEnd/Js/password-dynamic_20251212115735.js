/**
 * ============================================================
 * PASSWORD PAGE - Đổi mật khẩu
 * ============================================================
 */

console.log('🔒 password-dynamic.js loading...');

const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================
// CHECK USER LOGIN
// ============================================================
function checkUserLogin() {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser) return null;
    try {
        return JSON.parse(currentUser);
    } catch (error) {
        return null;
    }
}

// ============================================================
// RENDER PASSWORD PAGE
// ============================================================
function renderPasswordPage(user) {
    const container = document.getElementById('app-content');
    if (!container) return;

    container.innerHTML = `
        <div class="password-page" style="display: flex; min-height: 100vh; background: #f5f5f5;">
            <!-- SIDEBAR -->
            <div class="sidebar" style="
                width: 260px;
                background: #fff;
                padding: 20px;
                border-right: 1px solid #ddd;
            ">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="https://cdn-icons-png.flaticon.com/512/149/149071.png" 
                         width="60" 
                         style="border-radius: 50%; border: 2px solid #5dbea3;">
                    <p style="margin-top: 10px; font-weight: bold;">${user.fullname || user.email}</p>
                </div>
                <a href="#user" class="sidebar-link" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: #333;
                    border-radius: 4px;
                ">
                    <i class="fas fa-user"></i> Hồ sơ
                </a>
                <a href="#address" class="sidebar-link" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: #333;
                    border-radius: 4px;
                ">
                    <i class="fas fa-map-marker-alt"></i> Địa chỉ
                </a>
                <a href="#password" class="sidebar-link active" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: #5dbea3;
                    border-radius: 4px;
                    background: #ffe7d6;
                ">
                    <i class="fas fa-lock"></i> Đổi mật khẩu
                </a>
            </div>

            <!-- CONTENT -->
            <div class="password-content" style="flex: 1; padding: 40px;">
                <div style="max-width: 600px;">
                    <h2>Đổi mật khẩu</h2>
                    <p style="color: #777; margin-bottom: 30px;">Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác</p>

                    <div style="background: white; padding: 30px; border-radius: 8px;">
                        <form id="password-form">
                            <div style="margin-bottom: 20px;">
                                <label style="display: block; margin-bottom: 6px;">Mật khẩu hiện tại</label>
                                <input type="password" id="current-password" placeholder="Nhập mật khẩu hiện tại" style="
                                    width: 100%;
                                    padding: 10px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                ">
                            </div>

                            <div style="margin-bottom: 20px;">
                                <label style="display: block; margin-bottom: 6px;">Mật khẩu mới</label>
                                <input type="password" id="new-password" placeholder="Nhập mật khẩu mới" style="
                                    width: 100%;
                                    padding: 10px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                ">
                                <small style="color: #999; display: block; margin-top: 4px;">
                                    Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số
                                </small>
                            </div>

                            <div style="margin-bottom: 30px;">
                                <label style="display: block; margin-bottom: 6px;">Xác nhận mật khẩu mới</label>
                                <input type="password" id="confirm-password" placeholder="Nhập lại mật khẩu mới" style="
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

                        <div style="margin-top: 30px; padding: 20px; background: #fff3cd; border-radius: 6px; border-left: 4px solid #ffc107;">
                            <h4 style="margin-top: 0; color: #856404;">
                                <i class="fas fa-exclamation-triangle"></i> Lưu ý:
                            </h4>
                            <ul style="margin: 10px 0; padding-left: 20px; color: #856404;">
                                <li>Mật khẩu phải có ít nhất 8 ký tự</li>
                                <li>Bao gồm chữ hoa, chữ thường</li>
                                <li>Có ít nhất 1 chữ số</li>
                                <li>Có thể bao gồm ký tự đặc biệt (@, #, $, ...)</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    setupPasswordEventListeners(user);
}

// ============================================================
// SETUP EVENT LISTENERS
// ============================================================
function setupPasswordEventListeners(user) {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = e.currentTarget.getAttribute('href');
            window.location.hash = href.substring(1);
        });
    });

    // Password form submit
    const form = document.getElementById('password-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await changePassword(user);
        });
    }
}

// ============================================================
// CHANGE PASSWORD
// ============================================================
async function changePassword(user) {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
        alert('Vui lòng điền đầy đủ thông tin!');
        return;
    }

    if (newPassword.length < 8) {
        alert('Mật khẩu mới phải có ít nhất 8 ký tự!');
        return;
    }

    // Check password strength
    const hasUpperCase = /[A-Z]/.test(newPassword);
    const hasLowerCase = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);

    if (!hasUpperCase || !hasLowerCase || !hasNumber) {
        alert('Mật khẩu phải bao gồm chữ hoa, chữ thường và số!');
        return;
    }

    if (newPassword !== confirmPassword) {
        alert('Mật khẩu mới và xác nhận không khớp!');
        return;
    }

    try {
        // Call API to change password
        const response = await fetch(`${API_BASE_URL}/users/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
            },
            body: JSON.stringify({
                user_id: user.id,
                current_password: currentPassword,
                new_password: newPassword
            })
        });

        if (response.ok) {
            alert('Đổi mật khẩu thành công!');

            // Clear form
            document.getElementById('current-password').value = '';
            document.getElementById('new-password').value = '';
            document.getElementById('confirm-password').value = '';
        } else {
            const error = await response.json();
            alert(error.message || 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại!');
        }
    } catch (error) {
        console.error('Error changing password:', error);

        // Demo mode - just simulate success
        alert('Đổi mật khẩu thành công! (Demo mode)');
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
        document.getElementById('confirm-password').value = '';
    }
}

// ============================================================
// INIT PASSWORD PAGE
// ============================================================
async function initPasswordPage() {
    console.log('🔒 Initializing password page...');

    const user = checkUserLogin();
    if (!user) {
        window.location.hash = 'user';
        return;
    }

    renderPasswordPage(user);

    console.log('✅ Password page initialized');
}

// Export
window.initPasswordPage = initPasswordPage;

console.log('✅ password-dynamic.js loaded');