// Product Slider - Simple and Clean like SMB Vietnam
class ProductSlider {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        if (!this.container) {
            console.warn(`⚠️ Không tìm thấy container: ${containerSelector}`);
            return;
        }

        this.productContainer = this.container.querySelector('.row.app__container');
        this.prevBtn = this.container.querySelector('.product__buttons-prev');
        this.nextBtn = this.container.querySelector('.product__buttons-next');

        if (!this.productContainer || !this.prevBtn || !this.nextBtn) {
            console.warn(`⚠️ Thiếu elements trong: ${containerSelector}`);
            return;
        }

        this.currentIndex = 0;
        this.itemsToShow = this.getItemsToShow();
        this.itemsToScroll = this.itemsToShow;
        this.items = Array.from(this.productContainer.querySelectorAll('.col'));
        this.totalItems = this.items.length;
        this.isAnimating = false;

        console.log(`🎠 ProductSlider init for ${containerSelector}:`, {
            totalItems: this.totalItems,
            itemsToShow: this.itemsToShow
        });

        this.init();
    }

    getItemsToShow() {
        const width = window.innerWidth;
        if (width <= 739) return 1;      // Mobile: 1 item
        if (width <= 1023) return 2;     // Tablet: 2 items
        return 4;                         // Desktop: 4 items
    }

    init() {
        if (this.totalItems === 0) {
            console.warn('⚠️ Không có items để slide');
            return;
        }

        this.setupContainer();
        this.setItemWidths();

        this.prevBtn.addEventListener('click', () => this.slide('prev'));
        this.nextBtn.addEventListener('click', () => this.slide('next'));

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                this.itemsToShow = this.getItemsToShow();
                this.itemsToScroll = this.itemsToShow;
                this.currentIndex = 0;
                this.setItemWidths();
                this.updateSlider(false);
                this.updateButtonStates();
            }, 150);
        });

        this.updateButtonStates();
        this.addTouchSupport();

        console.log('✅ ProductSlider initialized successfully');
    }

    setupContainer() {
        // Setup container cha
        this.container.style.overflow = 'hidden';
        this.container.style.position = 'relative';

        // Setup product container
        this.productContainer.style.display = 'flex';
        this.productContainer.style.flexWrap = 'nowrap';
        this.productContainer.style.transition = 'transform 0.5s ease-in-out';
        this.productContainer.style.gap = '0';
    }

    setItemWidths() {
        const containerWidth = this.container.offsetWidth;
        const gap = this.getGapSize();
        const itemWidth = (containerWidth - (gap * (this.itemsToShow - 1))) / this.itemsToShow;

        this.items.forEach((item, index) => {
            item.style.flex = '0 0 auto';
            item.style.width = `${itemWidth}px`;
            item.style.marginRight = index < this.items.length - 1 ? `${gap}px` : '0';
        });
    }

    slide(direction) {
        if (this.isAnimating) return;

        const maxIndex = Math.max(0, this.totalItems - this.itemsToShow);

        if (direction === 'next') {
            this.currentIndex = Math.min(this.currentIndex + this.itemsToScroll, maxIndex);
        } else {
            this.currentIndex = Math.max(this.currentIndex - this.itemsToScroll, 0);
        }

        this.updateSlider(true);
        this.updateButtonStates();
    }

    updateSlider(animate = true) {
        if (animate) {
            this.isAnimating = true;
            setTimeout(() => {
                this.isAnimating = false;
            }, 500);
        }

        const containerWidth = this.container.offsetWidth;
        const gap = this.getGapSize();
        const itemWidth = (containerWidth - (gap * (this.itemsToShow - 1))) / this.itemsToShow;
        const offset = -(this.currentIndex * (itemWidth + gap));

        this.productContainer.style.transform = `translateX(${offset}px)`;
    }

    getGapSize() {
        const width = window.innerWidth;
        if (width <= 739) return 0;
        if (width <= 1023) return 10;
        return 20;
    }

    updateButtonStates() {
        const maxIndex = Math.max(0, this.totalItems - this.itemsToShow);

        if (this.currentIndex === 0) {
            this.prevBtn.style.opacity = '0.3';
            this.prevBtn.style.cursor = 'not-allowed';
            this.prevBtn.disabled = true;
        } else {
            this.prevBtn.style.opacity = '1';
            this.prevBtn.style.cursor = 'pointer';
            this.prevBtn.disabled = false;
        }

        if (this.currentIndex >= maxIndex) {
            this.nextBtn.style.opacity = '0.3';
            this.nextBtn.style.cursor = 'not-allowed';
            this.nextBtn.disabled = true;
        } else {
            this.nextBtn.style.opacity = '1';
            this.nextBtn.style.cursor = 'pointer';
            this.nextBtn.disabled = false;
        }
    }

    addTouchSupport() {
        let touchStartX = 0;
        let touchEndX = 0;

        this.productContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        this.productContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.slide('next');
                } else {
                    this.slide('prev');
                }
            }
        });
    }

    // ✅ THÊM: Method để refresh slider khi có data mới
    refresh() {
        this.items = Array.from(this.productContainer.querySelectorAll('.col'));
        this.totalItems = this.items.length;
        this.currentIndex = 0;

        if (this.totalItems > 0) {
            this.setItemWidths();
            this.updateSlider(false);
            this.updateButtonStates();
            console.log('🔄 Slider refreshed with', this.totalItems, 'items');
        }
    }
}

// ✅ EXPORT function để gọi SAU KHI products đã load
function initProductSliders() {
    console.log('🎠 Initializing product sliders...');

    // Chờ một chút để đảm bảo DOM đã render xong
    setTimeout(() => {
        const motorbikeSlider = new ProductSlider('.motorbike');
        const bicycleSlider = new ProductSlider('.bicycle');

        // Lưu instances để có thể refresh sau
        window.productSliders = {
            motorbike: motorbikeSlider,
            bicycle: bicycleSlider
        };

        console.log('✅ Product sliders initialized');
    }, 300);
}

// ✅ Export để các file khác có thể gọi
window.initProductSliders = initProductSliders;

// ✅ XÓA phần auto-init này đi (vì products chưa có)
// document.addEventListener('DOMContentLoaded', function () {
//     new ProductSlider('.motorbike');
//     new ProductSlider('.bicycle');
// });

console.log('✅ product.js loaded - initProductSliders available');