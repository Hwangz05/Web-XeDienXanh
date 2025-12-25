/**
 * ============================================================
 * NEWS PAGE - Dynamic Loading (Đồng nhất với news-detail.js)
 * ============================================================
 */

console.log('📰 news-dynamic.js loading...');

// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
function truncateText(text, maxLength = 120) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';

    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Hôm nay';
    if (days === 1) return 'Hôm qua';
    if (days < 7) return `${days} ngày trước`;

    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function getDefaultImage(category) {
    const defaultImages = {
        'CÔNG NGHỆ MỚI': '/Access/Images/tech-default.jpg',
        'SẢN PHẨM MỚI': '/Access/Images/product-default.jpg',
        'TRẠM SẠC': '/Access/Images/charging-default.jpg',
        'CỘNG ĐỒNG': '/Access/Images/community-default.jpg',
        'ĐÁNH GIÁ': '/Access/Images/review-default.jpg',
        'KHUYẾN MÃI': '/Access/Images/promotion-default.jpg',
        'DỊCH VỤ': '/Access/Images/service-default.jpg',
        'default': '/Access/Images/default-news.jpg'
    };
    return defaultImages[category] || defaultImages['default'];
}

// ✅ HÀM TÌM ELEMENT - Hỗ trợ SPA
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

// ============================================================
// API FUNCTIONS
// ============================================================
async function fetchNews(category = null) {
    try {
        let url = `${API_BASE_URL}/news`;
        if (category && category !== 'all') {
            url += `?category=${encodeURIComponent(category)}`;
        }

        console.log('📡 Fetching news from:', url);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch news');

        const data = await response.json();
        console.log('✅ News data received:', data.length, 'items');

        // Filter published news
        return data.filter(news => news.is_published);
    } catch (error) {
        console.error('❌ Error fetching news:', error);
        return [];
    }
}

// ============================================================
// RENDER MAIN ARTICLE (Hero Section)
// ============================================================
function renderMainArticle(article) {
    const mainArticle = findElement('.main-article');
    if (!mainArticle || !article) {
        console.warn('⚠️ Main article container or data not found');
        return;
    }

    const imageUrl = article.image_url || getDefaultImage(article.category);
    const categoryTag = article.category || 'TIN TỨC';

    mainArticle.innerHTML = `
        <div class="article-content">
            <span class="category-badge">${categoryTag}</span>
            <h1 class="article-title">${article.title}</h1>
            <p class="article-excerpt">${truncateText(article.content, 200)}</p>
            <div class="article-meta">
                <span><i class="fas fa-calendar"></i> ${formatDate(article.created_at)}</span>
                <span><i class="fas fa-user"></i> ${article.author || 'Admin'}</span>
                ${article.views ? `<span><i class="fas fa-eye"></i> ${article.views} lượt xem</span>` : ''}
            </div>
            <a href="#news-detail?id=${article.id}" class="read-more-btn">
                Đọc tiếp <i class="fas fa-arrow-right"></i>
            </a>
        </div>
        <div class="article-image">
            <img src="${imageUrl}" 
                 alt="${article.title}" 
                 onerror="this.src='${getDefaultImage(article.category)}'">
        </div>
    `;

    console.log('✅ Main article rendered');
}

// ============================================================
// RENDER NEWS GRID
// ============================================================
function renderNewsGrid(newsItems) {
    const newsGrid = findElement('.news-grid');
    if (!newsGrid) {
        console.warn('⚠️ News grid container not found');
        return;
    }

    if (!newsItems || newsItems.length === 0) {
        newsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #666;">
                <i class="fas fa-newspaper" style="font-size: 64px; margin-bottom: 20px; opacity: 0.3;"></i>
                <p style="font-size: 18px;">Chưa có tin tức nào</p>
            </div>
        `;
        return;
    }

    // Skip first item (used as main article)
    const gridItems = newsItems.slice(1);

    newsGrid.innerHTML = gridItems.map(item => {
        const imageUrl = item.image_url || getDefaultImage(item.category);
        const categoryTag = item.category || 'TIN TỨC';

        return `
            <article class="news-card" onclick="window.location.hash='news-detail?id=${item.id}'" style="cursor: pointer;">
                <div class="news-image">
                    <img src="${imageUrl}" 
                         alt="${item.title}" 
                         onerror="this.src='${getDefaultImage(item.category)}'">
                    <span class="news-category">${categoryTag}</span>
                </div>
                <div class="news-content">
                    <h3 class="news-title">${item.title}</h3>
                    <p class="news-excerpt">${truncateText(item.content, 120)}</p>
                    <div class="news-meta">
                        <span><i class="fas fa-calendar"></i> ${formatDate(item.created_at)}</span>
                        <span><i class="fas fa-eye"></i> ${item.views || 0} lượt xem</span>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    console.log('✅ News grid rendered:', gridItems.length, 'items');
}

// ============================================================
// ANIMATE COUNTERS
// ============================================================
function animateCounters() {
    const counters = document.querySelectorAll('.counter');
    if (counters.length === 0) return;

    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        if (!target) return;

        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target + (target >= 1000 ? '+' : '');
            }
        };

        updateCounter();
    });

    console.log('✅ Counters animated');
}

// ============================================================
// SETUP BACK TO TOP BUTTON
// ============================================================
function setupBackToTop() {
    const backToTopBtn = findElement('.back-to-top');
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

    console.log('✅ Back to top button setup');
}

// ============================================================
// SETUP NEWSLETTER FORM
// ============================================================
function setupNewsletterForm() {
    const form = findElement('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = form.querySelector('input[type="email"]').value;

        try {
            console.log('📧 Subscribing email:', email);

            // TODO: Call API to subscribe
            // await fetch(`${API_BASE_URL}/newsletter/subscribe`, {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({ email })
            // });

            alert('Đăng ký nhận tin thành công! Cảm ơn bạn đã quan tâm.');
            form.reset();
        } catch (error) {
            console.error('❌ Error subscribing:', error);
            alert('Có lỗi xảy ra. Vui lòng thử lại sau.');
        }
    });

    console.log('✅ Newsletter form setup');
}

// ============================================================
// SETUP CATEGORY TABS
// ============================================================
function setupCategoryTabs() {
    const tabs = document.querySelectorAll('.tab');
    if (tabs.length === 0) {
        console.log('ℹ️ No category tabs found (header commented out)');
        return;
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', async (e) => {
            e.preventDefault();

            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Get category
            const category = tab.getAttribute('data-category');
            console.log('🏷️ Selected category:', category);

            // Reload news with filter
            await loadNewsWithFilter(category);
        });
    });

    console.log('✅ Category tabs setup');
}

// ============================================================
// LOAD NEWS WITH FILTER
// ============================================================
async function loadNewsWithFilter(category) {
    const newsGrid = findElement('.news-grid');
    const mainArticle = findElement('.main-article');

    if (newsGrid) {
        newsGrid.innerHTML = '<div class="loading-spinner" style="grid-column: 1 / -1;"><i class="fas fa-spinner fa-spin"></i></div>';
    }

    try {
        const news = await fetchNews(category);

        if (news && news.length > 0) {
            renderMainArticle(news[0]);
            renderNewsGrid(news);
        } else {
            if (mainArticle) {
                mainArticle.innerHTML = '<p style="text-align: center; padding: 40px;">Không có tin tức trong danh mục này</p>';
            }
            if (newsGrid) {
                newsGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 40px;">Không có tin tức</p>';
            }
        }
    } catch (error) {
        console.error('❌ Error loading filtered news:', error);
        if (newsGrid) {
            newsGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #999;">Không thể tải tin tức</p>';
        }
    }
}

// ============================================================
// SHOW LOADING STATE
// ============================================================
function showLoading() {
    const mainArticle = findElement('.main-article');
    const newsGrid = findElement('.news-grid');

    if (mainArticle) {
        mainArticle.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Đang tải tin tức...</p>
            </div>
        `;
    }

    if (newsGrid) {
        newsGrid.innerHTML = '';
    }
}

// ============================================================
// INIT NEWS PAGE
// ============================================================
async function initNewsPage() {
    console.log('📰 ========================================');
    console.log('📰 Initializing news page...');
    console.log('📰 ========================================');

    try {
        // Show loading
        showLoading();

        // Fetch news from API
        const newsData = await fetchNews();

        if (newsData && newsData.length > 0) {
            // Render main article (first item)
            renderMainArticle(newsData[0]);

            // Render news grid (remaining items)
            renderNewsGrid(newsData);

            // Animate statistics counters
            animateCounters();
        } else {
            // No news available
            const mainArticle = findElement('.main-article');
            if (mainArticle) {
                mainArticle.innerHTML = `
                    <div style="text-align: center; padding: 60px 20px;">
                        <i class="fas fa-newspaper" style="font-size: 64px; color: #ccc; margin-bottom: 20px;"></i>
                        <p style="color: #666; font-size: 18px;">Chưa có tin tức nào</p>
                    </div>
                `;
            }
        }

        // Setup event listeners
        setupBackToTop();
        setupNewsletterForm();
        setupCategoryTabs();

        console.log('✅ ========================================');
        console.log('✅ News page initialized successfully');
        console.log('✅ ========================================');

    } catch (error) {
        console.error('❌ Error initializing news page:', error);

        const mainArticle = findElement('.main-article');
        if (mainArticle) {
            mainArticle.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Không thể tải tin tức. Vui lòng thử lại sau.</p>
                    <button onclick="window.location.reload()" 
                            style="margin-top: 20px; padding: 12px 30px; background: #5dbea3; 
                                   color: white; border: none; border-radius: 6px; cursor: pointer;">
                        <i class="fas fa-redo"></i> Thử lại
                    </button>
                </div>
            `;
        }
    }
}

// ============================================================
// EXPORT FOR SPA
// ============================================================
window.initNewsPage = initNewsPage;

console.log('✅ news-dynamic.js loaded - typeof:', typeof window.initNewsPage);