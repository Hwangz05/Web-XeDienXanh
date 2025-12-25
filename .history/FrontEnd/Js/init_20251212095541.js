/**
 * 🚀 INIT.JS - ULTIMATE FIX (NO HEADER CART)
 * Đợi TẤT CẢ scripts load xong rồi mới khởi tạo
 */

console.log('🚀 init.js đang chạy...');

// ===== STATE MANAGEMENT =====
const initState = {
    scriptsLoaded: false,
    banner: { loading: false, ready: false, error: null },
    products: { loading: false, ready: false, error: null },
    news: { loading: false, ready: false, error: null }
};

// ===== WAIT FOR ALL SCRIPTS =====

/**
 * ⭐ QUAN TRỌNG: Đợi TẤT CẢ các scripts cần thiết đã load
 */
async function waitForAllScripts() {
    console.log('⏳ Đang đợi tất cả scripts load...');

    const requiredFunctions = [
        'initBanners',
        'initHomePageProducts',
        'initHomePageNews'
    ];

    const maxWaitTime = 10000; // 10 giây
    const checkInterval = 100; // Check mỗi 100ms
    const startTime = Date.now();

    return new Promise((resolve, reject) => {
        const checkScripts = setInterval(() => {
            // Kiểm tra tất cả functions đã tồn tại chưa
            const allLoaded = requiredFunctions.every(funcName => {
                const exists = window[funcName] && typeof window[funcName] === 'function';
                if (!exists) {
                    console.log(`⏳ Đang chờ ${funcName}...`);
                }
                return exists;
            });

            if (allLoaded) {
                clearInterval(checkScripts);
                console.log('✅ Tất cả scripts đã load xong!');
                initState.scriptsLoaded = true;
                resolve(true);
                return;
            }

            // Timeout check
            if (Date.now() - startTime > maxWaitTime) {
                clearInterval(checkScripts);

                // Log chi tiết scripts nào chưa load
                const missing = requiredFunctions.filter(func =>
                    !window[func] || typeof window[func] !== 'function'
                );

                console.error('❌ Timeout! Scripts chưa load:', missing);
                reject(new Error(`Timeout waiting for: ${missing.join(', ')}`));
            }
        }, checkInterval);
    });
}

// ===== WAIT FOR DOM ELEMENT =====

function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        // Check ngay
        const element = document.querySelector(selector);
        if (element) {
            resolve(element);
            return;
        }

        // Dùng MutationObserver
        const observer = new MutationObserver(() => {
            const element = document.querySelector(selector);
            if (element) {
                observer.disconnect();
                resolve(element);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Timeout
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Element ${selector} not found`));
        }, timeout);
    });
}

// ===== INITIALIZATION FUNCTIONS =====

/**
 * 1. Khởi tạo Banner
 */
async function initializeBanner() {
    if (initState.banner.loading || initState.banner.ready) {
        return initState.banner.ready;
    }

    console.log('🎨 [1/3] Khởi tạo Banner...');
    initState.banner.loading = true;

    try {
        // Đợi container
        await waitForElement('.banner__slider-list');

        // Gọi init function
        await window.initBanners();

        initState.banner.ready = true;
        initState.banner.loading = false;
        console.log('✅ Banner OK');
        return true;

    } catch (error) {
        initState.banner.error = error;
        initState.banner.loading = false;
        console.error('❌ Banner failed:', error.message);
        return false;
    }
}

/**
 * 2. Khởi tạo Products
 */
async function initializeProducts() {
    if (initState.products.loading || initState.products.ready) {
        return initState.products.ready;
    }

    console.log('🛒 [2/3] Khởi tạo Products...');
    initState.products.loading = true;

    try {
        await waitForElement('.motorbike .app__container');
        await window.initHomePageProducts();

        initState.products.ready = true;
        initState.products.loading = false;
        console.log('✅ Products OK');
        return true;

    } catch (error) {
        initState.products.error = error;
        initState.products.loading = false;
        console.error('❌ Products failed:', error.message);
        return false;
    }
}

/**
 * 3. Khởi tạo News
 */
async function initializeNews() {
    if (initState.news.loading || initState.news.ready) {
        return initState.news.ready;
    }

    console.log('📰 [3/3] Khởi tạo News...');
    initState.news.loading = true;

    try {
        await waitForElement('.news .app__container');
        await window.initHomePageNews();

        initState.news.ready = true;
        initState.news.loading = false;
        console.log('✅ News OK');
        return true;

    } catch (error) {
        initState.news.error = error;
        initState.news.loading = false;
        console.error('❌ News failed:', error.message);
        return false;
    }
}

// ===== MAIN INITIALIZATION =====

/**
 * Khởi tạo toàn bộ ứng dụng - CHẠY SAU KHI TẤT CẢ SCRIPTS ĐÃ LOAD
 */
async function initializeApp() {
    console.log('🚀 ========== BẮT ĐẦU KHỞI TẠO ỨNG DỤNG ==========');
    const startTime = performance.now();

    try {
        // ⭐ BƯỚC 1: Đợi tất cả scripts load xong (QUAN TRỌNG!)
        await waitForAllScripts();

        console.log('📋 Scripts đã sẵn sàng, bắt đầu khởi tạo modules...');

        // ⭐ BƯỚC 2: Khởi tạo TUẦN TỰ để tránh xung đột
        console.log('🔄 Khởi tạo theo thứ tự: Banner → Products → News');

        // Banner trước (quan trọng nhất)
        await initializeBanner();

        // Products & News song song (không phụ thuộc nhau)
        await Promise.allSettled([
            initializeProducts(),
            initializeNews()
        ]);

        // ===== SUMMARY =====
        const endTime = performance.now();
        const loadTime = ((endTime - startTime) / 1000).toFixed(2);

        console.log('📊 ========== KẾT QUẢ KHỞI TẠO ==========');
        console.log(`⏱️  Thời gian: ${loadTime}s`);
        console.log(`🎨 Banner:      ${initState.banner.ready ? '✅' : '❌'}`);
        console.log(`🛒 Products:    ${initState.products.ready ? '✅' : '❌'}`);
        console.log(`📰 News:        ${initState.news.ready ? '✅' : '❌'}`);
        console.log('===========================================');

        // Check success
        const allSuccess = initState.banner.ready &&
            initState.products.ready &&
            initState.news.ready;

        if (allSuccess) {
            console.log('🎉 ỨNG DỤNG ĐÃ KHỞI TẠO HOÀN TẤT!');

            // Dispatch event
            window.dispatchEvent(new CustomEvent('appInitialized', {
                detail: { state: initState, loadTime }
            }));
        } else {
            console.warn('⚠️ Một số module không khởi tạo thành công');

            // Log chi tiết lỗi
            Object.keys(initState).forEach(key => {
                if (initState[key].error) {
                    console.error(`  - ${key}:`, initState[key].error.message);
                }
            });
        }

        return initState;

    } catch (error) {
        console.error('❌ LỖI NGHIÊM TRỌNG:', error);

        // Vẫn cố gắng khởi tạo từng phần
        console.log('🔄 Thử khởi tạo từng module riêng lẻ...');

        await Promise.allSettled([
            initializeBanner(),
            initializeProducts(),
            initializeNews()
        ]);

        return initState;
    }
}

// ===== PREVENT MULTIPLE RUNS =====

let isInitializing = false;
let hasInitialized = false;

async function safeInitialize() {
    if (hasInitialized) {
        console.warn('⚠️ App đã được khởi tạo rồi');
        return;
    }

    if (isInitializing) {
        console.warn('⚠️ App đang khởi tạo, đợi xong');
        return;
    }

    isInitializing = true;

    try {
        await initializeApp();
        hasInitialized = true;
    } finally {
        isInitializing = false;
    }
}

// ===== START APP =====

function startApp() {
    console.log('🔍 Document ready state:', document.readyState);

    // Đợi window.load - ĐẢM BẢO TẤT CẢ SCRIPTS ĐÃ LOAD
    if (document.readyState === 'complete') {
        console.log('✅ Document đã complete, khởi tạo ngay');
        setTimeout(safeInitialize, 200); // Delay nhỏ cho chắc
    } else {
        console.log('⏳ Đợi window.load...');
        window.addEventListener('load', () => {
            console.log('✅ Window.load fired');
            setTimeout(safeInitialize, 200); // Delay nhỏ cho chắc
        });
    }
}

// ===== EXPORTS =====

window.initializeApp = initializeApp;
window.initializeBanner = initializeBanner;
window.initializeProducts = initializeProducts;
window.initializeNews = initializeNews;
window.getInitState = () => ({ ...initState });

// ===== AUTO START =====

startApp();

console.log('✅ init.js loaded');/**
 * 🚀 INIT.JS - ULTIMATE FIX (NO HEADER CART)
 * Đợi TẤT CẢ scripts load xong rồi mới khởi tạo
 */

console.log('🚀 init.js đang chạy...');

// ===== STATE MANAGEMENT =====
const initState = {
    scriptsLoaded: false,
    banner: { loading: false, ready: false, error: null },
    products: { loading: false, ready: false, error: null },
    news: { loading: false, ready: false, error: null }
};

// ===== WAIT FOR ALL SCRIPTS =====

/**
 * ⭐ QUAN TRỌNG: Đợi TẤT CẢ các scripts cần thiết đã load
 */
async function waitForAllScripts() {
    console.log('⏳ Đang đợi tất cả scripts load...');

    const requiredFunctions = [
        'initBanners',
        'initHomePageProducts',
        'initHomePageNews'
    ];

    const maxWaitTime = 10000; // 10 giây
    const checkInterval = 100; // Check mỗi 100ms
    const startTime = Date.now();

    return new Promise((resolve, reject) => {
        const checkScripts = setInterval(() => {
            // Kiểm tra tất cả functions đã tồn tại chưa
            const allLoaded = requiredFunctions.every(funcName => {
                const exists = window[funcName] && typeof window[funcName] === 'function';
                if (!exists) {
                    console.log(`⏳ Đang chờ ${funcName}...`);
                }
                return exists;
            });

            if (allLoaded) {
                clearInterval(checkScripts);
                console.log('✅ Tất cả scripts đã load xong!');
                initState.scriptsLoaded = true;
                resolve(true);
                return;
            }

            // Timeout check
            if (Date.now() - startTime > maxWaitTime) {
                clearInterval(checkScripts);

                // Log chi tiết scripts nào chưa load
                const missing = requiredFunctions.filter(func =>
                    !window[func] || typeof window[func] !== 'function'
                );

                console.error('❌ Timeout! Scripts chưa load:', missing);
                reject(new Error(`Timeout waiting for: ${missing.join(', ')}`));
            }
        }, checkInterval);
    });
}

// ===== WAIT FOR DOM ELEMENT =====

function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        // Check ngay
        const element = document.querySelector(selector);
        if (element) {
            resolve(element);
            return;
        }

        // Dùng MutationObserver
        const observer = new MutationObserver(() => {
            const element = document.querySelector(selector);
            if (element) {
                observer.disconnect();
                resolve(element);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Timeout
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Element ${selector} not found`));
        }, timeout);
    });
}

// ===== INITIALIZATION FUNCTIONS =====

/**
 * 1. Khởi tạo Banner
 */
async function initializeBanner() {
    if (initState.banner.loading || initState.banner.ready) {
        return initState.banner.ready;
    }

    console.log('🎨 [1/3] Khởi tạo Banner...');
    initState.banner.loading = true;

    try {
        // Đợi container
        await waitForElement('.banner__slider-list');

        // Gọi init function
        await window.initBanners();

        initState.banner.ready = true;
        initState.banner.loading = false;
        console.log('✅ Banner OK');
        return true;

    } catch (error) {
        initState.banner.error = error;
        initState.banner.loading = false;
        console.error('❌ Banner failed:', error.message);
        return false;
    }
}

/**
 * 2. Khởi tạo Products
 */
async function initializeProducts() {
    if (initState.products.loading || initState.products.ready) {
        return initState.products.ready;
    }

    console.log('🛒 [2/3] Khởi tạo Products...');
    initState.products.loading = true;

    try {
        await waitForElement('.motorbike .app__container');
        await window.initHomePageProducts();

        initState.products.ready = true;
        initState.products.loading = false;
        console.log('✅ Products OK');
        return true;

    } catch (error) {
        initState.products.error = error;
        initState.products.loading = false;
        console.error('❌ Products failed:', error.message);
        return false;
    }
}

/**
 * 3. Khởi tạo News
 */
async function initializeNews() {
    if (initState.news.loading || initState.news.ready) {
        return initState.news.ready;
    }

    console.log('📰 [3/3] Khởi tạo News...');
    initState.news.loading = true;

    try {
        await waitForElement('.news .app__container');
        await window.initHomePageNews();

        initState.news.ready = true;
        initState.news.loading = false;
        console.log('✅ News OK');
        return true;

    } catch (error) {
        initState.news.error = error;
        initState.news.loading = false;
        console.error('❌ News failed:', error.message);
        return false;
    }
}

// ===== MAIN INITIALIZATION =====

/**
 * Khởi tạo toàn bộ ứng dụng - CHẠY SAU KHI TẤT CẢ SCRIPTS ĐÃ LOAD
 */
async function initializeApp() {
    console.log('🚀 ========== BẮT ĐẦU KHỞI TẠO ỨNG DỤNG ==========');
    const startTime = performance.now();

    try {
        // ⭐ BƯỚC 1: Đợi tất cả scripts load xong (QUAN TRỌNG!)
        await waitForAllScripts();

        console.log('📋 Scripts đã sẵn sàng, bắt đầu khởi tạo modules...');

        // ⭐ BƯỚC 2: Khởi tạo TUẦN TỰ để tránh xung đột
        console.log('🔄 Khởi tạo theo thứ tự: Banner → Products → News');

        // Banner trước (quan trọng nhất)
        await initializeBanner();

        // Products & News song song (không phụ thuộc nhau)
        await Promise.allSettled([
            initializeProducts(),
            initializeNews()
        ]);

        // ===== SUMMARY =====
        const endTime = performance.now();
        const loadTime = ((endTime - startTime) / 1000).toFixed(2);

        console.log('📊 ========== KẾT QUẢ KHỞI TẠO ==========');
        console.log(`⏱️  Thời gian: ${loadTime}s`);
        console.log(`🎨 Banner:      ${initState.banner.ready ? '✅' : '❌'}`);
        console.log(`🛒 Products:    ${initState.products.ready ? '✅' : '❌'}`);
        console.log(`📰 News:        ${initState.news.ready ? '✅' : '❌'}`);
        console.log('===========================================');

        // Check success
        const allSuccess = initState.banner.ready &&
            initState.products.ready &&
            initState.news.ready;

        if (allSuccess) {
            console.log('🎉 ỨNG DỤNG ĐÃ KHỞI TẠO HOÀN TẤT!');

            // Dispatch event
            window.dispatchEvent(new CustomEvent('appInitialized', {
                detail: { state: initState, loadTime }
            }));
        } else {
            console.warn('⚠️ Một số module không khởi tạo thành công');

            // Log chi tiết lỗi
            Object.keys(initState).forEach(key => {
                if (initState[key].error) {
                    console.error(`  - ${key}:`, initState[key].error.message);
                }
            });
        }

        return initState;

    } catch (error) {
        console.error('❌ LỖI NGHIÊM TRỌNG:', error);

        // Vẫn cố gắng khởi tạo từng phần
        console.log('🔄 Thử khởi tạo từng module riêng lẻ...');

        await Promise.allSettled([
            initializeBanner(),
            initializeProducts(),
            initializeNews()
        ]);

        return initState;
    }
}

// ===== PREVENT MULTIPLE RUNS =====

let isInitializing = false;
let hasInitialized = false;

async function safeInitialize() {
    if (hasInitialized) {
        console.warn('⚠️ App đã được khởi tạo rồi');
        return;
    }

    if (isInitializing) {
        console.warn('⚠️ App đang khởi tạo, đợi xong');
        return;
    }

    isInitializing = true;

    try {
        await initializeApp();
        hasInitialized = true;
    } finally {
        isInitializing = false;
    }
}

// ===== START APP =====

function startApp() {
    console.log('🔍 Document ready state:', document.readyState);

    // Đợi window.load - ĐẢM BẢO TẤT CẢ SCRIPTS ĐÃ LOAD
    if (document.readyState === 'complete') {
        console.log('✅ Document đã complete, khởi tạo ngay');
        setTimeout(safeInitialize, 200); // Delay nhỏ cho chắc
    } else {
        console.log('⏳ Đợi window.load...');
        window.addEventListener('load', () => {
            console.log('✅ Window.load fired');
            setTimeout(safeInitialize, 200); // Delay nhỏ cho chắc
        });
    }
}

// ===== EXPORTS =====

window.initializeApp = initializeApp;
window.initializeBanner = initializeBanner;
window.initializeProducts = initializeProducts;
window.initializeNews = initializeNews;
window.getInitState = () => ({ ...initState });

// ===== AUTO START =====

startApp();

console.log('✅ init.js loaded');