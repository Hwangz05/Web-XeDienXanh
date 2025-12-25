/**
 * ============================================================
 * NEWS PAGE - Dynamic Loading
 * ============================================================
 */

console.log('📰 news-dynamic.js loading...');

const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================
// FETCH NEWS FROM API
// ============================================================
async function fetchNews() {
    try {
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) {
            throw new Error('Failed to fetch news');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('❌ Error fetching news:', error);
        return [];
    }
}

// ============================================================
// RENDER MAIN ARTICLE (Hero Section)
// ============================================================
function renderMainArticle(article) {
    const mainArticle = document.querySelector('.main-article');
    if (!mainArticle || !article) return;

    mainArticle.innerHTML = `
        <div class="article-content">
            <span class="category-badge">${article.category || 'TIN TỨC'}</span>
            <h1 class="article-title">${article.title}</h1>
            <p class="article-excerpt">${article.summary || article.content?.substring(0, 200) + '...' || ''}</p>
            <div class="article-meta">
                <span><i class="fas fa-calendar"></i> ${formatDate(article.createdAt)}</span>
                <span><i class="fas fa-user"></i> ${article.author || 'Admin'}</span>
            </div>
            <a href="#news-detail/${article.id}" class="read-more-btn">
                Đọc tiếp <i class="fas fa-arrow-right"></i>
            </a>
        </div>
        <div class="article-image">
            <img src="${article.image}" alt="${article.title}" onerror="this.src='/Access/Images/placeholder.jpg'">
        </div>
    `;
}

// ============================================================
// RENDER NEWS GRID
// ============================================================
function renderNewsGrid(newsItems) {
    const newsGrid = document.querySelector('.news-grid');
    if (!newsGrid) return;

    if (!newsItems || newsItems.length === 0) {
        newsGrid.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; color: #666;">
                <i class="fas fa-newspaper" style="font-size: 64px; margin-bottom: 20px; opacity: 0.3;"></i>
                <p style="font-size: 18px;">Chưa có tin tức nào</p>
            </div>
        `;
        return;
    }

    // Skip first item (used as main article)
    const gridItems = newsItems.slice(1);

    newsGrid.innerHTML = gridItems.map(item => `
        <article class="news-card" onclick="window.location.hash='news-detail/${item.id}'">
            <div class="news-image">
                <img src="${item.image}" alt="${item.title}" onerror="this.src='/Access/Images/placeholder.jpg'">
                <span class="news-category">${item.category || 'TIN TỨC'}</span>
            </div>
            <div class="news-content">
                <h3 class="news-title">${item.title}</h3>
                <p class="news-excerpt">${item.summary || item.content?.substring(0, 120) + '...' || ''}</p>
                <div class="news-meta">
                    <span><i class="fas fa-calendar"></i> ${formatDate(item.createdAt)}</span>
                    <span><i class="fas fa-eye"></i> ${item.views || 0} lượt xem</span>
                </div>
            </div>
        </article>
    `).join('');
}

// ============================================================
// FORMAT DATE
// ============================================================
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

// ============================================================
// ANIMATE COUNTERS
// ============================================================
function animateCounters() {
    const counters = document.querySelectorAll('.counter');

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
                counter.textContent = target + (target >= 1000 ? '+' : '');
            }
        };

        updateCounter();
    });
}

// ============================================================
// SETUP BACK TO TOP BUTTON
// ============================================================
function setupBackToTop() {
    const backToTopBtn = document.querySelector('.back-to-top');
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

// ============================================================
// SETUP NEWSLETTER FORM
// ============================================================
function setupNewsletterForm() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = form.querySelector('input[type="email"]').value;

        try {
            // Simulate API call
            console.log('📧 Subscribing email:', email);

            // Show success message
            alert('Đăng ký nhận tin thành công! Cảm ơn bạn đã quan tâm.');
            form.reset();
        } catch (error) {
            console.error('❌ Error subscribing:', error);
            alert('Có lỗi xảy ra. Vui lòng thử lại sau.');
        }
    });
}

// ============================================================
// SETUP CATEGORY TABS (if exists)
// ============================================================
function setupCategoryTabs() {
    const tabs = document.querySelectorAll('.tab');
    if (tabs.length === 0) return;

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
}

// ============================================================
// LOAD NEWS WITH FILTER
// ============================================================
async function loadNewsWithFilter(category) {
    const newsGrid = document.querySelector('.news-grid');
    if (!newsGrid) return;

    newsGrid.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i></div>';

    try {
        let url = `${API_BASE_URL}/news`;
        if (category && category !== 'all') {
            url += `?category=${encodeURIComponent(category)}`;
        }

        const response = await fetch(url);
        const news = await response.json();

        renderNewsGrid(news);
    } catch (error) {
        console.error('❌ Error loading filtered news:', error);
        newsGrid.innerHTML = '<p style="text-align: center; color: #999;">Không thể tải tin tức</p>';
    }
}

// ============================================================
// INIT NEWS PAGE
// ============================================================
async function initNewsPage() {
    console.log('📰 Initializing news page...');

    try {
        // Fetch news from API
        const newsData = await fetchNews();

        if (newsData && newsData.length > 0) {
            // Render main article (first item)
            renderMainArticle(newsData[0]);

            // Render news grid (remaining items)
            renderNewsGrid(newsData);
        } else {
            // No news available
            const mainArticle = document.querySelector('.main-article');
            if (mainArticle) {
                mainArticle.innerHTML = `
                    <div style="text-align: center; padding: 60px 20px;">
                        <i class="fas fa-newspaper" style="font-size: 64px; color: #ccc;"></i>
                        <p style="margin-top: 20px; color: #666;">Chưa có tin tức nào</p>
                    </div>
                `;
            }
        }

        // Animate statistics counters
        animateCounters();

        // Setup event listeners
        setupBackToTop();
        setupNewsletterForm();
        setupCategoryTabs();

        console.log('✅ News page initialized successfully');

    } catch (error) {
        console.error('❌ Error initializing news page:', error);

        const mainArticle = document.querySelector('.main-article');
        if (mainArticle) {
            mainArticle.innerHTML = `
                <div style="text-align: center; padding: 60px 20px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 64px; color: #e74c3c;"></i>
                    <p style="margin-top: 20px; color: #666;">Không thể tải tin tức</p>
                    <button onclick="window.location.reload()" 
                            style="margin-top: 20px; padding: 10px 30px; background: #5dbea3; 
                                   color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Thử lại
                    </button>
                </div>
            `;
        }
    }
}

// ============================================================
// EXPORT
// ============================================================
window.initNewsPage = initNewsPage;

console.log('✅ news-dynamic.js loaded');