// Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Utility Functions
function truncateText(text, maxLength = 60) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function getDefaultImage() {
    return '/Access/Images/default-news.jpg';
}

// API Functions
async function fetchLatestNews(limit = 5) {
    try {
        const response = await fetch(`${API_BASE_URL}/news`);
        if (!response.ok) throw new Error('Failed to fetch news');
        const data = await response.json();

        // Filter published news and get latest ones
        return data
            .filter(news => news.is_published)
            .slice(0, limit);
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}

// Render Functions
function renderNewsItem(news) {
    const imageUrl = news.image_url || getDefaultImage();
    const title = truncateText(news.title, 60);

    return `
        <div class="col l-4 m-6 c-12">
            <a href="news-detail.html?id=${news.id}" class="home__new-items">
                <div class="home__new-item">
                    <div class="home__new-item-img">
                        <img src="${imageUrl}" 
                             alt="${news.title}" 
                             class="home__new-item-link"
                             onerror="this.src='${getDefaultImage()}'">
                    </div>
                    <h4 class="home__new-item-name">${title}</h4>
                </div>
            </a>
        </div>
    `;
}

function renderHomeNews(newsList) {
    const newsContainer = document.querySelector('.news .row.app__container');

    if (!newsContainer) {
        console.error('News container not found');
        return;
    }

    if (newsList.length === 0) {
        newsContainer.innerHTML = `
            <div class="col l-12">
                <p style="text-align: center; padding: 40px 0; color: #999;">
                    Chưa có tin tức nào được đăng.
                </p>
            </div>
        `;
        return;
    }

    // Render news items
    newsContainer.innerHTML = newsList.map(news => renderNewsItem(news)).join('');
}

// ✅ SỬA: Update "Xem tất cả" link - Không dùng SPA routing
function updateViewAllLink() {
    const viewAllLink = document.querySelector('.home__new-more');
    if (viewAllLink) {
        // Xóa href cũ
        viewAllLink.removeAttribute('href');

        // Thêm event listener mới
        viewAllLink.style.cursor = 'pointer';

        // ✅ CÁCH 1: Chuyển trang trực tiếp (không qua SPA)
        viewAllLink.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();

            // Chuyển trang thông thường
            window.location.href = '/FrontEnd/Html/News.html';
        });

        // ✅ CÁCH 2: Dùng SPA (nếu muốn)
        // viewAllLink.addEventListener('click', function(e) {
        //     e.preventDefault();
        //     e.stopPropagation();
        //     window.location.hash = 'news';
        // });

        console.log('✅ Đã cập nhật link "Xem tất cả"');
    }
}

// Initialize news section
async function initHomePageNews() {
    try {
        console.log('🔄 Đang tải tin tức cho trang chủ...');
        const newsList = await fetchLatestNews(5); // Get 5 latest news
        renderHomeNews(newsList);
        updateViewAllLink();
        console.log('✅ Đã tải xong tin tức trang chủ');
    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo tin tức:', error);
    }
}

// Auto-run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomePageNews);
} else {
    initHomePageNews();
}

// Export for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { initHomePageNews };
}