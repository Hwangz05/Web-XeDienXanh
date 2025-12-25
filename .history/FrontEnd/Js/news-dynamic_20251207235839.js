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
        console.error('Error fetching news:', error);
        showError('Không thể tải tin tức. Vui lòng thử lại sau.');
        return [];
    }
}

async function fetchNewsById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/news/${id}`);
        if (!response.ok) throw new Error('News not found');
        return await response.json();
    } catch (error) {
        console.error('Error fetching news by id:', error);
        return null;
    }
}

// Render Functions
function renderHeroArticle(news) {
    const heroSection = document.querySelector('.main-article');
    if (!heroSection || !news) {
        console.warn('⚠️ Không tìm thấy .main-article hoặc news null');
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
    const newsGrid = document.querySelector('.news-grid');
    if (!newsGrid) {
        console.warn('⚠️ Không tìm thấy .news-grid');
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
    const tabs = document.querySelectorAll('.tab');

    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));

            // Add active to clicked tab
            tab.classList.add('active');

            const category = tab.getAttribute('data-category');
            let filteredNews = newsList;

            if (category !== 'all') {
                filteredNews = filterNewsByCategory(newsList, category);
            }

            // Re-render with filtered news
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
                counter.textContent = target;
            }
        };

        updateCounter();
    });
}

// Error Handling
function showError(message) {
    const newsGrid = document.querySelector('.news-grid');
    if (newsGrid) {
        newsGrid.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
            </div>
        `;
    }
}

// Loading State
function showLoading() {
    const newsGrid = document.querySelector('.news-grid');
    if (newsGrid) {
        newsGrid.innerHTML = `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Đang tải tin tức...</p>
            </div>
        `;
    }
}

// Newsletter Form
function setupNewsletterForm() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]').value;

        console.log('Newsletter subscription:', email);
        alert('Cảm ơn bạn đã đăng ký nhận tin!');
        form.reset();
    });
}

// Back to Top Button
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

// ✅ HÀM CHÍNH - Initialize Page
async function initNewsPage() {
    console.log('🚀 Khởi tạo trang News...');

    // ✅ CHỜ DOM SẴN SÀNG
    await new Promise(resolve => {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(resolve, 100); // Đợi thêm 100ms
        } else {
            window.addEventListener('DOMContentLoaded', () => setTimeout(resolve, 100));
        }
    });

    showLoading();

    try {
        const newsList = await fetchNews();

        if (newsList.length > 0) {
            // Render hero article (most recent)
            renderHeroArticle(newsList[0]);

            // Render news grid (remaining news)
            renderNewsGrid(newsList);

            // Setup category filtering
            setupCategoryTabs(newsList);

            // Animate statistics
            animateCounters();

            console.log('✅ Trang News đã sẵn sàng!');
        } else {
            showError('Chưa có tin tức nào được đăng.');
        }

        // Setup other features
        setupNewsletterForm();
        setupBackToTop();

    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo trang:', error);
        showError('Đã xảy ra lỗi khi tải trang. Vui lòng thử lại.');
    }
}

// ✅ EXPORT CHO SPA (nếu cần)
window.initNewsPage = initNewsPage;

// ✅ TỰ ĐỘNG CHẠY KHI LOAD TRANG TRỰC TIẾP
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNewsPage);
} else {
    initNewsPage();
}

console.log('📦 news-dynamic.js đã load');