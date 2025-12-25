/**
 * ============================================================
 * SPA NAVIGATION - FIXED VERSION
 * ============================================================
 */

document.addEventListener("DOMContentLoaded", function () {
  console.log('🚀 SPA Navigation starting...');

  const appContent = document.getElementById("app-content");
  const staticContent = document.querySelector(".app__container");
  const banner = document.querySelector(".banner");

  if (!appContent) {
    console.error('❌ ERROR: #app-content not found in DOM');
    return;
  }

  console.log('✅ App content container found');

  // ============================================================
  // 🔥 FIX: Biến để track trang hiện tại
  // ============================================================
  let currentPage = null;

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
  // CONTENT TOGGLE
  // ============================================================
  function toggleStaticContent(show) {
    if (show) {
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
      console.log(`🔥 Loading script: ${scriptName}`);

      const oldScripts = document.querySelectorAll(`script[src*="${scriptName}"]`);
      oldScripts.forEach(s => {
        console.log(`🗑️ Removing old script: ${s.src}`);
        s.remove();
      });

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
  // SEARCH PAGE HANDLER
  // ============================================================
  async function showSearchPage() {
    console.log('\n🔍 ========== SHOWING SEARCH PAGE ==========');
    currentPage = 'search'; // 🔥 Track page
    const loadingOverlay = createLoadingOverlay();

    try {
      toggleStaticContent(false);
      await new Promise(resolve => setTimeout(resolve, 300));

      appContent.style.display = 'block';
      appContent.classList.add('fade-in');

      if (typeof window.renderSearchResultsPage !== 'function') {
        console.error('❌ renderSearchResultsPage function not found!');
        throw new Error('Search module not loaded');
      }

      console.log('📞 Calling renderSearchResultsPage()...');
      window.renderSearchResultsPage();

      removeLoadingOverlay(loadingOverlay);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      console.log('✅ Search page displayed\n');

    } catch (error) {
      console.error('❌ Error showing search page:', error);
      removeLoadingOverlay(loadingOverlay);

      appContent.innerHTML = `
        <div class="error-page fade-in">
          <div class="error-icon">⚠️</div>
          <h2>Lỗi tải trang tìm kiếm</h2>
          <p>${error.message}</p>
          <button onclick="window.location.hash=''" class="error-button">
            <i class="fas fa-home"></i> Về trang chủ
          </button>
        </div>
      `;
    }
  }

  // ============================================================
  // ⭐ LOAD DYNAMIC PAGE (No HTML file needed)
  // ============================================================
  async function loadDynamicPage(page) {
    console.log(`\n🎨 ========== LOADING DYNAMIC PAGE: ${page} ==========`);
    currentPage = page; // 🔥 Track page
    const loadingOverlay = createLoadingOverlay();

    try {
      console.log('🔴 Hiding homepage content...');
      toggleStaticContent(false);
      await new Promise(resolve => setTimeout(resolve, 300));

      appContent.innerHTML = `
        <div class="skeleton-loading">
          <div class="skeleton-header"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
        </div>
      `;

      appContent.style.display = 'block';

      const scriptMap = {
        'user': '/FrontEnd/Js/user-dynamic.js',
        'address': '/FrontEnd/Js/address-dynamic.js',
        'password': '/FrontEnd/Js/password-dynamic.js'
      };

      const scriptPath = scriptMap[page];
      if (!scriptPath) {
        throw new Error(`No script found for page: ${page}`);
      }

      console.log(`🔥 Loading script: ${scriptPath}`);
      await loadAndExecuteScript(scriptPath);
      await new Promise(resolve => setTimeout(resolve, 300));

      const initFunctionMap = {
        'user': 'initUserPage',
        'address': 'initAddressPage',
        'password': 'initPasswordPage'
      };

      const initFunction = initFunctionMap[page];
      if (typeof window[initFunction] === 'function') {
        console.log(`📞 Calling ${initFunction}()...`);
        await window[initFunction]();
      } else {
        throw new Error(`Init function ${initFunction} not found!`);
      }

      removeLoadingOverlay(loadingOverlay);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      console.log(`✅ Dynamic page ${page} loaded successfully!\n`);

    } catch (error) {
      console.error('❌ ERROR loading dynamic page:', error);
      removeLoadingOverlay(loadingOverlay);

      appContent.innerHTML = `
        <div class="error-page fade-in">
          <div class="error-icon">⚠️</div>
          <h2>Lỗi tải trang</h2>
          <p>${error.message}</p>
          <button onclick="window.location.hash=''" class="error-button">
            <i class="fas fa-home"></i> Về trang chủ
          </button>
        </div>
      `;
      appContent.classList.add('fade-in');
    }
  }

  // ============================================================
  // PAGE SCRIPTS INITIALIZATION
  // ============================================================
  async function initializePageScripts(page) {
    console.log(`🔧 Initializing scripts for page: ${page}`);

    try {
      switch (page) {
        case 'News':
          console.log('📰 Loading News page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/news-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initNewsPage === 'function') {
            await window.initNewsPage();
            console.log('✅ News page initialized');
          }
          break;

        case 'news-detail':
          console.log('📄 Loading News Detail page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/news-detail.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initNewsDetailPage === 'function') {
            await window.initNewsDetailPage();
            console.log('✅ News detail page initialized');
          }
          break;

        case 'products':
          console.log('🛒 Loading Products page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/products-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initProductsPage === 'function') {
            await window.initProductsPage();
            console.log('✅ Products page initialized');
          }
          break;

        case 'product-detail':
          console.log('🔎 Loading Product Detail page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/product-detail-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initProductDetailPage === 'function') {
            await window.initProductDetailPage();
            console.log('✅ Product detail page initialized');
          }
          break;

        case 'cart':
          console.log('🛍️ Loading Cart page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/cart-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initCartPage === 'function') {
            await window.initCartPage();
            console.log('✅ Cart page initialized');
          }
          break;

        case 'checkout':
          console.log('💳 Loading Checkout page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/checkout-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initCheckoutPage === 'function') {
            await window.initCheckoutPage();
            console.log('✅ Checkout page initialized');
          }
          break;

        case 'warranty':
          console.log('🛡️ Loading Warranty page scripts...');
          await loadAndExecuteScript('/FrontEnd/Js/warranty-dynamic.js');
          await new Promise(resolve => setTimeout(resolve, 500));
          if (typeof window.initWarrantyPage === 'function') {
            await window.initWarrantyPage();
            console.log('✅ Warranty page initialized');
          }
          break;

        default:
          console.log(`ℹ️ No special scripts for page: ${page}`);
      }
    } catch (error) {
      console.error(`❌ Error initializing page ${page}:`, error);
      throw error;
    }
  }

  // ============================================================
  // PAGE LOADER (With HTML file)
  // ============================================================
  async function loadPage(page) {
    console.log(`\n📄 ========== LOADING PAGE: ${page} ==========`);
    currentPage = page; // 🔥 Track page
    const loadingOverlay = createLoadingOverlay();

    try {
      console.log('🔴 Hiding homepage content...');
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

      console.log('🔥 Loading HTML content...');
      const html = await response.text();

      appContent.classList.add('fade-out');
      await new Promise(resolve => setTimeout(resolve, 200));

      appContent.innerHTML = html;

      appContent.classList.remove('fade-out');
      appContent.classList.add('fade-in');

      removeLoadingOverlay(loadingOverlay);

      window.scrollTo({ top: 0, behavior: 'smooth' });

      console.log('🔧 Initializing page scripts...');
      await initializePageScripts(page);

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
    currentPage = 'home'; // 🔥 Track page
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
  // 🔥 FIX: HEADER NAVIGATION - Chỉ setup 1 lần
  // ============================================================
  let navigationSetup = false;

  function setupNavigation() {
    if (navigationSetup) {
      console.log('⚠️ Navigation already setup, skipping...');
      return;
    }

    document.querySelectorAll(".header__navbar-item-link").forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();

        const linkText = e.currentTarget.textContent.trim().replace(/\s+/g, ' ');
        console.log(`\n🖱️ ========== HEADER CLICK: ${linkText} ==========`);

        updateActiveMenuItem(linkText);

        if (linkText.includes("Trang Chủ")) {
          window.location.hash = '';
          showHomePage();
          return;
        }

        const pageMap = {
          "Sản Phẩm": "products",
          "Tin Tức": "News",
          "Bảo Hành": "warranty"
        };

        const page = pageMap[linkText];
        if (page) {
          console.log(`→ Navigating to: ${page}`);

          // 🔥 FIX: Nếu đang ở trang này rồi, force reload
          if (currentPage === page) {
            console.log('🔄 Same page detected, force reloading...');
            loadPage(page);
          } else {
            window.location.hash = page;
          }
        } else {
          console.warn(`⚠️ No mapping found for: ${linkText}`);
          showHomePage();
        }
      });
    });

    navigationSetup = true;
    console.log('✅ Navigation setup complete');
  }

  // Setup navigation
  setupNavigation();

  // ============================================================
  // CART ICON HANDLER
  // ============================================================
  function setupCartIconHandler() {
    const cartIcon = document.querySelector('.header__cart');
    if (!cartIcon) {
      console.warn('⚠️ Cart icon not found');
      return;
    }

    const newCartIcon = cartIcon.cloneNode(true);
    cartIcon.parentNode.replaceChild(newCartIcon, cartIcon);

    newCartIcon.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('🛒 Cart icon clicked - navigating to cart');
      window.location.hash = 'cart';
    });

    console.log('✅ Cart icon handler setup complete');
  }

  setupCartIconHandler();

  // ============================================================
  // ⭐ HASH CHANGE HANDLER
  // ============================================================
  window.addEventListener("hashchange", function () {
    let hash = window.location.hash.substring(1);

    if (hash.startsWith('/')) {
      hash = hash.substring(1);
    }

    console.log(`\n🔗 ========== HASH CHANGED: "${hash}" ==========`);
    console.log(`Current page: ${currentPage}, New hash: ${hash || 'home'}`);

    // Dynamic pages
    if (hash === 'user' || hash === 'address' || hash === 'password') {
      console.log(`✅ Matched: dynamic page (${hash})`);
      loadDynamicPage(hash);
      return;
    }

    // Search route
    if (hash.startsWith('search')) {
      console.log('✅ Matched: search route');
      showSearchPage();
      return;
    }

    // Product detail route
    if (hash.startsWith('product/')) {
      const productId = hash.split('/')[1];
      console.log(`✅ Matched: product detail route (ID: ${productId})`);
      loadPage('product-detail');
      return;
    }

    // News detail route
    if (hash.startsWith('news-detail/')) {
      const newsId = hash.split('/')[1];
      console.log(`✅ Matched: news detail route (ID: ${newsId})`);
      loadPage('news-detail');
      return;
    }

    // Home route
    if (!hash || hash === 'home' || hash === '/') {
      console.log('✅ Matched: home route');
      showHomePage();
      return;
    }

    // General routes
    const [page, queryString] = hash.split('?');
    console.log(`✅ Matched: general route (page: ${page})`);
    if (queryString) {
      console.log(`   Query params: ${queryString}`);
    }
    loadPage(page);
  });

  // ============================================================
  // POPSTATE HANDLER
  // ============================================================
  window.addEventListener("popstate", (e) => {
    console.log("\n⬅️ ========== POPSTATE EVENT ==========");
    console.log("State:", e.state);

    if (e.state === null) {
      console.log('→ State is null, letting hashchange handle it');
      return;
    }

    const page = e.state?.page;
    if (!page || page === 'home') {
      showHomePage();
    } else if (page === 'search') {
      showSearchPage();
    } else if (['user', 'address', 'password'].includes(page)) {
      loadDynamicPage(page);
    } else if (page === 'product-detail') {
      loadPage('product-detail');
    } else if (page === 'news-detail') {
      loadPage('news-detail');
    } else {
      loadPage(page);
    }
  });

  // ============================================================
  // ⭐ INITIAL PAGE LOAD
  // ============================================================
  console.log('\n🎬 ========== INITIAL PAGE LOAD ==========');
  let initialHash = window.location.hash.substring(1);

  if (initialHash.startsWith('/')) {
    initialHash = initialHash.substring(1);
  }

  console.log(`Initial hash: "${initialHash || '(empty)'}"`);

  if (initialHash === 'user' || initialHash === 'address' || initialHash === 'password') {
    console.log(`→ Loading: dynamic page (${initialHash})`);
    loadDynamicPage(initialHash);
  }
  else if (initialHash.startsWith('search')) {
    console.log('→ Loading: search page');
    showSearchPage();
  }
  else if (initialHash.startsWith('product/')) {
    const productId = initialHash.split('/')[1];
    console.log(`→ Loading: product detail (ID: ${productId})`);
    loadPage('product-detail');
  }
  else if (initialHash.startsWith('news-detail/')) {
    const newsId = initialHash.split('/')[1];
    console.log(`→ Loading: news detail (ID: ${newsId})`);
    loadPage('news-detail');
  }
  else if (initialHash && initialHash !== 'home') {
    const [page] = initialHash.split('?');
    console.log(`→ Loading: ${page} page`);
    loadPage(page);
  }
  else {
    console.log('→ Showing: home page');
    showHomePage();
  }

  console.log('\n✅ ========== SPA NAVIGATION INITIALIZED ==========\n');
});