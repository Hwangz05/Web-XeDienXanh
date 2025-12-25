// /FrontEnd/Js/init.js

async function initApp() {
    console.log('🚀 Khởi tạo ứng dụng...');

    try {
        // Khởi tạo banner trước
        if (window.initBanners) {
            await window.initBanners();
            console.log('✅ Banner đã load xong');
        }

        // Sau đó khởi tạo products
        if (window.initHomePageProducts) {
            await window.initHomePageProducts();
            console.log('✅ Products đã load xong');
        }

        console.log('✅ Ứng dụng đã khởi tạo hoàn tất');
    } catch (error) {
        console.error('❌ Lỗi khởi tạo:', error);
    }
}

// Chạy khi DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}