/**
 * CHECKOUT PAGE - Trang thanh toán (CHỈ SẢN PHẨM ĐÃ CHỌN)
 */

console.log('💳 checkout-dynamic.js loading...');

const API_BASE_URL = 'http://localhost:3000/api';
const SHIPPING_FEE = 30000;

// KIỂM TRA USER ĐĂNG NHẬP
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
        return null;
    }
}

// FORMAT PRICE
function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
}

// FETCH CART ITEMS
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

// 🔥 LỌC CHỈ LẤY SẢN PHẨM ĐÃ CHỌN
function getSelectedCartItems(allCartItems) {
    // Lấy danh sách cart_id đã chọn từ sessionStorage
    const selectedCartIdsJson = sessionStorage.getItem('selectedCartItems');

    if (!selectedCartIdsJson) {
        console.warn('⚠️ No selected items found in sessionStorage');
        return [];
    }

    try {
        const selectedCartIds = JSON.parse(selectedCartIdsJson);
        console.log('📋 Selected cart IDs:', selectedCartIds);

        // Lọc chỉ lấy các sản phẩm có cart_id nằm trong danh sách đã chọn
        const selectedItems = allCartItems.filter(item =>
            selectedCartIds.includes(item.cart_id)
        );

        console.log(`✅ Filtered ${selectedItems.length} selected items from ${allCartItems.length} total items`);
        return selectedItems;

    } catch (error) {
        console.error('❌ Error parsing selected items:', error);
        return [];
    }
}

// RENDER ORDER ITEMS
function renderOrderItems(cartItems) {
    const orderItemsContainer = document.getElementById('orderItems');

    if (!orderItemsContainer) {
        console.error('❌ Order items container not found');
        return 0;
    }

    if (cartItems.length === 0) {
        orderItemsContainer.innerHTML = `
            <div style="text-align: center; padding: 20px; color: #666;">
                <i class="fas fa-shopping-cart" style="font-size: 32px; margin-bottom: 12px; opacity: 0.5;"></i>
                <p>Chưa có sản phẩm nào được chọn</p>
            </div>
        `;
        return 0;
    }

    let subtotal = 0;
    let html = '';

    cartItems.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        html += `
            <div class="order-item">
                <img src="${item.image_url || '/Access/Images/no-image.png'}" 
                     alt="${item.name}"
                     class="order-item-image"
                     onerror="this.src='/Access/Images/no-image.png'">
                
                <div class="order-item-info">
                    <div class="order-item-name">${item.name}</div>
                    <div class="order-item-quantity">Số lượng: ${item.quantity}</div>
                </div>
                
                <div class="order-item-price">${formatPrice(itemTotal)}</div>
            </div>
        `;
    });

    orderItemsContainer.innerHTML = html;

    // Update summary
    document.getElementById('subtotal').textContent = formatPrice(subtotal);
    const total = subtotal + SHIPPING_FEE;
    document.getElementById('total').textContent = formatPrice(total);

    return subtotal;
}

// LOAD USER INFO
function loadUserInfo(user) {
    console.log('🔍 Loading user info...');

    // Fill user information if available
    if (user.name) {
        document.getElementById('fullname').value = user.name;
    }

    if (user.email) {
        document.getElementById('email').value = user.email;
    }

    if (user.phone) {
        document.getElementById('phone').value = user.phone;
    }
}

// SETUP PROVINCE/DISTRICT/WARD
function setupAddressSelects() {
    const provinceSelect = document.getElementById('province');
    const districtSelect = document.getElementById('district');
    const wardSelect = document.getElementById('ward');

    // Sample data for districts (you can expand this)
    const districts = {
        "Hà Nội": [
            "Ba Đình", "Hoàn Kiếm", "Đống Đa", "Cầu Giấy", "Thanh Xuân",
            "Hai Bà Trưng", "Hoàng Mai", "Long Biên", "Tây Hồ",
            "Nam Từ Liêm", "Bắc Từ Liêm", "Hà Đông",
            "Sóc Sơn", "Đông Anh", "Gia Lâm",
            "Thanh Trì", "Hoài Đức", "Đan Phượng",
            "Thanh Oai", "Thường Tín", "Phú Xuyên",
            "Mỹ Đức", "Ứng Hòa", "Phúc Thọ"
        ],

        "TP. Hồ Chí Minh": [
            "Quận 1", "Quận 3", "Quận 4", "Quận 5", "Quận 6",
            "Quận 7", "Quận 8", "Quận 10", "Quận 11", "Quận 12",
            "Bình Thạnh", "Phú Nhuận", "Gò Vấp", "Tân Bình",
            "Tân Phú", "Bình Tân",
            "Thủ Đức",
            "Bình Chánh", "Củ Chi", "Hóc Môn", "Nhà Bè", "Cần Giờ"
        ],

        "Đà Nẵng": [
            "Hải Châu", "Thanh Khê", "Liên Chiểu",
            "Sơn Trà", "Ngũ Hành Sơn", "Cẩm Lệ",
            "Hòa Vang"
        ],

        "Hải Phòng": [
            "Hồng Bàng", "Lê Chân", "Ngô Quyền", "Hải An",
            "Kiến An", "Đồ Sơn", "Dương Kinh",
            "Thủy Nguyên", "An Dương", "An Lão", "Vĩnh Bảo"
        ],

        "Cần Thơ": [
            "Ninh Kiều", "Cái Răng", "Bình Thủy",
            "Ô Môn", "Thốt Nốt", "Phong Điền", "Cờ Đỏ"
        ],

        "Bình Dương": [
            "TP Thủ Dầu Một", "Thuận An", "Dĩ An",
            "Bến Cát", "Tân Uyên", "Phú Giáo",
            "Dầu Tiếng", "Bàu Bàng", "Bắc Tân Uyên"
        ],

        "Đồng Nai": [
            "Biên Hòa", "Long Khánh", "Long Thành",
            "Nhơn Trạch", "Trảng Bom", "Vĩnh Cửu",
            "Xuân Lộc", "Thống Nhất", "Tân Phú", "Định Quán"
        ],

        "Bà Rịa – Vũng Tàu": [
            "Vũng Tàu", "Bà Rịa", "Long Điền", "Đất Đỏ",
            "Xuyên Mộc", "Châu Đức", "Phú Mỹ", "Côn Đảo"
        ],
        "Khánh Hòa": [
            "Nha Trang", "Cam Ranh", "Ninh Hòa",
            "Diên Khánh", "Khánh Vĩnh", "Trường Sa",
            "Vạn Ninh", "Cam Lâm"
        ],
        "Quảng Ninh": [
            "Hạ Long", "Móng Cái", "Cẩm Phả",
            "Uông Bí", "Quảng Yên", "Đông Triều",
            "Bình Liêu", "Tiên Yên", "Đầm Hà",
            "Hải Hà", "Ba Chẽ", "Vân Đồn"
        ],
        "Thừa Thiên Huế": [
            "Huế", "Phong Điền", "Quảng Điền",
            "Phú Vang", "Hương Thủy", "Hương Trà",
            "A Lưới", "Phú Lộc", "Nam Đông"
        ],
        "Ninh Bình": [
            "Ninh Bình", "Tam Điệp", "Nho Quan",
            "Gia Viễn", "Hoa Lư", "Yên Mô"
        ],
        "Thanh Hóa": [
            "Thanh Hóa", "Bỉm Sơn", "Sầm Sơn",
            "Mường Lát", "Quan Hóa", "Bá Thước",
            "Quan Sơn", "Lang Chánh", "Ngọc Lặc",
            "Cẩm Thủy", "Thạch Thành", "Hà Trung",
            "Vĩnh Lộc", "Yên Định", "Thọ Xuân",
            "Triệu Sơn", "Nông Cống", "Đông Sơn",
            "Hậu Lộc", "Hoằng Hóa", "Tĩnh Gia",
            "Quảng Xương", "Sao Vàng"
        ],
        "Phú Thọ": [
            "Việt Trì", "Phú Thọ", "Lâm Thao",
            "Cẩm Khê", "Yên Lập", "Đoan Hùng",
            "Hạ Hòa", "Thanh Ba", "Thanh Sơn",
            "Tân Sơn", "Tam Nông", "Cao Phong",
            "Lạc Sơn", "Lạc Thủy", "Kim Bôi", "Yên Thủy"
        ],
        "Vĩnh Phúc": [
            "Vĩnh Yên", "Phúc Yên", "Lập Thạch",
            "Tam Dương", "Tam Đảo", "Bình Xuyên",
            "Yên Lạc", "Sông Lô"
        ],
        "Hải Dương": [
            "Hải Dương", "Chí Linh", "Kinh Môn",

            "Nam Sách", "Cẩm Giàng", "Thanh Hà",
            "Kim Thành", "Gia Lộc", "Tứ Kỳ",
            "Ninh Giang", "Thanh Miện"
        ],
        "Hưng Yên": [
            "Hưng Yên", "Mỹ Hào", "Phố Nối",
            "Văn Lâm", "Yên Mỹ", "Ân Thi",
            "Khoái Châu", "Kim Động", "Tiên Lữ", "Phù Cừ"
        ],
        "Thái Bình": [
            "Thái Bình", "Hưng Hà", "Đông Hưng",
            "Quỳnh Phụ", "Vũ Thư", "Kiến Xương",
            "Tiền Hải"
        ],
        "Nam Định": [
            "Nam Định", "Mỹ Lộc", "Vụ Bản",
            "Ý Yên", "Nghĩa Hưng", "Trực Ninh",
            "Xuân Trường", "Giao Thủy", "Hải Hậu"
        ],
        "Quảng Nam": [
            "Tam Kỳ", "Hội An", "Điện Bàn",
            "Duy Xuyên", "Quế Sơn", "Núi Thành",
            "Phú Ninh", "Thăng Bình", "Tiên Phước",
            "Bắc Trà My", "Nam Trà My", "Phước Sơn"
        ],
        "Quảng Ngãi": [
            "Quảng Ngãi", "Tây Trà", "Sơn Tịnh",
            "Tư Nghĩa", "Nghĩa Hành", "Mộ Đức",
            "Đức Phổ", "Ba Tơ", "Lý Sơn"
        ],
        "Bình Thuận": [
            "Phan Thiết", "La Gi", "Bắc Bình",
            "Hàm Thuận Bắc", "Hàm Thuận Nam", "Tánh Linh",
            "Đức Linh", "Hàm Tân", "Phú Quý"
        ],
        "Lâm Đồng": [
            "Đà Lạt", "Bảo Lộc", "Đơn Dương",
            "Lạc Dương", "Đức Trọng", "Di Linh",
            "Bảo Lâm", "Đạ Huoai", "Cát Tiên"
        ],
        "Long An": [
            "Tân An", "Kiến Tường", "Bến Lức",
            "Tân Thạnh", "Thạnh Hóa", "Mộc Hóa",
            "Đức Huệ", "Đức Hòa", "Bình Chánh",
            "Cần Đước", "Cần Giuộc", "Châu Thành"
        ],
        "Tiền Giang": [
            "Mỹ Tho", "Gò Công", "Cai Lậy",
            "Tân Phú Đông", "Cái Bè", "Châu Thành",
            "Chợ Gạo", "Gò Công Tây", "Gò Công Đông"
        ],
        "Bến Tre": [
            "Bến Tre", "Ba Tri", "Bình Đại",
            "Châu Thành", "Chợ Lách", "Giồng Trôm",
            "Mỏ Cày Nam", "Mỏ Cày Bắc"
        ],
    };


    const wards = {
        // Hà Nội
        "Ba Đình": [
            "Phúc Xá", "Trúc Bạch", "Vĩnh Phúc",
            "Cống Vị", "Đội Cấn", "Điện Biên",
            "Kim Mã", "Giảng Võ", "Ngọc Hà"
        ],
        "Hoàn Kiếm": [
            "Hàng Bạc", "Hàng Bài", "Hàng Đào",
            "Chương Dương", "Phúc Tân", "Tràng Tiền",
            "Hàng Gai", "Hàng Trống"
        ],
        "Hai Bà Trưng": [
            "Bách Khoa", "Bùi Thị Xuân", "Cầu Dền",
            "Đồng Nhân", "Đồng Tâm", "Đống Mác",
            "Gia Thụy", "Hoàng Văn Thụ", "Lê Đại Hành",
            "Lê Văn Hưu", "Minh Khai", "Nguyễn Trãi"
        ],
        "Cầu Giấy": [
            "Dịch Vọng", "Dịch Vọng Hậu", "Nghĩa Tân",
            "Nghĩa Đô", "Quan Hoa", "Mai Dịch", "Yên Hòa",
            "Phú Diễn", "Xuân Thủy", "Trung Hòa", "Cầu Giấy",
            "Mỹ Đình 1", "Mỹ Đình 2", "Tây Tựu", "Phương Canh", "Đông Ngạc",
            "Xuân Phương", "Mễ Trì", "Phú Mỹ", "Phú Đô", "Minh Khai", "Thượng Thanh",
            , "Liên Mạc", "Đông Hội", "Vân Nội"
        ],
        "Đống Đa": [
            "Quang Trung", "Ô Chợ Dừa", "Láng Thượng",
            "Láng Hạ", "Khâm Thiên", "Thổ Quan",
            "Nam Đồng", "Trung Liệt", "Phương Liên",
            "Thịnh Quang", "Cát Linh", "Văn Miếu"
        ],
        "Thanh Xuân": [
            "Khương Mai", "Khương Thượng", "Khương Trung",
            "Nhân Chính", "Phương Liệt", "Thanh Xuân Bắc",
            "Thanh Xuân Nam", "Thanh Xuân Trung"
        ],
        // TP HCM
        "Quận 1": [
            "Bến Nghé", "Bến Thành", "Cô Giang",
            "Cầu Ông Lãnh", "Đa Kao", "Nguyễn Cư Trinh"
        ],
        "Quận 3": [
            "Võ Thị Sáu", "Phường 6", "Phường 7",
            "Phường 8", "Phường 9", "Phường 10"
        ],
        "Bình Thạnh": [
            "Phường 1", "Phường 2", "Phường 5",
            "Phường 11", "Phường 12", "Phường 14",
            "Phường 17", "Phường 19", "Phường 21", "Phường 24"
        ],
        "Phú Nhuận": [
            "Phú Nhuận", "Phú Trung", "15", "17",
            "1", "2", "3", "4", "5", "7"
        ],
        "Gò Vấp": [
            "1", "3", "4", "5", "6",
            "7", "8", "9", "10", "11"
        ],
        "Tân Bình": [
            "1", "2", "3", "4", "5",
            "6", "7", "8", "11"
        ],
        "Tân Phú": [
            "Tân Sơn Nhì", "Phú Thọ Hòa", "Phú Trung",
            "Sơn Kỳ", "Tây Thạnh", "Hiệp Tân",
            "Hòa Thạnh", "Tân Quý", "Tân Thành"
        ],
        "Bình Tân": [
            "Bình Hưng Hòa", "Bình Hưng Hòa A", "Bình Trị Đông",
            "Bình Trị Đông A", "Tân Tạo", "Tân Tạo A"
        ],
        // Thủ Đức
        "Thủ Đức": [
            "Linh Xuân", "Bình Chiểu", "Linh Trung",
            "Linh Tây", "Hiệp Bình Phước", "Hiệp Bình Chánh",
            "Bình Thọ", "Trường Thọ"
        ],


        // Đà Nẵng
        "Hải Châu": [
            "Hải Châu 1", "Hải Châu 2", "Thạch Thang",
            "Nam Dương", "Bình Hiên", "Bình Thuận"
        ],
        "Thanh Khê": [
            "An Khê", "Chính Gián", "Hải Châu",
            "Tam Thuận", "Xuân Hà"
        ],
        "Liên Chiểu": [
            "Hòa Hiệp Bắc", "Hòa Hiệp Nam", "Hòa Khánh Bắc"
        ],


        // Hải Phòng
        "Lê Chân": [
            "An Dương", "An Biên", "Hàng Kênh",
            "Hồ Nam", "Kênh Dương", "Vĩnh Niệm"
        ],

        // Cần Thơ
        "Ninh Kiều": [
            "An Hòa", "Thới Bình", "Xuân Khánh",
            "Hưng Lợi", "An Khánh", "An Cư"
        ]
    };

    provinceSelect.addEventListener('change', function () {
        const province = this.value;
        districtSelect.innerHTML = '<option value="">Chọn Quận/Huyện</option>';
        wardSelect.innerHTML = '<option value="">Chọn Phường/Xã</option>';

        if (province && districts[province]) {
            districts[province].forEach(district => {
                const option = document.createElement('option');
                option.value = district;
                option.textContent = district;
                districtSelect.appendChild(option);
            });
        }
    });

    districtSelect.addEventListener('change', function () {
        const district = this.value;
        wardSelect.innerHTML = '<option value="">Chọn Phường/Xã</option>';

        if (district && wards[district]) {
            wards[district].forEach(ward => {
                const option = document.createElement('option');
                option.value = ward;
                option.textContent = ward;
                wardSelect.appendChild(option);
            });
        }
    });
}

// VALIDATE FORM
function validateForm() {
    const fullname = document.getElementById('fullname').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const province = document.getElementById('province').value;
    const district = document.getElementById('district').value;
    const ward = document.getElementById('ward').value;
    const address = document.getElementById('address').value.trim();

    if (!fullname) {
        alert('Vui lòng nhập họ và tên!');
        document.getElementById('fullname').focus();
        return false;
    }

    if (!phone) {
        alert('Vui lòng nhập số điện thoại!');
        document.getElementById('phone').focus();
        return false;
    }

    // Validate phone number (Vietnamese format)
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;
    if (!phoneRegex.test(phone)) {
        alert('Số điện thoại không hợp lệ!');
        document.getElementById('phone').focus();
        return false;
    }

    if (!province || !district || !ward) {
        alert('Vui lòng chọn đầy đủ địa chỉ!');
        return false;
    }

    if (!address) {
        alert('Vui lòng nhập địa chỉ cụ thể!');
        document.getElementById('address').focus();
        return false;
    }

    return true;
}

// CREATE ORDER
async function createOrder(user, selectedCartItems) {
    try {
        const fullname = document.getElementById('fullname').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();
        const province = document.getElementById('province').value;
        const district = document.getElementById('district').value;
        const ward = document.getElementById('ward').value;
        const address = document.getElementById('address').value.trim();
        const note = document.getElementById('note').value.trim();
        const paymentMethod = document.querySelector('input[name="payment_method"]:checked').value;

        // 🔥 Chỉ tính tổng từ các sản phẩm đã chọn
        const subtotal = selectedCartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const total = subtotal + SHIPPING_FEE;

        // Full address
        const fullAddress = `${address}, ${ward}, ${district}, ${province}`;

        // Order data
        const orderData = {
            user_id: user.id,
            fullname,
            phone,
            email,
            address: fullAddress,
            note,
            payment_method: paymentMethod,
            subtotal,
            shipping_fee: SHIPPING_FEE,
            total,
            // 🔥 Chỉ gửi các sản phẩm đã chọn
            items: selectedCartItems.map(item => ({
                product_id: item.product_id,
                cart_id: item.cart_id,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                total: item.price * item.quantity
            }))
        };

        console.log('📤 Sending order data:', orderData);
        console.log(`📦 Order contains ${orderData.items.length} items`);

        // In production, send this to your backend
        // const response = await fetch(`${API_BASE_URL}/orders`, {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify(orderData)
        // });

        // For now, simulate success
        await new Promise(resolve => setTimeout(resolve, 1000));

        return {
            success: true,
            orderId: 'ORD' + Date.now(),
            data: orderData
        };

    } catch (error) {
        console.error('❌ Error creating order:', error);
        return { success: false, error };
    }
}

// 🔥 XÓA CHỈ CÁC SẢN PHẨM ĐÃ CHỌN
async function clearSelectedCartItems(selectedCartItems) {
    try {
        console.log(`🗑️ Clearing ${selectedCartItems.length} selected items from cart...`);

        // Xóa từng sản phẩm đã chọn
        for (const item of selectedCartItems) {
            try {
                const response = await fetch(`${API_BASE_URL}/cart/${item.cart_id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });

                if (response.ok) {
                    console.log(`✅ Deleted cart item ${item.cart_id}`);
                } else {
                    console.warn(`⚠️ Failed to delete cart item ${item.cart_id}`);
                }
            } catch (err) {
                console.error(`❌ Error deleting cart item ${item.cart_id}:`, err);
            }
        }

        // Xóa danh sách đã chọn khỏi sessionStorage
        sessionStorage.removeItem('selectedCartItems');
        console.log('✅ Cleared selected items from sessionStorage');

        return true;
    } catch (error) {
        console.error('❌ Error clearing selected cart items:', error);
        return false;
    }
}

// SHOW SUCCESS MESSAGE
function showSuccessMessage(orderId, itemCount) {
    const container = document.querySelector('.checkout-container');

    container.innerHTML = `
        <div style="
            max-width: 600px;
            margin: 60px auto;
            text-align: center;
            padding: 40px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        ">
            <div style="
                width: 80px;
                height: 80px;
                background: #4CAF50;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 24px;
            ">
                <i class="fas fa-check" style="font-size: 40px; color: white;"></i>
            </div>
            
            <h2 style="font-size: 28px; color: #333; margin-bottom: 12px;">
                Đặt hàng thành công!
            </h2>
            
            <p style="font-size: 16px; color: #666; margin-bottom: 8px;">
                Cảm ơn bạn đã đặt hàng tại Xe Điện Xanh
            </p>
            
            <p style="
                font-size: 18px;
                color: #4a90e2;
                font-weight: 600;
                margin-bottom: 8px;
            ">
                Mã đơn hàng: ${orderId}
            </p>
            
            <p style="font-size: 14px; color: #999; margin-bottom: 24px;">
                ${itemCount} sản phẩm
            </p>
            
            <div style="
                padding: 20px;
                background: #f8f9ff;
                border-radius: 8px;
                margin-bottom: 24px;
                text-align: left;
            ">
                <p style="margin-bottom: 8px; color: #555;">
                    <i class="fas fa-info-circle" style="color: #4a90e2; margin-right: 8px;"></i>
                    Đơn hàng của bạn đang được xử lý
                </p>
                <p style="margin-bottom: 8px; color: #555;">
                    <i class="fas fa-phone" style="color: #4a90e2; margin-right: 8px;"></i>
                    Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất
                </p>
                <p style="color: #555;">
                    <i class="fas fa-truck" style="color: #4a90e2; margin-right: 8px;"></i>
                    Thời gian giao hàng dự kiến: 2-3 ngày
                </p>
            </div>
            
            <div style="display: flex; gap: 12px; justify-content: center;">
                <button onclick="window.location.hash=''" style="
                    padding: 12px 24px;
                    background: #4a90e2;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                ">
                    <i class="fas fa-home"></i>
                    Về trang chủ
                </button>
                
                <button onclick="window.location.hash='products'" style="
                    padding: 12px 24px;
                    background: white;
                    color: #4a90e2;
                    border: 2px solid #4a90e2;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                ">
                    <i class="fas fa-shopping-bag"></i>
                    Tiếp tục mua sắm
                </button>
            </div>
        </div>
    `;
}

// SETUP PLACE ORDER BUTTON
function setupPlaceOrderButton(user, selectedCartItems) {
    const placeOrderBtn = document.getElementById('placeOrderBtn');

    if (!placeOrderBtn) {
        console.error('❌ Place order button not found');
        return;
    }

    placeOrderBtn.addEventListener('click', async function () {
        if (!validateForm()) {
            return;
        }

        // Disable button
        this.disabled = true;
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang xử lý...';

        try {
            // Create order với CHỈ các sản phẩm đã chọn
            const result = await createOrder(user, selectedCartItems);

            if (result.success) {
                console.log('✅ Order created:', result.orderId);

                // Xóa CHỈ các sản phẩm đã chọn khỏi giỏ hàng
                await clearSelectedCartItems(selectedCartItems);

                // Update cart badge
                window.dispatchEvent(new CustomEvent('cartUpdated'));

                // Show success message
                showSuccessMessage(result.orderId, selectedCartItems.length);
            } else {
                throw new Error('Không thể tạo đơn hàng');
            }

        } catch (error) {
            console.error('❌ Error placing order:', error);
            alert('Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!');

            // Re-enable button
            this.disabled = false;
            this.innerHTML = '<i class="fas fa-check-circle"></i> Đặt hàng';
        }
    });
}

// INIT CHECKOUT PAGE
async function initCheckoutPage() {
    console.log('💳 Initializing checkout page...');

    // Check login
    const user = checkUserLogin();
    if (!user) {
        console.warn('⚠️ User not logged in, redirecting to cart');
        window.location.hash = 'cart';
        return;
    }

    try {
        // Fetch ALL cart items
        const allCartItems = await fetchCartItems(user.id);

        // 🔥 LỌC CHỈ LẤY CÁC SẢN PHẨM ĐÃ CHỌN
        const selectedCartItems = getSelectedCartItems(allCartItems);

        // Check if no items selected
        if (selectedCartItems.length === 0) {
            alert('Chưa có sản phẩm nào được chọn! Vui lòng chọn sản phẩm từ giỏ hàng.');
            window.location.hash = 'cart';
            return;
        }

        console.log(`✅ Checkout with ${selectedCartItems.length} selected items`);

        // Render ONLY selected items
        renderOrderItems(selectedCartItems);

        // Load user info
        loadUserInfo(user);

        // Setup address selects
        setupAddressSelects();

        // Setup place order button with ONLY selected items
        setupPlaceOrderButton(user, selectedCartItems);

        console.log('✅ Checkout page initialized');

    } catch (error) {
        console.error('❌ Error initializing checkout:', error);
        alert('Có lỗi xảy ra. Vui lòng thử lại!');
        window.location.hash = 'cart';
    }
}

// Export for SPA navigation
window.initCheckoutPage = initCheckoutPage;

console.log('✅ checkout-dynamic.js loaded');