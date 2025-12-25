// News Slider
const newsContainer = document.querySelector('.news .row.app__container');
const newsItems = document.querySelectorAll('.news .home__new-items');
const newsPrevBtn = document.querySelector('.new__buttons-prev');
const newsNextBtn = document.querySelector('.new__buttons-next');

let newsCurrentIndex = 0;
let newsItemsPerView = 3;
let newsItemWidth = 0;

// Tính toán số lượng item hiển thị dựa trên kích thước màn hình
function calculateNewsItemsPerView() {
    const screenWidth = window.innerWidth;
    if (screenWidth >= 1024) {
        newsItemsPerView = 3;
    } else if (screenWidth >= 740) {
        newsItemsPerView = 2;
    } else {
        newsItemsPerView = 1;
    }
}

// Tính toán chiều rộng của mỗi item
function calculateNewsItemWidth() {
    if (newsItems.length > 0) {
        const containerWidth = newsContainer.offsetWidth;
        newsItemWidth = containerWidth / newsItemsPerView;
    }
}

// Cập nhật vị trí của slider
function updateNewsSlider() {
    calculateNewsItemWidth();
    const offset = -newsCurrentIndex * newsItemWidth;
    newsContainer.style.transform = `translateX(${offset}px)`;
    newsContainer.style.transition = 'transform 0.5s ease-in-out';
}

// Xử lý nút Next
newsNextBtn.addEventListener('click', () => {
    const maxIndex = newsItems.length - newsItemsPerView;
    if (newsCurrentIndex < maxIndex) {
        newsCurrentIndex++;
        updateNewsSlider();
    }
});

// Xử lý nút Prev
newsPrevBtn.addEventListener('click', () => {
    if (newsCurrentIndex > 0) {
        newsCurrentIndex--;
        updateNewsSlider();
    }
});

// Xử lý khi thay đổi kích thước màn hình
window.addEventListener('resize', () => {
    calculateNewsItemsPerView();
    // Reset về đầu nếu index hiện tại vượt quá giới hạn mới
    const maxIndex = newsItems.length - newsItemsPerView;
    if (newsCurrentIndex > maxIndex) {
        newsCurrentIndex = maxIndex;
    }
    updateNewsSlider();
});

// Khởi tạo
calculateNewsItemsPerView();
calculateNewsItemWidth();

// Thêm style cho container
if (newsContainer) {
    newsContainer.style.display = 'flex';
    newsContainer.style.flexWrap = 'nowrap';
    newsContainer.style.overflow = 'visible';
}