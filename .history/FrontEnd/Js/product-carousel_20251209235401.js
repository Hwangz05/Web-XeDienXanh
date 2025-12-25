/**
 * 🎠 PRODUCT CAROUSEL HANDLER
 * Xử lý nút Next/Prev cho carousel sản phẩm
 */

console.log('🎠 product-carousel.js đã chạy');

// Configuration
const PRODUCT_CONFIG = {
    itemsPerSlide: {
        desktop: 4,    // Hiển thị 4 sản phẩm/slide trên desktop
        tablet: 2,     // 2 sản phẩm/slide trên tablet
        mobile: 1      // 1 sản phẩm/slide trên mobile
    },
    animationDuration: 500  // ms
};

class ProductCarousel {
    constructor(sectionSelector) {
        this.section = document.querySelector(sectionSelector);
        if (!this.section) {
            console.warn(`⚠️ Không tìm thấy section: ${sectionSelector}`);
            return;
        }

        this.container = this.section.querySelector('.row.app__container');
        this.prevBtn = this.section.querySelector('.product__buttons-prev');
        this.nextBtn = this.section.querySelector('.product__buttons-next');

        this.currentIndex = 0;
        this.itemsPerSlide = this.getItemsPerSlide();

        this.init();
    }

    init() {
        if (!this.container || !this.prevBtn || !this.nextBtn) {
            console.warn('⚠️ Thiếu container hoặc buttons');
            return;
        }

        // Bind events
        this.prevBtn.addEventListener('click', () => this.prev());
        this.nextBtn.addEventListener('click', () => this.next());

        // Responsive
        window.addEventListener('resize', () => {
            this.itemsPerSlide = this.getItemsPerSlide();
            this.updateCarousel();
        });

        this.updateCarousel();
        console.log('✅ Carousel initialized');
    }

    getItemsPerSlide() {
        const width = window.innerWidth;
        if (width >= 1024) return PRODUCT_CONFIG.itemsPerSlide.desktop;
        if (width >= 740) return PRODUCT_CONFIG.itemsPerSlide.tablet;
        return PRODUCT_CONFIG.itemsPerSlide.mobile;
    }

    getTotalItems() {
        return this.container.querySelectorAll('.col').length;
    }

    getMaxIndex() {
        const total = this.getTotalItems();
        return Math.max(0, Math.ceil(total / this.itemsPerSlide) - 1);
    }

    next() {
        const maxIndex = this.getMaxIndex();
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
            this.updateCarousel();
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }

    updateCarousel() {
        const items = this.container.querySelectorAll('.col');
        const maxIndex = this.getMaxIndex();

        // Update button states
        this.prevBtn.disabled = this.currentIndex === 0;
        this.nextBtn.disabled = this.currentIndex >= maxIndex;

        // Update button visibility
        this.prevBtn.style.opacity = this.currentIndex === 0 ? '0.3' : '1';
        this.nextBtn.style.opacity = this.currentIndex >= maxIndex ? '0.3' : '1';
        this.prevBtn.style.cursor = this.currentIndex === 0 ? 'not-allowed' : 'pointer';
        this.nextBtn.style.cursor = this.currentIndex >= maxIndex ? 'not-allowed' : 'pointer';

        // Calculate offset
        const itemWidth = items[0]?.offsetWidth || 0;
        const gap = 16; // Grid gap
        const offset = -(this.currentIndex * this.itemsPerSlide * (itemWidth + gap));

        // Apply transform
        this.container.style.transition = `transform ${PRODUCT_CONFIG.animationDuration}ms ease-in-out`;
        this.container.style.transform = `translateX(${offset}px)`;

        console.log('📊 Carousel updated:', {
            currentIndex: this.currentIndex,
            maxIndex: maxIndex,
            totalItems: this.getTotalItems(),
            itemsPerSlide: this.itemsPerSlide,
            offset: offset
        });
    }
}

// Initialize carousels sau khi products được load
function initProductCarousels() {
    console.log('🎠 Initializing product carousels...');

    // Đợi một chút để đảm bảo DOM đã được render
    setTimeout(() => {
        // Carousel cho xe máy điện
        const motorbikeCarousel = new ProductCarousel('.motorbike');

        // Carousel cho xe đạp điện
        const bicycleCarousel = new ProductCarousel('.bicycle');

        console.log('✅ Product carousels initialized');
    }, 500);
}

// Export để init.js có thể gọi
window.initProductCarousels = initProductCarousels;

// Auto-init nếu DOM đã sẵn sàng
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductCarousels);
} else {
    initProductCarousels();
}