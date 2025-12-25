/**
 * ============================================================
 * BANNER DYNAMIC - Template sửa lỗi export
 * ============================================================
 */

console.log('🎨 banner-dynamic.js đang chạy...');

const API_BASE_URL = 'http://localhost:3000/api';

// ===== STATE =====
let currentSlide = 0;
let banners = [];
let autoSlideInterval = null;
let isBannerInitialized = false;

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

// ===== RENDER BANNERS =====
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

    // Render slides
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

        // Dot
        const dot = document.createElement('li');
        dot.className = `banner__dot ${index === 0 ? 'active' : ''}`;
        dot.dataset.index = index;
        dot.addEventListener('click', () => goToSlide(index));
        dotsContainer.appendChild(dot);
    });

    console.log(`✅ Rendered ${banners.length} banner slides`);
}

// ===== SLIDER CONTROLS =====
function goToSlide(index) {
    if (!banners.length) return;

    currentSlide = index;
    updateSliderPosition();
    updateDots();
}

function updateSliderPosition() {
    const sliderList = document.querySelector('.banner__slider-list');
    if (!sliderList) return;

    const offset = -currentSlide * 100;
    sliderList.style.transform = `translateX(${offset}%)`;
}

function updateDots() {
    const dots = document.querySelectorAll('.banner__dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % banners.length;
    updateSliderPosition();
    updateDots();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + banners.length) % banners.length;
    updateSliderPosition();
    updateDots();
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
            startAutoSlide(); // Restart after manual control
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

        // Render
        renderBanners(banners);

        // Setup controls
        setupBannerControls();

        // Start auto slide
        startAutoSlide();

        isBannerInitialized = true;
        console.log('✅ Banners initialized successfully');
        return true;

    } catch (error) {
        console.error('❌ Error initializing banners:', error);
        throw error; // Re-throw để init.js catch được
    }
}

// ===== CLEANUP =====
function cleanupBanners() {
    stopAutoSlide();
    isBannerInitialized = false;
    currentSlide = 0;
    banners = [];
}

// ============================================================
// ⭐ QUAN TRỌNG: EXPORT RA WINDOW
// ============================================================
window.initBanners = initBanners;
window.cleanupBanners = cleanupBanners;
window.goToSlide = goToSlide;
window.nextSlide = nextSlide;
window.prevSlide = prevSlide;

console.log('✅ banner-dynamic.js loaded');
console.log('✅ initBanners exported - typeof:', typeof window.initBanners);