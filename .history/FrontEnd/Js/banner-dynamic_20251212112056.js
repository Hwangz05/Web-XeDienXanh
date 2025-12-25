/**
 * ============================================================
 * BANNER DYNAMIC - Infinite Loop Seamless
 * ============================================================
 */

console.log('🔥🔥🔥 banner-dynamic.js BẮT ĐẦU CHẠY');
console.log('🔍 Thời điểm:', new Date().toISOString());
console.log('🔍 Document ready state:', document.readyState);

const API_BASE_URL = 'http://localhost:3000/api';

// ===== STATE =====
let currentSlide = 0;
let banners = [];
let autoSlideInterval = null;
let isBannerInitialized = false;
let isTransitioning = false; // Ngăn spam click

// ===== FETCH BANNERS =====
async function fetchBanners() {
    try {
        console.log('📡 Fetching banners...');
        const response = await fetch(`${API_BASE_URL}/banners`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        console.log(`✅ Fetched ${data.length} banners`);
        return data;
    } catch (error) {
        console.error('❌ Error fetching banners:', error);
        return [];
    }
}

// ===== RENDER BANNERS WITH CLONES =====
function renderBanners(banners) {
    const sliderList = document.querySelector('.banner__slider-list');
    const dotsContainer = document.querySelector('.banner__dots');

    if (!sliderList || !dotsContainer) {
        console.error('❌ Banner containers not found');
        return;
    }

    // Clear existing
    sliderList.innerHTML = '';
    dotsContainer.innerHTML = '';

    // ⭐ CLONE: Thêm slide cuối vào đầu
    const lastBanner = banners[banners.length - 1];
    const cloneFirst = document.createElement('div');
    cloneFirst.className = 'banner__slider-item banner__slider-item--clone';
    cloneFirst.innerHTML = `
        <img src="${lastBanner.image_url}" 
             alt="${lastBanner.title}" 
             class="banner__slider-img"
             onerror="this.src='/Access/Images/banner-default.jpg'">
    `;
    sliderList.appendChild(cloneFirst);

    // Render các slides thật
    banners.forEach((banner, index) => {
        // Slide item
        const slide = document.createElement('div');
        slide.className = 'banner__slider-item';
        slide.innerHTML = `
            <img src="${banner.image_url}" 
                 alt="${banner.title}" 
                 class="banner__slider-img"
                 onerror="this.src='/Access/Images/banner-default.jpg'">
        `;
        sliderList.appendChild(slide);

        // Dot (chỉ cho slides thật)
        const dot = document.createElement('li');
        dot.className = `banner__dot ${index === 0 ? 'active' : ''}`;
        dot.dataset.index = index;
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    // ⭐ CLONE: Thêm slide đầu vào cuối
    const firstBanner = banners[0];
    const cloneLast = document.createElement('div');
    cloneLast.className = 'banner__slider-item banner__slider-item--clone';
    cloneLast.innerHTML = `
        <img src="${firstBanner.image_url}" 
             alt="${firstBanner.title}" 
             class="banner__slider-img"
             onerror="this.src='/Access/Images/banner-default.jpg'">
    `;
    sliderList.appendChild(cloneLast);

    // ⭐ Khởi tạo ở slide 1 (thật), vì slide 0 là clone
    currentSlide = 1;
    updateSliderPosition(false); // Không transition

    console.log(`✅ Rendered ${banners.length} banner slides + 2 clones`);
}

// ===== SLIDER CONTROLS =====
function goToSlide(index) {
    if (isTransitioning) return;

    // index từ dots là index thật (0-based)
    // Cộng 1 vì có clone ở đầu
    currentSlide = index + 1;
    updateSliderPosition(true);
    updateDots();
}

function updateSliderPosition(withTransition = true) {
    const sliderList = document.querySelector('.banner__slider-list');
    if (!sliderList) return;

    // Toggle transition
    if (withTransition) {
        sliderList.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    } else {
        sliderList.style.transition = 'none';
    }

    const offset = -currentSlide * 100;
    sliderList.style.transform = `translateX(${offset}%)`;
}

function updateDots() {
    const dots = document.querySelectorAll('.banner__dot');

    // Tính index thật (bỏ qua clone)
    let realIndex = currentSlide - 1;
    if (realIndex < 0) realIndex = banners.length - 1;
    if (realIndex >= banners.length) realIndex = 0;

    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === realIndex);
    });
}

function nextSlide() {
    if (isTransitioning) return;

    isTransitioning = true;
    currentSlide++;
    updateSliderPosition(true);
    updateDots();

    // ⭐ Nếu đang ở clone cuối, nhảy về slide thật đầu
    if (currentSlide === banners.length + 1) {
        setTimeout(() => {
            currentSlide = 1; // Slide thật đầu tiên
            updateSliderPosition(false); // Không transition
            isTransitioning = false;
        }, 600); // Đợi transition xong
    } else {
        setTimeout(() => {
            isTransitioning = false;
        }, 600);
    }
}

function prevSlide() {
    if (isTransitioning) return;

    isTransitioning = true;
    currentSlide--;
    updateSliderPosition(true);
    updateDots();

    // ⭐ Nếu đang ở clone đầu, nhảy về slide thật cuối
    if (currentSlide === 0) {
        setTimeout(() => {
            currentSlide = banners.length; // Slide thật cuối cùng
            updateSliderPosition(false); // Không transition
            isTransitioning = false;
        }, 600);
    } else {
        setTimeout(() => {
            isTransitioning = false;
        }, 600);
    }
}

// ===== AUTO SLIDE =====
function startAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
    }

    autoSlideInterval = setInterval(() => {
        nextSlide();
    }, 5000); // 5 giây
}

function stopAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
        autoSlideInterval = null;
    }
}

// ===== SETUP CONTROLS =====
function setupBannerControls() {
    // Next/Prev buttons
    const nextBtn = document.querySelector('.banner__buttons-next');
    const prevBtn = document.querySelector('.banner__buttons-prev');

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            stopAutoSlide();
            startAutoSlide(); // Restart
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            stopAutoSlide();
            startAutoSlide();
        });
    }

    console.log('✅ Banner controls setup complete');
}

// ===== MAIN INIT FUNCTION =====
async function initBanners() {
    // Prevent multiple initializations
    if (isBannerInitialized) {
        console.log('⏭️ Banners already initialized');
        return true;
    }

    console.log('🎨 Initializing banners...');

    try {
        // Check containers exist
        const sliderList = document.querySelector('.banner__slider-list');
        const dotsContainer = document.querySelector('.banner__dots');

        if (!sliderList || !dotsContainer) {
            throw new Error('Banner containers not found in DOM');
        }

        // Fetch data
        banners = await fetchBanners();

        if (banners.length === 0) {
            console.warn('⚠️ No banners found');
            return false;
        }

        // Render with clones
        renderBanners(banners);

        // Setup controls
        setupBannerControls();

        // Start auto slide
        startAutoSlide();

        isBannerInitialized = true;
        console.log('✅ Banners initialized successfully (infinite loop enabled)');
        return true;

    } catch (error) {
        console.error('❌ Error initializing banners:', error);
        throw error;
    }
}

// ===== CLEANUP =====
function cleanupBanners() {
    stopAutoSlide();
    isBannerInitialized = false;
    currentSlide = 0;
    banners = [];
    isTransitioning = false;
}

// ============================================================
// EXPORTS
// ============================================================
console.log('🔥 Bắt đầu export functions...');

window.initBanners = initBanners;
window.cleanupBanners = cleanupBanners;
window.goToSlide = goToSlide;
window.nextSlide = nextSlide;
window.prevSlide = prevSlide;

console.log('✅ Đã export window.initBanners:', typeof window.initBanners);
console.log('✅ banner-dynamic.js loaded');
console.log('🔥🔥🔥 banner-dynamic.js KẾT THÚC CHẠY');