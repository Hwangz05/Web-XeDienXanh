console.log("✅ homepage-news.js đã chạy");

// Configuration
const NEWS_API_BASE_URL = 'http://localhost:3000/api';

// Utility Functions
function truncateText(text, maxLength = 60) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function getDefaultNewsImage() {
    return '/Access/Images/default-news.jpg';
}

// API Functions
async function fetchLatestNews(limit = 5) {
    try {
        const response = await fetch(`${NEWS_API_BASE_URL}/news`);
        if (!response.ok) throw new Error('Failed to fetch news');
        const data = await response.json();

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
    const imageUrl = news.image_url || getDefaultNewsImage();
    const title = truncateText(news.title, 60);

    return `
        <div class="col l-4 m-6 c-12">
            <a href="#news-detail?id=${news.id}" class="home__new-items">
                <div class="home__new-item">
                    <div class="home__new-item-img">
                        <img src="${imageUrl}" 
                             alt="${news.title}" 
                             class="home__new-item-link"
                             onerror="this.src='${getDefaultNewsImage()}'">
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

    newsContainer.innerHTML = newsList.map(news => renderNewsItem(news)).join('');
}

// Update "Xem tất cả" link
function updateViewAllLink() {
    const viewAllLink = document.querySelector('.home__new-more');
    if (viewAllLink) {
        // ✅ QUAN TRỌNG: Dùng "News" (chữ hoa N) theo spa_navigation.js
        // Trong spa_navigation.js có: "Tin Tức": "News"
        viewAllLink.href = '#News';
    }
}

// Initialize news section
async function initHomePageNews() {
    try {
        console.log('📰 Bắt đầu load news...');

        const newsList = await fetchLatestNews(5);
        renderHomeNews(newsList);
        updateViewAllLink();

        console.log('✅ News loaded successfully');
    } catch (error) {
        console.error('Error initializing homepage news:', error);
    }
}

// ✅ EXPORT NGAY LẬP TỨC - QUAN TRỌNG!
window.initHomePageNews = initHomePageNews;
console.log('✅ homepage-news.js đã export - typeof:', typeof window.initHomePageNews);