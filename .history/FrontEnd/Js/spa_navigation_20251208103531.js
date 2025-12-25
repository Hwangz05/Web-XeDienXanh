document.addEventListener("DOMContentLoaded", function () {
  const appContent = document.getElementById("app-content");
  const staticContent = document.querySelector(".app__container");
  const banner = document.querySelector(".banner");

  if (!appContent) {
    console.error("Không tìm thấy element #app-content");
    return;
  }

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
    setTimeout(() => overlay.classList.add('active'), 10);
    return overlay;
  }

  function removeLoadingOverlay(overlay) {
    overlay.classList.remove('active');
    setTimeout(() => overlay.remove(), 400);
  }

  function toggleStaticContent(show) {
    console.log('🔄 toggleStaticContent called with show:', show); // DEBUG
    if (show) {
      if (staticContent) {
        staticContent.style.display = 'block';
        staticContent.classList.add('fade-in');
        console.log('✅ Hiện trang chủ'); // DEBUG
      }
      if (banner) {
        banner.style.display = 'block';
        banner.classList.add('fade-in');
      }
      appContent.style.display = 'none';
      appContent.classList.remove('fade-in');
    } else {
      console.log('❌ Ẩn trang chủ'); // DEBUG
      if (staticContent) {
        staticContent.classList.remove('fade-in');
        staticContent.classList.add('fade-out');
        setTimeout(() => {
          staticContent.style.display = 'none';
          staticContent.classList.remove('fade-out');
          console.log('✅ Đã ẩn staticContent'); // DEBUG
        }, 300);
      }
      if (banner) {
        banner.classList.remove('fade-in');
        banner.classList.add('fade-out');
        setTimeout(() => {
          banner.style.display = 'none';
          banner.classList.remove('fade-out');
          console.log('✅ Đã ẩn banner'); // DEBUG
        }, 300);
      }
      appContent.style.display = 'block';
      console.log('✅ Hiện app-content'); // DEBUG
    }
  }

  function loadAndExecuteScript(src) {
    return new Promise((resolve, reject) => {
      const scriptName = src.split('/').pop().split('?')[0];

      // Xóa TẤT CẢ script có tên này
      const oldScripts = document.querySelectorAll(`script[src*="${scriptName}"]`);
      oldScripts.forEach(s => {
        console.log('🗑️ Xóa script:', s.src);
        s.remove();
      });

      // ✅ DÙNG FETCH + EVAL thay vì createElement
      fetch(src + '?nocache=' + Date.now())
        .then(response => {
          if (!response.ok) throw new Error('Script not found');
          return response.text();
        })
        .then(code => {
          console.log(`✅ Đã fetch script: ${src}, length: ${code.length}`);

          // Execute code
          try {
            eval(code);
            console.log('✅ Đã execute script');
            resolve();
          } catch (error) {
            console.error('❌ Lỗi execute:', error);
            reject(error);
          }
        })
        .catch(error => {
          console.error(`❌ Lỗi load script: ${src}`, error);
          reject(error);
        });
    });
  }

  async function initializePageScripts(page) {
    console.log(`🔧 Khởi tạo scripts cho trang: ${page}`);

    if (page === 'News') {
      try {
        console.log('📰 Đang khởi tạo trang News qua SPA...');

        await loadAndExecuteScript('/FrontEnd/Js/news-dynamic.js');

        // Đợi lâu hơn để script export
        await new Promise(resolve => setTimeout(resolve, 500));

        if (typeof window.initNewsPage === 'function') {
          console.log('🚀 Gọi window.initNewsPage()');
          await window.initNewsPage();
          console.log('✅ Đã khởi tạo xong trang News');
        } else {
          console.error('❌ window.initNewsPage không tồn tại!');
          console.log('   typeof window.initNewsPage:', typeof window.initNewsPage);
        }

      } catch (error) {
        console.error('❌ Lỗi khi khởi tạo scripts:', error);
      }
    }
    // ✅ THÊM: Khởi tạo cho trang news-detail
    else if (page === 'news-detail') {
      try {
        console.log('📄 Đang khởi tạo trang news-detail...');

        // Load script news-detail.js
        await loadAndExecuteScript('/FrontEnd/Js/news-detail.js');

        // Đợi script export
        await new Promise(resolve => setTimeout(resolve, 500));

        // Gọi hàm init
        if (typeof window.initNewsDetailPage === 'function') {
          console.log('🚀 Gọi window.initNewsDetailPage()');
          await window.initNewsDetailPage();
          console.log('✅ Đã khởi tạo xong trang news-detail');
        } else {
          console.error('❌ window.initNewsDetailPage không tồn tại!');
        }
      } catch (error) {
        console.error('❌ Lỗi khi khởi tạo news-detail:', error);
      }
    }
  }

  async function loadPage(page) {
    console.log(`📄 loadPage() được gọi với page: "${page}"`);

    const loadingOverlay = createLoadingOverlay();

    try {
      console.log(`📄 Đang tải trang qua SPA: ${page}`);

      // ✅ ẨN TRANG CHỦ TRƯỚC KHI LOAD
      toggleStaticContent(false);
      await new Promise(resolve => setTimeout(resolve, 300));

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

      const possibleUrls = [
        `/FrontEnd/Pages/${page}.html`,
        `../Pages/${page}.html`
      ];

      console.log('🔍 Đang thử các URL:', possibleUrls);

      let response = null;
      for (let url of possibleUrls) {
        try {
          console.log(`   Thử: ${url}`);
          const res = await fetch(url);
          if (res.ok) {
            console.log(`   ✅ Thành công: ${url}`);
            response = res;
            break;
          }
        } catch (e) {
          console.log(`   ❌ Thất bại: ${url}`);
          continue;
        }
      }

      if (!response) {
        throw new Error(`Không thể tải trang: ${page}`);
      }

      const html = await response.text();

      appContent.classList.add('fade-out');
      await new Promise(resolve => setTimeout(resolve, 200));

      appContent.innerHTML = html;

      appContent.classList.remove('fade-out');
      appContent.classList.add('fade-in');

      removeLoadingOverlay(loadingOverlay);

      // ✅ SỬA: KHÔNG GHI ĐÈ HASH - Giữ nguyên hash hiện tại
      // window.history.pushState({ page }, "", `#${page}`);  // ← XÓA DÒNG NÀY

      // Chỉ push state nếu hash thực sự khác
      const currentHash = window.location.hash.substring(1);
      const currentPage = currentHash.split('?')[0];
      if (currentPage !== page) {
        window.history.pushState({ page }, "", window.location.hash || `#${page}`);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });

      // KHỞI TẠO SCRIPTS
      await initializePageScripts(page);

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

      console.log(`✅ Đã tải trang qua SPA: ${page}`);

    } catch (err) {
      console.error("❌ Lỗi khi tải trang:", err);
      removeLoadingOverlay(loadingOverlay);

      appContent.innerHTML = `
        <div class="error-page fade-in">
          <div class="error-icon">⚠️</div>
          <h2>Không tìm thấy trang</h2>
          <p>${err.message}</p>
          <button onclick="location.reload()" class="error-button">
            <i class="fas fa-home"></i> Về trang chủ
          </button>
        </div>
      `;
      appContent.classList.add('fade-in');
    }
  }

  function showHomePage() {
    console.log("🏠 showHomePage() được gọi"); // DEBUG
    console.trace("📍 Call stack:"); // DEBUG - Xem ai gọi hàm này

    const loadingOverlay = createLoadingOverlay();

    if (appContent.innerHTML) {
      appContent.classList.add('fade-out');
      setTimeout(() => {
        appContent.innerHTML = '';
        appContent.classList.remove('fade-out');
      }, 300);
    }

    setTimeout(() => {
      toggleStaticContent(true);
      removeLoadingOverlay(loadingOverlay);
      window.history.pushState({ page: 'home' }, "", window.location.pathname);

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

  // ✅ EVENT LISTENER - TẤT CẢ ĐỀU DÙNG SPA
  document.querySelectorAll(".header__navbar-item-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault(); // ✅ CHẶN TẤT CẢ LINK

      const linkText = e.currentTarget.textContent.trim().replace(/\s+/g, ' ');

      console.log("🖱️ Header link clicked:", linkText);

      // Cập nhật active state
      document.querySelectorAll(".header__navbar-item").forEach(item => {
        item.classList.remove("active");
      });
      e.currentTarget.parentElement.classList.add("active");

      // Xử lý trang chủ
      if (linkText.includes("Trang Chủ")) {
        console.log("🏠 Navigating to home page");
        showHomePage();
        return;
      }

      // ✅ MAP TẤT CẢ - BAO GỒM TIN TỨC
      const pageMap = {
        "Sản Phẩm": "products",
        "Tin Tức": "News",      // ✅ DÙNG SPA
        "Bảo Hành": "warranty"
      };

      const page = pageMap[linkText];
      if (page) {
        console.log("📄 Navigating to page:", page);
        loadPage(page); // ✅ DÙNG SPA
      } else {
        console.warn(`Không tìm thấy mapping cho: ${linkText}`);
        showHomePage();
      }
    });
  });

  // ✅ XỬ LÝ HASH CHANGE - QUAN TRỌNG!
  window.addEventListener("hashchange", function () {
    console.log("🔄 Hash changed to:", window.location.hash);
    const hash = window.location.hash.substring(1); // Bỏ dấu #

    if (!hash || hash === 'home') {
      showHomePage();
    } else {
      // ✅ Tách page và query params, NHƯNG GIỮ LẠI TOÀN BỘ HASH
      const [page, queryString] = hash.split('?');
      console.log("   - Page:", page);
      console.log("   - Query:", queryString);

      loadPage(page); // Load page, hash đã có sẵn query params
    }
  });

  window.addEventListener("popstate", (e) => {
    console.log("⬅️ popstate event triggered, state:", e.state); // DEBUG

    // ✅ BỎ QUA NẾU STATE = NULL (hashchange sẽ xử lý)
    if (e.state === null) {
      console.log("⏭️ Skipping popstate with null state - hashchange will handle it");
      return;
    }

    const page = e.state?.page;
    if (!page || page === 'home') {
      showHomePage();
    } else {
      loadPage(page);
    }
  });

  // ✅ KHỞI TẠO TRANG ĐẦU TIÊN
  const hash = window.location.hash.substring(1);
  console.log("🚀 Initial hash:", hash);

  if (hash && hash !== 'home') {
    const [page] = hash.split('?');
    console.log("🚀 Loading initial page:", page);
    loadPage(page);
  } else {
    // ✅ CHỈ HIỆN TRANG CHỦ NẾU KHÔNG CÓ HASH
    console.log("🏠 No hash, showing home page");
    showHomePage();
  }

  console.log('✅ SPA Navigation đã khởi tạo - DÙNG SPA CHO TẤT CẢ');

  // ✅ THÊM: Chặn tất cả link news-detail
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[href*="news-detail"]');
    if (link) {
      const href = link.getAttribute('href');

      // Nếu là link thông thường (không phải hash)
      if (href && !href.startsWith('#')) {
        e.preventDefault();
        console.log('🔗 Chặn link news-detail:', href);

        // Lấy query params
        const url = new URL(href, window.location.origin);
        const id = url.searchParams.get('id');

        if (id) {
          console.log('📄 Chuyển sang SPA navigation với id:', id);
          window.location.hash = `news-detail?id=${id}`;
        }
      }
    }
  });
});