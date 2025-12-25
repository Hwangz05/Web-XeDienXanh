// Configuration
const API_BASE_URL = '/api'; // Sử dụng relative path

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
        'CÔNG NGHỆ MỚI': '/Access/Images/tech-default.jpg',
        'TRẢI NGHIỆM': '/Access/Images/experience-default.jpg',
        'KHUYẾN MÃI': '/Access/Images/promotion-default.jpg',
        'default': '/Access/Images/default-news.jpg'
    };
    return defaultImages[category] || defaultImages['default'];
}

// API Functions
async function fetchNews() {
    try {
        console.log('Fetching news from:', `${API_BASE_URL}/news`);

        const response = await fetch(`${API_BASE_URL}/news`);

        console.log('Response status:', response.status);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('Fetched news data:', data);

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
    if (!heroSection || !news) return;

    const imageUrl = news.image_url || getDefaultImage(news.category);

    heroSection.innerHTML = `
        <div class="article-image">
            <img src="${imageUrl}" alt="${news.title}" onerror="this.src='${getDefaultImage(news.category)}'"/>
            <div class="brand-logo">
                <img src="/Access/Images/logo.png" alt="Smart Electric Logo" />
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
    if (!newsGrid) return;

    if (newsList.length === 0) {
        newsGrid.innerHTML = '<p class="no-news">Chưa có tin tức nào.</p>';
        return;
    }

    // Skip first news (already shown in hero)
    const gridNews = newsList.slice(1);

    if (gridNews.length === 0) {
        newsGrid.innerHTML = '<p class="no-news">Chưa có thêm tin tức nào.</p>';
        return;
    }

    newsGrid.innerHTML = gridNews.map(news => renderNewsCard(news)).join('');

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

            // Get category from data attribute or text
            const category = tab.getAttribute('data-category') || tab.textContent.trim();

            console.log('Filtering by category:', category);

            let filteredNews = newsList;

            // Map tab text to category in database
            const categoryMap = {
                'all': 'all',
                'Tin tức': 'all',
                'Sản phẩm mới': 'SẢN PHẨM MỚI',
                'Công nghệ pin': 'CÔNG NGHỆ MỚI',
                'Trạm sạc': 'TRẠM SẠC',
                'Cộng đồng': 'CỘNG ĐỒNG',
                'Đánh giá': 'ĐÁNH GIÁ',
                'Khuyến mãi': 'KHUYẾN MÃI',
                'Dịch vụ': 'DỊCH VỤ'
            };

            const mappedCategory = categoryMap[category] || category;
            filteredNews = filterNewsByCategory(newsList, mappedCategory);

            console.log('Filtered news count:', filteredNews.length);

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
    const mainArticle = document.querySelector('.main-article');

    const errorHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${message}</p>
        </div>
    `;

    if (mainArticle) mainArticle.innerHTML = errorHTML;
    if (newsGrid) newsGrid.innerHTML = '';
}

// Loading State
function showLoading() {
    const mainArticle = document.querySelector('.main-article');
    if (mainArticle) {
        mainArticle.innerHTML = `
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

        // TODO: Implement newsletter subscription API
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

// Initialize Page
async function initNewsPage() {
    console.log('🚀 Initializing news page...');
    showLoading();

    try {
        const newsList = await fetchNews();

        console.log('📰 News list received:', newsList.length, 'items');

        if (newsList.length > 0) {
            // Render hero article (most recent)
            renderHeroArticle(newsList[0]);

            // Render news grid (remaining news)
            renderNewsGrid(newsList);

            // Setup category filtering
            setupCategoryTabs(newsList);

            // Animate statistics
            animateCounters();
        } else {
            showError('Chưa có tin tức nào được đăng.');
        }

        // Setup other features
        setupNewsletterForm();
        setupBackToTop();

    } catch (error) {
        console.error('❌ Error initializing page:', error);
        showError('Đã xảy ra lỗi khi tải trang. Vui lòng thử lại.');
    }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNewsPage);
} else {
    initNewsPage();
}

// ✅ Export cho SPA navigation và external calls
window.initNewsPage = initNewsPage;
console.log('✅ news-dynamic.js loaded, initNewsPage exported to window');