/**
 * 🚀 INIT.JS - FIXED VERSION
 * Quản lý khởi tạo đồng bộ và tránh xung đột
 */

console.log('🚀 init.js đang chạy...');

// ===== CONFIGURATION =====
const INIT_CONFIG = {
    maxWaitTime: 5000,     // Chờ tối đa 5s cho mỗi module
    checkInterval: 100,    // Check mỗi 100ms
    retryAttempts: 3
};

// ===== STATE MANAGEMENT =====
const initState = {
    banner: { loading: false, ready: false, error: null },
    products: { loading: false, ready: false, error: null },
    news: { loading: false, ready: false, error: null },
    headerCart: { loading: false, ready: false, error: null }
};

// ===== UTILITY FUNCTIONS =====

/**
 * Đợi một function global sẵn sàng
 */
function waitForFunction(funcName, timeout = INIT_CONFIG.maxWaitTime) {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();

        const checkInterval = setInterval(() => {
            // Check nếu function đã tồn tại
            if (window[funcName] && typeof window[funcName] === 'function') {
                clearInterval(checkInterval);
                console.log(`✅ ${funcName} đã sẵn sàng`);
                resolve(window[funcName]);
                return;
            }

            // Check timeout
            if (Date.now() - startTime > timeout) {
                clearInterval(checkInterval);
                console.warn(`⚠️ Timeout: ${funcName} không tìm thấy sau ${timeout}ms`);
                reject(new Error(`Timeout waiting for ${funcName}`));
            }
        }, INIT_CONFIG.checkInterval);
    });
}

/**
 * Đợi element DOM sẵn sàng
 */
function waitForElement(selector, timeout = INIT_CONFIG.maxWaitTime) {
    return new Promise((resolve, reject) => {
        // Check ngay lập tức
        const element = document.querySelector(selector);
        if (element) {
            resolve(element);
            return;
        }

        // Sử dụng MutationObserver để watch DOM changes
        const observer = new MutationObserver((mutations, obs) => {
            const element = document.querySelector(selector);
            if (element) {
                obs.disconnect();
                resolve(element);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Timeout fallback
        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Timeout: Element ${selector} not found`));
        }, timeout);
    });
}

// ===== INITIALIZATION FUNCTIONS =====

/**
 * 1. Khởi tạo Banner (Ưu tiên cao nhất)
 */
async function initializeBanner() {
    if (initState.banner.loading || initState.banner.ready) {
        console.log('⏭️ Banner đã được khởi tạo, bỏ qua');
        return initState.banner.ready;
    }

    console.log('🎨 [1/4] Đang khởi tạo Banner...');
    initState.banner.loading = true;

    try {
        // Đợi banner container
        await waitForElement('.banner__slider-list', 3000);

        // Đợi init function
        if (!window.initBanners) {
            console.log('⏳ Đợi initBanners function...');
            await waitForFunction('initBanners', 3000);
        }

        // Khởi tạo
        await window.initBanners();

        initState.banner.ready = true;
        initState.banner.loading = false;
        console.log('✅ Banner khởi tạo thành công');
        return true;

    } catch (error) {
        initState.banner.error = error;
        initState.banner.loading = false;
        console.error('❌ Lỗi khởi tạo Banner:', error.message);
        return false;
    }
}

/**
 * 2. Khởi tạo Products
 */
async function initializeProducts() {
    if (initState.products.loading || initState.products.ready) {
        console.log('⏭️ Products đã được khởi tạo, bỏ qua');
        return initState.products.ready;
    }

    console.log('🛒 [2/4] Đang khởi tạo Products...');
    initState.products.loading = true;

    try {
        // Đợi products container
        await waitForElement('.motorbike .app__container', 3000);

        // Đợi init function
        if (!window.initHomePageProducts) {
            console.log('⏳ Đợi initHomePageProducts function...');
            await waitForFunction('initHomePageProducts', 3000);
        }

        // Khởi tạo
        await window.initHomePageProducts();

        initState.products.ready = true;
        initState.products.loading = false;
        console.log('✅ Products khởi tạo thành công');
        return true;

    } catch (error) {
        initState.products.error = error;
        initState.products.loading = false;
        console.error('❌ Lỗi khởi tạo Products:', error.message);
        return false;
    }
}

/**
 * 3. Khởi tạo News
 */
async function initializeNews() {
    if (initState.news.loading || initState.news.ready) {
        console.log('⏭️ News đã được khởi tạo, bỏ qua');
        return initState.news.ready;
    }

    console.log('📰 [3/4] Đang khởi tạo News...');
    initState.news.loading = true;

    try {
        // Đợi news container
        await waitForElement('.news .app__container', 3000);

        // Đợi init function
        if (!window.initHomePageNews) {
            console.log('⏳ Đợi initHomePageNews function...');
            await waitForFunction('initHomePageNews', 3000);
        }

        // Khởi tạo
        await window.initHomePageNews();

        initState.news.ready = true;
        initState.news.loading = false;
        console.log('✅ News khởi tạo thành công');
        return true;

    } catch (error) {
        initState.news.error = error;
        initState.news.loading = false;
        console.error('❌ Lỗi khởi tạo News:', error.message);
        return false;
    }
}

/**
 * 4. Khởi tạo Header Cart (Cuối cùng - không block UI)
 */
async function initializeHeaderCart() {
    if (initState.headerCart.loading || initState.headerCart.ready) {
        console.log('⏭️ Header Cart đã được khởi tạo, bỏ qua');
        return initState.headerCart.ready;
    }

    console.log('🛍️ [4/4] Đang khởi tạo Header Cart...');
    initState.headerCart.loading = true;

    try {
        // Đợi cart container - TĂNG TIMEOUT
        const cartContainer = await waitForElement('.header__car-list', 5000);
        if (!cartContainer) {
            throw new Error('Cart container not found');
        }

        // Check function existence - CHỜ DÀI HƠN
        let attempts = 0;
        while (!window.initHeaderCart && attempts < 50) {
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }

        if (!window.initHeaderCart) {
            throw new Error('initHeaderCart function not found');
        }

        console.log('✅ initHeaderCart function found');

        // Khởi tạo
        await window.initHeaderCart();

        initState.headerCart.ready = true;
        initState.headerCart.loading = false;
        console.log('✅ Header Cart khởi tạo thành công');
        return true;

    } catch (error) {
        initState.headerCart.error = error;
        initState.headerCart.loading = false;
        console.error('❌ Lỗi khởi tạo Header Cart:', error.message);
        // KHÔNG throw - để app vẫn chạy được
        return false;
    }
}

// ===== MAIN INITIALIZATION SEQUENCE =====

/**
 * Khởi tạo toàn bộ ứng dụng theo thứ tự ưu tiên
 * QUAN TRỌNG: Chạy TUẦN TỰ để tránh xung đột
 */
async function initializeApp() {
    console.log('🚀 ========== BẮT ĐẦU KHỞI TẠO ỨNG DỤNG ==========');
    const startTime = performance.now();

    try {
        // ✅ CHẠY TUẦN TỰ - Đảm bảo Banner load xong trước
        console.log('📋 Khởi tạo theo thứ tự: Banner → Products → News → Header Cart');

        // 1. Banner (PHẢI load xong trước)
        await initializeBanner();

        // 2. Products và News (có thể song song)
        await Promise.allSettled([
            initializeProducts(),
            initializeNews()
        ]);

        // 3. Header Cart (load cuối, không block UI)
        // Delay 500ms để đảm bảo các module khác đã ổn định
        setTimeout(() => {
            initializeHeaderCart().catch(err => {
                console.warn('⚠️ Header Cart init failed (non-critical):', err.message);
            });
        }, 500);

        // ===== SUMMARY =====
        const endTime = performance.now();
        const loadTime = ((endTime - startTime) / 1000).toFixed(2);

        console.log('📊 ========== KẾT QUẢ KHỞI TẠO ==========');
        console.log(`⏱️ Thời gian: ${loadTime}s`);
        console.log(`🎨 Banner:      ${initState.banner.ready ? '✅' : '❌'}`);
        console.log(`🛒 Products:    ${initState.products.ready ? '✅' : '❌'}`);
        console.log(`📰 News:        ${initState.news.ready ? '✅' : '❌'}`);
        console.log(`🛍️ Header Cart: ${initState.headerCart.ready ? '✅ (async)' : '⏳ (loading)'}`);
        console.log('============================================');

        // Check critical modules
        const criticalSuccess = initState.banner.ready &&
            initState.products.ready &&
            initState.news.ready;

        if (criticalSuccess) {
            console.log('🎉 Ứng dụng đã khởi tạo hoàn tất!');

            // Dispatch event
            window.dispatchEvent(new CustomEvent('appInitialized', {
                detail: {
                    state: initState,
                    loadTime
                }
            }));
        } else {
            console.warn('⚠️ Một số module quan trọng không khởi tạo thành công');
        }

        return initState;

    } catch (error) {
        console.error('❌ Lỗi nghiêm trọng khi khởi tạo:', error);
        return initState;
    }
}

// ===== CLEANUP & SAFETY =====

/**
 * Prevent multiple initializations
 */
let isInitializing = false;

async function safeInitialize() {
    if (isInitializing) {
        console.warn('⚠️ Khởi tạo đang chạy, bỏ qua lần gọi này');
        return;
    }

    isInitializing = true;
    try {
        await initializeApp();
    } finally {
        isInitializing = false;
    }
}

// ===== AUTO-START =====

function startApp() {
    console.log('🔍 Checking document ready state:', document.readyState);

    if (document.readyState === 'loading') {
        console.log('⏳ Đang đợi DOMContentLoaded...');
        document.addEventListener('DOMContentLoaded', () => {
            console.log('✅ DOMContentLoaded fired');
            // Delay nhỏ để đảm bảo tất cả scripts đã load
            setTimeout(safeInitialize, 100);
        });
    } else {
        console.log('✅ DOM đã sẵn sàng');
        // Delay nhỏ nếu DOM đã ready
        setTimeout(safeInitialize, 100);
    }
}

// ===== EXPORTS =====

window.initializeApp = initializeApp;
window.initializeBanner = initializeBanner;
window.initializeProducts = initializeProducts;
window.initializeNews = initializeNews;
window.initializeHeaderCart = initializeHeaderCart;
window.getInitState = () => initState;

// ===== START =====

startApp();

console.log('✅ init.js loaded and ready');