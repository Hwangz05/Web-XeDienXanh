/**
 * ============================================================
 * ADDRESS PAGE - Quản lý địa chỉ
 * ============================================================
 */

console.log('📍 address-dynamic.js loading...');

const API_TINH = "https://provinces.open-api.vn/api/?depth=3";
let dsTinh = [];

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
// LOAD PROVINCE DATA
// ============================================================
async function loadProvinceData() {
    try {
        const response = await fetch(API_TINH);
        dsTinh = await response.json();
        console.log('✅ Loaded provinces:', dsTinh.length);
    } catch (error) {
        console.error('❌ Error loading provinces:', error);
    }
}

// ============================================================
// RENDER ADDRESS PAGE
// ============================================================
function renderAddressPage(user) {
    const container = document.getElementById('app-content');
    if (!container) return;

    // Get saved addresses from localStorage
    const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`) || '[]');

    container.innerHTML = `
        <div class="address-page" style="display: flex; min-height: 100vh; background: #f5f5f5;">
            <!-- SIDEBAR -->
            <div class="sidebar" style="
                width: 260px;
                background: #fff;
                padding: 20px;
                border-right: 1px solid #ddd;
            ">
                <div style="text-align: center; margin-bottom: 20px;">
                    <img src="${user.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}" 
                         width="60" 
                         style="border-radius: 50%; border: 2px solid #5dbea3;"
                         onerror="this.src='https://cdn-icons-png.flaticon.com/512/149/149071.png'">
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
                <a href="#address" class="sidebar-link active" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: #5dbea3;
                    border-radius: 4px;
                    background: #ffe7d6;
                ">
                    <i class="fas fa-map-marker-alt"></i> Địa chỉ
                </a>
                <a href="#password" class="sidebar-link" style="
                    display: block;
                    padding: 12px;
                    margin-bottom: 8px;
                    text-decoration: none;
                    color: #333;
                    border-radius: 4px;
                ">
                    <i class="fas fa-lock"></i> Đổi mật khẩu
                </a>
            </div>

            <!-- CONTENT -->
            <div class="address-content" style="flex: 1; padding: 40px;">
                <h2 style="margin-bottom: 30px;">Quản lý địa chỉ</h2>

                <div style="background: white; padding: 30px; border-radius: 8px; margin-bottom: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <h3 style="margin-bottom: 20px; color: #333;">Thêm địa chỉ mới</h3>
                    
                    <form id="address-form">
                        <div style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: 500;">Họ và tên <span style="color: red;">*</span></label>
                            <input type="text" id="fullname" placeholder="Nhập họ tên" style="
                                width: 100%;
                                padding: 10px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <div style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: 500;">Số điện thoại <span style="color: red;">*</span></label>
                            <input type="text" id="phone" placeholder="Nhập SĐT" style="
                                width: 100%;
                                padding: 10px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <div style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: 500;">Tỉnh/Thành - Quận/Huyện - Xã/Phường</label>
                            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px;">
                                <select id="province" style="
                                    padding: 10px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    font-size: 16px;
                                ">
                                    <option value="">Chọn tỉnh thành</option>
                                </select>
                                <select id="district" style="
                                    padding: 10px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    font-size: 16px;
                                ">
                                    <option value="">Chọn quận huyện</option>
                                </select>
                                <select id="ward" style="
                                    padding: 10px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    font-size: 16px;
                                ">
                                    <option value="">Chọn xã phường</option>
                                </select>
                            </div>
                        </div>

                        <div style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 6px; font-weight: 500;">Địa chỉ chi tiết <span style="color: red;">*</span></label>
                            <input type="text" id="detail" placeholder="Số nhà, đường, tổ..." style="
                                width: 100%;
                                padding: 10px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <button type="submit" style="
                            background: #5dbea3;
                            color: white;
                            border: none;
                            padding: 14px 40px;
                            font-size: 16px;
                            border-radius: 6px;
                            cursor: pointer;
                            transition: opacity 0.3s;
                        " onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">
                            <i class="fas fa-save"></i> Lưu địa chỉ
                        </button>
                    </form>
                </div>

                <!-- SAVED ADDRESSES -->
                <div class="saved-addresses">
                    <h3 style="margin-bottom: 20px; color: #333;">Địa chỉ đã lưu (${savedAddresses.length})</h3>
                    <div id="address-list">
                        ${savedAddresses.length === 0 ?
            `<div style="
                                background: white;
                                padding: 60px 20px;
                                text-align: center;
                                border-radius: 8px;
                                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                            ">
                                <i class="fas fa-map-marker-alt" style="font-size: 64px; color: #ddd; margin-bottom: 20px;"></i>
                                <p style="color: #999; font-size: 18px;">Chưa có địa chỉ nào</p>
                                <p style="color: #bbb; font-size: 14px;">Thêm địa chỉ mới ở form bên trên</p>
                            </div>` :
            savedAddresses.map((addr, index) => `
                                <div class="address-box" style="
                                    background: white;
                                    padding: 20px;
                                    border-radius: 8px;
                                    margin-bottom: 15px;
                                    border: 1px solid #e0e0e0;
                                    position: relative;
                                    transition: box-shadow 0.3s;
                                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                                " onmouseover="this.style.boxShadow='0 4px 12px rgba(0,0,0,0.1)'" 
                                   onmouseout="this.style.boxShadow='0 2px 4px rgba(0,0,0,0.05)'">
                                    <div style="display: flex; justify-content: space-between; align-items: start;">
                                        <div style="flex: 1;">
                                            <div style="margin-bottom: 8px;">
                                                <strong style="font-size: 16px; color: #333;">${addr.fullname}</strong>
                                                <span style="color: #999; margin-left: 10px;">|</span>
                                                <span style="color: #666; margin-left: 10px;">${addr.phone}</span>
                                            </div>
                                            <div style="color: #666; margin-bottom: 6px; line-height: 1.6;">
                                                ${addr.detail}
                                            </div>
                                            <div style="color: #999; font-size: 14px;">
                                                ${addr.ward}, ${addr.district}, ${addr.province}
                                            </div>
                                        </div>
                                        <button class="delete-address" data-index="${index}" style="
                                            background: #ff4444;
                                            color: white;
                                            border: none;
                                            padding: 8px 16px;
                                            border-radius: 4px;
                                            cursor: pointer;
                                            transition: opacity 0.3s;
                                            margin-left: 20px;
                                        " onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">
                                            <i class="fas fa-trash"></i> Xóa
                                        </button>
                                    </div>
                                </div>
                            `).join('')
        }
                    </div>
                </div>
            </div>
        </div>
    `;

    setupAddressEventListeners(user);
}

// ============================================================
// SETUP EVENT LISTENERS
// ============================================================
function setupAddressEventListeners(user) {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = e.currentTarget.getAttribute('href');
            window.location.hash = href.substring(1);
        });
    });

    // Load provinces
    loadTinhThanhPho();

    // Form submit
    const form = document.getElementById('address-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            saveAddress(user);
        });
    }

    // Delete buttons
    document.querySelectorAll('.delete-address').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            deleteAddress(user, index);
        });
    });
}

// ============================================================
// PROVINCE/DISTRICT/WARD HANDLERS
// ============================================================
function loadTinhThanhPho() {
    const selectTinh = document.getElementById('province');
    if (!selectTinh || dsTinh.length === 0) return;

    selectTinh.innerHTML = '<option value="">Chọn tỉnh thành</option>';
    dsTinh.forEach(t => {
        selectTinh.innerHTML += `<option value="${t.code}">${t.name}</option>`;
    });

    selectTinh.onchange = loadQuanHuyen;
}

function loadQuanHuyen() {
    const codeTinh = this.value;
    const districtSelect = document.getElementById('district');
    const wardSelect = document.getElementById('ward');

    districtSelect.innerHTML = '<option value="">Chọn quận huyện</option>';
    wardSelect.innerHTML = '<option value="">Chọn xã phường</option>';

    if (!codeTinh) return;

    const tinh = dsTinh.find(t => t.code == codeTinh);
    if (!tinh) return;

    tinh.districts.forEach(h => {
        districtSelect.innerHTML += `<option value="${h.code}">${h.name}</option>`;
    });

    districtSelect.onchange = function () {
        loadXaPhuong(codeTinh, this.value);
    };
}

function loadXaPhuong(codeTinh, codeHuyen) {
    const wardSelect = document.getElementById('ward');
    wardSelect.innerHTML = '<option value="">Chọn xã phường</option>';

    const tinh = dsTinh.find(t => t.code == codeTinh);
    if (!tinh) return;

    const huyen = tinh.districts.find(h => h.code == codeHuyen);
    if (!huyen) return;

    huyen.wards.forEach(x => {
        wardSelect.innerHTML += `<option value="${x.code}">${x.name}</option>`;
    });
}

// ============================================================
// SAVE ADDRESS
// ============================================================
function saveAddress(user) {
    const provinceSelect = document.getElementById('province');
    const districtSelect = document.getElementById('district');
    const wardSelect = document.getElementById('ward');

    const address = {
        fullname: document.getElementById('fullname').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        province: provinceSelect.options[provinceSelect.selectedIndex]?.text || '',
        district: districtSelect.options[districtSelect.selectedIndex]?.text || '',
        ward: wardSelect.options[wardSelect.selectedIndex]?.text || '',
        detail: document.getElementById('detail').value.trim()
    };

    // Validation
    if (!address.fullname) {
        alert('Vui lòng nhập họ tên!');
        document.getElementById('fullname').focus();
        return;
    }

    if (!address.phone) {
        alert('Vui lòng nhập số điện thoại!');
        document.getElementById('phone').focus();
        return;
    }

    // Validate phone number
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    if (!phoneRegex.test(address.phone)) {
        alert('Số điện thoại không hợp lệ!');
        document.getElementById('phone').focus();
        return;
    }

    if (!address.province) {
        alert('Vui lòng chọn tỉnh/thành phố!');
        return;
    }

    if (!address.detail) {
        alert('Vui lòng nhập địa chỉ chi tiết!');
        document.getElementById('detail').focus();
        return;
    }

    // Save to localStorage
    const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`) || '[]');
    savedAddresses.push({
        ...address,
        createdAt: new Date().toISOString()
    });
    localStorage.setItem(`addresses_${user.id}`, JSON.stringify(savedAddresses));

    alert('✅ Lưu địa chỉ thành công!');

    // Reload page
    initAddressPage();
}

// ============================================================
// DELETE ADDRESS
// ============================================================
function deleteAddress(user, index) {
    if (!confirm('Bạn có chắc muốn xóa địa chỉ này?')) return;

    const savedAddresses = JSON.parse(localStorage.getItem(`addresses_${user.id}`) || '[]');
    savedAddresses.splice(index, 1);
    localStorage.setItem(`addresses_${user.id}`, JSON.stringify(savedAddresses));

    alert('✅ Đã xóa địa chỉ!');
    initAddressPage();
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
                Vui lòng đăng nhập để quản lý địa chỉ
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
// INIT ADDRESS PAGE
// ============================================================
async function initAddressPage() {
    console.log('📍 Initializing address page...');

    const user = checkUserLogin();
    if (!user) {
        showLoginRequired();
        return;
    }

    await loadProvinceData();
    renderAddressPage(user);

    console.log('✅ Address page initialized');
}

// Export
window.initAddressPage = initAddressPage;

console.log('✅ address-dynamic.js loaded');