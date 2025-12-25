// search-products.js - Xử lý tìm kiếm sản phẩm

document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.querySelector('.header__search-input');
    const searchIcon = document.querySelector('.header__search-icon');

    if (!searchInput || !searchIcon) {
        console.error('Không tìm thấy input hoặc icon tìm kiếm');
        return;
    }

    // Xử lý khi click vào icon search
    searchIcon.addEventListener('click', function (e) {
        e.preventDefault();
        performSearch();
    });

    // Xử lý khi nhấn Enter trong input
    searchInput.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            performSearch();
        }
    });

    // Hàm thực hiện tìm kiếm
    function performSearch() {
        const keyword = searchInput.value.trim();

        if (!keyword) {
            alert('Vui lòng nhập từ khóa tìm kiếm!');
            return;
        }

        // Chuyển hướng đến trang kết quả tìm kiếm
        window.location.hash = `#/search?q=${encodeURIComponent(keyword)}`;
    }

    // Live search suggestions (tùy chọn)
    let searchTimeout;
    searchInput.addEventListener('input', function () {
        clearTimeout(searchTimeout);
        const keyword = this.value.trim();

        if (keyword.length >= 2) {
            searchTimeout = setTimeout(() => {
                showSearchSuggestions(keyword);
            }, 300);
        } else {
            hideSearchSuggestions();
        }
    });

    // Hiển thị gợi ý tìm kiếm
    function showSearchSuggestions(keyword) {
        fetch(`http://localhost:3000/api/products/search?q=${encodeURIComponent(keyword)}`)
            .then(response => response.json())
            .then(products => {
                if (products.length > 0) {
                    displaySuggestions(products.slice(0, 5)); // Hiển thị tối đa 5 gợi ý
                }
            })
            .catch(error => {
                console.error('Lỗi khi tải gợi ý:', error);
            });
    }

    // Hiển thị danh sách gợi ý
    function displaySuggestions(products) {
        let suggestionBox = document.querySelector('.search-suggestions');

        if (!suggestionBox) {
            suggestionBox = document.createElement('div');
            suggestionBox.className = 'search-suggestions';
            document.querySelector('.header__search').appendChild(suggestionBox);
        }

        suggestionBox.innerHTML = products.map(product => `
            <div class="search-suggestion-item" data-id="${product.id}">
                <img src="${product.image || '/Access/Images/default.jpg'}" alt="${product.name}">
                <div class="suggestion-info">
                    <div class="suggestion-name">${product.name}</div>
                    <div class="suggestion-price">${formatPrice(product.price)}</div>
                </div>
            </div>
        `).join('');

        suggestionBox.style.display = 'block';

        // Xử lý click vào suggestion
        suggestionBox.querySelectorAll('.search-suggestion-item').forEach(item => {
            item.addEventListener('click', function () {
                const productId = this.dataset.id;
                window.location.hash = `#/product/${productId}`;
                hideSearchSuggestions();
            });
        });
    }

    // Ẩn gợi ý
    function hideSearchSuggestions() {
        const suggestionBox = document.querySelector('.search-suggestions');
        if (suggestionBox) {
            suggestionBox.style.display = 'none';
        }
    }

    // Click ra ngoài để ẩn suggestions
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.header__search')) {
            hideSearchSuggestions();
        }
    });

    // Format giá tiền
    function formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }
});