/**
 * ============================================================
 * WARRANTY PAGE - Tra cứu và kích hoạt bảo hành
 * ============================================================
 */

console.log('🛡️ warranty-dynamic.js loading...');

const API_TINH = "https://provinces.open-api.vn/api/?depth=3";
let dsTinh = [];

// ============================================================
// LOAD PROVINCE DATA
// ============================================================
async function loadProvinceData() {
    try {
        const response = await fetch(API_TINH);
        dsTinh = await response.json();
        console.log('✅ Loaded provinces:', dsTinh.length);
        return true;
    } catch (error) {
        console.error('❌ Error loading provinces:', error);
        return false;
    }
}

// ============================================================
// RENDER WARRANTY PAGE
// ============================================================
function renderWarrantyPage() {
    const container = document.getElementById('app-content');
    if (!container) return;

    container.innerHTML = `
        <div class="warranty-page" style="padding: 40px 20px; max-width: 1200px; margin: 0 auto;">
            <!-- TRA CỨU SECTION -->
            <div class="tracuu" style="text-align: center; margin-bottom: 60px;">
                <h1 style="color: #5dbea3; font-size: 35px; margin-bottom: 20px;">
                    TRA CỨU THÔNG TIN BẢO HÀNH
                </h1>
                <p style="font-size: 18px; color: #666; margin-bottom: 10px;">
                    Quý khách vui lòng điền đầy đủ thông tin vào form dưới đây.
                </p>
                <p style="font-size: 18px; color: #666; margin-bottom: 30px;">
                    Hệ thống sẽ cung cấp cho bạn thông tin bảo hành của sản phẩm.
                </p>
                
                <div style="margin: 30px 0;">
                    <img src="/Access/Images/warranty-image.png" 
                         style="max-width: 300px; border-radius: 8px;"
                         onerror="this.style.display='none'">
                    <p style="margin-top: 10px; font-size: 16px; color: #666;">
                        TEM BẢO HÀNH ĐƯỢC DÁN TRÊN THÂN XE
                    </p>
                </div>

                <form id="form-tracuu" style="
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 15px;
                    margin: 30px 0;
                ">
                    <input type="text" 
                           id="txtimei" 
                           placeholder="Nhập số serial hoặc SĐT khách hàng" 
                           style="
                               width: 600px;
                               height: 45px;
                               padding: 0 15px;
                               font-size: 16px;
                               border: 1px solid #ddd;
                               border-radius: 6px;
                           ">
                    
                    <label for="qr-file" style="
                        width: 50px;
                        height: 50px;
                        border: 1px solid #ccc;
                        border-radius: 5px;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        cursor: pointer;
                        background: #f8f8f8;
                    ">
                        <i class="fas fa-qrcode" style="font-size: 24px; color: #333;"></i>
                    </label>
                    <input type="file" id="qr-file" accept="image/*" style="display: none;">
                </form>

                <p style="font-size: 16px; color: #666; margin-bottom: 20px;">
                    <strong>Ghi chú:</strong> Với các dòng xe xuất trước thời điểm triển khai Bảo hành điện tử,<br>
                    Số khung được sử dụng thay thế cho số serial
                </p>

                <button id="btn-tracuu" style="
                    background: #5dbea3;
                    color: white;
                    border: none;
                    padding: 14px 50px;
                    font-size: 18px;
                    border-radius: 6px;
                    cursor: pointer;
                    transition: opacity 0.3s;
                ">TRA CỨU</button>
            </div>

            <hr style="border: none; border-top: 2px solid #e0e0e0; margin: 60px 0;">

            <!-- KÍCH HOẠT SECTION -->
            <div class="kichhoat" style="margin-bottom: 60px;">
                <h1 style="color: #5dbea3; font-size: 35px; text-align: center; margin-bottom: 20px;">
                    KÍCH HOẠT BẢO HÀNH
                </h1>
                <p style="font-size: 18px; color: #666; text-align: center; margin-bottom: 10px;">
                    Quý khách vui lòng điền đầy đủ thông tin vào form dưới đây.
                </p>
                <p style="font-size: 18px; color: #666; text-align: center; margin-bottom: 40px;">
                    Hệ thống sẽ cung cấp cho bạn thông tin bảo hành của sản phẩm.
                </p>

                <div id="activated-form" style="max-width: 900px; margin: 0 auto;">
                    <h3 style="color: #5dbea3; font-size: 22px; margin-bottom: 25px;">
                        Thông tin Khách hàng
                    </h3>

                    <form id="warranty-activation-form">
                        <div style="display: grid; grid-template-columns: 200px 1fr; gap: 20px; margin-bottom: 20px; align-items: center;">
                            <label>Tên khách hàng (<span style="color: red;">*</span>):</label>
                            <input type="text" id="txthotendangky" placeholder="Họ và Tên" style="
                                padding: 12px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <div style="display: grid; grid-template-columns: 200px 1fr; gap: 20px; margin-bottom: 20px; align-items: center;">
                            <label>Ngày sinh:</label>
                            <input type="date" id="txtngaysinhdangky" style="
                                padding: 12px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                            <div style="display: grid; grid-template-columns: 200px 1fr; gap: 10px; align-items: center;">
                                <label>ĐT liên hệ (<span style="color: red;">*</span>):</label>
                                <input type="text" id="txtsdtkhachhangdangky" placeholder="Số điện thoại" style="
                                    padding: 12px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    font-size: 16px;
                                ">
                            </div>
                            <div style="display: grid; grid-template-columns: 80px 1fr; gap: 10px; align-items: center;">
                                <label>Email:</label>
                                <input type="email" id="txtemaildangky" placeholder="Hòm thư điện tử" style="
                                    padding: 12px;
                                    border: 1px solid #ddd;
                                    border-radius: 4px;
                                    font-size: 16px;
                                ">
                            </div>
                        </div>

                        <div style="display: grid; grid-template-columns: 200px 1fr; gap: 20px; margin-bottom: 20px; align-items: center;">
                            <label>Địa chỉ (<span style="color: red;">*</span>):</label>
                            <input type="text" id="txtdiachikhachhangdangky" placeholder="Số nhà, Đường phố, Tổ, Thôn, Xóm,..." style="
                                padding: 12px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <div style="display: grid; grid-template-columns: 200px 1fr; gap: 20px; margin-bottom: 30px; align-items: center;">
                            <label>&nbsp;</label>
                            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px;">
                                <select id="province-kh" style="padding: 12px; border: 1px solid #ddd; border-radius: 4px;">
                                    <option value="">Chọn tỉnh thành</option>
                                </select>
                                <select id="district-kh" style="padding: 12px; border: 1px solid #ddd; border-radius: 4px;">
                                    <option value="">Chọn quận huyện</option>
                                </select>
                                <select id="ward-kh" style="padding: 12px; border: 1px solid #ddd; border-radius: 4px;">
                                    <option value="">Chọn xã phường</option>
                                </select>
                            </div>
                        </div>

                        <h3 style="color: #5dbea3; font-size: 22px; margin-bottom: 25px; margin-top: 40px;">
                            Thông tin Kích hoạt bảo hành
                        </h3>

                        <div style="display: grid; grid-template-columns: 200px 1fr; gap: 20px; margin-bottom: 20px; align-items: center;">
                            <label>Số serial (<span style="color: red;">*</span>):</label>
                            <input type="text" id="txtimeidangky" placeholder="Nhập số serial sản phẩm" style="
                                padding: 12px;
                                border: 1px solid #ddd;
                                border-radius: 4px;
                                font-size: 16px;
                            ">
                        </div>

                        <div style="background: #f8f9fa; padding: 20px; border-radius: 6px; margin-bottom: 20px; font-size: 16px; line-height: 1.8;">
                            <p><strong>Ghi chú 1:</strong></p>
                            <p>• Số serial được in dưới phần phủ cào trên TEM BẢO HÀNH xe</p>
                            <p>• Cào nhẹ lớp phủ bạc trên mặt tem để hiển thị.</p>
                            <br>
                            <p><strong>Ghi chú 2:</strong></p>
                            <p>• Với các dòng xe xuất trước thời điểm triển khai Bảo hành điện tử,</p>
                            <p>• Số khung được sử dụng thay thế cho số serial</p>
                        </div>

                        <p style="color: red; margin-bottom: 20px;">
                            Lưu ý: Dòng có dấu (*) là nội dung bắt buộc phải điền
                        </p>

                        <div style="text-align: center;">
                            <button type="submit" style="
                                background: #5dbea3;
                                color: white;
                                border: none;
                                padding: 14px 50px;
                                font-size: 18px;
                                border-radius: 6px;
                                cursor: pointer;
                            ">KÍCH HOẠT</button>
                        </div>
                    </form>
                </div>
            </div>

            <hr style="border: none; border-top: 2px solid #e0e0e0; margin: 60px 0;">

            <!-- HƯỚNG DẪN -->
            <div style="text-align: center; margin-bottom: 40px;">
                <h2 style="margin-bottom: 40px;">HƯỚNG DẪN KÍCH HOẠT BẢO HÀNH</h2>
                <div style="display: flex; justify-content: center; gap: 60px; flex-wrap: wrap;">
                    <div style="width: 300px;">
                        <h3 style="font-size: 18px; margin-bottom: 15px;">Cách 1:</h3>
                        <p style="color: #666; margin-bottom: 20px;">
                            Kích hoạt bảo hành bằng camera trên điện thoại
                        </p>
                        <div style="
                            width: 100%;
                            height: 200px;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            border-radius: 12px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-size: 48px;
                        ">
                            <i class="fas fa-mobile-alt"></i>
                        </div>
                    </div>
                    <div style="width: 300px;">
                        <h3 style="font-size: 18px; margin-bottom: 15px;">Cách 2:</h3>
                        <p style="color: #666; margin-bottom: 20px;">
                            Kích hoạt tính năng quét mã QR trên website
                        </p>
                        <div style="
                            width: 100%;
                            height: 200px;
                            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                            border-radius: 12px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-size: 48px;
                        ">
                            <i class="fas fa-qrcode"></i>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    setupWarrantyEventListeners();
}

// ============================================================
// SETUP EVENT LISTENERS
// ============================================================
function setupWarrantyEventListeners() {
    // Tra cứu button
    document.getElementById('btn-tracuu')?.addEventListener('click', handleTraCuu);

    // QR file upload
    document.getElementById('qr-file')?.addEventListener('change', handleQRUpload);

    // Kích hoạt form
    document.getElementById('warranty-activation-form')?.addEventListener('submit', handleKichHoat);

    // Load provinces
    loadTinhThanhPho();
}

// ============================================================
// TRA CỨU HANDLER
// ============================================================
function handleTraCuu(e) {
    e.preventDefault();

    const serial = document.getElementById('txtimei').value.trim();

    if (!serial) {
        alert('Vui lòng nhập số serial hoặc SĐT khách hàng!');
        return;
    }

    // Demo data
    const demoResult = {
        serial: serial,
        tensp: "Xe điện Model X",
        ngaykichhoat: "12/05/2024",
        thoihan: "12 tháng",
        trangthai: "Còn hiệu lực"
    };

    alert(
        "KẾT QUẢ TRA CỨU:\n\n" +
        "Số Serial: " + demoResult.serial + "\n" +
        "Tên SP: " + demoResult.tensp + "\n" +
        "Ngày kích hoạt: " + demoResult.ngaykichhoat + "\n" +
        "Thời hạn BH: " + demoResult.thoihan + "\n" +
        "Trạng thái: " + demoResult.trangthai
    );
}

// ============================================================
// QR UPLOAD HANDLER
// ============================================================
function handleQRUpload(e) {
    const file = e.target.files[0];
    if (file) {
        alert("Đã chọn ảnh QR: " + file.name);
        document.getElementById('txtimei').value = "SERIAL-DEMO-12345";
    }
}

// ============================================================
// KÍCH HOẠT HANDLER
// ============================================================
function handleKichHoat(e) {
    e.preventDefault();

    const hoten = document.getElementById('txthotendangky').value.trim();
    const sdt = document.getElementById('txtsdtkhachhangdangky').value.trim();
    const diachi = document.getElementById('txtdiachikhachhangdangky').value.trim();
    const serial = document.getElementById('txtimeidangky').value.trim();

    if (!hoten || !sdt || !diachi || !serial) {
        alert('Vui lòng nhập đầy đủ các trường bắt buộc (*)');
        return;
    }

    const data = { hoten, sdt, diachi, serial };
    console.log("Dữ liệu kích hoạt:", data);

    alert("Kích hoạt thành công!\nCảm ơn bạn đã đăng ký bảo hành.");

    // Clear form
    e.target.reset();
}

// ============================================================
// PROVINCE HANDLERS
// ============================================================
function loadTinhThanhPho() {
    const selectTinh = document.getElementById('province-kh');
    if (!selectTinh || dsTinh.length === 0) return;

    selectTinh.innerHTML = '<option value="">Chọn tỉnh thành</option>';
    dsTinh.forEach(t => {
        selectTinh.innerHTML += `<option value="${t.code}">${t.name}</option>`;
    });

    selectTinh.onchange = loadQuanHuyen;
}

function loadQuanHuyen() {
    const codeTinh = this.value;
    const districtSelect = document.getElementById('district-kh');
    const wardSelect = document.getElementById('ward-kh');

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
    const wardSelect = document.getElementById('ward-kh');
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
// INIT WARRANTY PAGE
// ============================================================
async function initWarrantyPage() {
    console.log('🛡️ Initializing warranty page...');

    await loadProvinceData();
    renderWarrantyPage();

    console.log('✅ Warranty page initialized');
}

// Export
window.initWarrantyPage = initWarrantyPage;

console.log('✅ warranty-dynamic.js loaded');