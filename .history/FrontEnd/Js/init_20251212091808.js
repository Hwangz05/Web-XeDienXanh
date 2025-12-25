// FIXED init.js (no logic changes, only bug fixes)

console.log('🚀 init.js đang chạy...');

// ===== STATE MANAGEMENT =====
const initState = {
    scriptsLoaded: false,
    banner: { loading: false, ready: false, error: null },
    products: { loading: false, ready: false, error: null },
    news: { loading: false, ready: false, error: null },
    headerCart: { loading: false, ready: false, error: null }
};

// ===== WAIT FOR ALL SCRIPTS =====
async function waitForAllScripts() {
    console.log('⏳ Đang đợi tất cả scripts load...');

    const requiredFunctions = [
        'initBanners',
        'initHomePageProducts',
        'initHomePageNews',
        'initHeaderCart'
    ];

    const maxWaitTime = 10000;
    const checkInterval = 100;
    const startTime = Date.now();

    return new Promise((resolve, reject) => {
        const checkScripts = setInterval(() => {
            const allLoaded = requiredFunctions.every(funcName => {
                return typeof window[funcName] === 'function';
            });

            if (allLoaded) {
                clearInterval(checkScripts);
                console.log('✅ Tất cả scripts đã load xong!');
                initState.scriptsLoaded = true;
                resolve(true);
                return;
            }

            if (Date.now() - startTime > maxWaitTime) {
                clearInterval(checkScripts);
                const missing = requiredFunctions.filter(func => typeof window[func] !== 'function');
                console.error('❌ Timeout! Scripts chưa load:', missing);
                reject(new Error(`Timeout waiting for: ${missing.join(', ')}`));
            }
        }, checkInterval);
    });
}

// ===== WAIT FOR DOM ELEMENT =====
function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const el = document.querySelector(selector);
        if (el) return resolve(el);

        const observer = new MutationObserver(() => {
            const found = document.querySelector(selector);
            if (found) {
                observer.disconnect();
                resolve(found);
            }
        });

        observer.observe(document.body, { childList: true, subtree: true });

        setTimeout(() => {
            observer.disconnect();
            reject(new Error(`Element ${selector} not found`));
        }, timeout);
    });
}

// ===== INITIALIZATION FUNCTIONS =====
async function initializeBanner() {
    if (initState.banner.loading || initState.banner.ready) return initState.banner.ready;

    console.log('🎨 [1/4] Khởi tạo Banner...');
    initState.banner.loading = true;

    try {
        await waitForElement('.banner__slider-list');
        await window.initBanners();
        initState.banner.ready = true;
        console.log('✅ Banner OK');
        return true;

    } catch (error) {
        initState.banner.error = error;
        console.error('❌ Banner failed:', error.message);
        return false;
    } finally {
        initState.banner.loading = false;
    }
}

async function initializeProducts() {
    if (initState.products.loading || initState.products.ready) return initState.products.ready;

    console.log('🛒 [2/4] Khởi tạo Products...');
    initState.products.loading = true;

    try {
        await waitForElement('.motorbike .app__container');
        await window.initHomePageProducts();
        initState.products.ready = true;
        console.log('✅ Products OK');
        return true;
    } catch (error) {
        initState.products.error = error;
        console.error('❌ Products failed:', error.message);
        return false;
    } finally {
        initState.products.loading = false;
    }
}

async function initializeNews() {
    if (initState.news.loading || initState.news.ready) return initState.news.ready;

    console.log('📰 [3/4] Khởi tạo News...');
    initState.news.loading = true;

    try {
        await waitForElement('.news .app__container');
        await window.initHomePageNews();
        initState.news.ready = true;
        console.log('✅ News OK');
        return true;
    } catch (error) {
        initState.news.error = error;
        console.error('❌ News failed:', error.message);
        return false;
    } finally {
        initState.news.loading = false;
    }
}

async function initializeHeaderCart() {
    if (initState.headerCart.loading || initState.headerCart.ready) return initState.headerCart.ready;

    console.log('🛍️ [4/4] Khởi tạo Header Cart...');
    initState.headerCart.loading = true;

    try {
        await waitForElement('.header__cart-list');
        await window.initHeaderCart();
        initState.headerCart.ready = true;
        console.log('✅ Header Cart OK');
        return true;
    } catch (error) {
        initState.headerCart.error = error;
        console.error('❌ Header Cart failed:', error.message);
        return false;
    } finally {
        initState.headerCart.loading = false;
    }
}

// ===== MAIN INITIALIZATION =====
async function initializeApp() {
    console.log('🚀 ========== BẮT ĐẦU KHỞI TẠO ỨNG DỤNG ==========');
    const startTime = performance.now();

    try {
        await waitForAllScripts();

        console.log('📋 Scripts đã sẵn sàng, bắt đầu khởi tạo modules...');

        await initializeBanner();

        await Promise.allSettled([
            initializeProducts(),
            initializeNews()
        ]);

        await initializeHeaderCart();

        const endTime = performance.now();
        const loadTime = ((endTime - startTime) / 1000).toFixed(2);

        console.log('📊 ========== KẾT QUẢ KHỞI TẠO ==========');
        console.log(`⏱️  Thời gian: ${loadTime}s`);
        console.log(`🎨 Banner:      ${initState.banner.ready ? '✅' : '❌'}`);
        console.log(`🛒 Products:    ${initState.products.ready ? '✅' : '❌'}`);
        console.log(`📰 News:        ${initState.news.ready ? '✅' : '❌'}`);
        console.log(`🛍️ Header Cart: ${initState.headerCart.ready ? '✅' : '❌'}`);

        const allSuccess = initState.banner.ready && initState.products.ready && initState.news.ready && initState.headerCart.ready;

        if (allSuccess) {
            console.log('🎉 ỨNG DỤNG ĐÃ KHỞI TẠO HOÀN TẤT!');
            window.dispatchEvent(new CustomEvent('appInitialized', {
                detail: { state: initState, loadTime }
            }));
        } else {
            console.warn('⚠️ Một số module không khởi tạo thành công');
        }

        return initState;

    } catch (error) {
        console.error('❌ LỖI NGHIÊM TRỌNG:', error);

        await Promise.allSettled([
            initializeBanner(),
            initializeProducts(),
            initializeNews(),
            initializeHeaderCart()
        ]);

        return initState;
    }
}

// ===== PREVENT MULTIPLE RUNS =====
let isInitializing = false;
let hasInitialized = false;

async function safeInitialize() {
    if (hasInitialized) return;
    if (isInitializing) return;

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

    if (document.readyState === 'complete') {
        setTimeout(safeInitialize, 200);
    } else {
        window.addEventListener('load', () => {
            setTimeout(safeInitialize, 200);
        });
    }
}

// ===== EXPORTS =====
window.initializeApp = initializeApp;
window.initializeBanner
