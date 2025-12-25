// ✅ Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// ✅ Global variables
let allNews = [];
let currentCategory = 'all';

// ✅ Utility Functions
function truncateText(text, maxLength = 150) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function getDefaultImage() {
    return '/Access/Images/default-news.jpg';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

// ✅ API Functions
async function fetchAllNews() {
    try {
        console.log('🔄 Đang tải tin tức từ API...');
        const response = await fetch(`${API_BASE_URL}/news`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('✅ Đã tải được tin tức:', data);

        // Filter only published news
        allNews = data.filter(news => news.is_published);

        return allNews;
    } catch (error) {
        console.error('❌ Lỗi khi tải tin tức:', error);
        return [];
    }
}

// ✅ Render Functions
function renderMainArticle(news) {
    if (!news) {
        return `
            <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Không có tin tức nào</p>
            </div>
        `;
    }

    const imageUrl = news.image_url || getDefaultImage();
    const excerpt = truncateText(news.content || 'Nội dung đang được cập nhật...', 200);
    const date = formatDate(news.created_at);

    return `
        <div class="article-image">
            <img src="${imageUrl}" 
                 alt="${news.title}" 
                 onerror="this.src='${getDefaultImage()}'">
            <div class="article-tag">${news.category || 'Tin tức'}</div>
        </div>
        <div class="article-content">
            <h1>${news.title}</h1>
            <div class="article-meta">
                <span><i class="fas fa-calendar"></i> ${date}</span>
                <span><i class="fas fa-user"></i> Admin</span>
            </div>
            <p>${excerpt}</p>
            <a href="news-detail.html?id=${news.id}" class="read-more">
                Đọc thêm <i class="fas fa-arrow-right"></i>
            </a>
        </div>
    `;
}

function renderNewsCard(news) {
    const imageUrl = news.image_url || getDefaultImage();
    const excerpt = truncateText(news.content || 'Nội dung đang được cập nhật...', 120);
    const date = formatDate(news.created_at);

    return `
        <article class="news-card">
            <div class="card-image">
                <img src="${imageUrl}" 
                     alt="${news.title}"
                     onerror="this.src='${getDefaultImage()}'">
                <div class="card-tag">${news.category || 'Tin tức'}</div>
            </div>
            <div class="card-content">
                <h3>${news.title}</h3>
                <p>${excerpt}</p>
                <div class="card-footer">
                    <span class="date">
                        <i class="fas fa-calendar"></i> ${date}
                    </span>
                    <a href="news-detail.html?id=${news.id}" class="read-link">
                        Đọc thêm <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        </article>
    `;
}

function renderNews(newsList) {
    // ✅ Tìm trong cả document VÀ trong #app-content
    let mainArticle = document.querySelector('.main-article');
    let newsGrid = document.querySelector('.news-grid');

    // ✅ Nếu không tìm thấy, thử tìm trong app-content
    const appContent = document.getElementById('app-content');
    if (!mainArticle && appContent) {
        mainArticle = appContent.querySelector('.main-article');
    }
    if (!newsGrid && appContent) {
        newsGrid = appContent.querySelector('.news-grid');
    }

    console.log('🔍 mainArticle:', mainArticle);
    console.log('🔍 newsGrid:', newsGrid);

    if (!mainArticle && !newsGrid) {
        console.error('❌ Không tìm thấy .main-article hoặc .news-grid');
        return;
    }

    if (!newsList || newsList.length === 0) {
        if (mainArticle) {
            mainArticle.innerHTML = `
                <div class="no-news">
                    <i class="fas fa-newspaper" style="font-size: 64px; color: #ddd;"></i>
                    <p>Chưa có tin tức nào được đăng</p>
                </div>
            `;
        }
        if (newsGrid) {
            newsGrid.innerHTML = '';
        }
        return;
    }

    // Render main article (first news)
    if (mainArticle) {
        mainArticle.innerHTML = renderMainArticle(newsList[0]);
        console.log('✅ Đã render main article');
    }

    // Render other news cards (skip first one)
    if (newsGrid) {
        const otherNews = newsList.slice(1);
        newsGrid.innerHTML = otherNews.map(news => renderNewsCard(news)).join('');
        console.log(`✅ Đã render ${otherNews.length} news cards`);
    }
}

// ✅ Filter by category
function filterByCategory(category) {
    currentCategory = category;

    // Update active tab
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    const activeTab = document.querySelector(`[data-category="${category}"]`);
    if (activeTab) {
        activeTab.classList.add('active');
    }

    // Filter news
    let filteredNews = allNews;
    if (category !== 'all') {
        filteredNews = allNews.filter(news =>
            news.category && news.category.toUpperCase() === category.toUpperCase()
        );
    }

    console.log(`🔍 Lọc theo danh mục: ${category}, Kết quả: ${filteredNews.length} tin`);
    renderNews(filteredNews);
}

// ✅ Counter animation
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

// ✅ Scroll progress bar
function updateProgressBar() {
    const progressBar = document.querySelector('.progress-bar');
    if (!progressBar) return;

    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;

    progressBar.style.width = scrollPercent + '%';
}

// ✅ Back to top button
function setupBackToTop() {
    const backToTopBtn = document.querySelector('.back-to-top');
    if (!backToTopBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ✅ Newsletter form
function setupNewsletter() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]').value;
        alert(`Cảm ơn bạn đã đăng ký! Email: ${email}`);
        form.reset();
    });
}

// ✅ Initialize page
async function initNewsPage() {
    console.log('🚀 Khởi tạo trang tin tức...');

    try {
        // ✅ Đợi một chút để DOM render xong
        await new Promise(resolve => setTimeout(resolve, 200));

        // ✅ Kiểm tra các phần tử cần thiết
        const appContent = document.getElementById('app-content');
        let mainArticle = document.querySelector('.main-article');
        let newsGrid = document.querySelector('.news-grid');

        if (!mainArticle && appContent) {
            mainArticle = appContent.querySelector('.main-article');
        }
        if (!newsGrid && appContent) {
            newsGrid = appContent.querySelector('.news-grid');
        }

        console.log('🔍 Kiểm tra DOM:');
        console.log('   - appContent:', appContent ? '✅' : '❌');
        console.log('   - mainArticle:', mainArticle ? '✅' : '❌');
        console.log('   - newsGrid:', newsGrid ? '✅' : '❌');

        if (!mainArticle && !newsGrid) {
            console.error('❌ Không tìm thấy các phần tử cần thiết. Cấu trúc HTML có thể chưa load xong.');
            // Thử lại sau 500ms
            setTimeout(initNewsPage, 500);
            return;
        }

        // Load news from API
        await fetchAllNews();

        console.log(`📊 Đã load ${allNews.length} tin tức`);

        // Render news
        renderNews(allNews);

        // Setup category filters
        const tabs = document.querySelectorAll('.tab');
        if (tabs.length === 0 && appContent) {
            const tabsInApp = appContent.querySelectorAll('.tab');
            tabsInApp.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    e.preventDefault();
                    const category = tab.getAttribute('data-category');
                    filterByCategory(category);
                });
            });
        } else {
            tabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    e.preventDefault();
                    const category = tab.getAttribute('data-category');
                    filterByCategory(category);
                });
            });
        }

        // Setup other features
        animateCounters();
        setupBackToTop();
        setupNewsletter();

        // Setup scroll progress
        window.addEventListener('scroll', updateProgressBar);

        console.log('✅ Trang tin tức đã sẵn sàng!');

    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo trang:', error);
    }
}

// ✅ Auto-run when DOM is ready (chỉ khi load trang trực tiếp)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNewsPage);
} else {
    // Kiểm tra nếu đang ở trong app-content (SPA) hay load trực tiếp
    const isInSPA = document.getElementById('app-content') &&
        document.getElementById('app-content').querySelector('.main-article');

    if (isInSPA) {
        console.log('🔄 Phát hiện SPA, chờ gọi thủ công...');
        // Không tự động chạy, đợi spa_navigation.js gọi
    } else {
        console.log('🔄 Load trang trực tiếp, tự động khởi tạo...');
        initNewsPage();
    }
}

// ✅ Export để SPA có thể gọi
window.initNewsPage = initNewsPage;
window.fetchAllNews = fetchAllNews;

// ✅ Export for Node.js nếu cần
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { initNewsPage, fetchAllNews };
}