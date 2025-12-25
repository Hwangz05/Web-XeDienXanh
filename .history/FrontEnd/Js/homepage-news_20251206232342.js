// Configuration
const API_BASE_URL = 'http://localhost:3000/api'; // Thay đổi URL này theo server của bạn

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

// Update "Xem tất cả" link
function updateViewAllLink() {
    const viewAllLink = document.querySelector('.home__new-more');
    if (viewAllLink) {
        viewAllLink.href = '/FrontEnd/Html/News.html';

        // ✅ Ngăn SPA xử lý link này
        viewAllLink.addEventListener('click', function (e) {
            e.stopPropagation(); // Ngăn event bubbling
            window.location.href = this.href; // Chuyển trang thông thường
            return false;
        }
}

    // Initialize news section
    async function initHomePageNews() {
        try {
            const newsList = await fetchLatestNews(5); // Get 5 latest news
            renderHomeNews(newsList);
            updateViewAllLink();
        } catch (error) {
            console.error('Error initializing homepage news:', error);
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