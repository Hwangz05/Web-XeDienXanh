/**
 * ============================================================
 * SPA NAVIGATION - HOÀN CHỈNH
 * ============================================================
 * Hệ thống điều hướng Single Page Application
 * Hỗ trợ: Home, Products, Product Detail, News, News Detail, Warranty
 * 
 * Tác giả: Xe Điện Xanh Team
 * Ngày cập nhật: 2025
 * ============================================================
 */

document.addEventListener("DOMContentLoaded", function () {
  console.log('🚀 SPA Navigation starting...');

  // ============================================================
  // SELECTORS
  // ============================================================
  const appContent = document.getElementById("app-content");
  const staticContent = document.querySelector(".app__container");
  const banner = document.querySelector(".banner");

  if (!appContent) {
    console.error('❌ ERROR: #app-content not found in DOM');
    return;
  }

  console.log('✅ App content container found');

  // ============================================================
  // LOADING OVERLAY
  // ============================================================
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
    if (!overlay) return;
    overlay.classList.remove('active');
    setTimeout(() => {
      if (overlay.parentNode) {
        overlay.remove();
      }
    }, 400);
  }

  // ============================================================
  // CONTENT TOGGLE (Show/Hide Homepage vs SPA content)
  // ============================================================
  function toggleStaticContent(show) {
    if (show) {
      // Hiện trang chủ (static content)
      if (staticContent) {
        staticContent.style.display = 'block';
        staticContent.classList.add('fade-in');
        staticContent.classList.remove('fade-out');
      }
      if (banner) {
        banner.style.display = 'block';
        banner.classList.add('fade-in');
        banner.classList.remove('fade-out');
      }
      appContent.style.display = 'none';
      appContent.classList.remove('fade-in');
    } else {
      // Ẩn trang chủ, hiện SPA content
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

  // ============================================================
  // SCRIPT LOADER
  // ============================================================
  function loadAndExecuteScript(src) {
    return new Promise((resolve, reject) => {
      const scriptName = src.split('/').pop().split('?')[0];
      console.log(`📥 Loading script: ${scriptName}`);

      // Xóa script cũ nếu có
      const oldScripts = document.querySelectorAll(`script[src*="${scriptName}"]`);
      oldScripts.forEach(s => {
        console.log(`🗑️ Removing old script: ${s.src}`);
        s.remove();
      });

      // Load script bằng fetch + eval
      fetch(src + '?nocache=' + Date.now())
        .then(response => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${src}`);
          }
          return response.text();
        })
        .then(code => {
          try {
            eval(code);
            console.log(`✅ Script executed: ${scriptName}`);
            resolve();
          } catch (error) {
            console.error(`❌ Error executing ${scriptName}:`, error);
            reject(error);
          }
        })
        .catch(error => {
          console.error(`❌ Error loading ${scriptName}:`, error);
          reject(error);
        });
    });
  }

  // ============================================================
  // PAGE SCRIPTS INITIALIZATION
  // ============================================================
  async function initializePageScripts(page) {
    console.log(`🔧 Initializing scripts for page: ${page}`);

    try {
      switch (page) {
        // ========== NEWS PAGE ==========
        case 'News':
          console.log('📰 Loading News page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/news-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));

          if (typeof window.initNewsPage === 'function') {
            await window.initNewsPage();
            console.log('✅ News page initialized');
          } else {
            console.warn('⚠️ window.initNewsPage not found');
          }
          break;

        // ========== NEWS DETAIL PAGE ==========
        case 'news-detail':
          console.log('📄 Loading News Detail page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/news-detail.js');
          await new Promise(resolve => setTimeout(resolve, 500));

          if (typeof window.initNewsDetailPage === 'function') {
            await window.initNewsDetailPage();
            console.log('✅ News detail page initialized');
          } else {
            console.warn('⚠️ window.initNewsDetailPage not found');
          }
          break;

        // ========== PRODUCTS PAGE ==========
        case 'products':
          console.log('🛒 Loading Products page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/products-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));

          if (typeof window.initProductsPage === 'function') {
            await window.initProductsPage();
            console.log('✅ Products page initialized');
          } else {
            console.warn('⚠️ window.initProductsPage not found');
          }
          break;

        // ========== PRODUCT DETAIL PAGE ==========
        case 'product-detail':
          console.log('🔍 Loading Product Detail page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/product-detail-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));

          if (typeof window.initProductDetailPage === 'function') {
            await window.initProductDetailPage();
            console.log('✅ Product detail page initialized');
          } else {
            console.warn('⚠️ window.initProductDetailPage not found');
          }
          break;

        // ========== WARRANTY PAGE ==========
        case 'warranty':
          console.log('🛡️ Loading Warranty page (no dynamic scripts)');
          break;

        // ========== DEFAULT ==========
        default:
          console.log(`ℹ️ No special scripts for page: ${page}`);
      }
    } catch (error) {
      console.error(`❌ Error initializing page ${page}:`, error);
      throw error;
    }
  }

  // ============================================================
  // PAGE LOADER
  // ============================================================
  async function loadPage(page) {
    console.log(`\n📄 ========== LOADING PAGE: ${page} ==========`);
    const loadingOverlay = createLoadingOverlay();

    try {
      // 1. Ẩn trang chủ
      console.log('🔄 Hiding homepage content...');
      toggleStaticContent(false);
      await new Promise(resolve => setTimeout(resolve, 300));

      // 2. Hiện skeleton loading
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

      // 3. Thử load HTML từ các đường dẫn
      const possibleUrls = [
        `/FrontEnd/Pages/${page}.html`,
        `../Pages/${page}.html`,
        `/Pages/${page}.html`
      ];

      console.log('🔍 Trying to load HTML...');
      let response = null;
      let successUrl = null;

      for (let url of possibleUrls) {
        try {
          console.log(`   → ${url}`);
          const res = await fetch(url);
          if (res.ok) {
            response = res;
            successUrl = url;
            console.log(`   ✅ Found at: ${url}`);
            break;
          }
        } catch (e) {
          console.log(`   ❌ Not found: ${url}`);
          continue;
        }
      }

      if (!response) {
        throw new Error(`Cannot find HTML file for page: ${page}\nTried: ${possibleUrls.join(', ')}`);
      }

      // 4. Load HTML content
      console.log('📥 Loading HTML content...');
      const html = await response.text();

      // 5. Fade out old content
      appContent.classList.add('fade-out');
      await new Promise(resolve => setTimeout(resolve, 200));

      // 6. Insert new HTML
      appContent.innerHTML = html;

      // 7. Fade in new content
      appContent.classList.remove('fade-out');
      appContent.classList.add('fade-in');

      // 8. Remove loading overlay
      removeLoadingOverlay(loadingOverlay);

      // 9. Update browser history
      const currentHash = window.location.hash.substring(1);
      const currentPage = currentHash.split('?')[0];
      if (currentPage !== page) {
        window.history.pushState({ page }, "", window.location.hash || `#${page}`);
      }

      // 10. Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // 11. Initialize page scripts
      console.log('🔧 Initializing page scripts...');
      await initializePageScripts(page);

      // 12. Add animations
      setTimeout(() => {
        const elements = appContent.querySelectorAll('.product-card, .news-card, .home__product-item, .home__new-item');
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

      console.log(`✅ Page ${page} loaded successfully!\n`);

    } catch (err) {
      console.error('❌ ERROR loading page:', err);
      removeLoadingOverlay(loadingOverlay);

      // Show error page
      appContent.innerHTML = `
        <div class="error-page fade-in">
          <div class="error-icon">⚠️</div>
          <h2>Không tìm thấy trang</h2>
          <p>${err.message}</p>
          <button onclick="window.location.hash=''" class="error-button">
            <i class="fas fa-home"></i> Về trang chủ
          </button>
        </div>
      `;
      appContent.classList.add('fade-in');
    }
  }

  // ============================================================
  // HOME PAGE
  // ============================================================
  function showHomePage() {
    console.log('\n🏠 ========== SHOWING HOME PAGE ==========');
    const loadingOverlay = createLoadingOverlay();

    // Clear app content with animation
    if (appContent.innerHTML) {
      appContent.classList.add('fade-out');
      setTimeout(() => {
        appContent.innerHTML = '';
        appContent.classList.remove('fade-out');
      }, 300);
    }

    // Show homepage static content
    setTimeout(() => {
      toggleStaticContent(true);
      removeLoadingOverlay(loadingOverlay);
      window.history.pushState({ page: 'home' }, "", window.location.pathname);

      // Update active menu
      updateActiveMenuItem('Trang Chủ');

      console.log('✅ Home page displayed\n');
    }, 400);
  }

  // ============================================================
  // MENU ACTIVE STATE
  // ============================================================
  function updateActiveMenuItem(text) {
    console.log(`🎯 Setting active menu: ${text}`);

    document.querySelectorAll(".header__navbar-item").forEach(item => {
      item.classList.remove("active");
    });

    const targetLink = Array.from(document.querySelectorAll(".header__navbar-item-link"))
      .find(link => link.textContent.trim().includes(text));

    if (targetLink) {
      targetLink.closest(".header__navbar-item").classList.add("active");
    }
  }

  // ============================================================
  // HEADER NAVIGATION CLICK HANDLER
  // ============================================================
  document.querySelectorAll(".header__navbar-item-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();

      const linkText = e.currentTarget.textContent.trim().replace(/\s+/g, ' ');
      console.log(`\n🖱️ ========== HEADER CLICK: ${linkText} ==========`);

      // Update active state
      updateActiveMenuItem(linkText);

      // Navigate to home
      if (linkText.includes("Trang Chủ")) {
        showHomePage();
        return;
      }

      // Page mapping
      const pageMap = {
        "Sản Phẩm": "products",
        "Tin Tức": "News",
        "Bảo Hành": "warranty"
      };

      const page = pageMap[linkText];
      if (page) {
        console.log(`→ Navigating to: ${page}`);
        window.location.hash = page;
      } else {
        console.warn(`⚠️ No mapping found for: ${linkText}`);
        showHomePage();
      }
    });
  });

  // ============================================================
  // HASH CHANGE HANDLER
  // ============================================================
  window.addEventListener("hashchange", function () {
    const hash = window.location.hash.substring(1);
    console.log(`\n🔗 ========== HASH CHANGED: ${hash || '(empty)'} ==========`);

    if (!hash || hash === 'home') {
      showHomePage();
    } else {
      const [page, queryString] = hash.split('?');
      console.log(`→ Page: ${page}`);
      if (queryString) {
        console.log(`→ Query params: ${queryString}`);
      }
      loadPage(page);
    }
  });

  // ============================================================
  // POPSTATE HANDLER (Browser back/forward)
  // ============================================================
  window.addEventListener("popstate", (e) => {
    console.log("\n⬅️ ========== POPSTATE EVENT ==========");
    console.log("State:", e.state);

    // Let hashchange handle navigation
    if (e.state === null) {
      console.log('→ State is null, letting hashchange handle it');
      return;
    }

    const page = e.state?.page;
    if (!page || page === 'home') {
      showHomePage();
    } else {
      loadPage(page);
    }
  });

  // ============================================================
  // INITIAL PAGE LOAD
  // ============================================================
  console.log('\n🎬 ========== INITIAL PAGE LOAD ==========');
  const hash = window.location.hash.substring(1);
  console.log('Initial hash:', hash || '(empty - will show home)');

  if (hash && hash !== 'home') {
    const [page] = hash.split('?');
    console.log(`→ Loading page: ${page}`);
    loadPage(page);
  } else {
    console.log('→ Showing home page');
    showHomePage();
  }

  console.log('\n✅ ========== SPA NAVIGATION INITIALIZED ==========\n');
});