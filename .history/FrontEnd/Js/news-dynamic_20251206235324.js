// ✅ Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// ✅ Global variables
let allNews = [];
let currentCategory = 'all';
let isInitialized = false;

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
        console.log('✅ Đã tải được tin tức:', data.length, 'bài');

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

// ✅ Tìm elements trong cả document và app-content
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

function renderNews(newsList) {
    const mainArticle = findElement('.main-article');
    const newsGrid = findElement('.news-grid');

    console.log('🎨 Rendering news...');
    console.log('   mainArticle:', mainArticle ? '✅ Found' : '❌ Not found');
    console.log('   newsGrid:', newsGrid ? '✅ Found' : '❌ Not found');
    console.log('   News count:', newsList ? newsList.length : 0);

    if (!mainArticle || !newsGrid) {
        console.error('❌ Không tìm thấy elements để render!');
        return;
    }

    if (!newsList || newsList.length === 0) {
        mainArticle.innerHTML = `
            <div class="no-news">
                <i class="fas fa-newspaper" style="font-size: 64px; color: #ddd;"></i>
                <p>Chưa có tin tức nào được đăng</p>
            </div>
        `;
        newsGrid.innerHTML = '';
        return;
    }

    // Render main article (first news)
    mainArticle.innerHTML = renderMainArticle(newsList[0]);
    console.log('   ✅ Rendered main article');

    // Render other news cards (skip first one)
    const otherNews = newsList.slice(1);
    newsGrid.innerHTML = otherNews.map(news => renderNewsCard(news)).join('');
    console.log(`   ✅ Rendered ${otherNews.length} news cards`);
}

// ✅ Filter by category
function filterByCategory(category) {
    currentCategory = category;

    // Update active tab
    const allTabs = document.querySelectorAll('.tab');
    const appContent = document.getElementById('app-content');
    const tabs = allTabs.length > 0 ? allTabs : (appContent ? appContent.querySelectorAll('.tab') : []);

    tabs.forEach(tab => tab.classList.remove('active'));

    const activeTab = Array.from(tabs).find(tab => tab.getAttribute('data-category') === category);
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

// ✅ Setup category filters
function setupCategoryFilters() {
    const allTabs = document.querySelectorAll('.tab');
    const appContent = document.getElementById('app-content');
    const tabs = allTabs.length > 0 ? allTabs : (appContent ? appContent.querySelectorAll('.tab') : []);

    console.log(`🔧 Setup filters cho ${tabs.length} tabs`);

    tabs.forEach(tab => {
        // Remove old listeners
        const newTab = tab.cloneNode(true);
        tab.parentNode.replaceChild(newTab, tab);

        newTab.addEventListener('click', (e) => {
            e.preventDefault();
            const category = newTab.getAttribute('data-category');
            filterByCategory(category);
        });
    });
}

// ✅ Initialize page - HÀM CHÍNH
async function initNewsPage() {
    console.log('🚀 Khởi tạo trang tin tức...');

    try {
        // ✅ CHỜ DOM RENDER - QUAN TRỌNG!
        await new Promise(resolve => {
            if (document.readyState === 'complete') {
                resolve();
            } else {
                window.addEventListener('load', resolve);
                // Backup: timeout sau 2s
                setTimeout(resolve, 2000);
            }
        });

        // Đợi thêm một chút để chắc chắn
        await new Promise(resolve => setTimeout(resolve, 300));

        // Kiểm tra elements
        const mainArticle = findElement('.main-article');
        const newsGrid = findElement('.news-grid');

        console.log('🔍 Kiểm tra DOM:');
        console.log('   - main-article:', mainArticle ? '✅' : '❌');
        console.log('   - news-grid:', newsGrid ? '✅' : '❌');

        if (!mainArticle || !newsGrid) {
            console.error('❌ Elements chưa sẵn sàng, thử lại...');
            // Thử lại sau 500ms
            setTimeout(initNewsPage, 500);
            return;
        }

        // Load news from API
        await fetchAllNews();

        // Render news
        renderNews(allNews);

        // Setup category filters
        setupCategoryFilters();

        // Setup other features
        animateCounters();
        setupBackToTop();
        setupNewsletter();

        // Setup scroll progress
        window.addEventListener('scroll', updateProgressBar);

        isInitialized = true;
        console.log('✅ Trang tin tức đã sẵn sàng!');

    } catch (error) {
        console.error('❌ Lỗi khi khởi tạo trang:', error);
    }
}

// ✅ Auto-run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
        // Chỉ tự động chạy nếu KHÔNG phải trong SPA
        const isInSPA = window.location.hash.includes('News');
        if (!isInSPA) {
            initNewsPage();
        }
    });
} else {
    // Kiểm tra nếu đang load trực tiếp (không qua SPA)
    const isInSPA = window.location.hash.includes('News');
    if (!isInSPA) {
        initNewsPage();
    }
}

// ✅ QUAN TRỌNG: Export NGAY LẬP TỨC để SPA có thể gọi
window.initNewsPage = initNewsPage;
window.fetchAllNews = fetchAllNews;

console.log('📦 news-dynamic.js đã load, window.initNewsPage =', typeof window.initNewsPage);