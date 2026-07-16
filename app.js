// Helper: Decode Google ID Token (JWT) client-side
function decodeGoogleJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("JWT decoding failed:", e);
    return null;
  }
}

// Main Application Controller
document.addEventListener("DOMContentLoaded", () => {
  // --- STATE INITIALIZATION ---
  let products = [];
  let guides = [];
  let cmsData = {};
  let users = [];
  let videos = [];
  let cart = [];
  let currentSession = null; // { email, name, avatar, authType, tier }

  // Load from LocalStorage or initialize with data.js defaults
  function initLocalStorage() {
    if (!localStorage.getItem("herb_products")) {
      localStorage.setItem("herb_products", JSON.stringify(window.DEFAULT_PRODUCTS || []));
    }
    if (!localStorage.getItem("herb_guides")) {
      localStorage.setItem("herb_guides", JSON.stringify(window.DEFAULT_GUIDES || []));
    }
    if (!localStorage.getItem("herb_cms")) {
      localStorage.setItem("herb_cms", JSON.stringify(window.DEFAULT_CMS_DATA || {}));
    }
    if (!localStorage.getItem("herb_videos")) {
      const defaultVideos = [
        { id: "v-01", title: "허브 가이드 영상 (허브누리 제공)", url: "https://www.youtube.com/embed/5aG6Zf6G7_8" }
      ];
      localStorage.setItem("herb_videos", JSON.stringify(defaultVideos));
    }
    if (!localStorage.getItem("herb_users")) {
      const initialUsers = [
        { email: "admin@herbgarden.com", name: "최고관리자", authType: "local", tier: "premium" },
        { email: "guest_sample@naver.com", name: "김철수", authType: "local", tier: "guest" },
        { email: "basic_sample@gmail.com", name: "이영희(체험)", authType: "google", tier: "basic" }
      ];
      localStorage.setItem("herb_users", JSON.stringify(initialUsers));
    }
    if (!localStorage.getItem("herb_cart")) {
      localStorage.setItem("herb_cart", JSON.stringify([]));
    }
    if (!localStorage.getItem("herb_session")) {
      localStorage.setItem("herb_session", JSON.stringify({ email: "", name: "비회원", avatar: "", authType: "guest", tier: "guest" }));
    }

    products = JSON.parse(localStorage.getItem("herb_products"));
    guides = JSON.parse(localStorage.getItem("herb_guides"));
    cmsData = JSON.parse(localStorage.getItem("herb_cms"));
    videos = JSON.parse(localStorage.getItem("herb_videos"));
    users = JSON.parse(localStorage.getItem("herb_users"));
    cart = JSON.parse(localStorage.getItem("herb_cart"));
    currentSession = JSON.parse(localStorage.getItem("herb_session"));
  }

  initLocalStorage();

  // --- SELECTORS ---
  const headerLogo = document.getElementById("headerLogo");
  const navLinks = document.getElementById("navLinks");
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const openCartBtn = document.getElementById("openCartBtn");
  const cartCount = document.getElementById("cartCount");
  const authArea = document.getElementById("authArea");
  
  // Modals
  const loginModal = document.getElementById("loginModal");
  const headerLoginBtn = document.getElementById("headerLoginBtn");
  const closeLoginModalBtn = document.getElementById("closeLoginModalBtn");
  const demoGoogleLoginBtn = document.getElementById("demoGoogleLoginBtn");
  
  const productDetailModal = document.getElementById("productDetailModal");
  const closeDetailModalBtn = document.getElementById("closeDetailModalBtn");
  
  const cartModal = document.getElementById("cartModal");
  const closeCartModalBtn = document.getElementById("closeCartModalBtn");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartOriginalTotal = document.getElementById("cartOriginalTotal");
  const cartDiscountRow = document.getElementById("cartDiscountRow");
  const cartDiscountVal = document.getElementById("cartDiscountVal");
  const cartFinalTotal = document.getElementById("cartFinalTotal");
  const checkoutBtn = document.getElementById("checkoutBtn");

  const guideDetailModal = document.getElementById("guideDetailModal");
  const closeGuideDetailModalBtn = document.getElementById("closeGuideDetailModalBtn");
  
  const adminPassModal = document.getElementById("adminPassModal");
  const closeAdminPassModalBtn = document.getElementById("closeAdminPassModalBtn");
  const adminPassInput = document.getElementById("adminPassInput");
  const adminPassSubmitBtn = document.getElementById("adminPassSubmitBtn");
  const footerAdminLink = document.getElementById("footerAdminLink");

  const adminPanelModal = document.getElementById("adminPanelModal");
  const closeAdminPanelModalBtn = document.getElementById("closeAdminPanelModalBtn");

  // Containers
  const bestDiyContainer = document.getElementById("bestDiyContainer");
  const homeGuidesContainer = document.getElementById("homeGuidesContainer");
  const homeVideosContainer = document.getElementById("homeVideosContainer");
  const shopProductsContainer = document.getElementById("shopProductsContainer");
  const infoGuidesContainer = document.getElementById("infoGuidesContainer");
  const mypageAuthWrapper = document.getElementById("mypageAuthWrapper");
  const shopDiscountAlert = document.getElementById("shopDiscountAlert");

  // --- ROUTER (SPA navigation) ---
  const pages = document.querySelectorAll(".page-section");
  const navItems = document.querySelectorAll(".nav-item");

  function navigateTo(hash) {
    let targetPage = hash.replace("#", "");
    if (!targetPage) targetPage = "home";

    // Update Nav bar active link
    navItems.forEach(item => {
      if (item.getAttribute("data-page") === targetPage) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Update active section visible
    pages.forEach(page => {
      if (page.id === targetPage) {
        page.classList.add("active");
      } else {
        page.classList.remove("active");
      }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    // Close hamburger navigation if opened
    navLinks.classList.remove("active");
    hamburgerBtn.classList.remove("active");

    // Dynamic state renders on page load
    if (targetPage === "home") renderHomePage();
    if (targetPage === "shop") renderShopPage();
    if (targetPage === "information") renderInformationPage();
    if (targetPage === "mypage") renderMyPage();
  }

  window.addEventListener("hashchange", () => {
    navigateTo(window.location.hash);
  });

  // Handle logo and menu redirect
  headerLogo.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.hash = "#home";
  });

  // Mobile Hamburger Toggle
  hamburgerBtn.addEventListener("click", () => {
    navLinks.classList.toggle("active");
    hamburgerBtn.classList.toggle("active");
  });

  // Initialize view based on current hash
  navigateTo(window.location.hash || "#home");


  // --- MEMBERSHIP PRICING LOGIC ---
  // Tiers: guest (0%), basic (10% - Google Sign-in default), premium (20% - Admin/upgrade)
  function getTierDiscount(tier) {
    if (tier === "basic") return 0.10;
    if (tier === "premium") return 0.20;
    return 0.00;
  }

  function calculatePrice(originalPrice) {
    const discount = getTierDiscount(currentSession.tier);
    const finalPrice = Math.round(originalPrice * (1 - discount));
    const savedAmount = originalPrice - finalPrice;
    return { finalPrice, savedAmount, discountPercent: Math.round(discount * 100) };
  }

  // --- RENDER FUNCTIONS ---

  // Render Header Auth UI
  function renderHeaderAuth() {
    if (currentSession.authType !== "guest") {
      let tierLabel = "일반";
      if (currentSession.tier === "basic") tierLabel = "구글 베이직 (10%할인)";
      if (currentSession.tier === "premium") tierLabel = "프리미엄 (20%할인)";

      authArea.innerHTML = `
        <div class="user-profile">
          <img class="user-avatar" src="${currentSession.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=60'}" alt="${currentSession.name}">
          <div class="user-info-text">
            <span class="user-name">${currentSession.name} 님</span>
            <span class="user-badge">${tierLabel}</span>
            <button class="logout-btn" id="logoutBtn">로그아웃</button>
          </div>
        </div>
      `;
      document.getElementById("logoutBtn").addEventListener("click", logout);
    } else {
      authArea.innerHTML = `
        <button class="login-btn" id="headerLoginBtn">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
            <path d="M15.545 6.558a9.42 9.42 0 0 1 .139 1.626c0 2.434-.87 4.492-2.384 5.885h.002C11.978 15.292 10.158 16 8 16A8 8 0 1 1 8 0a7.689 7.689 0 0 1 5.352 2.082l-2.284 2.284A4.347 4.347 0 0 0 8 3.166c-2.087 0-3.86 1.408-4.492 3.304a4.792 4.792 0 0 0 0 3.063c.632 1.896 2.405 3.304 4.492 3.304 1.104 0 2.04-.29 2.787-.783a3.791 3.791 0 0 0 1.298-2.435H8.37v-3.08h7.175z"/>
          </svg>
          <span>로그인</span>
        </button>
      `;
      document.getElementById("headerLoginBtn").addEventListener("click", () => {
        loginModal.classList.add("active");
      });
    }
  }

  // Generate safe background gradient or asset fallback
  function getImageSrc(path) {
    if (!path) return "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=400&auto=format&fit=crop&q=60";
    return path;
  }

  // Render Home Content
  function renderHomePage() {
    // 1. Load CMS Content
    document.getElementById("heroTitle").innerText = cmsData.hero.title;
    document.getElementById("heroSubtitle").innerText = cmsData.hero.subtitle;
    document.getElementById("introTitle").innerText = cmsData.intro.title;
    document.getElementById("introDesc").innerText = cmsData.intro.description;
    
    // 2. Render Best DIY Kits (First 3 items from products that are 'diy-kit')
    const bestDiy = products.filter(p => p.category === "diy-kit").slice(0, 3);
    bestDiyContainer.innerHTML = "";
    bestDiy.forEach(product => {
      bestDiyContainer.appendChild(createProductCard(product));
    });

    // 3. Render Latest Guides (First 3 items)
    homeGuidesContainer.innerHTML = "";
    guides.slice(0, 3).forEach(guide => {
      homeGuidesContainer.appendChild(createGuideCard(guide));
    });

    // 4. Render Videos
    homeVideosContainer.innerHTML = "";
    videos.forEach(video => {
      const vCard = document.createElement("div");
      vCard.className = "video-card";
      vCard.innerHTML = `
        <div class="video-container">
          <iframe src="${video.url}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
        <div class="video-info">
          <span class="video-title">${video.title}</span>
        </div>
      `;
      homeVideosContainer.appendChild(vCard);
    });
  }

  // Create HTML Product Card Element
  function createProductCard(product) {
    const card = document.createElement("div");
    card.className = "product-card";
    
    const { finalPrice, discountPercent } = calculatePrice(product.price);
    const categoryName = product.category === "diy-kit" ? "DIY 키트" : (product.category === "dry-herb" ? "건조 허브" : "약초 도서");

    const priceText = discountPercent > 0 
      ? `<span class="original-price">${product.price.toLocaleString()}원</span> 
         <span class="current-price">${finalPrice.toLocaleString()}원 <span class="discount-badge">${discountPercent}% Off</span></span>`
      : `<span class="current-price">${product.price.toLocaleString()}원</span>`;

    card.innerHTML = `
      <div class="product-img-wrapper">
        <img src="${getImageSrc(product.image)}" alt="${product.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1540362497414-d0e773633455?w=500&auto=format&fit=crop&q=60'">
        <span class="category-tag">${categoryName}</span>
        <span class="rating-badge">
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"><path d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.4 8.168-7.334-3.856-7.334 3.856 1.4-8.168-5.934-5.787 8.2-1.192z"/></svg>
          ${product.rating}
        </span>
      </div>
      <div class="product-info">
        <h4 class="product-title">${product.name}</h4>
        <p class="product-desc">${product.description}</p>
        <div class="price-row">
          <div class="price-details">
            ${priceText}
          </div>
          <button class="add-cart-btn" data-id="${product.id}" title="장바구니 담기">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>
      </div>
    `;

    // Add Cart Click Handler
    card.querySelector(".add-cart-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(product.id);
    });

    // Detail Modal click
    card.addEventListener("click", () => {
      openProductDetail(product);
    });

    return card;
  }

  // Create Guide Article Card
  function createGuideCard(guide) {
    const card = document.createElement("div");
    card.className = "guide-card";
    card.innerHTML = `
      <div class="guide-meta">
        <span class="guide-category">${guide.category}</span>
        <span class="guide-date">${guide.date}</span>
        <span class="guide-readtime">${guide.readTime}</span>
      </div>
      <h4 class="guide-title">${guide.title}</h4>
      <p class="guide-summary">${guide.summary}</p>
      <span class="guide-link">
        <span>자세히 보기</span>
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
      </span>
    `;

    card.addEventListener("click", () => {
      openGuideDetail(guide);
    });

    return card;
  }

  // Render Shop Page with Filter Logic
  let activeFilter = "all";
  function renderShopPage() {
    // Discount Warning Banner Update
    const currentDiscount = getTierDiscount(currentSession.tier);
    if (currentDiscount > 0) {
      shopDiscountAlert.innerHTML = `
        <span class="discount-badge" style="background-color: var(--secondary-color); font-size: 0.85rem; padding: 6px 14px; border-radius: 30px;">
          ${currentSession.name}님 등급 적용: <b>${Math.round(currentDiscount*100)}% 추가 자동 할인 중!</b>
        </span>
      `;
    } else {
      shopDiscountAlert.innerHTML = `
        <span style="font-size: 0.85rem; color: var(--text-muted);">
          로그인하시면 등급별 최대 <b>20% 자동 추가 할인</b>이 즉시 반영됩니다.
        </span>
      `;
    }

    // Render Grid
    shopProductsContainer.innerHTML = "";
    const filtered = activeFilter === "all" ? products : products.filter(p => p.category === activeFilter);
    
    if (filtered.length === 0) {
      shopProductsContainer.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">등록된 상품이 없습니다.</div>`;
      return;
    }

    filtered.forEach(product => {
      shopProductsContainer.appendChild(createProductCard(product));
    });
  }

  // Shop Filter Events
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      activeFilter = e.target.getAttribute("data-category");
      renderShopPage();
    });
  });

  // Render Information Page (Blog lists)
  function renderInformationPage(keyword = "") {
    infoGuidesContainer.innerHTML = "";
    
    let filteredGuides = guides;
    if (keyword.trim()) {
      const lower = keyword.toLowerCase();
      filteredGuides = guides.filter(g => 
        g.title.toLowerCase().includes(lower) || 
        g.summary.toLowerCase().includes(lower) || 
        g.content.toLowerCase().includes(lower)
      );
    }

    if (filteredGuides.length === 0) {
      infoGuidesContainer.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">검색된 가이드 글이 없습니다.</div>`;
      return;
    }

    filteredGuides.forEach(guide => {
      infoGuidesContainer.appendChild(createGuideCard(guide));
    });
  }

  // Guide Search triggers
  document.getElementById("guideSearchBtn").addEventListener("click", () => {
    const val = document.getElementById("guideSearchInput").value;
    renderInformationPage(val);
  });
  document.getElementById("guideSearchInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      renderInformationPage(e.target.value);
    }
  });

  // Render My Page View
  function renderMyPage() {
    if (currentSession.authType === "guest") {
      // Prompt Login
      mypageAuthWrapper.innerHTML = `
        <div class="mypage-content-card" style="text-align: center; padding: 60px 40px;">
          <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" fill="currentColor" class="bi bi-lock-fill" viewBox="0 0 16 16" style="color: var(--sage-green); margin-bottom: 24px;">
            <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
          </svg>
          <h3 style="font-family: var(--font-serif); font-size: 1.6rem; color: var(--primary-color); margin-bottom: 12px;">마이페이지 안내</h3>
          <p style="color: var(--text-muted); margin-bottom: 30px; font-size: 0.95rem;">회원 전용 메뉴입니다. 로그인을 진행하시면 회원 등급 확인, 특별 할인 및 구매 내역 조회가 가능합니다.</p>
          <button class="login-btn" id="mypageLoginBtn" style="margin: 0 auto; padding: 12px 30px; font-size: 1rem;">로그인 하러 가기</button>
        </div>
      `;
      document.getElementById("mypageLoginBtn").addEventListener("click", () => {
        loginModal.classList.add("active");
      });
    } else {
      // Standard member view
      const userPurchases = JSON.parse(localStorage.getItem(`purchases_${currentSession.email}`)) || [];
      let purchaseListHTML = "";

      if (userPurchases.length === 0) {
        purchaseListHTML = `<div class="empty-state">구매한 내역이 존재하지 않습니다.</div>`;
      } else {
        purchaseListHTML = `<div class="purchase-list">`;
        userPurchases.forEach(order => {
          purchaseListHTML += `
            <div class="purchase-item">
              <div class="purchase-info">
                <span class="purchase-date">${order.date}</span>
                <span class="purchase-name">${order.name}</span>
                <span class="purchase-price">${order.price.toLocaleString()}원</span>
              </div>
              <span class="purchase-status">배송준비중</span>
            </div>
          `;
        });
        purchaseListHTML += `</div>`;
      }

      let tierLabel = "구글 베이직 회원";
      let discountRate = "10%";
      if (currentSession.tier === "premium") {
        tierLabel = "프리미엄 우수 회원";
        discountRate = "20%";
      }

      mypageAuthWrapper.innerHTML = `
        <div class="mypage-grid">
          <!-- Sidebar -->
          <div class="mypage-sidebar">
            <img src="${currentSession.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'}" alt="${currentSession.name}" class="profile-avatar-large">
            <h3 class="profile-name">${currentSession.name}</h3>
            <p class="profile-email">${currentSession.email}</p>
            
            <div class="membership-card">
              <div class="membership-label">My Class</div>
              <div class="membership-val">${tierLabel}</div>
              <div class="membership-benefit">전 상품 ${discountRate} 상시 할인</div>
            </div>

            <ul class="membership-exp">
              <li>구글 가입 회원: 10% 자동 할인</li>
              <li>프리미엄 회원: 20% 자동 할인</li>
              <li>상위 등급 변경은 관리자(Admin) 채널에서 직접 처리 가능합니다.</li>
            </ul>

            <div class="mypage-actions">
              <!-- Tier switcher to let user test both 10% and 20% flow -->
              <button class="filter-btn" id="demoToggleTierBtn" style="width: 100%; border-color: var(--primary-color); color: var(--primary-color);">
                ${currentSession.tier === 'basic' ? '프리미엄 등급 변경 테스트' : '구글 베이직 등급 변경 테스트'}
              </button>
              <button class="delete-account-btn" id="deleteAccountBtn">회원 탈퇴</button>
            </div>
          </div>

          <!-- Main Content -->
          <div class="mypage-content-card">
            <h3 class="mypage-sub-title">최근 구매 내역</h3>
            ${purchaseListHTML}
          </div>
        </div>
      `;

      // Tier change simulation button
      document.getElementById("demoToggleTierBtn").addEventListener("click", () => {
        const nextTier = currentSession.tier === "basic" ? "premium" : "basic";
        currentSession.tier = nextTier;
        localStorage.setItem("herb_session", JSON.stringify(currentSession));
        
        // Sync back with global users DB
        users = users.map(u => u.email === currentSession.email ? { ...u, tier: nextTier } : u);
        localStorage.setItem("herb_users", JSON.stringify(users));

        alert(`등급이 ${nextTier === 'premium' ? '프리미엄 (20% 할인)' : '구글 베이직 (10% 할인)'}등급으로 임시 변경되었습니다!`);
        
        renderHeaderAuth();
        renderMyPage();
        renderShopPage();
        updateCartCount();
      });

      // Member Unregister / Delete
      document.getElementById("deleteAccountBtn").addEventListener("click", () => {
        if (confirm("정말로 탈퇴하시겠습니까? 등록된 모든 주문 데이터와 등급이 영구적으로 소멸됩니다.")) {
          // Remove from users database
          users = users.filter(u => u.email !== currentSession.email);
          localStorage.setItem("herb_users", JSON.stringify(users));
          
          // Clear session and cart
          localStorage.removeItem(`purchases_${currentSession.email}`);
          logout();
        }
      });
    }
  }


  // --- CART MANAGEMENT ---

  function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price, // original price
        quantity: 1
      });
    }

    localStorage.setItem("herb_cart", JSON.stringify(cart));
    updateCartCount();
    alert(`[${product.name}]이(가) 장바구니에 담겼습니다.`);
  }

  function updateCartCount() {
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.innerText = totalQty;
  }

  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem("herb_cart", JSON.stringify(cart));
    updateCartCount();
    renderCartModal();
  }

  function updateQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
      item.quantity += delta;
      if (item.quantity <= 0) {
        removeFromCart(productId);
      } else {
        localStorage.setItem("herb_cart", JSON.stringify(cart));
        updateCartCount();
        renderCartModal();
      }
    }
  }

  function renderCartModal() {
    cartItemsList.innerHTML = "";
    
    if (cart.length === 0) {
      cartItemsList.innerHTML = `<div class="empty-state">장바구니가 비어 있습니다.</div>`;
      cartOriginalTotal.innerText = "0원";
      cartDiscountRow.style.display = "none";
      cartFinalTotal.innerText = "0원";
      return;
    }

    let rawTotal = 0;
    let savedTotal = 0;

    cart.forEach(item => {
      const { finalPrice, savedAmount } = calculatePrice(item.price);
      rawTotal += item.price * item.quantity;
      savedTotal += savedAmount * item.quantity;

      const itemCard = document.createElement("div");
      itemCard.className = "cart-item";
      itemCard.innerHTML = `
        <img src="${getImageSrc(item.image)}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://images.unsplash.com/photo-1540362497414-d0e773633455?w=100&auto=format&fit=crop&q=60'">
        <div class="cart-item-info">
          <h4 class="cart-item-name">${item.name}</h4>
          <span class="cart-item-price">${finalPrice.toLocaleString()}원 ${savedAmount > 0 ? `<small style="text-decoration: line-through; color: var(--text-muted); font-weight: normal; margin-left:6px;">${item.price.toLocaleString()}원</small>` : ''}</span>
        </div>
        <div class="cart-item-qty">
          <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
        </div>
        <button class="cart-item-remove" data-id="${item.id}">삭제</button>
      `;

      itemCard.querySelector(".dec-btn").addEventListener("click", () => updateQty(item.id, -1));
      itemCard.querySelector(".inc-btn").addEventListener("click", () => updateQty(item.id, 1));
      itemCard.querySelector(".cart-item-remove").addEventListener("click", () => removeFromCart(item.id));

      cartItemsList.appendChild(itemCard);
    });

    const finalTotalVal = rawTotal - savedTotal;
    cartOriginalTotal.innerText = `${rawTotal.toLocaleString()}원`;

    if (savedTotal > 0) {
      cartDiscountRow.style.display = "flex";
      cartDiscountVal.innerText = `-${savedTotal.toLocaleString()}원`;
    } else {
      cartDiscountRow.style.display = "none";
    }

    cartFinalTotal.innerText = `${finalTotalVal.toLocaleString()}원`;
  }

  // Checkout trigger
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    
    if (currentSession.authType === "guest") {
      alert("주문 결제를 하려면 구글 로그인 또는 간편 회원 로그인이 필요합니다.");
      cartModal.classList.remove("active");
      loginModal.classList.add("active");
      return;
    }

    // Save purchase order simulation to member profile
    const userPurchases = JSON.parse(localStorage.getItem(`purchases_${currentSession.email}`)) || [];
    const orderTitle = cart.length === 1 
      ? cart[0].name 
      : `${cart[0].name} 외 ${cart.reduce((sum, i) => sum + i.quantity, 0) - 1}개 상품`;
    
    const rawTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const { finalPrice } = calculatePrice(rawTotal);

    const newOrder = {
      date: new Date().toISOString().split('T')[0],
      name: orderTitle,
      price: finalPrice
    };

    userPurchases.unshift(newOrder);
    localStorage.setItem(`purchases_${currentSession.email}`, JSON.stringify(userPurchases));

    // Clear cart
    cart = [];
    localStorage.setItem("herb_cart", JSON.stringify(cart));
    updateCartCount();

    alert("주문이 가상으로 성공적으로 결제 완료되었습니다! 배송이 곧 출발합니다.");
    cartModal.classList.remove("active");
    
    // Redirect to mypage to see purchase log
    window.location.hash = "#mypage";
    renderMyPage();
  });


  // --- DETAIL MODALS TRIGGER ---

  function openProductDetail(product) {
    const { finalPrice, discountPercent } = calculatePrice(product.price);
    
    document.getElementById("detailImg").src = getImageSrc(product.image);
    document.getElementById("detailImg").onerror = function() {
      this.src = "https://images.unsplash.com/photo-1540362497414-d0e773633455?w=600&auto=format&fit=crop&q=60";
    };
    
    document.getElementById("detailCategory").innerText = product.category === "diy-kit" ? "DIY 키트" : (product.category === "dry-herb" ? "건조 허브" : "약초 도서");
    document.getElementById("detailTitle").innerText = product.name;
    document.getElementById("detailRatingVal").innerText = `${product.rating} / 5.0`;
    document.getElementById("detailDesc").innerText = product.description;

    const detailOriginal = document.getElementById("detailOriginalPrice");
    const detailCurrent = document.getElementById("detailCurrentPrice");

    if (discountPercent > 0) {
      detailOriginal.style.display = "block";
      detailOriginal.innerText = `${product.price.toLocaleString()}원`;
      detailCurrent.innerHTML = `${finalPrice.toLocaleString()}원 <span class="discount-badge" style="margin-left: 8px;">${discountPercent}% Off</span>`;
    } else {
      detailOriginal.style.display = "none";
      detailCurrent.innerText = `${product.price.toLocaleString()}원`;
    }

    const buyBtn = document.getElementById("detailAddToCartBtn");
    // Replace old button listeners
    const newBuyBtn = buyBtn.cloneNode(true);
    buyBtn.parentNode.replaceChild(newBuyBtn, buyBtn);
    newBuyBtn.addEventListener("click", () => {
      addToCart(product.id);
      productDetailModal.classList.remove("active");
    });

    productDetailModal.classList.add("active");
  }

  function openGuideDetail(guide) {
    document.getElementById("guideModalCategory").innerText = guide.category;
    document.getElementById("guideModalDate").innerText = guide.date;
    document.getElementById("guideModalReadTime").innerText = guide.readTime;
    document.getElementById("guideModalTitle").innerText = guide.title;
    document.getElementById("guideModalContent").innerHTML = guide.content;

    guideDetailModal.classList.add("active");
  }


  // --- AUTHENTICATION ACTIONS ---

  // Google Standard Library callback integration
  window.handleCredentialResponse = function(response) {
    const creds = decodeGoogleJwt(response.credential);
    if (creds) {
      loginSession(creds.email, creds.name || "구글 회원", creds.picture || "", "google");
    }
  };

  // Demo Sign-in Button click
  demoGoogleLoginBtn.addEventListener("click", () => {
    loginSession(
      "demo_user@gmail.com", 
      "김민지(구글데모)", 
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80", 
      "google"
    );
  });

  function loginSession(email, name, picture, type) {
    // Check if user exists in database, otherwise insert
    let existingUser = users.find(u => u.email === email);
    if (!existingUser) {
      existingUser = {
        email: email,
        name: name,
        authType: type,
        tier: "basic" // 10% discount auto tier
      };
      users.push(existingUser);
      localStorage.setItem("herb_users", JSON.stringify(users));
    }

    currentSession = {
      email: existingUser.email,
      name: existingUser.name,
      avatar: picture,
      authType: type,
      tier: existingUser.tier
    };

    localStorage.setItem("herb_session", JSON.stringify(currentSession));
    
    renderHeaderAuth();
    loginModal.classList.remove("active");
    
    alert(`${currentSession.name}님 환영합니다! 구글 회원 등급 할인이 활성화되었습니다.`);

    renderMyPage();
    renderShopPage();
    renderHomePage();
    updateCartCount();
  }

  function logout() {
    currentSession = { email: "", name: "비회원", avatar: "", authType: "guest", tier: "guest" };
    localStorage.setItem("herb_session", JSON.stringify(currentSession));
    cart = [];
    localStorage.setItem("herb_cart", JSON.stringify(cart));
    
    renderHeaderAuth();
    updateCartCount();
    
    alert("로그아웃 되었습니다.");
    
    window.location.hash = "#home";
    renderHomePage();
  }


  // --- ADMIN ACTIONS & PANEL ---

  // Admin access link triggers passcode verification
  footerAdminLink.addEventListener("click", () => {
    adminPassModal.classList.add("active");
  });

  adminPassSubmitBtn.addEventListener("click", verifyAdminPasscode);
  adminPassInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") verifyAdminPasscode();
  });

  function verifyAdminPasscode() {
    const code = adminPassInput.value;
    if (code === "admin123") {
      adminPassInput.value = "";
      adminPassModal.classList.remove("active");
      openAdminControlPanel();
    } else {
      alert("관리자 인증 비밀번호가 올바르지 않습니다. (비밀번호: admin123)");
    }
  }

  function openAdminControlPanel() {
    adminPanelModal.classList.add("active");
    renderAdminUsersTab();
    renderAdminCmsTab();
    renderAdminMediaTab();
  }

  // Admin tab switching
  document.querySelectorAll(".admin-tab-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".admin-pane").forEach(p => p.classList.remove("active"));

      e.target.classList.add("active");
      const targetPane = e.target.getAttribute("data-pane");
      document.getElementById(targetPane).classList.add("active");
    });
  });

  // 1. Admin Users Control
  function renderAdminUsersTab() {
    const body = document.getElementById("adminUsersTableBody");
    body.innerHTML = "";

    users.forEach(user => {
      const tr = document.createElement("tr");
      
      const isSelf = currentSession.email === user.email;

      tr.innerHTML = `
        <td>${user.email}</td>
        <td>${user.name}</td>
        <td>${user.authType === 'google' ? '구글 간편가입' : '일반가입/기타'}</td>
        <td>
          <select class="admin-select" data-email="${user.email}" ${isSelf ? 'disabled' : ''}>
            <option value="guest" ${user.tier === 'guest' ? 'selected' : ''}>일반 회원 (정가)</option>
            <option value="basic" ${user.tier === 'basic' ? 'selected' : ''}>구글 베이직 (10%할인)</option>
            <option value="premium" ${user.tier === 'premium' ? 'selected' : ''}>프리미엄 (20%할인)</option>
          </select>
        </td>
        <td>
          <button class="admin-btn-red delete-user-btn" data-email="${user.email}" ${isSelf ? 'disabled' : ''}>
            강제탈퇴
          </button>
        </td>
      `;

      // Select Change Handler
      tr.querySelector(".admin-select").addEventListener("change", (e) => {
        const uEmail = e.target.getAttribute("data-email");
        const newTier = e.target.value;
        updateUserTierByAdmin(uEmail, newTier);
      });

      // User force delete
      tr.querySelector(".delete-user-btn").addEventListener("click", (e) => {
        const uEmail = e.target.getAttribute("data-email");
        if (confirm(`정말로 해당 회원(${uEmail})을 강제 탈퇴 처리하시겠습니까?`)) {
          deleteUserByAdmin(uEmail);
        }
      });

      body.appendChild(tr);
    });
  }

  function updateUserTierByAdmin(email, newTier) {
    users = users.map(u => u.email === email ? { ...u, tier: newTier } : u);
    localStorage.setItem("herb_users", JSON.stringify(users));
    
    // If the changed user is currently logged in, sync session immediately
    if (currentSession.email === email) {
      currentSession.tier = newTier;
      localStorage.setItem("herb_session", JSON.stringify(currentSession));
      renderHeaderAuth();
    }
    
    alert(`해당 회원의 등급이 변경되었습니다.`);
    renderAdminUsersTab();
    renderShopPage();
  }

  function deleteUserByAdmin(email) {
    users = users.filter(u => u.email !== email);
    localStorage.setItem("herb_users", JSON.stringify(users));
    localStorage.removeItem(`purchases_${email}`);
    alert("회원이 탈퇴처리 되었습니다.");
    renderAdminUsersTab();
  }

  // 2. Admin CMS edit form
  function renderAdminCmsTab() {
    document.getElementById("cmsInputTitle").value = cmsData.hero.title;
    document.getElementById("cmsInputSubtitle").value = cmsData.hero.subtitle;
    document.getElementById("cmsInputIntroTitle").value = cmsData.intro.title;
    document.getElementById("cmsInputIntroDesc").value = cmsData.intro.description;
  }

  document.getElementById("saveCmsBtn").addEventListener("click", () => {
    cmsData.hero.title = document.getElementById("cmsInputTitle").value;
    cmsData.hero.subtitle = document.getElementById("cmsInputSubtitle").value;
    cmsData.intro.title = document.getElementById("cmsInputIntroTitle").value;
    cmsData.intro.description = document.getElementById("cmsInputIntroDesc").value;

    localStorage.setItem("herb_cms", JSON.stringify(cmsData));
    alert("홈페이지 메인 레이아웃 문구가 실시간 수정 완료되었습니다!");
    renderHomePage();
  });

  // 3. Admin Media management CRUD
  function renderAdminMediaTab() {
    const list = document.getElementById("adminMediaList");
    list.innerHTML = "";

    products.forEach(p => {
      const card = document.createElement("div");
      card.className = "media-item-card";
      
      const categoryLabel = p.category === "diy-kit" ? "DIY" : (p.category === "dry-herb" ? "허브" : "도서");

      card.innerHTML = `
        <img src="${getImageSrc(p.image)}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1540362497414-d0e773633455?w=100&auto=format&fit=crop&q=60'">
        <div class="media-item-info">
          <div class="media-item-title">${p.name}</div>
          <div style="font-size: 0.7rem; color: var(--secondary-color); margin-top:2px;">[${categoryLabel}] - ${p.price.toLocaleString()}원</div>
          <button class="admin-btn-red" style="width: 100%; margin-top: 8px; padding: 4px;" data-id="${p.id}">상품삭제</button>
        </div>
      `;

      card.querySelector("button").addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        if (confirm("이 상품을 매장에서 영구 삭제하시겠습니까?")) {
          deleteProductByAdmin(id);
        }
      });

      list.appendChild(card);
    });
  }

  function deleteProductByAdmin(id) {
    products = products.filter(p => p.id !== id);
    localStorage.setItem("herb_products", JSON.stringify(products));
    alert("해당 상품이 상점에서 제거되었습니다.");
    renderAdminMediaTab();
    renderShopPage();
    renderHomePage();
  }

  // Create Product CRUD Action
  document.getElementById("addNewProductBtn").addEventListener("click", () => {
    const name = document.getElementById("newProdName").value;
    const cat = document.getElementById("newProdCategory").value;
    const price = parseInt(document.getElementById("newProdPrice").value, 10);
    const imgUrl = document.getElementById("newProdImageUrl").value;
    const desc = document.getElementById("newProdDesc").value;

    if (!name || isNaN(price) || !imgUrl || !desc) {
      alert("모든 상품 필수 항목들을 바르게 채워 주십시오.");
      return;
    }

    const newProd = {
      id: "diy-" + Date.now(), // generating unique id prefix
      name: name,
      category: cat,
      price: price,
      rating: 5.0,
      image: imgUrl,
      description: desc
    };

    products.push(newProd);
    localStorage.setItem("herb_products", JSON.stringify(products));
    alert("새로운 상품이 성공적으로 등록되었습니다!");
    
    // Clear forms
    document.getElementById("newProdName").value = "";
    document.getElementById("newProdPrice").value = "";
    document.getElementById("newProdImageUrl").value = "";
    document.getElementById("newProdDesc").value = "";

    renderAdminMediaTab();
    renderShopPage();
    renderHomePage();
  });

  // Create Video CRUD Action
  document.getElementById("addNewVideoBtn").addEventListener("click", () => {
    const title = document.getElementById("newVideoTitle").value;
    const url = document.getElementById("newVideoUrl").value;

    if (!title || !url) {
      alert("영상의 제목과 임베드 주소(embed url)를 알맞게 채워 주십시오.");
      return;
    }

    const newVid = {
      id: "v-" + Date.now(),
      title: title,
      url: url
    };

    videos.push(newVid);
    localStorage.setItem("herb_videos", JSON.stringify(videos));
    alert("새 비디오 영상이 홈페이지 하단에 성공적으로 연동되었습니다!");

    document.getElementById("newVideoTitle").value = "";
    document.getElementById("newVideoUrl").value = "";

    renderHomePage();
  });


  // --- WINDOW DIALOG EVENTS (Close and Open handlers) ---

  // Common close triggers
  closeLoginModalBtn.addEventListener("click", () => loginModal.classList.remove("active"));
  closeDetailModalBtn.addEventListener("click", () => productDetailModal.classList.remove("active"));
  closeCartModalBtn.addEventListener("click", () => cartModal.classList.remove("active"));
  closeGuideDetailModalBtn.addEventListener("click", () => guideDetailModal.classList.remove("active"));
  closeAdminPassModalBtn.addEventListener("click", () => adminPassModal.classList.remove("active"));
  closeAdminPanelModalBtn.addEventListener("click", () => adminPanelModal.classList.remove("active"));

  openCartBtn.addEventListener("click", () => {
    renderCartModal();
    cartModal.classList.add("active");
  });

  // Close modals when clicking overlay area
  window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal-overlay")) {
      e.target.classList.remove("active");
    }
  });


  // --- INITIAL RENDERING TRIGGER ---
  renderHeaderAuth();
  updateCartCount();
  renderHomePage();
});
