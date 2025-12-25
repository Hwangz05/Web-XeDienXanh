// ============ SINGLE PAGE APPLICATION NAVIGATION ============
class SPANavigation {
    constructor() {
        this.currentPage = 'home';
        this.pages = {
            home: null,
            news: null
        };
        this.init();
    }

    init() {
        // Đợi DOM load hoàn toàn
        setTimeout(() => {
            // Lưu nội dung trang chủ ban đầu
            const container = document.querySelector('.app__container');
            if (container) {
                this.pages.home = container.cloneNode(true);
                console.log('✅ Đã lưu nội dung trang chủ');
            }
            
            // Thêm event listeners cho các nút điều hướng
            this.attachEventListeners();
        }, 500);
    }

    attachEventListeners() {
        console.log('🔍 Đang tìm các nút điều hướng...');

        // Event cho nút Tin Tức ở header - TÌM ĐÚNG THEO HTML
        const allNavItems = document.querySelectorAll('.header__navbar-item');
        console.log('📍 Tìm thấy', allNavItems.length, 'nav items');
        
        // Duyệt qua tất cả các item và tìm item có text "Tin Tức"
        allNavItems.forEach((item, index) => {
            const link = item.querySelector('.header__navbar-item-link');
            if (link && link.textContent.includes('Tin Tức')) {
                console.log('✅ Tìm thấy nút Tin Tức ở vị trí', index);
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('🖱️ Click vào Tin Tức');
                    this.navigateToNews();
                });
            }
        });

        // Event cho nút "Xem tất cả" ở phần tin tức
        const seeAllNewsBtn = document.querySelector('.home__new-more');
        if (seeAllNewsBtn) {
            console.log('✅ Tìm thấy nút "Xem tất cả"');
            seeAllNewsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Click vào Xem tất cả');
                this.navigateToNews();
            });
        }

        // Event cho tất cả các card tin tức
        const newsCards = document.querySelectorAll('.home__new-items');
        console.log('✅ Tìm thấy', newsCards.length, 'card tin tức');
        newsCards.forEach((card, index) => {
            card.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Click vào card tin tức số', index);
                this.navigateToNews();
            });
        });

        // Event cho nút Trang Chủ
        const homeNavItems = document.querySelectorAll('.header__navbar-item');
        homeNavItems.forEach((item) => {
            const link = item.querySelector('.header__navbar-item-link');
            if (link && link.textContent.includes('Trang Chủ')) {
                console.log('✅ Tìm thấy nút Trang Chủ');
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    console.log('🖱️ Click vào Trang Chủ');
                    this.navigateToHome();
                });
            }
        });

        // Event cho logo
        const logoLink = document.querySelector('.header__logo-link');
        if (logoLink) {
            console.log('✅ Tìm thấy logo');
            logoLink.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Click vào logo');
                this.navigateToHome();
            });
        }
    }

    navigateToNews() {
        console.log('🚀 Bắt đầu chuyển sang trang tin tức');
        if (this.currentPage === 'news') {
            console.log('⚠️ Đã ở trang tin tức rồi');
            return;
        }

        const container = document.querySelector('.app__container');
        if (!container) {
            console.error('❌ Không tìm thấy .app__container');
            return;
        }
        
        // Thêm animation fade out
        container.style.opacity = '0';
        container.style.transition = 'opacity 0.3s ease';

        setTimeout(() => {
            // Tải nội dung trang tin tức
            this.loadNewsPage(container);
            
            // Fade in
            container.style.opacity = '1';
            this.currentPage = 'news';
            
            // Scroll về đầu trang
            window.scrollTo({ top: 0, behavior: 'smooth' });
            console.log('✅ Đã chuyển sang trang tin tức');
        }, 300);
    }

    navigateToHome() {
        console.log('🏠 Bắt đầu quay về trang chủ');
        if (this.currentPage === 'home') {
            console.log('⚠️ Đã ở trang chủ rồi');
            return;
        }

        const containerParent = document.querySelector('.app__container').parentElement;
        const oldContainer = document.querySelector('.app__container');
        
        // Fade out
        oldContainer.style.opacity = '0';
        oldContainer.style.transition = 'opacity 0.3s ease';

        setTimeout(() => {
            // Khôi phục nội dung trang chủ
            oldContainer.remove();
            const newContainer = this.pages.home.cloneNode(true);
            containerParent.appendChild(newContainer);
            
            // Fade in
            newContainer.style.opacity = '1';
            this.currentPage = 'home';
            
            // Gắn lại event listeners
            this.attachEventListeners();
            
            // Scroll về đầu trang
            window.scrollTo({ top: 0, behavior: 'smooth' });
            console.log('✅ Đã quay về trang chủ');
        }, 300);
    }

    loadNewsPage(container) {
        container.innerHTML = `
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
                        display: flex;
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
                    margin: 40px 0;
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

        // Thêm event cho nút back
        const backBtn = container.querySelector('.btn-back-home');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                console.log('🖱️ Click nút quay lại');
                this.navigateToHome();
            });
        }

        // Thêm hover effect cho back button
        const style = document.createElement('style');
        style.textContent = `
            .btn-back-home:hover {
                background: #d73211 !important;
                transform: translateX(-4px);
                transition: all 0.3s ease;
            }
            @media (max-width: 768px) {
                .statistics, .tech-features > div {
                    grid-template-columns: 1fr !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

    generateNewsCards() {
        const newsData = [
            {
                tag: 'CÔNG NGHỆ MỚI',
                title: 'Pin Lithium thế hệ mới',
                desc: 'Công nghệ pin tiên tiến cho phép sạc đầy trong 2 giờ...',
                color: '#667eea'
            },
            {
                tag: 'TRẢI NGHIỆM',
                title: 'Hệ thống phanh ABS thông minh',
                desc: 'An toàn tối đa với công nghệ phanh thông minh...',
                color: '#48bb78'
            },
            {
                tag: 'KHUYẾN MÃI',
                title: 'Ưu đãi mùa thu 2025',
                desc: 'Giảm giá đặc biệt và gói bảo dưỡng miễn phí...',
                color: '#f56565'
            },
            {
                tag: 'BẢO DƯỠNG',
                title: 'Hướng dẫn bảo dưỡng xe điện',
                desc: 'Cách chăm sóc xe điện để kéo dài tuổi thọ...',
                color: '#ed8936'
            },
            {
                tag: 'AN TOÀN',
                title: 'Tính năng an toàn vượt trội',
                desc: 'Các công nghệ an toàn hiện đại trên xe điện...',
                color: '#9f7aea'
            },
            {
                tag: 'MÔI TRƯỜNG',
                title: 'Xe điện và môi trường xanh',
                desc: 'Đóng góp cho tương lai bền vững của hành tinh...',
                color: '#38b2ac'
            }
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
                        <h3 style="
                            font-size: 18px;
                            font-weight: 600;
                            margin-bottom: 12px;
                            color: #333;
                        ">${news.title}</h3>
                        <p style="
                            color: #666;
                            font-size: 14px;
                            line-height: 1.6;
                            margin-bottom: 16px;
                            flex: 1;
                        ">${news.desc}</p>
                        <a href="#" style="
                            color: ${news.color};
                            font-weight: 600;
                            font-size: 14px;
                            text-decoration: none;
                        ">Tìm hiểu thêm <i class="fas fa-arrow-right"></i></a>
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