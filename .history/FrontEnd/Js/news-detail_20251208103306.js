// Configuration
const API_BASE_URL = 'http://localhost:3000/api';



function getNewsIdFromUrl() {
    console.log('🔍 DEBUG getNewsIdFromUrl:');
    console.log('   - Full URL:', window.location.href);
    console.log('   - Hash:', window.location.hash);
    console.log('   - Search:', window.location.search);

    // Kiểm tra cả 2: hash và query string
    const hash = window.location.hash; // #news-detail?id=1
    const search = window.location.search; // ?id=1

    console.log('   - Hash includes ?:', hash.includes('?'));

    // Thử lấy từ hash trước
    if (hash.includes('?')) {
        const hashQuery = hash.split('?')[1];
        console.log('   - Hash query string:', hashQuery);
        const hashParams = new URLSearchParams(hashQuery);
        const id = hashParams.get('id');
        console.log('   - ID from hash:', id);
        if (id) {
            console.log('✅ Lấy ID từ hash:', id);
            return id;
        }
    }

    // Nếu không có trong hash, thử query string
    const urlParams = new URLSearchParams(search);
    const id = urlParams.get('id');
    console.log('   - ID from search:', id);
    if (id) {
        console.log('✅ Lấy ID từ query string:', id);
    } else {
        console.log('❌ Không tìm thấy ID!');
    }
    return id;
}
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

// ✅ SỬA: Lấy ID từ hash thay vì query string
function getNewsIdFromUrl() {
    // Kiểm tra cả 2: hash và query string
    const hash = window.location.hash; // #news-detail?id=1
    const search = window.location.search; // ?id=1

    // Thử lấy từ hash trước
    if (hash.includes('?')) {
        const hashParams = new URLSearchParams(hash.split('?')[1]);
        const id = hashParams.get('id');
        if (id) {
            console.log('✅ Lấy ID từ hash:', id);
            return id;
        }
    }

    // Nếu không có trong hash, thử query string
    const urlParams = new URLSearchParams(search);
    const id = urlParams.get('id');
    if (id) {
        console.log('✅ Lấy ID từ query string:', id);
    }
    return id;
}

function truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// ✅ HÀM TÌM ELEMENT - HỖ TRỢ SPA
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

// API Functions
async function fetchNewsById(id) {
    try {
        console.log('📡 Fetching news with ID:', id);
        const response = await fetch(`${API_BASE_URL}/news/${id}`);
        if (!response.ok) throw new Error('News not found');
        const data = await response.json();
        console.log('✅ News data:', data);
        return data;
    } catch (error) {
        console.error('❌ Error fetching news:', error);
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
    const container = findElement('#newsDetailContent');

    console.log('🎨 renderNewsDetail called');
    console.log('   - container:', container ? 'FOUND ✅' : 'NOT FOUND ❌');
    console.log('   - news:', news ? 'HAS DATA ✅' : 'NO DATA ❌');

    if (!container) {
        console.error('❌ Container #newsDetailContent not found!');
        return;
    }

    if (!news) {
        container.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Không tìm thấy tin tức này.</p>
                <a href="#News" class="back-link" style="margin-top: 20px;">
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
    console.log('✅ News detail rendered');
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
    const container = findElement('#relatedNewsGrid');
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
                    <a href="#news-detail?id=${news.id}" class="card-link">
                        Tìm hiểu thêm <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </article>
        `;
    }).join('');
}

// Loading State
function showLoading() {
    const container = findElement('#newsDetailContent');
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
    const form = findElement('.newsletter-form');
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
}

// Initialize Page
async function initNewsDetailPage() {
    console.log('🚀 ========================================');
    console.log('🚀 initNewsDetailPage() BẮT ĐẦU');
    console.log('🚀 ========================================');
    console.log('📋 URL:', window.location.href);
    console.log('📋 Hash:', window.location.hash);

    const newsId = getNewsIdFromUrl();
    console.log('📋 News ID:', newsId);

    if (!newsId) {
        const container = findElement('#newsDetailContent');
        if (container) {
            container.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>ID tin tức không hợp lệ.</p>
                    <a href="#News" class="back-link" style="margin-top: 20px;">
                        <i class="fas fa-arrow-left"></i>
                        Quay lại danh sách tin tức
                    </a>
                </div>
            `;
        }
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

        console.log('✅ ========================================');
        console.log('✅ TRANG NEWS DETAIL ĐÃ SẴN SÀNG!');
        console.log('✅ ========================================');

    } catch (error) {
        console.error('❌ Error initializing page:', error);
        const container = findElement('#newsDetailContent');
        if (container) {
            container.innerHTML = `
                <div class="error-message">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Đã xảy ra lỗi khi tải tin tức. Vui lòng thử lại.</p>
                </div>
            `;
        }
    }
}

// ✅ EXPORT cho SPA
window.initNewsDetailPage = initNewsDetailPage;

// ✅ AUTO-RUN
(function () {
    const isInSPA = document.getElementById('app-content') !== null;

    console.log('📦 news-detail.js đã load hoàn tất');
    console.log('   - Trong SPA?', isInSPA ? 'CÓ (chờ gọi thủ công)' : 'KHÔNG (tự động chạy)');

    if (!isInSPA) {
        // Chạy trực tiếp nếu không trong SPA
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initNewsDetailPage);
        } else {
            initNewsDetailPage();
        }
    } else {
        console.log('⏸️ Trong SPA, đợi spa_navigation.js gọi window.initNewsDetailPage()');
    }
})();