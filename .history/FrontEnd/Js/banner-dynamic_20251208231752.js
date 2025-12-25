// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// API Functions
async function fetchBanners() {
    try {
        const response = await fetch(`${API_BASE_URL}/banners`);
        if (!response.ok) throw new Error('Failed to fetch banners');
        const data = await response.json();

        // Lọc banner active và trong khoảng thời gian
        const activeBanners = filterActiveBanners(data);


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
        return;
    }

    if (banners.length === 0) {
        dotsContainer.innerHTML = '<li class="banner__dots--active"></li>';
        return;
    }

    dotsContainer.innerHTML = banners.map((_, index) => {
        return `<li ${index === 0 ? 'class="banner__dots--active"' : ''}></li>`;
    }).join('');

}

// Banner Slider Logic
function initBannerSlider() {
    try {
        const sliderList = document.querySelector('.banner__slider-list');
        const dots = document.querySelectorAll('.banner__dots li');
        const prevBtn = document.querySelector('.banner__buttons-prev');
        const nextBtn = document.querySelector('.banner__buttons-next');

        if (!sliderList || !dots.length) {
            console.warn("⚠️ Banner slider chưa sẵn sàng");
            return;
        }

        const slides = document.querySelectorAll('.banner__slider-list-item');
        const totalSlides = slides.length;

        if (totalSlides === 0) return;

        let currentIndex = 0;
        let autoSlideInterval;

        function updateSlider() {
            const offset = -currentIndex * 100;
            sliderList.style.transform = `translateX(${offset}%)`;

            dots.forEach((dot, index) => {
                dot.classList.toggle('banner__dots--active', index === currentIndex);
            });
        }

        function nextSlide() {
            currentIndex = (currentIndex + 1) % totalSlides;
            updateSlider();
        }

        function prevSlide() {
            currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
            updateSlider();
        }

        function startAutoSlide() {
            stopAutoSlide();
            autoSlideInterval = setInterval(nextSlide, 5000);
        }

        function stopAutoSlide() {
            if (autoSlideInterval) clearInterval(autoSlideInterval);
        }

        if (nextBtn) nextBtn.addEventListener('click', nextSlide);
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                currentIndex = index;
                updateSlider();
            });
        });

        const bannerContainer = document.querySelector('.banner');
        if (bannerContainer) {
            bannerContainer.addEventListener('mouseenter', stopAutoSlide);
            bannerContainer.addEventListener('mouseleave', startAutoSlide);
        }

        startAutoSlide();

    } catch (error) {
        console.error("❌ Banner slider crashed:", error);
    }
}


// Initialize
async function initBanners() {

    try {
        const banners = await fetchBanners();

        if (banners.length > 0) {
            renderBannerSlides(banners);
            renderBannerDots(banners);

            // Đợi một chút để DOM render xong
            setTimeout(() => {
                initBannerSlider();
            }, 100);

        } else {

        }
    } catch (error) {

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

