let list = document.querySelector('.banner__slider .banner__slider-list');
let items = document.querySelectorAll('.banner__slider-list-item');
let dots = document.querySelectorAll('.banner__dots li');
let prev = document.querySelector('.banner__buttons-prev');
let next = document.querySelector('.banner__buttons-next');

let active = 0;
let lengthItems = items.length;
let isTransitioning = false;

let firstClone = items[0].cloneNode(true);
let lastClone = items[lengthItems - 1].cloneNode(true);

list.appendChild(firstClone);
list.insertBefore(lastClone, items[0]);

items = document.querySelectorAll('.banner__slider-list-item');

active = 1;
list.style.left = -items[active].offsetLeft + 'px';

next.onclick = function () {
    if (isTransitioning) return;
    isTransitioning = true;
    active += 1;
    reloadSlide();
}

prev.onclick = function () {
    if (isTransitioning) return;
    isTransitioning = true;
    active -= 1;
    reloadSlide();
}

function reloadSlide() {
    let checkLeft = items[active].offsetLeft;
    list.style.left = -checkLeft + 'px';

    let dotIndex = (active - 1 + lengthItems) % lengthItems;
    let lastActiveDot = document.querySelector('.banner__dots li.banner__dots--active');
    lastActiveDot.classList.remove('banner__dots--active');
    dots[dotIndex].classList.add('banner__dots--active');

    setTimeout(() => {
        if (active === items.length - 1) {
            list.style.transition = 'none';
            active = 1;
            list.style.left = -items[active].offsetLeft + 'px';
            setTimeout(() => {
                list.style.transition = 'left 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            }, 50);
        }

        else if (active === 0) {
            list.style.transition = 'none';
            active = lengthItems;
            list.style.left = -items[active].offsetLeft + 'px';
            setTimeout(() => {
                list.style.transition = 'left 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            }, 50);
        }
        isTransitioning = false;
    }, 600);

    clearInterval(refreshSlide);
    refreshSlide = setInterval(() => { next.click() }, 5000);
}

dots.forEach((li, key) => {
    li.addEventListener('click', function () {
        if (isTransitioning) return;
        isTransitioning = true;
        active = key + 1;
        reloadSlide();
    })
});

let refreshSlide = setInterval(() => { next.click() }, 5000);

// Scroll Animation 
(function () {
    const style = document.createElement('style');
    style.textContent = `
        .scroll-animate {
            opacity: 0;
            transform: translateY(50px);
            transition: opacity 0.8s ease-out, transform 0.8s ease-out;
        }

        .scroll-animate.active {
            opacity: 1;
            transform: translateY(0);
        }

        /* Animation cho từng item con */
        .scroll-animate-item {
            opacity: 0;
            transform: translateY(30px);
            transition: opacity 0.6s ease-out, transform 0.6s ease-out;
        }

        .scroll-animate-item.active {
            opacity: 1;
            transform: translateY(0);
        }

        /* Delay cho từng item */
        .scroll-animate-item:nth-child(1) { transition-delay: 0.1s; }
        .scroll-animate-item:nth-child(2) { transition-delay: 0.2s; }
        .scroll-animate-item:nth-child(3) { transition-delay: 0.3s; }
        .scroll-animate-item:nth-child(4) { transition-delay: 0.4s; }
        .scroll-animate-item:nth-child(5) { transition-delay: 0.5s; }
        .scroll-animate-item:nth-child(6) { transition-delay: 0.6s; }
        .scroll-animate-item:nth-child(7) { transition-delay: 0.7s; }
        .scroll-animate-item:nth-child(8) { transition-delay: 0.8s; }
        .scroll-animate-item:nth-child(9) { transition-delay: 0.9s; }
        .scroll-animate-item:nth-child(10) { transition-delay: 1s; }
    `;
    document.head.appendChild(style);

    const animateElements = [
        document.querySelector('.motorbike .home__prodcut-title'),
        document.querySelector('.motorbike .row.app__container'),
        document.querySelector('.bicycle .home__prodcut-title'),
        document.querySelector('.bicycle .row.app__container'),
        document.querySelector('.news .home__new-title'),
        document.querySelector('.news .row.app__container')
    ];

    animateElements.forEach(element => {
        if (element) {
            element.classList.add('scroll-animate');
        }
    });

    const motorbikeItems = document.querySelectorAll('.motorbike .col');
    const bicycleItems = document.querySelectorAll('.bicycle .col');
    const newsItems = document.querySelectorAll('.news .col');

    motorbikeItems.forEach(item => item.classList.add('scroll-animate-item'));
    bicycleItems.forEach(item => item.classList.add('scroll-animate-item'));
    newsItems.forEach(item => item.classList.add('scroll-animate-item'));

    function isInViewport(element, offset = 100) {
        if (!element) return false;

        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;

        return (
            rect.top <= windowHeight - offset &&
            rect.bottom >= 0
        );
    }
    // Hàm xử lý scroll
    function handleScroll() {
        animateElements.forEach(element => {
            if (isInViewport(element, 150)) {
                element.classList.add('active');

                // Nếu là container sản phẩm/tin tức, animate các item con
                if (element.classList.contains('row')) {
                    const items = element.querySelectorAll('.scroll-animate-item');
                    items.forEach(item => {
                        if (isInViewport(item, 100)) {
                            item.classList.add('active');
                        }
                    });
                }
            }
        });
    }

    // Hàm throttle để tối ưu performance
    function throttle(func, limit) {
        let inThrottle;
        return function () {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        }
    }
    window.addEventListener('scroll', throttle(handleScroll, 100));
    window.addEventListener('load', handleScroll);
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', handleScroll);
    } else {
        handleScroll();
    }
    window.addEventListener('resize', throttle(handleScroll, 200));
})();

document.getElementById("togglePassword").onclick = function () {
    const input = document.getElementById("password");

    if (input.type === "password") {
        input.type = "text";
        this.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        input.type = "password";
        this.classList.replace("fa-eye-slash", "fa-eye");
    }
};


// 

