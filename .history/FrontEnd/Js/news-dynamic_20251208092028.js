// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

function truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function getDefaultImage(category) {
    const defaultImages = {
        'CÔNG NGHỆ MỚI': '/FrontEnd/Images/tech-default.jpg',
        'TRẢI NGHIỆM': '/FrontEnd/Images/experience-default.jpg',
        'KHUYẾN MÃI': '/FrontEnd/Images/promotion-default.jpg',
        'default': '/FrontEnd/Images/default-news.jpg'
    };
    return defaultImages[category] || defaultImages['default'];
}

// API Functions
async function fetchNews() {
    try {
        console.log('🔄 Đang tải tin tức từ API...');
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) throw new Error('Failed to fetch news');
        const data = await response.json();
        console.log('✅ Đã tải được:', data.length, 'tin tức');
        return data.filter(news => news.is_published);
    } catch (error) {
        console.error('❌ Error fetching news:', error);
        showError('Không thể tải tin tức. Vui lòng thử lại sau.');
        return [];
    }
}

// ✅ HÀM TÌM ELEMENT - TÌM TRONG CẢ DOCUMENT VÀ APP-CONTENT
function findElement(selector) {
    let element = document.querySelector(selector);
    if (!element) {
        const appContent = document.getElementById('app-content');
        if (appContent) {
            element = appContent.querySelector(selector);
        }
    }
    return element;
}

// Render Functions
function renderHeroArticle(news) {
    const heroSection = findElement('.main-article'); // ✅ DÙNG findElement

    console.log('🎨 renderHeroArticle() được gọi');
    console.log('   - heroSection:', heroSection ? 'TÌM THẤY ✅' : 'KHÔNG TÌM THẤY ❌');
    console.log('   - news:', news ? 'CÓ DỮ LIỆU ✅' : 'KHÔNG CÓ ❌');

    if (!heroSection) {
        console.error('❌ Không tìm thấy .main-article!');
        return;
    }

    if (!news) {
        console.warn('⚠️ Không có dữ liệu news để render');
        return;
    }

    const imageUrl = news.image_url || getDefaultImage(news.category);

    heroSection.innerHTML = `
        <div class="article-image">
            <img src="${imageUrl}" alt="${news.title}" onerror="this.src='${getDefaultImage(news.category)}'"/>
            <div class="brand-logo">
                <img src="/FrontEnd/Images/logo.png" alt="Smart Electric Logo" />
            </div>
        </div>
        <div class="article-content">
            <span class="date">${formatDate(news.created_at)}</span>
            <h1 class="article-title">${news.title}</h1>
            <p class="article-excerpt">
                ${truncateText(news.content, 200)}
            </p>
            <a href="news-detail.html?id=${news.id}" class="read-more">
                XEM CHI TIẾT <i class="fas fa-arrow-right"></i>
            </a>
        </div>
    `;
    console.log('✅ Đã render hero article');
}

function renderNewsCard(news) {
    const imageUrl = news.image_url || getDefaultImage(news.category);
    const categoryTag = news.category || 'TIN TỨC';

    return `
        <article class="news-card animation-fade-up">
            <div class="card-image">
                <span class="category-tag">${categoryTag}</span>
                <img src="${imageUrl}" alt="${news.title}" onerror="this.src='${getDefaultImage(news.category)}'"/>
            </div>
            <div class="card-content">
                <h3>${news.title}</h3>
                <p>${truncateText(news.content, 80)}</p>
                <a href="news-detail.html?id=${news.id}" class="card-link">
                    Tìm hiểu thêm <i class="fas fa-arrow-right"></i>
                </a>
            </div>
        </article>
    `;
}

function renderNewsGrid(newsList) {
    const newsGrid = findElement('.news-grid'); // ✅ DÙNG findElement

    console.log('🎨 renderNewsGrid() được gọi');
    console.log('   - newsGrid:', newsGrid ? 'TÌM THẤY ✅' : 'KHÔNG TÌM THẤY ❌');
    console.log('   - newsList length:', newsList.length);

    if (!newsGrid) {
        console.error('❌ Không tìm thấy .news-grid!');
        return;
    }

    if (newsList.length === 0) {
        newsGrid.innerHTML = '<p class="no-news">Chưa có tin tức nào.</p>';
        return;
    }

    // Skip first news (already shown in hero)
    const gridNews = newsList.slice(1);

    newsGrid.innerHTML = gridNews.map(news => renderNewsCard(news)).join('');
    console.log(`✅ Đã render ${gridNews.length} news cards`);

    // Add animation on scroll
    observeNewsCards();
}

function observeNewsCards() {
    const cards = document.querySelectorAll('.news-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    cards.forEach(card => observer.observe(card));
}

// Filter by Category
function filterNewsByCategory(newsList, category) {
    if (!category || category === 'all') return newsList;
    return newsList.filter(news => news.category === category);
}

function setupCategoryTabs(newsList) {
    // ✅ TÌM TABS TRONG CẢ DOCUMENT VÀ APP-CONTENT
    let tabs = document.querySelectorAll('.tab');
    if (tabs.length === 0) {
        const appContent = document.getElementById('app-content');
        if (appContent) {
            tabs = appContent.querySelectorAll('.tab');
        }
    }

    console.log('🔧 Setup category tabs, tìm thấy:', tabs.length, 'tabs');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            const category = tab.getAttribute('data-category');
            let filteredNews = newsList;

            if (category !== 'all') {
                filteredNews = filterNewsByCategory(newsList, category);
            }

            if (filteredNews.length > 0) {
                renderHeroArticle(filteredNews[0]);
                renderNewsGrid(filteredNews);
            } else {
                document.querySelector('.news-grid').innerHTML =
                    '<p class="no-news">Không có tin tức trong danh mục này.</p>';
            }
        });
    });
}

// Statistics Counter Animation
function animateCounters() {
    // ✅ TÌM COUNTERS TRONG CẢ DOCUMENT VÀ APP-CONTENT
    let counters = document.querySelectorAll('.counter');
    if (counters.length === 0) {
        const appContent = document.getElementById('app-content');
        if (appContent) {
            counters = appContent.querySelectorAll('.counter');
        }
    }

    console.log('📊 Animate counters, tìm thấy:', counters.length, 'counters');

    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };

        updateCounter();
    });
}

function showError(message) {
    const newsGrid = findElement('.news-grid'); // ✅ DÙNG findElement
    if (newsGrid) {
        newsGrid.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
            </div>
        `;
    }
}

function showLoading() {
    const newsGrid = findElement('.news-grid'); // ✅ DÙNG findElement
    if (newsGrid) {
        newsGrid.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Đang tải tin tức...</p>
            </div>
        `;
    }
}

function setupNewsletterForm() {
    const form = findElement('.newsletter-form'); // ✅ DÙNG findElement
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]').value;
        console.log('Newsletter subscription:', email);
        alert('Cảm ơn bạn đã đăng ký nhận tin!');
        form.reset();
    });
}

function setupBackToTop() {
    const backToTopBtn = findElement('.back-to-top'); // ✅ DÙNG findElement
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ✅ HÀM CHÍNH
async function initNewsPage() {
    console.log('🚀 ========================================');
    console.log('🚀 initNewsPage() BẮT ĐẦU');
    console.log('🚀 ========================================');

    // Kiểm tra DOM state
    console.log('📋 DOM State:', document.readyState);
    console.log('📋 URL:', window.location.href);
    console.log('📋 Hash:', window.location.hash);

    // ✅ ĐỢI DOM SẴN SÀNG
    console.log('⏳ Đợi DOM sẵn sàng...');
    await new Promise(resolve => {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(resolve, 300); // Đợi thêm 300ms
        } else {
            window.addEventListener('DOMContentLoaded', () => setTimeout(resolve, 300));
        }
    });

    console.log('✅ DOM đã sẵn sàng');

    // Kiểm tra các elements cần thiết
    console.log('🔍 Kiểm tra elements:');
    console.log('   - .main-article:', document.querySelector('.main-article') ? '✅ CÓ' : '❌ KHÔNG');
    console.log('   - .news-grid:', document.querySelector('.news-grid') ? '✅ CÓ' : '❌ KHÔNG');
    console.log('   - .tab:', document.querySelectorAll('.tab').length, 'tabs');
    console.log('   - #app-content:', document.getElementById('app-content') ? '✅ CÓ' : '❌ KHÔNG');

    // Nếu trong app-content, tìm trong đó
    const appContent = document.getElementById('app-content');
    if (appContent) {
        console.log('🔍 Kiểm tra trong #app-content:');
        console.log('   - .main-article:', appContent.querySelector('.main-article') ? '✅ CÓ' : '❌ KHÔNG');
        console.log('   - .news-grid:', appContent.querySelector('.news-grid') ? '✅ CÓ' : '❌ KHÔNG');
    }

    showLoading();

    try {
        const newsList = await fetchNews();

        if (newsList.length > 0) {
            console.log('📊 Có', newsList.length, 'tin tức, bắt đầu render...');

            renderHeroArticle(newsList[0]);
            renderNewsGrid(newsList);
            setupCategoryTabs(newsList);
            animateCounters();

            console.log('✅ Đã render xong tất cả');
        } else {
            showError('Chưa có tin tức nào được đăng.');
        }

        setupNewsletterForm();
        setupBackToTop();

        console.log('✅ ========================================');
        console.log('✅ TRANG NEWS ĐÃ SẴN SÀNG!');
        console.log('✅ ========================================');

    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo trang:', error);
        showError('Đã xảy ra lỗi khi tải trang. Vui lòng thử lại.');
    }
}

// ✅ EXPORT TRƯỚC - TRƯỚC KHI AUTO-RUN
window.initNewsPage = initNewsPage;
window.fetchNews = fetchNews;
console.log('✅ window.initNewsPage đã được export, type:', typeof window.initNewsPage);

// ✅ AUTO-RUN SAU - CHỈ KHI KHÔNG PHẢI SPA
(function () {
    // Kiểm tra xem có đang trong SPA không
    const isInSPA = document.getElementById('app-content') !== null;

    console.log('📦 news-dynamic.js đã load');
    console.log('   - Trong SPA?', isInSPA ? 'CÓ (chờ gọi thủ công)' : 'KHÔNG (tự động chạy)');

    // Chỉ tự động chạy nếu KHÔNG trong SPA
    if (!isInSPA) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initNewsPage);
        } else {
            initNewsPage();
        }
    } else {
        console.log('⏸️ Trong SPA, đợi spa_navigation.js gọi window.initNewsPage()');
    }
})();