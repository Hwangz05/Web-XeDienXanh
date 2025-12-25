// Configuration
const API_BASE_URL = 'http://localhost:3000/api'; // Thay đổi URL này theo server của bạn

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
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

function getNewsIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

function truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// API Functions
async function fetchNewsById(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/news/${id}`);
        if (!response.ok) throw new Error('News not found');
        return await response.json();
    } catch (error) {
        console.error('Error fetching news:', error);
        return null;
    }
}

async function fetchAllNews() {
    try {
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) throw new Error('Failed to fetch news');
        const data = await response.json();
        return data.filter(news => news.is_published);
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}

// Render Functions
function renderNewsDetail(news) {
    const container = document.getElementById('newsDetailContent');
    if (!news) {
        container.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Không tìm thấy tin tức này.</p>
                <a href="News.html" class="back-link" style="margin-top: 20px;">
                    <i class="fas fa-arrow-left"></i>
                    Quay lại danh sách tin tức
                </a>
            </div>
        `;
        return;
    }

    const imageUrl = news.image_url || getDefaultImage(news.category);
    const categoryTag = news.category || 'TIN TỨC';

    container.innerHTML = `
        <div class="news-detail-header">
            <span class="news-detail-category">${categoryTag}</span>
            <h1 class="news-detail-title">${news.title}</h1>
            <div class="news-detail-meta">
                <span><i class="far fa-calendar"></i> ${formatDate(news.created_at)}</span>
                ${news.updated_at ? `<span><i class="far fa-clock"></i> Cập nhật: ${formatDate(news.updated_at)}</span>` : ''}
            </div>
        </div>

        <div class="news-detail-image">
            <img src="${imageUrl}" alt="${news.title}" onerror="this.src='${getDefaultImage(news.category)}'"/>
        </div>

        <div class="news-detail-content">
            ${formatNewsContent(news.content)}
        </div>
    `;

    // Update page title
    document.title = `${news.title} - Smart Electric Bike`;
}

function formatNewsContent(content) {
    // Convert line breaks to paragraphs
    return content
        .split('\n\n')
        .filter(p => p.trim())
        .map(p => `<p>${p.trim()}</p>`)
        .join('');
}

function renderRelatedNews(newsList, currentNewsId, currentCategory) {
    const container = document.getElementById('relatedNewsGrid');
    if (!container) return;

    // Filter related news (same category, exclude current news)
    let relatedNews = newsList.filter(news =>
        news.id !== parseInt(currentNewsId) &&
        news.category === currentCategory
    );

    // If not enough related news, add other news
    if (relatedNews.length < 3) {
        const otherNews = newsList.filter(news =>
            news.id !== parseInt(currentNewsId) &&
            news.category !== currentCategory
        );
        relatedNews = [...relatedNews, ...otherNews];
    }

    // Limit to 3 news
    relatedNews = relatedNews.slice(0, 3);

    if (relatedNews.length === 0) {
        container.innerHTML = '<p class="no-news">Không có tin tức liên quan.</p>';
        return;
    }

    container.innerHTML = relatedNews.map(news => {
        const imageUrl = news.image_url || getDefaultImage(news.category);
        const categoryTag = news.category || 'TIN TỨC';

        return `
            <article class="news-card">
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
    }).join('');
}

// Loading State
function showLoading() {
    const container = document.getElementById('newsDetailContent');
    if (container) {
        container.innerHTML = `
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
async function initNewsDetailPage() {
    const newsId = getNewsIdFromUrl();

    if (!newsId) {
        const container = document.getElementById('newsDetailContent');
        container.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>ID tin tức không hợp lệ.</p>
                <a href="News.html" class="back-link" style="margin-top: 20px;">
                    <i class="fas fa-arrow-left"></i>
                    Quay lại danh sách tin tức
                </a>
            </div>
        `;
        return;
    }

    showLoading();

    try {
        // Fetch news detail and all news for related section
        const [newsDetail, allNews] = await Promise.all([
            fetchNewsById(newsId),
            fetchAllNews()
        ]);

        if (newsDetail) {
            renderNewsDetail(newsDetail);
            renderRelatedNews(allNews, newsId, newsDetail.category);
        } else {
            renderNewsDetail(null);
        }

        // Setup other features
        setupNewsletterForm();
        setupBackToTop();

    } catch (error) {
        console.error('Error initializing page:', error);
        const container = document.getElementById('newsDetailContent');
        container.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Đã xảy ra lỗi khi tải tin tức. Vui lòng thử lại.</p>
            </div>
        `;
    }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNewsDetailPage);
} else {
    initNewsDetailPage();
}