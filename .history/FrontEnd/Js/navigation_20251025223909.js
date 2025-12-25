// ============ SINGLE PAGE APPLICATION NAVIGATION ============
class SPANavigation {
    constructor() {
        this.currentPage = 'home';
        this.pages = {
            home: null
        };
        this.init();
    }

    init() {
        // Đợi DOM load hoàn toàn
        setTimeout(() => {
            // Lưu CẢ NODE để giữ event listeners
            const container = document.querySelector('.app__container');
            if (container) {
                this.pages.home = container.cloneNode(true);
                console.log('✅ Đã lưu nội dung trang chủ');
            }
            
            // Thêm loading overlay
            this.createLoadingOverlay();
            
            // Thêm event listeners cho các nút điều hướng
            this.attachEventListeners();
        }, 500);
    }

    createLoadingOverlay() {
        // Tạo loading overlay với hiệu ứng đẹp
        const overlay = document.createElement('div');
        overlay.className = 'page-loading-overlay';
        overlay.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner">
                    <i class="fas fa-motorcycle"></i>
                </div>
                <div class="loading-text">Đang tải...</div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Thêm CSS cho loading overlay
        const style = document.createElement('style');
        style.textContent = `
            .page-loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(10px);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
            }
            
            .page-loading-overlay.active {
                opacity: 1;
                visibility: visible;
            }
            
            .loading-content {
                text-align: center;
            }
            
            .loading-spinner {
                font-size: 60px;
                color: #ee4d2d;
                animation: bounce 1s infinite;
                margin-bottom: 20px;
            }
            
            .loading-text {
                font-size: 18px;
                color: #333;
                font-weight: 600;
                animation: pulse 1.5s infinite;
            }
            
            @keyframes bounce {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-20px); }
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
            
            .btn-back-home:hover {
                background: #d73211 !important;
                transform: translateX(-4px);
                transition: all 0.3s ease;
            }
            
            @media (max-width: 768px) {
                .statistics, .tech-features > div {
                    grid-template-columns: 1fr !important;
                }
                .loading-spinner {
                    font-size: 40px;
                }
                .loading-text {
                    font-size: 14px;
                }
            }
            
            /* Animation cho page transition */
            .page-transition {
                animation: fadeInUp 0.5s ease;
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        `;
        document.head.appendChild(style);
    }

    showLoading() {
        const overlay = document.querySelector('.page-loading-overlay');
        if (overlay) {
            overlay.classList.add('active');
        }
    }

    hideLoading() {
        const overlay = document.querySelector('.page-loading-overlay');
        if (overlay) {
            overlay.classList.remove('active');
        }
    }

    attachEventListeners() {
        console.log('🔍 Đang gắn event listeners...');

        // Event cho TẤT CẢ các nút điều hướng
        const allNavItems = document.querySelectorAll('.header__navbar-item');
        
        allNavItems.forEach((item) => {
            const link = item.querySelector('.header__navbar-item-link');
            if (!link) return;

            const text = link.textContent.trim();
            
            if (text.includes('Trang Chủ')) {
                console.log('✅ Gắn event cho Trang Chủ');
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.navigateToHome();
                });
            } 
            else if (text.includes('Tin Tức')) {
                console.log('✅ Gắn event cho Tin Tức');
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.navigateToPage('news');
                });
            }
            else if (text.includes('Sản Phẩm')) {
                console.log('✅ Gắn event cho Sản Phẩm');
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.navigateToPage('products');
                });
            }
            else if (text.includes('Bảo Hành')) {
                console.log('✅ Gắn event cho Bảo Hành');
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.navigateToPage('warranty');
                });
            }
        });

        // Event cho logo - luôn về trang chủ
        const logoLink = document.querySelector('.header__logo-link');
        if (logoLink) {
            console.log('✅ Gắn event cho logo');
            logoLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToHome();
            });
        }

        // Event cho nút "Xem tất cả" ở phần tin tức
        const seeAllNewsBtn = document.querySelector('.home__new-more');
        if (seeAllNewsBtn) {
            console.log('✅ Gắn event cho "Xem tất cả tin tức"');
            seeAllNewsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToPage('news');
            });
        }

        // Event cho tất cả các card tin tức
        const newsCards = document.querySelectorAll('.home__new-items');
        newsCards.forEach((card, index) => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                this.navigateToPage('news');
            });
        });
    }

    navigateToPage(pageName) {
        console.log(`🚀 Chuyển đến trang: ${pageName}`);
        
        if (this.currentPage === pageName) {
            console.log('⚠️ Đã ở trang này rồi');
            return;
        }

        // Hiển thị loading
        this.showLoading();

        setTimeout(() => {
            const containerParent = document.querySelector('.app__container').parentElement;
            const oldContainer = document.querySelector('.app__container');
            
            if (!oldContainer) {
                console.error('❌ Không tìm thấy container');
                this.hideLoading();
                return;
            }

            // XÓA container cũ
            oldContainer.remove();

            // TẠO container mới với nội dung
            const newContainer = document.createElement('div');
            newContainer.className = 'app__container page-transition';
            
            switch(pageName) {
                case 'news':
                    newContainer.innerHTML = this.getNewsPageContent();
                    break;
                case 'products':
                    newContainer.innerHTML = this.getProductsPageContent();
                    break;
                case 'warranty':
                    newContainer.innerHTML = this.getWarrantyPageContent();
                    break;
                default:
                    console.error('❌ Trang không tồn tại');
                    this.hideLoading();
                    return;
            }

            // THÊM container mới vào DOM
            containerParent.appendChild(newContainer);
            
            this.currentPage = pageName;
            
            // Gắn event cho nút back
            this.attachBackButton();
            
            // Ẩn loading và scroll về đầu
            setTimeout(() => {
                this.hideLoading();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                console.log(`✅ Đã chuyển đến trang ${pageName}`);
            }, 500);
        }, 800);
    }

    navigateToHome() {
        console.log('🏠 Quay về trang chủ');
        
        if (this.currentPage === 'home') {
            console.log('⚠️ Đã ở trang chủ rồi');
            return;
        }

        // Hiển thị loading
        this.showLoading();

        setTimeout(() => {
            const containerParent = document.querySelector('.app__container').parentElement;
            const oldContainer = document.querySelector('.app__container');
            
            if (!oldContainer) {
                console.error('❌ Không tìm thấy container');
                this.hideLoading();
                return;
            }
            
            // XÓA container cũ
            oldContainer.remove();
            
            // THÊM container mới từ bản sao đã lưu (giữ nguyên event listeners)
            const newContainer = this.pages.home.cloneNode(true);
            newContainer.classList.add('page-transition');
            containerParent.appendChild(newContainer);
            
            this.currentPage = 'home';
            
            // Gắn lại event listeners cho navigation
            this.attachEventListeners();
            
            // KHỞI ĐỘNG LẠI các script cho slider/carousel
            this.reinitializeScripts();
            
            // Ẩn loading và scroll
            setTimeout(() => {
                this.hideLoading();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                console.log('✅ Đã quay về trang chủ');
            }, 500);
        }, 800);
    }

    reinitializeScripts() {
        // Khởi động lại banner slider nếu có
        if (typeof initBannerSlider === 'function') {
            console.log('🔄 Khởi động lại banner slider');
            initBannerSlider();
        }
        
        // Khởi động lại product slider nếu có
        if (typeof initProductSlider === 'function') {
            console.log('🔄 Khởi động lại product slider');
            initProductSlider();
        }

        // Khởi động lại news slider nếu có
        if (typeof initNewsSlider === 'function') {
            console.log('🔄 Khởi động lại news slider');
            initNewsSlider();
        }

        // Dispatch event để các script khác biết trang đã load lại
        window.dispatchEvent(new Event('pageReloaded'));
    }

    getNewsPageContent() {
        return `
            <div class="grid wide">
                <!-- Back Button -->
                <div class="news-page-header" style="margin: 20px 0;">
                    <button class="btn-back-home" style="
                        background: #ee4d2d;
                        color: white;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 4px;
                        cursor: pointer;
                        font-size: 14px;
                        display: inline-flex;
                        align-items: center;
                        gap: 8px;
                        font-weight: 600;
                    ">
                        <i class="fa-solid fa-arrow-left"></i>
                        Quay lại Trang Chủ
                    </button>
                </div>

                <!-- Hero Section -->
                <section class="hero-section" style="margin: 40px 0;">
                    <div class="main-article" style="
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        border-radius: 16px;
                        padding: 40px;
                        color: white;
                        position: relative;
                        overflow: hidden;
                    ">
                        <div class="article-content">
                            <span style="
                                background: rgba(255,255,255,0.2);
                                padding: 6px 12px;
                                border-radius: 20px;
                                font-size: 12px;
                                display: inline-block;
                                margin-bottom: 16px;
                            ">25/10/2025</span>
                            <h1 style="
                                font-size: 36px;
                                font-weight: 700;
                                margin: 16px 0;
                                line-height: 1.3;
                            ">
                                KHÁM PHÁ CÔNG NGHỆ XE ĐIỆN THÔNG MINH THẾ HỆ MỚI
                            </h1>
                            <p style="
                                font-size: 16px;
                                line-height: 1.6;
                                opacity: 0.95;
                                margin: 20px 0;
                            ">
                                Trải nghiệm công nghệ pin thế hệ mới với khả năng sạc nhanh, thời
                                gian sử dụng lên đến 8 giờ liên tục. Tích hợp AI thông minh giúp
                                tối ưu hóa hiệu suất và tiết kiệm năng lượng...
                            </p>
                            <button style="
                                background: white;
                                color: #667eea;
                                border: none;
                                padding: 12px 24px;
                                border-radius: 8px;
                                font-weight: 600;
                                cursor: pointer;
                                margin-top: 20px;
                            ">
                                XEM CHI TIẾT <i class="fas fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Statistics -->
                    <div class="statistics" style="
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 24px;
                        margin-top: 30px;
                    ">
                        <div class="stat-item" style="
                            background: white;
                            padding: 30px;
                            border-radius: 12px;
                            text-align: center;
                            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                        ">
                            <i class="fas fa-charging-station" style="
                                font-size: 36px;
                                color: #667eea;
                                margin-bottom: 12px;
                            "></i>
                            <div style="font-size: 32px; font-weight: 700; color: #333; margin: 8px 0;">500+</div>
                            <p style="color: #666; font-size: 14px;">Trạm sạc toàn quốc</p>
                        </div>
                        <div class="stat-item" style="
                            background: white;
                            padding: 30px;
                            border-radius: 12px;
                            text-align: center;
                            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                        ">
                            <i class="fas fa-battery-full" style="
                                font-size: 36px;
                                color: #48bb78;
                                margin-bottom: 12px;
                            "></i>
                            <div style="font-size: 32px; font-weight: 700; color: #333; margin: 8px 0;">8h</div>
                            <p style="color: #666; font-size: 14px;">Giờ sử dụng/lần sạc</p>
                        </div>
                        <div class="stat-item" style="
                            background: white;
                            padding: 30px;
                            border-radius: 12px;
                            text-align: center;
                            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                        ">
                            <i class="fas fa-users" style="
                                font-size: 36px;
                                color: #f56565;
                                margin-bottom: 12px;
                            "></i>
                            <div style="font-size: 32px; font-weight: 700; color: #333; margin: 8px 0;">10,000+</div>
                            <p style="color: #666; font-size: 14px;">Khách hàng tin dùng</p>
                        </div>
                    </div>
                </section>

                <!-- News Grid -->
                <section class="news-grid" style="margin: 40px 0;">
                    <h2 style="
                        font-size: 28px;
                        font-weight: 700;
                        margin-bottom: 30px;
                        color: #333;
                    ">Tin Tức Mới Nhất</h2>
                    <div class="row">
                        ${this.generateNewsCards()}
                    </div>
                </section>

                <!-- Tech Features -->
                <section class="tech-features" style="
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 16px;
                    padding: 50px;
                    margin: 40px 0;
                ">
                    <h2 style="
                        color: white;
                        font-size: 28px;
                        text-align: center;
                        margin-bottom: 40px;
                    ">Thông Số Kỹ Thuật</h2>
                    <div style="
                        display: grid;
                        grid-template-columns: repeat(4, 1fr);
                        gap: 30px;
                    ">
                        <div style="text-align: center; color: white;">
                            <i class="fas fa-tachometer-alt" style="font-size: 40px; margin-bottom: 16px;"></i>
                            <h3 style="font-size: 16px; margin-bottom: 8px;">Vận tốc tối đa</h3>
                            <p style="font-size: 24px; font-weight: 700;">80 km/h</p>
                        </div>
                        <div style="text-align: center; color: white;">
                            <i class="fas fa-road" style="font-size: 40px; margin-bottom: 16px;"></i>
                            <h3 style="font-size: 16px; margin-bottom: 8px;">Quãng đường</h3>
                            <p style="font-size: 24px; font-weight: 700;">120 km</p>
                        </div>
                        <div style="text-align: center; color: white;">
                            <i class="fas fa-bolt" style="font-size: 40px; margin-bottom: 16px;"></i>
                            <h3 style="font-size: 16px; margin-bottom: 8px;">Thời gian sạc</h3>
                            <p style="font-size: 24px; font-weight: 700;">2-3 giờ</p>
                        </div>
                        <div style="text-align: center; color: white;">
                            <i class="fas fa-shield-alt" style="font-size: 40px; margin-bottom: 16px;"></i>
                            <h3 style="font-size: 16px; margin-bottom: 8px;">Bảo hành</h3>
                            <p style="font-size: 24px; font-weight: 700;">3 năm</p>
                        </div>
                    </div>
                </section>

                <!-- Newsletter -->
                <section class="newsletter-section" style="
                    background: #f7fafc;
                    border-radius: 16px;
                    padding: 50px;
                    text-align: center;
                    margin: 40px 0 80px 0;
                ">
                    <h2 style="font-size: 28px; margin-bottom: 16px; color: #333;">Đăng ký nhận tin</h2>
                    <p style="color: #666; margin-bottom: 30px;">Cập nhật công nghệ và ưu đãi mới nhất về xe điện</p>
                    <form style="display: flex; gap: 12px; max-width: 500px; margin: 0 auto;">
                        <input type="email" placeholder="Nhập email của bạn" style="
                            flex: 1;
                            padding: 12px 20px;
                            border: 2px solid #e2e8f0;
                            border-radius: 8px;
                            font-size: 14px;
                        ">
                        <button type="submit" style="
                            background: #667eea;
                            color: white;
                            border: none;
                            padding: 12px 30px;
                            border-radius: 8px;
                            font-weight: 600;
                            cursor: pointer;
                        ">Đăng ký ngay</button>
                    </form>
                </section>
            </div>
        `;
    }

    getProductsPageContent() {
        return `
            <div class="grid wide">
                <button class="btn-back-home" style="
                    background: #ee4d2d;
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    margin: 20px 0;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    font-weight: 600;
                ">
                    <i class="fa-solid fa-arrow-left"></i>
                    Quay lại Trang Chủ
                </button>
                <h1 style="font-size: 36px; margin: 40px 0; color: #333;">TRANG SẢN PHẨM</h1>
                <p style="font-size: 16px; color: #666; margin-bottom: 80px;">Nội dung trang sản phẩm sẽ được thêm vào đây...</p>
            </div>
        `;
    }

    getWarrantyPageContent() {
        return `
            <div class="grid wide">
                <button class="btn-back-home" style="
                    background: #ee4d2d;
                    color: white;
                    border: none;
                    padding: 12px 24px;
                    margin: 20px 0;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    font-weight: 600;
                ">
                    <i class="fa-solid fa-arrow-left"></i>
                    Quay lại Trang Chủ
                </button>
                <h1 style="font-size: 36px; margin: 40px 0; color: #333;">TRANG BẢO HÀNH</h1>
                <p style="font-size: 16px; color: #666; margin-bottom: 80px;">Nội dung trang bảo hành sẽ được thêm vào đây...</p>
            </div>
        `;
    }

    attachBackButton() {
        const backBtn = document.querySelector('.btn-back-home');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.navigateToHome();
            });
        }
    }

    generateNewsCards() {
        const newsData = [
            { tag: 'CÔNG NGHỆ MỚI', title: 'Pin Lithium thế hệ mới', desc: 'Công nghệ pin tiên tiến cho phép sạc đầy trong 2 giờ...', color: '#667eea' },
            { tag: 'TRẢI NGHIỆM', title: 'Hệ thống phanh ABS thông minh', desc: 'An toàn tối đa với công nghệ phanh thông minh...', color: '#48bb78' },
            { tag: 'KHUYẾN MÃI', title: 'Ưu đãi mùa thu 2025', desc: 'Giảm giá đặc biệt và gói bảo dưỡng miễn phí...', color: '#f56565' },
            { tag: 'BẢO DƯỠNG', title: 'Hướng dẫn bảo dưỡng xe điện', desc: 'Cách chăm sóc xe điện để kéo dài tuổi thọ...', color: '#ed8936' },
            { tag: 'AN TOÀN', title: 'Tính năng an toàn vượt trội', desc: 'Các công nghệ an toàn hiện đại trên xe điện...', color: '#9f7aea' },
            { tag: 'MÔI TRƯỜNG', title: 'Xe điện và môi trường xanh', desc: 'Đóng góp cho tương lai bền vững của hành tinh...', color: '#38b2ac' }
        ];

        return newsData.map(news => `
            <div class="col l-4 m-6 c-12" style="margin-bottom: 24px;">
                <div class="news-card" style="
                    background: white;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                    transition: transform 0.3s ease, box-shadow 0.3s ease;
                    cursor: pointer;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                " onmouseover="this.style.transform='translateY(-8px)'; this.style.boxShadow='0 12px 20px rgba(0,0,0,0.15)'"
                   onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 6px rgba(0,0,0,0.1)'">
                    <div style="
                        position: relative;
                        padding-top: 60%;
                        background: linear-gradient(135deg, ${news.color} 0%, ${news.color}dd 100%);
                    ">
                        <span style="
                            position: absolute;
                            top: 16px;
                            left: 16px;
                            background: white;
                            color: ${news.color};
                            padding: 6px 12px;
                            border-radius: 20px;
                            font-size: 12px;
                            font-weight: 600;
                        ">${news.tag}</span>
                    </div>
                    <div style="padding: 24px; flex: 1; display: flex; flex-direction: column;">
                        <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 12px; color: #333;">${news.title}</h3>
                        <p style="color: #666; font-size: 14px; line-height: 1.6; margin-bottom: 16px; flex: 1;">${news.desc}</p>
                        <a href="#" style="color: ${news.color}; font-weight: 600; font-size: 14px; text-decoration: none;">
                            Tìm hiểu thêm <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// Khởi tạo hệ thống navigation khi trang load
document.addEventListener('DOMContentLoaded', function() {
    window.spaNavigation = new SPANavigation();
    console.log('✅ SPA Navigation initialized');
});