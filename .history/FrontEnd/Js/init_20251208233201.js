/**
 * 🚀 INIT.JS - File khởi tạo tổng cho Homepage
 * Quản lý thứ tự load và khởi tạo các modules
 */



console.log('🚀 init.js đang chạy...');
console.log('🔍 Checking loaded functions:');
console.log('- window.initBanners:', typeof window.initBanners);
console.log('- window.initHomePageProducts:', typeof window.initHomePageProducts);
console.log('- window.initHomePageNews:', typeof window.initHomePageNews);

// ===== CONFIGURATION =====
const INIT_CONFIG = {
    retryAttempts: 3,
    retryDelay: 500, // ms
    timeout: 10000   // 10s timeout
};

// ===== UTILITY FUNCTIONS =====
function waitForFunction(funcName, maxAttempts = 10, delay = 100) {
    return new Promise((resolve, reject) => {
        let attempts = 0;

        const checkInterval = setInterval(() => {
            attempts++;

            if (window[funcName] && typeof window[funcName] === 'function') {
                clearInterval(checkInterval);
                console.log(`✅ ${funcName} đã sẵn sàng`);
                resolve(window[funcName]);
            } else if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
                console.warn(`⚠️ ${funcName} không tìm thấy sau ${maxAttempts} lần thử`);
                reject(new Error(`${funcName} not found`));
            }
        }, delay);
    });
}

// ===== INITIALIZATION FUNCTIONS =====

/**
 * Khởi tạo Banner
 */
async function initializeBanner() {
    console.log('🎨 Đang khởi tạo Banner...');

    try {
        // Check if function exists
        if (!window.initBanners) {
            console.warn('⚠️ initBanners chưa được load, đang đợi...');
            await waitForFunction('initBanners');
        }

        await window.initBanners();
        console.log('✅ Banner đã khởi tạo thành công');
        return true;
    } catch (error) {
        console.error('❌ Lỗi khởi tạo Banner:', error);
        return false;
    }
}

/**
 * Khởi tạo Products
 */
async function initializeProducts() {
    console.log('🛒 Đang khởi tạo Products...');

    try {
        // Check if function exists
        if (!window.initHomePageProducts) {
            console.warn('⚠️ initHomePageProducts chưa được load, đang đợi...');
            await waitForFunction('initHomePageProducts');
        }

        await window.initHomePageProducts();
        console.log('✅ Products đã khởi tạo thành công');
        return true;
    } catch (error) {
        console.error('❌ Lỗi khởi tạo Products:', error);
        return false;
    }
}

/**
 * Khởi tạo News
 */
async function initializeNews() {
    console.log('📰 Đang khởi tạo News...');

    try {
        // Check if function exists
        if (!window.initHomePageNews) {
            console.warn('⚠️ initHomePageNews chưa được load, đang đợi...');
            await waitForFunction('initHomePageNews');
        }

        await window.initHomePageNews();
        console.log('✅ News đã khởi tạo thành công');
        return true;
    } catch (error) {
        console.error('❌ Lỗi khởi tạo News:', error);
        return false;
    }
}

// ===== MAIN INITIALIZATION =====

/**
 * Khởi tạo toàn bộ ứng dụng
 * Chạy các modules theo thứ tự ưu tiên
 */
async function initializeApp() {
    console.log('🚀 ========== BẮT ĐẦU KHỞI TẠO ỨNG DỤNG ==========');

    const startTime = performance.now();
    const results = {
        banner: false,
        products: false,
        news: false
    };

    try {
        // 1. Khởi tạo Banner (ưu tiên cao nhất - hiển thị đầu tiên)
        results.banner = await initializeBanner();

        // 2. Khởi tạo Products và News song song (tối ưu performance)
        const [productsResult, newsResult] = await Promise.allSettled([
            initializeProducts(),
            initializeNews()
        ]);

        results.products = productsResult.status === 'fulfilled' && productsResult.value;
        results.news = newsResult.status === 'fulfilled' && newsResult.value;

        // Summary
        const endTime = performance.now();
        const loadTime = ((endTime - startTime) / 1000).toFixed(2);

        console.log('📊 ========== KẾT QUẢ KHỞI TẠO ==========');
        console.log(`⏱️ Thời gian: ${loadTime}s`);
        console.log(`🎨 Banner: ${results.banner ? '✅' : '❌'}`);
        console.log(`🛒 Products: ${results.products ? '✅' : '❌'}`);
        console.log(`📰 News: ${results.news ? '✅' : '❌'}`);
        console.log('===========================================');

        // Check if all critical modules loaded
        const allSuccess = results.banner && results.products && results.news;

        if (allSuccess) {
            console.log('🎉 Ứng dụng đã khởi tạo hoàn tất!');

            // Dispatch custom event for other scripts
            window.dispatchEvent(new CustomEvent('appInitialized', {
                detail: { results, loadTime }
            }));
        } else {
            console.warn('⚠️ Một số module không khởi tạo thành công');
        }

        return results;

    } catch (error) {
        console.error('❌ Lỗi nghiêm trọng khi khởi tạo ứng dụng:', error);
        return results;
    }
}

// ===== AUTO-RUN =====

/**
 * Tự động chạy khi DOM sẵn sàng
 */
function startApp() {
    if (document.readyState === 'loading') {
        console.log('⏳ Đang đợi DOM load...');
        document.addEventListener('DOMContentLoaded', () => {
            console.log('✅ DOM đã load xong');
            initializeApp();
        });
    } else {
        console.log('✅ DOM đã sẵn sàng');
        initializeApp();
    }
}

// Export for manual control if needed
window.initializeApp = initializeApp;

// Start the app
startApp();