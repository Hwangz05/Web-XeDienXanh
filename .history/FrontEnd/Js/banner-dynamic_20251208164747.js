// Configuration
const API_BASE_URL = 'http://localhost:3000/api';
console.log('🎬 START: banner-dynamic.js bắt đầu load');

// API Functions
async function fetchBanners() {
    try {
        console.log('📡 Đang tải banners từ API...');
        const response = await fetch(`${API_BASE_URL}/banners`);
        if (!response.ok) throw new Error('Failed to fetch banners');
        const data = await response.json();
        console.log('✅ Đã tải được:', data.length, 'banners');

        // Lọc banner active và trong khoảng thời gian
        const activeBanners = filterActiveBanners(data);
        console.log('✅ Banners active:', activeBanners.length);

        return activeBanners;
    } catch (error) {
        console.error('❌ Error fetching banners:', error);
        return [];
    }
}

// Filter active banners
function filterActiveBanners(banners) {
    const now = new Date();

    return banners.filter(banner => {
        // Kiểm tra is_active
        if (!banner.is_active) return false;

        // Kiểm tra start_date
        if (banner.start_date) {
            const startDate = new Date(banner.start_date);
            if (now < startDate) return false;
        }

        // Kiểm tra end_date
        if (banner.end_date) {
            const endDate = new Date(banner.end_date);
            if (now > endDate) return false;
        }

        return true;
    }).sort((a, b) => {
        // Sắp xếp theo position
        const posA = parseInt(a.position) || 999;
        const posB = parseInt(b.position) || 999;
        return posA - posB;
    });
}

// Render Functions
function renderBannerSlides(banners) {
    const sliderList = document.querySelector('.banner__slider-list');

    if (!sliderList) {
        console.error('❌ Không tìm thấy .banner__slider-list');
        return;
    }

    if (banners.length === 0) {
        sliderList.innerHTML = `
            <div class="banner__slider-list-item">
                <img src="/Access/Images/default-banner.jpg" alt="Default Banner">
            </div>
        `;
        return;
    }

    sliderList.innerHTML = banners.map(banner => {
        const link = banner.link || '#';
        const hasLink = banner.link && banner.link !== '#';

        return `
            <div class="banner__slider-list-item" data-banner-id="${banner.id}">
                ${hasLink ? `<a href="${link}" class="banner__link">` : ''}
                    <img src="${banner.image_url}" 
                         alt="${banner.title}"
                         title="${banner.title}"
                         onerror="this.src='/Access/Images/default-banner.jpg'">
                ${hasLink ? '</a>' : ''}
            </div>
        `;
    }).join('');

    console.log('✅ Đã render', banners.length, 'banner slides');
}

function renderBannerDots(banners) {
    const dotsContainer = document.querySelector('.banner__dots');

    if (!dotsContainer) {
        console.error('❌ Không tìm thấy .banner__dots');
        return;
    }

    if (banners.length === 0) {
        dotsContainer.innerHTML = '<li class="banner__dots--active"></li>';
        return;
    }

    dotsContainer.innerHTML = banners.map((_, index) => {
        return `<li ${index === 0 ? 'class="banner__dots--active"' : ''}></li>`;
    }).join('');

    console.log('✅ Đã render', banners.length, 'dots');

    console.log('✅ Đã render', banners.length, 'banner slides');
    console.log('📊 Total slides in DOM:', document.querySelectorAll('.banner__slider-list-item').length);
}

// Banner Slider Logic
function initBannerSlider() {
    const sliderList = document.querySelector('.banner__slider-list');
    const dots = document.querySelectorAll('.banner__dots li');
    const prevBtn = document.querySelector('.banner__buttons-prev');
    const nextBtn = document.querySelector('.banner__buttons-next');

    if (!sliderList) {
        console.error('❌ Không tìm thấy slider elements');
        return;
    }

    const slides = document.querySelectorAll('.banner__slider-list-item');
    const totalSlides = slides.length;

    if (totalSlides === 0) {
        console.warn('⚠️ Không có slides nào');
        return;
    }

    let currentIndex = 0;
    let autoSlideInterval;

    // Update slider position
    function updateSlider() {
        const offset = -currentIndex * 100;
        sliderList.style.transform = `translateX(${offset}%)`;

        // Update dots
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add('banner__dots--active');
            } else {
                dot.classList.remove('banner__dots--active');
            }
        });
    }

    // Next slide
    function nextSlide() {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateSlider();
    }

    // Previous slide
    function prevSlide() {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        updateSlider();
    }

    // Go to specific slide
    function goToSlide(index) {
        currentIndex = index;
        updateSlider();
    }

    // Auto slide
    function startAutoSlide() {
        stopAutoSlide(); // Clear existing interval
        autoSlideInterval = setInterval(nextSlide, 5000); // 5 seconds
    }

    function stopAutoSlide() {
        if (autoSlideInterval) {
            clearInterval(autoSlideInterval);
        }
    }

    // Event listeners
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            startAutoSlide(); // Reset auto slide timer
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            startAutoSlide(); // Reset auto slide timer
        });
    }

    // Dots click
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            goToSlide(index);
            startAutoSlide(); // Reset auto slide timer
        });
    });

    // Pause on hover
    const bannerContainer = document.querySelector('.banner');
    if (bannerContainer) {
        bannerContainer.addEventListener('mouseenter', stopAutoSlide);
        bannerContainer.addEventListener('mouseleave', startAutoSlide);
    }

    // Start auto slide
    startAutoSlide();

    console.log('✅ Banner slider initialized với', totalSlides, 'slides');
}

// Initialize
async function initBanners() {
    console.log('🚀 ========================================');
    console.log('🚀 initBanners() BẮT ĐẦU');
    console.log('🚀 ========================================');

    try {
        const banners = await fetchBanners();

        if (banners.length > 0) {
            renderBannerSlides(banners);
            renderBannerDots(banners);

            // Đợi một chút để DOM render xong
            setTimeout(() => {
                initBannerSlider();
            }, 100);

            console.log('✅ ========================================');
            console.log('✅ BANNERS ĐÃ SẴN SÀNG!');
            console.log('✅ ========================================');
        } else {
            console.warn('⚠️ Không có banner nào để hiển thị');
        }
    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo banners:', error);
    }
}

// Export
window.initBanners = initBanners;

// Auto-run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBanners);
} else {
    initBanners();
}

console.log('🎬 END: banner-dynamic.js kết thúc load');