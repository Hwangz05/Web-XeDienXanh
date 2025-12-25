document.addEventListener("DOMContentLoaded", function () {
  const appContent = document.getElementById("app-content");
  const staticContent = document.querySelector(".app__container");
  const banner = document.querySelector(".banner");

  // Kiểm tra xem element có tồn tại không
  if (!appContent) {
    console.error("Không tìm thấy element #app-content");
    return;
  }

  // Tạo loading overlay
  function createLoadingOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'page-loading-overlay';
    overlay.innerHTML = `
      <div class="loading-content">
        <div class="loading-spinner">
          <div class="spinner-ring"></div>
          <div class="spinner-ring"></div>
          <div class="spinner-ring"></div>
        </div>
        <p class="loading-text">Đang tải trang...</p>
      </div>
    `;
    document.body.appendChild(overlay);

    // Trigger animation
    setTimeout(() => overlay.classList.add('active'), 10);

    return overlay;
  }

  // Xóa loading overlay
  function removeLoadingOverlay(overlay) {
    overlay.classList.remove('active');
    setTimeout(() => overlay.remove(), 400);
  }

  // Hàm ẩn/hiện nội dung tĩnh với animation
  function toggleStaticContent(show) {
    if (show) {
      // Fade in nội dung tĩnh
      if (staticContent) {
        staticContent.style.display = 'block';
        staticContent.classList.add('fade-in');
      }
      if (banner) {
        banner.style.display = 'block';
        banner.classList.add('fade-in');
      }
      appContent.style.display = 'none';
      appContent.classList.remove('fade-in');
    } else {
      // Fade out nội dung tĩnh
      if (staticContent) {
        staticContent.classList.remove('fade-in');
        staticContent.classList.add('fade-out');
        setTimeout(() => {
          staticContent.style.display = 'none';
          staticContent.classList.remove('fade-out');
        }, 300);
      }
      if (banner) {
        banner.classList.remove('fade-in');
        banner.classList.add('fade-out');
        setTimeout(() => {
          banner.style.display = 'none';
          banner.classList.remove('fade-out');
        }, 300);
      }
      appContent.style.display = 'block';
    }
  }

  // ✅ HÀM LOAD VÀ EXECUTE SCRIPT ĐỘNG
  function loadAndExecuteScript(src) {
    return new Promise((resolve, reject) => {
      // Xóa script cũ nếu có
      const oldScript = document.querySelector(`script[src*="${src.split('/').pop().split('?')[0]}"]`);
      if (oldScript) {
        oldScript.remove();
        console.log('🗑️ Đã xóa script cũ:', src);
      }

      // Tạo script mới
      const script = document.createElement('script');
      script.src = src + '?t=' + Date.now(); // Thêm timestamp để force reload
      script.onload = () => {
        console.log(`✅ Đã load script: ${src}`);
        resolve();
      };
      script.onerror = () => {
        console.error(`❌ Lỗi load script: ${src}`);
        reject(new Error(`Failed to load script: ${src}`));
      };

      document.body.appendChild(script);
    });
  }

  // ✅ HÀM KHỞI TẠO SCRIPTS CHO TỪNG TRANG
  async function initializePageScripts(page) {
    console.log(`🔧 Khởi tạo scripts cho trang: ${page}`);

    if (page === 'news' || page === 'News') {
      try {
        console.log('📰 Đang khởi tạo trang News...');

        // Load script news-dynamic.js
        await loadAndExecuteScript('/FrontEnd/Js/news-dynamic.js');

        // Đợi script load và export window.initNewsPage
        await new Promise(resolve => setTimeout(resolve, 300));

        // Gọi hàm khởi tạo nếu tồn tại
        if (typeof window.initNewsPage === 'function') {
          console.log('🚀 Gọi window.initNewsPage()');
          await window.initNewsPage();
          console.log('✅ Đã khởi tạo xong trang News');
        } else {
          console.warn('⚠️ window.initNewsPage không tồn tại, script tự động chạy');
        }

      } catch (error) {
        console.error('❌ Lỗi khi khởi tạo scripts:', error);
      }
    }
  }

  async function loadPage(page) {
    const loadingOverlay = createLoadingOverlay();

    try {
      console.log(`📄 Đang tải trang: ${page}`);

      // Ẩn nội dung tĩnh với animation
      toggleStaticContent(false);

      // Đợi animation fade out hoàn thành
      await new Promise(resolve => setTimeout(resolve, 300));

      // Hiển thị skeleton loading trong app-content
      appContent.innerHTML = `
        <div class="skeleton-loading">
          <div class="skeleton-header"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
          <div class="skeleton-grid">
            <div class="skeleton-card"></div>
            <div class="skeleton-card"></div>
            <div class="skeleton-card"></div>
          </div>
        </div>
      `;

      // ✅ Thử nhiều đường dẫn khác nhau
      const [res] = await Promise.all([
        (async () => {
          // Danh sách các đường dẫn có thể
          const possibleUrls = [
            `/FrontEnd/Pages/${page}.html`,
          ];

          console.log('🔍 Đang thử các URL:', possibleUrls);

          // Thử từng URL
          for (let url of possibleUrls) {
            try {
              console.log(`   Thử: ${url}`);
              const response = await fetch(url);
              if (response.ok) {
                console.log(`   ✅ Thành công: ${url}`);
                return response;
              }
            } catch (e) {
              console.log(`   ❌ Thất bại: ${url}`);
              continue;
            }
          }

          throw new Error(`Không thể tải trang: ${page}`);
        })(),
        new Promise(resolve => setTimeout(resolve, 500))
      ]);

      const html = await res.text();

      // Fade out skeleton
      appContent.classList.add('fade-out');
      await new Promise(resolve => setTimeout(resolve, 200));

      // Load nội dung mới
      appContent.innerHTML = html;

      // Fade in nội dung mới
      appContent.classList.remove('fade-out');
      appContent.classList.add('fade-in');

      // Remove loading overlay
      removeLoadingOverlay(loadingOverlay);

      // Cập nhật URL
      window.history.pushState({ page }, "", `#${page}`);

      // Scroll về đầu trang với smooth animation
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // ✅ QUAN TRỌNG: Khởi tạo scripts cho trang mới
      await initializePageScripts(page);

      // Thêm animation cho các phần tử con
      setTimeout(() => {
        const elements = appContent.querySelectorAll('.news-card, .home__product-item, .home__new-item');
        elements.forEach((el, index) => {
          el.style.opacity = '0';
          el.style.transform = 'translateY(20px)';
          setTimeout(() => {
            el.style.transition = 'all 0.5s ease';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
          }, index * 100);
        });
      }, 100);

      console.log(`✅ Đã tải trang: ${page}`);

    } catch (err) {
      console.error("❌ Lỗi khi tải trang:", err);
      removeLoadingOverlay(loadingOverlay);

      appContent.innerHTML = `
        <div class="error-page fade-in">
          <div class="error-icon">⚠️</div>
          <h2>Không tìm thấy trang</h2>
          <p>${err.message}</p>
          <button onclick="window.location.href='#home'" class="error-button">
            <i class="fas fa-home"></i> Về trang chủ
          </button>
        </div>
      `;
      appContent.classList.add('fade-in');
    }
  }

  // Hàm hiển thị trang chủ với nội dung tĩnh
  function showHomePage() {
    const loadingOverlay = createLoadingOverlay();

    // Fade out app-content nếu có
    if (appContent.innerHTML) {
      appContent.classList.add('fade-out');
      setTimeout(() => {
        appContent.innerHTML = '';
        appContent.classList.remove('fade-out');
      }, 300);
    }

    // Đợi một chút rồi hiện nội dung tĩnh
    setTimeout(() => {
      toggleStaticContent(true);
      removeLoadingOverlay(loadingOverlay);
      window.history.pushState({ page: 'home' }, "", window.location.pathname);

      // Cập nhật active state
      document.querySelectorAll(".header__navbar-item").forEach(item => {
        item.classList.remove("active");
      });
      const homeLink = Array.from(document.querySelectorAll(".header__navbar-item-link"))
        .find(link => link.textContent.trim().includes("Trang Chủ"));
      if (homeLink) {
        homeLink.closest(".header__navbar-item").classList.add("active");
      }
    }, 400);
  }

  // Thêm event listener cho tất cả các link trong header
  document.querySelectorAll(".header__navbar-item-link").forEach(link => {
    link.addEventListener("click", (e) => {
      // Lấy text từ link
      const linkText = e.currentTarget.textContent.trim().replace(/\s+/g, ' ');

      console.log("Clicked:", linkText);

      // ✅ XỬ LÝ ĐỘC LẬP CHO TIN TỨC - CHUYỂN TRANG TRỰC TIẾP
      if (linkText.includes("Tin Tức")) {
        console.log("🔗 Chuyển sang trang News (không dùng SPA)");
        e.preventDefault(); // ✅ DI CHUYỂN preventDefault VÀO ĐÂY

        // Kiểm tra port hiện tại
        const currentPort = window.location.port;

        if (currentPort === '5500') {
          // Đang dùng Live Server - dùng đường dẫn tương đối
          window.location.href = '../Pages/News.html';
        } else {
          // Dùng đường dẫn tuyệt đối
          window.location.href = '/FrontEnd/Pages/News.html';
        }
        return; // ✅ Dừng xử lý ở đây
      }

      // ✅ CÁC TRANG KHÁC VẪN DÙNG SPA
      e.preventDefault();

      // Cập nhật active state với animation
      document.querySelectorAll(".header__navbar-item").forEach(item => {
        item.classList.remove("active");
      });
      e.currentTarget.parentElement.classList.add("active");

      // Xử lý trang chủ đặc biệt
      if (linkText.includes("Trang Chủ")) {
        showHomePage();
        return;
      }

      // ✅ Map text sang tên trang (BỎ Tin Tức)
      const pageMap = {
        "Sản Phẩm": "products",
        "Bảo Hành": "warranty"
        // Tin Tức đã xử lý ở trên
      };

      const page = pageMap[linkText];
      if (page) {
        loadPage(page);
      } else {
        console.warn(`Không tìm thấy mapping cho: ${linkText}`);
        showHomePage();
      }
    });
  });

  // Xử lý nút back/forward của browser
  window.addEventListener("popstate", (e) => {
    const page = e.state?.page;
    if (!page || page === 'home') {
      showHomePage();
    } else {
      loadPage(page);
    }
  });

  // Xử lý hash trong URL khi tải trang
  const hash = window.location.hash.substring(1);
  if (hash && hash !== 'home') {
    loadPage(hash);
  } else {
    showHomePage();
  }

  console.log('✅ SPA Navigation đã khởi tạo');
});