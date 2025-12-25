document.addEventListener("DOMContentLoaded", function () {
  const appContent = document.getElementById("app-content");
  const staticContent = document.querySelector(".app__container");
  const banner = document.querySelector(".banner");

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
    setTimeout(() => overlay.classList.add('active'), 10);
    return overlay;
  }

  function removeLoadingOverlay(overlay) {
    overlay.classList.remove('active');
    setTimeout(() => overlay.remove(), 400);
  }

  function toggleStaticContent(show) {
    if (show) {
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

  // ✅ HÀM LOAD VÀ EXECUTE SCRIPT
  function loadAndExecuteScript(src) {
    return new Promise((resolve, reject) => {
      const scriptName = src.split('/').pop().split('?')[0];
      const oldScript = document.querySelector(`script[src*="${scriptName}"]`);
      if (oldScript) {
        oldScript.remove();
        console.log('🗑️ Đã xóa script cũ:', scriptName);
      }

      const script = document.createElement('script');
      script.src = src + '?t=' + Date.now();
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

  // ✅ KHỞI TẠO SCRIPTS CHO TỪNG TRANG
  async function initializePageScripts(page) {
    console.log(`🔧 Khởi tạo scripts cho trang: ${page}`);

    if (page === 'News') {
      try {
        console.log('📰 Đang khởi tạo trang News qua SPA...');

        // Load script
        await loadAndExecuteScript('/FrontEnd/Js/news-dynamic.js');

        // Đợi script export
        await new Promise(resolve => setTimeout(resolve, 500));

        // Gọi init
        if (typeof window.initNewsPage === 'function') {
          console.log('🚀 Gọi window.initNewsPage()');
          await window.initNewsPage();
          console.log('✅ Đã khởi tạo xong trang News');
        } else {
          console.error('❌ window.initNewsPage không tồn tại!');
          console.log('📋 typeof window.initNewsPage:', typeof window.initNewsPage);
        }

      } catch (error) {
        console.error('❌ Lỗi khi khởi tạo scripts:', error);
      }
    }
  }

  async function loadPage(page) {
    const loadingOverlay = createLoadingOverlay();

    try {
      console.log(`🔄 Đang tải trang qua SPA: ${page}`);

      // Ẩn nội dung tĩnh
      toggleStaticContent(false);
      await new Promise(resolve => setTimeout(resolve, 300));

      // Skeleton loading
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

      // Fetch HTML
      const possibleUrls = [
        `/FrontEnd/Pages/${page}.html`,
        `/FrontEnd/Html/${page}.html`,
        `../Pages/${page}.html`
      ];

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
          continue;
        }
      }

      if (!response) {
        throw new Error(`Không thể tải trang: ${page}`);
      }

      const html = await response.text();

      // Fade out skeleton
      appContent.classList.add('fade-out');
      await new Promise(resolve => setTimeout(resolve, 200));

      // Load nội dung mới
      appContent.innerHTML = html;

      // Fade in
      appContent.classList.remove('fade-out');
      appContent.classList.add('fade-in');

      removeLoadingOverlay(loadingOverlay);

      // Cập nhật URL
      window.history.pushState({ page }, "", `#${page}`);

      // Scroll
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // ✅ KHỞI TẠO SCRIPTS
      await initializePageScripts(page);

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

  // ✅ EVENT LISTENER - DÙNG SPA CHO TẤT CẢ
  document.querySelectorAll(".header__navbar-item-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault(); // ✅ LUÔN preventDefault

      const linkText = e.currentTarget.textContent.trim().replace(/\s+/g, ' ');

      console.log("🖱️ Clicked:", linkText);

      // Cập nhật active state
      document.querySelectorAll(".header__navbar-item").forEach(item => {
        item.classList.remove("active");
      });
      e.currentTarget.parentElement.classList.add("active");

      // Trang chủ
      if (linkText.includes("Trang Chủ")) {
        showHomePage();
        return;
      }

      // ✅ MAP TẤT CẢ TRANG - BAO GỒM TIN TỨC
      const pageMap = {
        "Sản Phẩm": "products",
        "Tin Tức": "News",      // ✅ DÙNG SPA
        "Bảo Hành": "warranty"
      };

      const page = pageMap[linkText];
      if (page) {
        loadPage(page); // ✅ LOAD QUA SPA
      } else {
        console.warn(`Không tìm thấy mapping cho: ${linkText}`);
        showHomePage();
      }
    });
  });

  // Xử lý back/forward
  window.addEventListener("popstate", (e) => {
    const page = e.state?.page;
    if (!page || page === 'home') {
      showHomePage();
    } else {
      loadPage(page);
    }
  });

  // Xử lý hash
  const hash = window.location.hash.substring(1);
  if (hash && hash !== 'home') {
    loadPage(hash);
  } else {
    showHomePage();
  }

  console.log('✅ SPA Navigation đã khởi tạo - DÙNG SPA CHO TẤT CẢ');
});