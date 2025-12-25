const accountBtn = document.querySelector('.header__navbar-item--account');
const modal = document.querySelector('.modal');
const modalOverlay = document.querySelector('.modal__overlay');
const loginForm = document.querySelector('.Login');
const registerForm = document.querySelector('.Register');
const closeButtons = document.querySelectorAll('.auth-form__closeForm');


// ==================== TOAST NOTIFICATION SYSTEM ====================
class ToastNotification {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        this.container = document.createElement('div');
        this.container.className = 'toast-container';
        document.body.appendChild(this.container);
    }

    show(type, title, message, duration = 5000) {
        const icons = {
            success: '✔',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        const toast = document.createElement('div');
        toast.className = `toast-notification ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">${icons[type]}</div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">×</button>
        `;

        this.container.appendChild(toast);

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.remove(toast);
        });

        toast.addEventListener('click', () => {
            this.remove(toast);
        });

        if (duration > 0) {
            setTimeout(() => {
                this.remove(toast);
            }, duration);
        }

        return toast;
    }

    remove(toast) {
        toast.classList.add('slide-out');
        setTimeout(() => {
            if (toast.parentElement) {
                toast.parentElement.removeChild(toast);
            }
        }, 400);
    }

    success(title, message, duration) {
        return this.show('success', title, message, duration);
    }

    error(title, message, duration) {
        return this.show('error', title, message, duration);
    }

    warning(title, message, duration) {
        return this.show('warning', title, message, duration);
    }

    info(title, message, duration) {
        return this.show('info', title, message, duration);
    }
}

const toast = new ToastNotification();

// ==================== MODAL FUNCTIONS ====================
function openModal() {
    modal.style.display = "flex";
    setTimeout(() => {
        modal.classList.add('active');
    }, 10);
}

function closeModal() {
    modal.classList.remove('active');
    setTimeout(() => {
        modal.style.display = "none";
    }, 300);
}

function switchToRegister() {
    loginForm.style.opacity = "0";
    setTimeout(() => {
        loginForm.style.display = "none";
        registerForm.style.display = "block";
        registerForm.style.opacity = "0";
        setTimeout(() => {
            registerForm.style.opacity = "1";
        }, 50);
    }, 300);
}

function switchToLogin() {
    registerForm.style.opacity = "0";
    setTimeout(() => {
        registerForm.style.display = "none";
        loginForm.style.display = "block";
        loginForm.style.opacity = "0";
        setTimeout(() => {
            loginForm.style.opacity = "1";
        }, 50);
    }, 300);
}

// ==================== INITIAL SETUP ====================
if (registerForm) {
    registerForm.style.display = "none";
    registerForm.style.opacity = "0";
    registerForm.style.transition = "opacity 0.3s ease";
}

if (loginForm) {
    loginForm.style.display = "block";
    loginForm.style.opacity = "1";
    loginForm.style.transition = "opacity 0.3s ease";
}

// ==================== EVENT LISTENERS ====================
if (accountBtn) {
    accountBtn.addEventListener("click", (e) => {
        e.preventDefault();
        registerForm.style.display = "none";
        registerForm.style.opacity = "0";
        loginForm.style.display = "block";
        loginForm.style.opacity = "1";
        openModal();
    });
}

if (modalOverlay) {
    modalOverlay.addEventListener("click", () => {
        closeModal();
    });
}

closeButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeModal();
    });
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains('active')) {
        closeModal();
    }
});

const authForms = document.querySelectorAll('.auth-form');
authForms.forEach(form => {
    form.addEventListener("click", (e) => {
        e.stopPropagation();
    });
});

setTimeout(() => {
    const switchToRegisterLink = document.querySelector('.auth-form__switch-to-register');
    const switchToLoginLink = document.querySelector('.auth-form__switch-to-login');

    if (switchToRegisterLink) {
        switchToRegisterLink.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            switchToRegister();
        });
    }

    if (switchToLoginLink) {
        switchToLoginLink.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            switchToLogin();
        });
    }
}, 100);

// ==================== VALIDATOR FUNCTION ====================
function Validator(options) {
    function getParent(element, selector) {
        while (element.parentElement) {
            if (element.parentElement.matches(selector)) {
                return element.parentElement;
            }
            element = element.parentElement;
        }
    }

    var selectorRules = {};

    function validate(inputElement, rule) {
        var errorElement = getParent(inputElement, options.formGroupSelector).querySelector(options.errorSelector);
        var errorMessage;
        var rules = selectorRules[rule.selector];

        for (var i = 0; i < rules.length; ++i) {
            switch (inputElement.type) {
                case 'radio':
                case 'checkbox':
                    errorMessage = rules[i](
                        formElement.querySelector(rule.selector + ':checked')
                    );
                    break;
                default:
                    errorMessage = rules[i](inputElement.value);
            }
            if (errorMessage) break;
        }

        if (errorMessage) {
            errorElement.innerText = errorMessage;
            getParent(inputElement, options.formGroupSelector).classList.add('invalid');
        } else {
            errorElement.innerText = '';
            getParent(inputElement, options.formGroupSelector).classList.remove('invalid');
        }

        return !errorMessage;
    }

    var formElement = document.querySelector(options.form);
    if (formElement) {
        formElement.onsubmit = function (e) {
            e.preventDefault();

            var isFormValid = true;

            options.rules.forEach(function (rule) {
                var inputElement = formElement.querySelector(rule.selector);
                var isValid = validate(inputElement, rule);
                if (!isValid) {
                    isFormValid = false;
                }
            });

            if (isFormValid) {
                if (typeof options.onSubmit === 'function') {
                    var enableInputs = formElement.querySelectorAll('[name]');
                    var formValues = Array.from(enableInputs).reduce(function (values, input) {
                        switch (input.type) {
                            case 'radio':
                                values[input.name] = formElement.querySelector('input[name="' + input.name + '"]:checked').value;
                                break;
                            case 'checkbox':
                                if (!input.matches(':checked')) {
                                    values[input.name] = '';
                                    return values;
                                }
                                if (!Array.isArray(values[input.name])) {
                                    values[input.name] = [];
                                }
                                values[input.name].push(input.value);
                                break;
                            case 'file':
                                values[input.name] = input.files;
                                break;
                            default:
                                values[input.name] = input.value;
                        }
                        return values;
                    }, {});
                    options.onSubmit(formValues);
                } else {
                    formElement.submit();
                }
            }
        }

        options.rules.forEach(function (rule) {
            if (Array.isArray(selectorRules[rule.selector])) {
                selectorRules[rule.selector].push(rule.test);
            } else {
                selectorRules[rule.selector] = [rule.test];
            }

            var inputElements = formElement.querySelectorAll(rule.selector);

            Array.from(inputElements).forEach(function (inputElement) {
                inputElement.onblur = function () {
                    validate(inputElement, rule);
                }

                inputElement.oninput = function () {
                    var errorElement = getParent(inputElement, options.formGroupSelector).querySelector(options.errorSelector);
                    errorElement.innerText = '';
                    getParent(inputElement, options.formGroupSelector).classList.remove('invalid');
                }
            });
        });
    }
}

// ==================== VALIDATOR RULES ====================
Validator.isRequired = function (selector, message) {
    return {
        selector: selector,
        test: function (value) {
            return value ? undefined : message || 'Vui lòng nhập trường này'
        }
    };
}

Validator.isEmail = function (selector, message) {
    return {
        selector: selector,
        test: function (value) {
            var regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
            return regex.test(value) ? undefined : message || 'Trường này phải là email';
        }
    };
}

Validator.minLength = function (selector, min, message) {
    return {
        selector: selector,
        test: function (value) {
            return value.length >= min ? undefined : message || `Vui lòng nhập tối thiểu ${min} ký tự`;
        }
    };
}

Validator.isConfirmed = function (selector, getConfirmValue, message) {
    return {
        selector: selector,
        test: function (value) {
            return value === getConfirmValue() ? undefined : message || 'Giá trị nhập vào không chính xác';
        }
    }
}

Validator.isStrongPassword = function (selector, message) {
    return {
        selector: selector,
        test: function (value) {
            var regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
            return regex.test(value)
                ? undefined
                : message || 'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số';
        }
    };
};

const API_URL = 'http://localhost:3000/auth';
// ==================== ĐĂNG KÝ VỚI OTP ====================
let isOTPSent = false;
let userDataTemp = null;

document.addEventListener('DOMContentLoaded', function () {
    Validator({
        form: '#form-1',
        formInputSelector: '.auth-form__input',
        formGroupSelector: '.auth-form__group',
        errorSelector: '.form-message',
        rules: [
            Validator.isRequired('#fullname', 'Vui lòng nhập tên đầy đủ của bạn'),
            Validator.isRequired('#email'),
            Validator.isEmail('#email'),
            Validator.isRequired('#password', 'Vui lòng nhập mật khẩu'),
            Validator.isStrongPassword('#password', 'Mật khẩu phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 số'),
            Validator.minLength('#password', 8),
            Validator.isRequired('#password_confirmation'),
            Validator.isConfirmed('#password_confirmation', function () {
                return document.querySelector('#form-1 #password').value;
            }, 'Mật khẩu nhập lại không chính xác')
        ],
        onSubmit: function (data) {
            if (!isOTPSent) {
                // Bước 1: Gửi OTP
                userDataTemp = data;
                sendOTP(data.email);
            } else {
                // Bước 2: Xác thực OTP và đăng ký
                verifyAndRegister(data);
            }
        }
    });
});

function sendOTP(email) {
    toast.info('Đang gửi mã xác thực...', 'Vui lòng đợi', 2000);

    fetch(`${API_URL}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
    })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                isOTPSent = true;
                showOTPInput();
                startOTPTimer(result.expiresIn || 300);

                toast.success(
                    'Mã OTP đã được gửi!',
                    'Vui lòng kiểm tra email của bạn',
                    5000
                );
            } else {
                toast.error('Lỗi', result.message, 5000);
            }
        })
        .catch(error => {
            console.error('Lỗi gửi OTP:', error);
            toast.error('Lỗi', 'Không thể gửi mã xác thực!', 5000);
        });
}

function showOTPInput() {
    const form = document.querySelector('#form-1');
    const submitBtn = form.querySelector('.auth-form__controls button[type="submit"]');

    // Thêm input OTP
    const otpGroup = document.createElement('div');
    otpGroup.className = 'auth-form__group otp-group';
    otpGroup.innerHTML = `
        <div class="otp-timer"
             style="margin-top: 10px; color: #555; font-size: 1.4rem; padding: 0 6px;">
             Mã có hiệu lực: <span id="timer">05:00</span>
        </div>
        <button type="button" class="resend-otp-btn"
             style="margin-top: 8px; font-size: 1.4rem; color: #4a90e2; background: none; border: none; cursor: pointer; text-decoration: underline;"
             disabled>
        Gửi lại mã
        </button>
    `;

    // Thêm sau password confirmation
    const lastGroup = form.querySelector('.auth-form__group:last-of-type');
    lastGroup.after(otpGroup);
}

function startOTPTimer(seconds) {
    const timerEl = document.getElementById('timer');
    const resendBtn = document.querySelector('.resend-otp-btn');
    let remaining = seconds;

    const interval = setInterval(() => {
        remaining--;
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        if (remaining <= 0) {
            clearInterval(interval);
            timerEl.textContent = 'Đã hết hạn';
            resendBtn.disabled = false;
            resendBtn.style.color = '#4a90e2';
        }
    }, 1000);

    // Xử lý nút gửi lại
    resendBtn.addEventListener('click', function () {
        if (!this.disabled) {
            resendOTP(userDataTemp.email);
        }
    });
}

function resendOTP(email) {
    toast.info('Đang gửi lại mã...', '', 2000);

    fetch(`${API_URL}/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
    })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                startOTPTimer(result.expiresIn || 300);
                document.querySelector('.resend-otp-btn').disabled = true;
                toast.success('Đã gửi lại mã!', 'Vui lòng kiểm tra email', 3000);
            } else {
                toast.error('Lỗi', result.message, 5000);
            }
        })
        .catch(error => {
            console.error('Lỗi:', error);
            toast.error('Lỗi', 'Không thể gửi lại mã!', 5000);
        });
}

function verifyAndRegister(data) {
    const otp = document.getElementById('otp').value.trim();

    if (!otp || otp.length !== 6) {
        toast.warning('Thiếu thông tin', 'Vui lòng nhập mã OTP 6 số!', 4000);
        return;
    }

    toast.info('Đang xác thực...', 'Vui lòng đợi', 2000);

    fetch(`${API_URL}/verify-register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullname: data.fullname,
            email: data.email,
            password: data.password,
            otp: otp
        })
    })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                toast.success(
                    'Đăng ký thành công!',
                    'Tài khoản của bạn đã được tạo. Đang chuyển sang trang đăng nhập...',
                    4000
                );

                setTimeout(() => {
                    // Reset form
                    isOTPSent = false;
                    userDataTemp = null;
                    const form = document.querySelector('#form-1');
                    form.reset();

                    // Xóa OTP group
                    const otpGroup = form.querySelector('.otp-group');
                    if (otpGroup) otpGroup.remove();

                    // Enable lại các input
                    form.querySelectorAll('input').forEach(input => {
                        input.removeAttribute('readonly');
                        input.style.background = '';
                    });

                    // Đổi lại text nút submit
                    const submitBtn = form.querySelector('.auth-form__controls button[type="submit"]');
                    submitBtn.textContent = 'ĐĂNG KÝ';

                    switchToLogin();
                }, 2000);
            } else {
                toast.error('Xác thực thất bại', result.message, 5000);
            }
        })
        .catch(error => {
            console.error('Lỗi:', error);
            toast.error('Lỗi', 'Không thể xác thực. Vui lòng thử lại!', 5000);
        });
}

// ==================== ĐĂNG NHẬP THƯỜNG ====================
const loginFormElement = document.querySelector('.Login form');
if (loginFormElement) {
    loginFormElement.addEventListener('submit', function (e) {
        e.preventDefault();

        const emailInput = this.querySelector('input[name="email"]') || this.querySelector('input[type="text"]');
        const passwordInput = this.querySelector('input[name="password"]') || this.querySelector('input[type="password"]');

        const email = emailInput?.value.trim();
        const password = passwordInput?.value.trim();

        console.log('📧 Email:', email);
        console.log('🔑 Password:', password ? '***' : 'EMPTY');

        if (!email || !password) {
            toast.warning('Thiếu thông tin', 'Vui lòng nhập đầy đủ email và mật khẩu!', 4000);
            return;
        }

        console.log('Đang đăng nhập với:', { email, password });

        toast.info('Đang đăng nhập...', 'Vui lòng đợi trong giây lát', 2000);

        // ✅ SỬA: Thêm /api/auth
        fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
            .then(res => {
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
                console.log('Kết quả đăng nhập:', data);
                if (data.accessToken) {
                    // Lưu tokens
                    localStorage.setItem('accessToken', data.accessToken);
                    localStorage.setItem('refreshToken', data.refreshToken);

                    toast.success(
                        'Đăng nhập thành công!',
                        `Chào mừng ${data.user.fullname} quay trở lại!`,
                        3000
                    );

                    // Chuẩn hóa dữ liệu user
                    const normalizedUser = normalizeUserData(data.user);
                    localStorage.setItem('currentUser', JSON.stringify(normalizedUser));
                    window.currentUser = normalizedUser;

                    setTimeout(() => {
                        closeModal();
                        updateUIAfterLogin(normalizedUser);
                    }, 1500);
                } else {
                    toast.error('Đăng nhập thất bại', data.message || 'Có lỗi xảy ra', 4000);
                }
            })
            .catch(error => {
                console.error('Lỗi đăng nhập:', error);
                toast.error(
                    'Lỗi kết nối',
                    'Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend có đang chạy không!',
                    5000
                );
            });
    });
}

// ==================== ĐĂNG NHẬP GOOGLE ====================
document.addEventListener('DOMContentLoaded', function () {
    const googleRegisterBtn = document.querySelector('.Register .auth-form__socials--google');
    if (googleRegisterBtn) {
        googleRegisterBtn.addEventListener('click', function (e) {
            e.preventDefault();
            toast.info('Đang chuyển hướng...', 'Vui lòng đợi trong giây lát', 2000);
            setTimeout(() => {
                // ✅ SỬA: Thêm /api
                window.location.href = `${API_URL}/google`;
            }, 500);
        });
    }

    const googleLoginBtn = document.querySelector('.Login .auth-form__socials--google');
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', function (e) {
            e.preventDefault();
            toast.info('Đang chuyển hướng...', 'Vui lòng đợi trong giây lát', 2000);
            setTimeout(() => {
                // ✅ SỬA: Thêm /api
                window.location.href = `${API_URL}/google`;
            }, 500);
        });
    }

    checkGoogleLoginCallback();
});

// ==================== XỬ LÝ CALLBACK TỪ GOOGLE ====================

function checkGoogleLoginCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const accessToken = urlParams.get('accessToken');
    const refreshToken = urlParams.get('refreshToken');
    const userId = urlParams.get('userId');

    console.log('🔍 Checking Google callback...', { accessToken, refreshToken, userId });

    if (accessToken && refreshToken) {
        // Lưu tokens
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);

        toast.info('Đang tải thông tin...', 'Vui lòng đợi', 2000);

        // ✅ FIX: Sửa URL API
        fetch('http://localhost:3000/auth/profile', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        })
            .then(res => {
                console.log('📡 Profile response status:', res.status);
                console.log('📡 Response headers:', res.headers);
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
                }
                return res.json();
            })
            .then(user => {
                console.log('✅ User data received:', user);

                const normalizedUser = normalizeUserData(user);
                localStorage.setItem('currentUser', JSON.stringify(normalizedUser));
                window.currentUser = normalizedUser;

                toast.success(
                    'Đăng nhập Google thành công!',
                    `Chào mừng ${normalizedUser.fullname} đến với XeDienXanh!`,
                    4000
                );

                updateUIAfterLogin(normalizedUser);

                // Xóa query params khỏi URL
                window.history.replaceState({}, document.title, window.location.pathname);
            })
            .catch(error => {
                console.error('❌ Lỗi lấy thông tin user:', error);
                toast.error('Lỗi', 'Không thể tải thông tin người dùng. Vui lòng đăng nhập lại!', 5000);

                // Clear tokens nếu lỗi
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');

                // Xóa query params
                window.history.replaceState({}, document.title, window.location.pathname);
            });
    } else {
        // Kiểm tra có error parameter không
        const error = urlParams.get('error');
        if (error) {
            console.error('❌ Google login error:', error);
            toast.error('Đăng nhập thất bại', 'Có lỗi xảy ra khi đăng nhập Google', 5000);
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }
}

// ==================== CHUẨN HÓA DỮ LIỆU USER ====================
function normalizeUserData(user) {
    console.log('🔄 Normalizing user data:', user);

    const fullname = user.fullname || user.name || user.displayName || 'User';

    let avatar = user.avatar || user.picture || user.photo || user.profileImage;

    // Nếu không có avatar hoặc là default avatar
    if (!avatar || avatar === '/Access/Images/default-avatar.jpg' || avatar === '/Access/Images/default-avatar.png') {
        const initials = fullname.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullname)}&background=4a90e2&color=fff&size=128`;
    }

    const normalized = {
        id: user.id,
        fullname: fullname,
        email: user.email,
        avatar: avatar,
        _original: {
            hasGoogleAvatar: !!(user.picture || user.photo),
            hasDbAvatar: !!user.avatar
        }
    };

    console.log('✅ Normalized user:', normalized);
    return normalized;
}

// ==================== CẬP NHẬT UI SAU KHI ĐĂNG NHẬP ====================
function updateUIAfterLogin(user) {
    const accountItem = document.querySelector('.header__navbar-item--account');

    if (!accountItem) {
        console.error('❌ Không tìm thấy phần tử account');
        return;
    }

    console.log('🔄 Updating UI with user:', user);

    accountItem.classList.add('header__navbar-user');
    const accountLink = accountItem.querySelector('a');

    if (accountLink) {
        accountLink.innerHTML = `
            <img src="${user.avatar}" 
                 alt="${user.fullname}" 
                 class="header__navbar-user-img" 
                 onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullname)}&background=4a90e2&color=fff&size=128'">
            <span class="header__navbar-user-name">${user.fullname}</span>
        `;
        accountLink.removeAttribute('href');
        accountLink.style.cursor = 'pointer';
    }

    let userMenu = accountItem.querySelector('.header__navbar-user-menu');
    if (!userMenu) {
        userMenu = document.createElement('ul');
        userMenu.className = 'header__navbar-user-menu';
        userMenu.innerHTML = `
            <li class="header__navbar-user-item">
                <a href="#"><i class="fa-solid fa-user"></i> Tài Khoản Của Tôi</a>
            </li>
            <li class="header__navbar-user-item">
                <a href="#"><i class="fa-solid fa-box"></i> Đơn Hàng</a>
            </li>
            <li class="header__navbar-user-item">
                <a href="#"><i class="fa-solid fa-cart-shopping"></i> Giỏ Hàng</a>
            </li>
            <li class="header__navbar-user-item header__navbar-user--logout">
                <a href="#" class="logout-btn">
                    <i class="fa-solid fa-right-from-bracket"></i> Đăng Xuất
                </a>
            </li>
        `;
        accountItem.appendChild(userMenu);
    }

    const logoutBtn = userMenu.querySelector('.logout-btn');
    if (logoutBtn) {
        // Remove old listener nếu có
        const newLogoutBtn = logoutBtn.cloneNode(true);
        logoutBtn.parentNode.replaceChild(newLogoutBtn, logoutBtn);
        newLogoutBtn.addEventListener('click', handleLogout);
    }

    console.log('✅ UI updated successfully');
}

// ==================== ĐĂNG XUẤT ====================
function handleLogout(e) {
    e.preventDefault();

    localStorage.removeItem('currentUser');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    sessionStorage.removeItem('currentUser');
    window.currentUser = null;

    const accountItem = document.querySelector('.header__navbar-item--account');

    if (accountItem) {
        accountItem.classList.remove('header__navbar-user');
        const menu = accountItem.querySelector('.header__navbar-user-menu');
        if (menu) {
            menu.remove();
        }

        const accountLink = accountItem.querySelector('a');
        if (accountLink) {
            accountLink.setAttribute('href', '#');
            accountLink.innerHTML = `
                <i class="header__navbar-item-icon fa-solid fa-user"></i>
                Tài Khoản
            `;
        }
    }

    toast.success('Đăng xuất thành công', 'Hẹn gặp lại bạn!', 3000);
}

// ==================== KIỂM TRA USER KHI LOAD TRANG ====================
window.addEventListener('load', function () {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            const user = JSON.parse(savedUser);
            const normalizedUser = normalizeUserData(user);
            window.currentUser = normalizedUser;
            updateUIAfterLogin(normalizedUser);
        } catch (error) {
            console.error('Lỗi load user data:', error);
            localStorage.removeItem('currentUser');
        }
    }
});




// ==================== THÊM VÀO CUỐI FILE LOGIN.JS ====================

// Refresh cart sau khi login thành công
function refreshCartAfterLogin() {
    console.log('🔄 Refreshing cart after login...');

    // Trigger cart update event
    window.dispatchEvent(new CustomEvent('cartUpdated'));

    // Gọi trực tiếp hàm render cart nếu có
    if (typeof window.renderHeaderCart === 'function') {
        setTimeout(() => {
            window.renderHeaderCart();
        }, 500);
    }
}

// Cập nhật hàm updateUIAfterLogin
const originalUpdateUI = updateUIAfterLogin;
updateUIAfterLogin = function (user) {
    originalUpdateUI(user);

    // Refresh cart sau khi update UI
    refreshCartAfterLogin();

    console.log('✅ UI và Cart đã được cập nhật');
};




/**
 * ============================================================
 * THAY THẾ CẢ 2 HÀM updateUIAfterLogin VÀ updateHeaderUserMenu
 * BẰNG CODE NÀY TRONG FILE login.js
 * ============================================================
 */

// ==================== CẬP NHẬT UI SAU KHI ĐĂNG NHẬP ====================
function updateUIAfterLogin(user) {
    const accountItem = document.querySelector('.header__navbar-item--account');

    if (!accountItem) {
        console.error('❌ Không tìm thấy phần tử account');
        return;
    }

    console.log('🔄 Updating UI with user:', user);

    // Xóa nội dung cũ
    accountItem.innerHTML = '';

    // Tạo user menu container
    const userMenuContainer = document.createElement('div');
    userMenuContainer.className = 'header__user-menu';
    userMenuContainer.style.position = 'relative';

    // Tạo user link
    const userLink = document.createElement('a');
    userLink.href = '#';
    userLink.className = 'header__navbar-item-link header__navbar-user-link';
    userLink.innerHTML = `
        <img src="${user.avatar}" 
             alt="${user.fullname}" 
             class="header__navbar-user-img" 
             style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; margin-right: 8px;"
             onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullname)}&background=4a90e2&color=fff&size=128'">
        <span class="header__navbar-user-name">${user.fullname}</span>
        <i class="fas fa-chevron-down" style="margin-left: 6px; font-size: 12px;"></i>
    `;

    // Tạo dropdown menu
    const dropdown = document.createElement('div');
    dropdown.className = 'header__user-dropdown';
    dropdown.style.cssText = `
        display: none;
        position: absolute;
        top: 100%;
        right: 0;
        background: white;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        border-radius: 4px;
        min-width: 220px;
        z-index: 1000;
        margin-top: 12px;
        overflow: hidden;
    `;

    dropdown.innerHTML = `
        <div style="padding: 15px; border-bottom: 1px solid #e0e0e0; background: #f8f9fa;">
            <div style="font-weight: 600; color: #333; margin-bottom: 4px;">${user.fullname}</div>
            <div style="font-size: 13px; color: #666;">${user.email}</div>
        </div>
        <a href="#user" class="dropdown-link" style="
            display: flex;
            align-items: center;
            padding: 12px 20px;
            color: #333;
            text-decoration: none;
            transition: background 0.2s;
        ">
            <i class="fas fa-user" style="width: 20px; margin-right: 12px; color: #5dbea3;"></i>
            <span>Hồ sơ của tôi</span>
        </a>
        <a href="#address" class="dropdown-link" style="
            display: flex;
            align-items: center;
            padding: 12px 20px;
            color: #333;
            text-decoration: none;
            transition: background 0.2s;
        ">
            <i class="fas fa-map-marker-alt" style="width: 20px; margin-right: 12px; color: #5dbea3;"></i>
            <span>Địa chỉ</span>
        </a>
        <a href="#password" class="dropdown-link" style="
            display: flex;
            align-items: center;
            padding: 12px 20px;
            color: #333;
            text-decoration: none;
            transition: background 0.2s;
        ">
            <i class="fas fa-lock" style="width: 20px; margin-right: 12px; color: #5dbea3;"></i>
            <span>Đổi mật khẩu</span>
        </a>
        <a href="#cart" class="dropdown-link" style="
            display: flex;
            align-items: center;
            padding: 12px 20px;
            color: #333;
            text-decoration: none;
            transition: background 0.2s;
            border-bottom: 1px solid #e0e0e0;
        ">
            <i class="fas fa-shopping-cart" style="width: 20px; margin-right: 12px; color: #5dbea3;"></i>
            <span>Giỏ hàng</span>
        </a>
        <a href="#" class="dropdown-link logout-link" style="
            display: flex;
            align-items: center;
            padding: 12px 20px;
            color: #ff4444;
            text-decoration: none;
            transition: background 0.2s;
        ">
            <i class="fas fa-sign-out-alt" style="width: 20px; margin-right: 12px;"></i>
            <span>Đăng xuất</span>
        </a>
    `;

    // Thêm hover effects
    const dropdownLinks = dropdown.querySelectorAll('.dropdown-link');
    dropdownLinks.forEach(link => {
        link.addEventListener('mouseenter', function () {
            this.style.background = '#f5f5f5';
        });
        link.addEventListener('mouseleave', function () {
            this.style.background = 'white';
        });
    });

    // Append elements
    userMenuContainer.appendChild(userLink);
    userMenuContainer.appendChild(dropdown);
    accountItem.appendChild(userMenuContainer);

    // Setup dropdown toggle
    userLink.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isVisible = dropdown.style.display === 'block';
        dropdown.style.display = isVisible ? 'none' : 'block';
    });

    // Setup navigation links
    dropdown.querySelectorAll('a[href^="#"]').forEach(link => {
        if (!link.classList.contains('logout-link')) {
            link.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdown.style.display = 'none';
                const hash = link.getAttribute('href').substring(1);
                window.location.hash = hash;
            });
        }
    });

    // Setup logout
    const logoutLink = dropdown.querySelector('.logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropdown.style.display = 'none';
            handleLogoutConfirm();
        });
    }

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!userMenuContainer.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });

    // Refresh cart
    refreshCartAfterLogin();

    console.log('✅ UI updated successfully');
}

// ==================== CẬP NHẬT HEADER USER MENU ====================
function updateHeaderUserMenu() {
    const user = getCurrentUser();

    if (user) {
        updateUIAfterLogin(user);
    } else {
        // User chưa đăng nhập
        const accountItem = document.querySelector('.header__navbar-item--account');
        if (accountItem) {
            accountItem.innerHTML = `
                <a href="#" class="header__navbar-item-link">
                    <i class="header__navbar-item-icon fa-solid fa-user"></i>
                    Tài Khoản
                </a>
            `;

            const accountLink = accountItem.querySelector('a');
            accountLink.addEventListener('click', (e) => {
                e.preventDefault();
                openModal();
            });
        }
    }
}

// ==================== LOGOUT HANDLER ====================
function handleLogoutConfirm() {
    if (confirm('Bạn có chắc muốn đăng xuất?')) {
        // Clear all user data
        localStorage.removeItem('currentUser');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        sessionStorage.removeItem('currentUser');
        window.currentUser = null;

        // Reset UI
        const accountItem = document.querySelector('.header__navbar-item--account');
        if (accountItem) {
            accountItem.innerHTML = `
                <a href="#" class="header__navbar-item-link">
                    <i class="header__navbar-item-icon fa-solid fa-user"></i>
                    Tài Khoản
                </a>
            `;

            const accountLink = accountItem.querySelector('a');
            accountLink.addEventListener('click', (e) => {
                e.preventDefault();
                openModal();
            });
        }

        // Dispatch events
        window.dispatchEvent(new CustomEvent('userLoggedOut'));
        window.dispatchEvent(new CustomEvent('cartUpdated'));

        // Show success message
        toast.success('Đăng xuất thành công', 'Hẹn gặp lại bạn!', 3000);

        // Redirect to home
        setTimeout(() => {
            window.location.hash = '';
            if (typeof window.renderHeaderCart === 'function') {
                window.renderHeaderCart();
            }
        }, 500);
    }
}

// ==================== GET CURRENT USER ====================
function getCurrentUser() {
    try {
        const userStr = localStorage.getItem('currentUser');
        if (!userStr) return null;
        return JSON.parse(userStr);
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

document.getElementById("togglePassword").onclick = function () {
    const input = document.getElementById("password");

    if (input.type === "password") {
        input.type = "text";
        this.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        input.type = "password";
        this.classList.replace("fa-eye-slash", "fa-eye");
    }
};


// ==================== EXPORT FUNCTIONS ====================
window.updateHeaderUserMenu = updateHeaderUserMenu;
window.handleLogout = handleLogoutConfirm;
window.getCurrentUser = getCurrentUser;

// ==================== AUTO UPDATE ON EVENTS ====================
window.addEventListener('userLoggedIn', () => {
    console.log('🔔 User logged in event received');
    updateHeaderUserMenu();
});

window.addEventListener('userLoggedOut', () => {
    console.log('🔔 User logged out event received');
    updateHeaderUserMenu();
});

// ==================== INIT ON PAGE LOAD ====================
document.addEventListener('DOMContentLoaded', () => {
    console.log('📋 Initializing user menu...');
    updateHeaderUserMenu();
});

// ==================== REFRESH CART AFTER LOGIN ====================
function refreshCartAfterLogin() {
    console.log('🔄 Refreshing cart after login...');

    window.dispatchEvent(new CustomEvent('cartUpdated'));

    if (typeof window.renderHeaderCart === 'function') {
        setTimeout(() => {
            window.renderHeaderCart();
        }, 500);
    }
}

console.log('✅ User menu navigation loaded');


// Listen for cart page navigation
window.addEventListener('hashchange', function () {
    const hash = window.location.hash.substring(1);

    if (hash === 'cart') {
        const currentUser = localStorage.getItem('currentUser');

        if (!currentUser) {
            console.warn('⚠️ User chưa đăng nhập, chuyển về trang đăng nhập...');

            // Hiển thị modal login
            const modal = document.querySelector('.modal');
            if (modal) {
                modal.style.display = "flex";
                setTimeout(() => {
                    modal.classList.add('active');
                }, 10);
            }

            // Hiển thị login form
            const loginForm = document.querySelector('.Login');
            const registerForm = document.querySelector('.Register');
            if (loginForm && registerForm) {
                registerForm.style.display = "none";
                loginForm.style.display = "block";
                loginForm.style.opacity = "1";
            }

            // Hiển thị thông báo
            toast.warning(
                'Yêu cầu đăng nhập',
                'Vui lòng đăng nhập để xem giỏ hàng!',
                4000
            );

            // Redirect về trang chủ
            setTimeout(() => {
                window.location.hash = '';
            }, 500);
        }
    }
});

// Kiểm tra user khi trang load
window.addEventListener('DOMContentLoaded', function () {
    console.log('🔍 Checking user session...');

    const currentUser = localStorage.getItem('currentUser');
    const accessToken = localStorage.getItem('accessToken');

    if (currentUser && accessToken) {
        try {
            const user = JSON.parse(currentUser);
            console.log('✅ User session found:', user.email);

            // Cập nhật UI
            const normalizedUser = normalizeUserData(user);
            window.currentUser = normalizedUser;
            updateUIAfterLogin(normalizedUser);

        } catch (error) {
            console.error('❌ Invalid user session:', error);
            localStorage.removeItem('currentUser');
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
        }
    } else {
        console.log('ℹ️ No user session found');
    }
});

console.log('✅ Login.js cart integration loaded');

function loginWithGoogle() {
    window.location.href = `${API_URL}/google`;
}
