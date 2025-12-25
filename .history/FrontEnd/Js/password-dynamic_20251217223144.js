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
                Vui lòng đăng nhập để đổi mật khẩu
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
                    <img src="${user.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}" 
                        alt="Avatar"
                        width="60" 
                        style="border-radius: 50%; border: 2px solid #5dbea3;"
                        onerror="this.src='https://cdn-icons-png.flaticon.com/512/149/149071.png'">
                    <p style="margin-top: 10px; font-weight: bold;">${user.fullname || user.email}</p>
                </div>

                <a href="#user" class="sidebar-link" style="display:block;padding:12px;margin-bottom:8px;text-decoration:none;color:#333;border-radius:4px;">
                    <i class="fas fa-user"></i> Hồ sơ
                </a>

                <a href="#address" class="sidebar-link" style="display:block;padding:12px;margin-bottom:8px;text-decoration:none;color:#333;border-radius:4px;">
                    <i class="fas fa-map-marker-alt"></i> Địa chỉ
                </a>

                <a href="#password" class="sidebar-link active" style="display:block;padding:12px;margin-bottom:8px;text-decoration:none;color:#5dbea3;background:#ffe7d6;border-radius:4px;">
                    <i class="fas fa-lock"></i> Đổi mật khẩu
                </a>
            </div>

            <!-- CONTENT -->
            <div class="password-content" style="flex:1;padding:40px;">
                <h2 style="margin-bottom:30px;">Đổi Mật Khẩu</h2>

                <div style="max-width:600px;background:white;padding:40px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.1);">

                    <div style="margin-bottom:30px;padding:15px;background:#fff3cd;border-left:4px solid #ffc107;border-radius:4px;">
                        <small style="color:#856404;line-height:1.6;">
                            <i class="fas fa-info-circle"></i>
                            Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác. Sau khi đổi mật khẩu, bạn sẽ cần đăng nhập lại.
                        </small>
                    </div>

                    <form id="password-form">

                        <div style="margin-bottom:25px;">
                            <label style="display:block;margin-bottom:8px;font-weight:500;color:#333;">
                                Mật khẩu hiện tại <span style="color:red">*</span>
                            </label>
                            <div style="position:relative;">
                                <input type="password" id="current-password" placeholder="Nhập mật khẩu hiện tại" required 
                                    style="width:100%;padding:12px;padding-right:45px;border:1px solid #ddd;border-radius:4px;font-size:16px;">
                                <i class="fas fa-eye toggle-password" data-target="current-password"
                                    style="position:absolute;right:15px;top:50%;transform:translateY(-50%);cursor:pointer;color:#999;"></i>
                            </div>
                        </div>

                        <div style="margin-bottom:25px;">
                            <label style="display:block;margin-bottom:8px;font-weight:500;color:#333;">
                                Mật khẩu mới <span style="color:red">*</span>
                            </label>
                            <div style="position:relative;">
                                <input type="password" id="new-password" placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                                    required minlength="6"
                                    style="width:100%;padding:12px;padding-right:45px;border:1px solid #ddd;border-radius:4px;font-size:16px;">
                                <i class="fas fa-eye toggle-password" data-target="new-password"
                                    style="position:absolute;right:15px;top:50%;transform:translateY(-50%);cursor:pointer;color:#999;"></i>
                            </div>

                            <!-- Strength Indicator -->
                            <div id="password-strength" style="display:none;margin-top:10px;">
                                <div style="display:flex;gap:5px;margin-bottom:5px;">
                                    <div class="strength-bar" style="flex:1;height:4px;background:#ddd;border-radius:2px;"></div>
                                    <div class="strength-bar" style="flex:1;height:4px;background:#ddd;border-radius:2px;"></div>
                                    <div class="strength-bar" style="flex:1;height:4px;background:#ddd;border-radius:2px;"></div>
                                    <div class="strength-bar" style="flex:1;height:4px;background:#ddd;border-radius:2px;"></div>
                                </div>
                                <small id="strength-text" style="color:#999;font-size:13px;"></small>
                            </div>
                        </div>

                        <div style="margin-bottom:30px;">
                            <label style="display:block;margin-bottom:8px;font-weight:500;color:#333;">
                                Xác nhận mật khẩu mới <span style="color:red">*</span>
                            </label>
                            <div style="position:relative;">
                                <input type="password" id="confirm-password" placeholder="Nhập lại mật khẩu mới" required
                                    style="width:100%;padding:12px;padding-right:45px;border:1px solid #ddd;border-radius:4px;font-size:16px;">
                                <i class="fas fa-eye toggle-password" data-target="confirm-password"
                                    style="position:absolute;right:15px;top:50%;transform:translateY(-50%);cursor:pointer;color:#999;"></i>
                            </div>
                        </div>

                        <button type="submit"
                            style="width:100%;padding:14px;background:#5dbea3;color:white;
                            border:none;border-radius:6px;cursor:pointer;font-size:16px;">
                            <i class="fas fa-lock"></i> Đổi mật khẩu
                        </button>

                    </form>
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

    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(icon => {
        icon.addEventListener('click', function () {
            const input = document.getElementById(this.dataset.target);
            input.type = input.type === "password" ? "text" : "password";
            this.classList.toggle('fa-eye-slash');
            this.classList.toggle('fa-eye');
        });
    });

    // Strength Checker
    const newPasswordInput = document.getElementById('new-password');
    if (newPasswordInput) {
        newPasswordInput.addEventListener('input', checkPasswordStrength);
    }

    // Form Submit
    const form = document.getElementById('password-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await changePassword(user);
        });
    }
}

// ============================================================
// PASSWORD STRENGTH CHECKER
// ============================================================
function checkPasswordStrength() {
    const password = this.value;
    const strengthDiv = document.getElementById('password-strength');
    const strengthBars = document.querySelectorAll('.strength-bar');
    const strengthText = document.getElementById('strength-text');

    if (!password) {
        strengthDiv.style.display = "none";
        return;
    }

    strengthDiv.style.display = "block";

    let strength = 0;

    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    strength = Math.min(strength, 4);

    strengthBars.forEach((bar, index) => {
        bar.style.background = index < strength ? "#4caf50" : "#ddd";
    });

    const labels = ["Rất yếu", "Yếu", "Trung bình", "Mạnh", "Rất mạnh"];
    const colors = ["#f00", "#f00", "#ffa000", "#ffeb3b", "#4caf50"];

    strengthText.textContent = "Độ mạnh: " + labels[strength];
    strengthText.style.color = colors[strength];
}

// ============================================================
// CHANGE PASSWORD — API THẬT
// ============================================================
async function changePassword(user) {
    const currentPassword = document.getElementById('current-password').value.trim();
    const newPassword = document.getElementById('new-password').value.trim();
    const confirmPassword = document.getElementById('confirm-password').value.trim();

    if (!currentPassword) return alert('Vui lòng nhập mật khẩu hiện tại!');
    if (!newPassword) return alert('Vui lòng nhập mật khẩu mới!');
    if (newPassword.length < 6) return alert('Mật khẩu mới phải ít nhất 6 ký tự!');
    if (newPassword !== confirmPassword) return alert('Mật khẩu mới không khớp!');
    if (newPassword === currentPassword) return alert('Mật khẩu mới phải khác mật khẩu hiện tại!');

    try {
        const response = await fetch(`${API_BASE_URL}/users/change-password`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${localStorage.getItem("accessToken")}`
            },
            body: JSON.stringify({
                currentPassword,
                newPassword
            })
        });

        const result = await response.json();

        if (!response.ok) {
            return alert(`❌ ${result.message}`);
        }

        alert("✅ Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");

        localStorage.removeItem("currentUser");
        localStorage.removeItem("accessToken");
        window.location.reload();

    } catch (error) {
        console.error(error);
        alert("❌ Lỗi hệ thống, thử lại sau!");
    }
}

// ============================================================
// INIT PAGE
// ============================================================
async function initPasswordPage() {
    const user = checkUserLogin();

    if (!user) {
        showLoginRequired();
        return;
    }

    renderPasswordPage(user);
}

window.initPasswordPage = initPasswordPage;

console.log("✅ password-dynamic.js loaded");
