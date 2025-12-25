// News Slider
const newsContainer = document.querySelector('.news .row.app__container');
const newsItems = document.querySelectorAll('.news .home__new-items');
const newsPrevBtn = document.querySelector('.new__buttons-prev');
const newsNextBtn = document.querySelector('.new__buttons-next');

let newsCurrentIndex = 0;
let newsItemsPerView = 3;
let newsItemWidth = 0;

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

function calculateNewsItemWidth() {
    if (newsItems.length > 0) {
        const containerWidth = newsContainer.offsetWidth;
        newsItemWidth = containerWidth / newsItemsPerView;
    }
}

function updateNewsSlider() {
    calculateNewsItemWidth();
    const offset = -newsCurrentIndex * newsItemWidth;
    newsContainer.style.transform = `translateX(${offset}px)`;
    newsContainer.style.transition = 'transform 0.4s ease-in-out';
}

newsNextBtn.addEventListener('click', () => {
    const maxIndex = newsItems.length - newsItemsPerView;
    if (newsCurrentIndex < maxIndex) {
        newsCurrentIndex++;
        updateNewsSlider();
    }
});

newsPrevBtn.addEventListener('click', () => {
    if (newsCurrentIndex > 0) {
        newsCurrentIndex--;
        updateNewsSlider();
    }
});

window.addEventListener('resize', () => {
    calculateNewsItemsPerView();
    const maxIndex = newsItems.length - newsItemsPerView;
    if (newsCurrentIndex > maxIndex) {
        newsCurrentIndex = maxIndex;
    }
    updateNewsSlider();
});

calculateNewsItemsPerView();
calculateNewsItemWidth();

if (newsContainer) {
    newsContainer.style.display = 'flex';
    newsContainer.style.flexWrap = 'nowrap';
    newsContainer.style.overflow = 'visible';
}