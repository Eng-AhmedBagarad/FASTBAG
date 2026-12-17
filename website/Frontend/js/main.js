(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const LS = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
  };

  const state = {
    role: LS.get("fastbag.role", "guest"),
    name: LS.get("fastbag.name", ""),
    cart: LS.get("fastbag.cart", []),
    user: LS.get("fastbag.user", null),
    token: LS.get("fastbag.token", ""),
    products: [],
    activeDealFilter: "all",
    activeCategory: "الكل",
    searchQuery: "",
  };

  const SERVER_BASE = "http://127.0.0.1:4000";
  const API_BASE = `${SERVER_BASE}/api`;

  function setToken(token) {
    state.token = token || "";
    LS.set("fastbag.token", state.token);
  }



  async function apiRequest(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.error || "Request failed");
    return data;
  }

  function apiGet(path) {
    return apiRequest(path, { method: "GET" });
  }

  function apiPost(path, body) {
    return apiRequest(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {}),
    });
  }

  function normalizePhone(phone) {
    return String(phone || "")
      .replace(/\s+/g, "")
      .replace(/[^0-9]/g, "");
  }

  function normalizePassword(pw) {
    return String(pw || "").trim();
  }

  function normalizeArabic(text) {
    return String(text || "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي");
  }

  function passwordHasLettersAndNumbers(pw) {
    const s = String(pw || "");
    const hasNumber = /\d/.test(s);
    const hasLetter = /[A-Za-z\u0600-\u06FF]/.test(s);
    return hasNumber && hasLetter;
  }

  function getAccounts() {
    return LS.get("fastbag.accounts", []);
  }

  function saveAccounts(accounts) {
    LS.set("fastbag.accounts", accounts);
  }

  function setUser(user) {
    state.user = user;
    LS.set("fastbag.user", user);
  }

  function getAllProducts() {
    return state.products && state.products.length ? state.products : products;
  }

  function findProductById(id) {
    return getAllProducts().find((x) => String(x.id || x._id) === String(id));
  }

  function ensurePrimaryAdmin() {
    const adminPhone = normalizePhone("775634857");
    const admin = {
      name: "صالح عوض مسعود",
      phone: adminPhone,
      location: "عدن",
      password: "saleh737486802",
      role: "admin",
      createdAt: 0,
    };

    const accounts = getAccounts();
    const idx = accounts.findIndex((a) => normalizePhone(a.phone) === adminPhone);
    if (idx === -1) accounts.push(admin);
    else accounts[idx] = { ...accounts[idx], ...admin };
    saveAccounts(accounts);
  }

  const supermarkets = [
    { id: "geant", name: "جيان هايبر ماركت", area: "خور مكسر - عدن مول", badge: "هايبر" },
    { id: "hyper-sbc", name: "هايبر أس بي سي", area: "المنصورة", badge: "هايبر" },
    { id: "citysuper", name: "ستي سوبر ماركت", area: "المنصورة", badge: "مميز" },
    { id: "slim", name: "سليم ماركت", area: "المنصورة - شارع الكثيري", badge: "قريب" },
    { id: "life", name: "سوبر ماركت الحياة", area: "المنصورة", badge: "أساسي" },
    { id: "dhamran-m", name: "ظمران سوبر ماركت", area: "المنصورة", badge: "عروض" },
    { id: "dhamran-s", name: "ظمران سوبر ماركت", area: "الشيخ عثمان", badge: "عروض" },
    { id: "yaqin", name: "أسواق اليقين", area: "الشيخ عثمان", badge: "موثوق" },
    { id: "rashid", name: "سوبر ماركت الراشد", area: "خور مكسر", badge: "قريب" },
    { id: "gulf", name: "سوبر ماركت خليج عدن", area: "القلوعة", badge: "عائلي" },
    { id: "gaza", name: "سوبر ماركت غزة", area: "شارع المعري", badge: "قريب" },
    { id: "orbit", name: "ميني ماركت المدار", area: "صيرة - شارع المعري", badge: "ميني" },
    { id: "hull", name: "هول مرت ماركت", area: "صيرة - المعري", badge: "ميني" },
    { id: "mihdhar", name: "ميني ماركت المحضار", area: "المنصورة", badge: "ميني" },
    { id: "highpark", name: "هاي بارك سوبر ماركت", area: "عدن", badge: "متنوع" },
    { id: "khairat", name: "سوبر ماركت الخيرات", area: "عدن", badge: "متنوع" },
  ];

  const categories = [
    "الكل",
    "المواد الغذائية",
    "المنظفات",
    "الزيوت",
    "الأجبان",
    "المشروبات",
    "العناية الشخصية"
  ];

  const productTemplates = [
    // Food
    { name: "أرز بسمتي 10 كيلو", category: "المواد الغذائية", price: 18500 },
    { name: "سكر أبيض 10 كيلو", category: "المواد الغذائية", price: 9200 },
    { name: "دقيق أبيض 10 كيلو", category: "المواد الغذائية", price: 7500 },

    // Cleaning
    { name: "صابون كريستال", category: "المنظفات", price: 500 },
    { name: "صابون جيف", category: "المنظفات", price: 1200 },
    { name: "منظف أرضيات", category: "المنظفات", price: 1500 },

    // Oils
    { name: "زيت الفخامة 4 لتر", category: "الزيوت", price: 4800 },
    { name: "زيت عافية 1.8 لتر", category: "الزيوت", price: 2400 },

    // Cheeses
    { name: "جبن سالم", category: "الأجبان", price: 1500 },
    { name: "جبن كرافت شيدر", category: "الأجبان", price: 1800 },
    { name: "جبن مثلثات", category: "الأجبان", price: 600 },

    // Others (Keep some existing)
    { name: "عصير مانجو", category: "المشروبات", price: 950 },
    { name: "شامبو", category: "العناية الشخصية", price: 2300 }
  ];

  const products = supermarkets.flatMap((m, mi) =>
    productTemplates.map((t, ti) => ({
      id: `${m.id}-${ti + 1}`,
      name: t.name,
      marketId: m.id,
      category: t.category,
      price: t.price + mi * 35 + (ti % 3) * 20,
      deliveryMin: 25 + (mi % 5) * 5 + (ti % 3) * 5,
      deal: ti % 4 === 0 || mi % 6 === 0,
    }))
  );

  function productEmoji(category) {
    if (category === "المواد الغذائية") return "🍚";
    if (category === "المنظفات") return "🧼";
    if (category === "الزيوت") return "🍾";
    if (category === "الأجبان") return "🧀";

    if (category === "الألبان") return "🥛";
    if (category === "المشروبات") return "🧃";
    if (category === "العناية الشخصية") return "🧴";
    return "🛒";
  }

  function svgDataUri(svg) {
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function generateFallbackSvg(p) {
    const a = "#2563eb";
    const b = "#3b82f6";
    const bg1 = "rgba(37,99,235,0.12)";
    const bg2 = "rgba(59,130,246,0.12)";
    const e = productEmoji(p.category);
    // Sharp shadow, no heavy blur
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${a}" stop-opacity="0.92"/>
            <stop offset="1" stop-color="${b}" stop-opacity="0.92"/>
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill="#ffffff"/>
        <circle cx="520" cy="-20" r="210" fill="${bg2}"/>
        <circle cx="110" cy="-40" r="220" fill="${bg1}"/>
        
        <rect x="195" y="55" width="250" height="250" fill="none"/>
        <text x="50%" y="60%" dominant-baseline="middle" text-anchor="middle" font-size="160" font-family="system-ui, Arial">${e}</text>
      </svg>
    `;
    return svgDataUri(svg);
  }

  function productImage(p) {
    const cat = p.category;

    // Real Photos where available
    if (cat === "المواد الغذائية") return "img/products/food.png";
    if (cat === "الزيوت") return "img/products/oil.png";
    if (cat === "الأجبان") return "img/products/cheese.png";
    if (cat === "المنظفات") return "img/products/clean.png";
    if (cat === "المشروبات") return "img/products/drinks.png";

    // Fallback: Generate distinct Vector for others to ensure correct semantics
    return generateFallbackSvg(p);
  }

  function escapeXml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  const formatYER = (n) => `${(Number(n) || 0).toLocaleString("ar-YE")} ر.ي`;

  function resolveImageUrl(url) {
    if (!url) return "";
    if (url.startsWith("http") || url.startsWith("data:")) return url;

    // If it starts with slash, append to SERVER_BASE
    if (url.startsWith("/")) return `${SERVER_BASE}${url}`;

    // Otherwise assume it's a filename in uploads
    return `${SERVER_BASE}/uploads/${url}`;
  }

  function saveCart() {
    LS.set("fastbag.cart", state.cart);
    syncCartCount();
  }

  function cartTotal() {
    return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function addToCart(productId) {
    const p = findProductById(productId);
    if (!p) return;

    const pid = String(p.id || p._id);

    const existing = state.cart.find((x) => x.id === pid);
    if (existing) existing.qty += 1;
    else state.cart.push({ id: pid, name: p.name, price: p.price, qty: 1, marketId: p.marketId });

    saveCart();
    // toast(`تمت إضافة ${p.name} للسلة`); // Removed toast as requested
    openCartDrawer(); // Open drawer instead
  }

  function openCartDrawer() {
    const drawer = $("#cartDrawer");
    if (!drawer) return;
    renderCartDrawer();
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeCartDrawer() {
    const drawer = $("#cartDrawer");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function renderCartDrawer() {
    const itemsWrap = $("#cartDrawerItems");
    const totalEl = $("#cartDrawerTotal");
    if (!itemsWrap) return;

    if (!state.cart.length) {
      itemsWrap.innerHTML = `<div class="form__note">سلتك فارغة</div>`;
      if (totalEl) totalEl.textContent = "0 ر.ي";
      return;
    }

    itemsWrap.innerHTML = state.cart.map(i => {
      const p = findProductById(i.id);
      let imgSrc = p?.imageUrl ? resolveImageUrl(p.imageUrl) : productImage({ ...i, category: "" });
      return `
        <div class="drawer-item">
          <div class="drawer-item__img">
            <img src="${imgSrc}" alt="${i.name}" />
          </div>
          <div class="drawer-item__info">
            <h4>${i.name}</h4>
            <div>${i.qty} x ${formatYER(i.price)}</div>
          </div>
          <button class="icon-btn" type="button" data-remove-cart="${i.id}" aria-label="حذف">
            <span class="icon" data-icon="close"></span>
          </button>
        </div>
      `;
    }).join("");

    if (totalEl) totalEl.textContent = formatYER(cartTotal());
  }

  function setQty(productId, qty) {
    const item = state.cart.find((x) => x.id === productId);
    if (!item) return;
    item.qty = Math.max(1, qty);
    saveCart();
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((x) => x.id !== productId);
    saveCart();
  }

  function syncCartCount() {
    const el = $("#cartCount");
    if (!el) return;
    const count = state.cart.reduce((sum, i) => sum + i.qty, 0);
    el.textContent = String(count);
  }

  function setRole(role, name) {
    state.role = role;
    state.name = name || "";
    LS.set("fastbag.role", role);
    LS.set("fastbag.name", state.name);

    const roleChip = $("#roleChip");
    const roleText = $("#roleText");
    const adminLink = $("#adminLink");
    const loginBtnText = $("#loginBtnText");
    const loginBtn = $("#loginBtn");
    const userChip = $("#userChip");
    const userChipText = $("#userChipText");
    const topLogout = $("#topLogout");

    if (roleChip && roleText) {
      const show = role !== "guest";
      roleChip.hidden = !show;
      if (show) roleText.textContent = roleLabel(role);
    }

    if (loginBtnText) {
      if (role !== "guest" && state.user?.name) loginBtnText.textContent = state.user.name;
      else loginBtnText.textContent = "تسجيل الدخول";
    }

    if (userChipText) {
      userChipText.textContent = state.user?.name || state.name || "";
    }

    if (loginBtn) loginBtn.hidden = !!state.user;
    if (userChip) userChip.hidden = !state.user;
    if (topLogout) topLogout.hidden = !state.user;

    if (adminLink) {
      const canSeeAdmin = role === "admin" || role === "subadmin" || role === "courier";
      adminLink.hidden = !canSeeAdmin;
      adminLink.href = canSeeAdmin ? "admin.html" : "#";
    }
  }

  function roleLabel(role) {
    if (role === "admin") return "أدمن رئيسي";
    if (role === "subadmin") return "أدمن فرعي";
    if (role === "courier") return "موصل";
    if (role === "user") return state.name ? `مرحبًا، ${state.name}` : "مستخدم";
    return "ضيف";
  }

  function mountHome() {
    const carousel = $("#heroCarousel");
    if (carousel) {
      const slides = $$(".bz-slide", carousel);
      const dots = $$(".bz-dot", carousel);
      const prev = $("[data-car='prev']", carousel);
      const next = $("[data-car='next']", carousel);
      let idx = 0;
      let timer = null;

      function setActive(nextIdx) {
        if (!slides.length) return;
        idx = (nextIdx + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
        dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
      }

      function start() {
        stop();
        timer = setInterval(() => setActive(idx + 1), 5200);
      }

      function stop() {
        if (timer) clearInterval(timer);
        timer = null;
      }

      if (prev) prev.addEventListener("click", () => setActive(idx - 1));
      if (next) next.addEventListener("click", () => setActive(idx + 1));
      dots.forEach((d) =>
        d.addEventListener("click", () => {
          const n = Number(d.dataset.dot || 0);
          setActive(n);
        })
      );

      carousel.addEventListener("mouseenter", stop);
      carousel.addEventListener("mouseleave", start);
      setActive(0);
      start();
    }

    // fastbag Categories Logic
    const fastbagContainer = $("#fastbagCategories");
    if (fastbagContainer) {
      const cats = [
        { name: "المواد الغذائية", icon: "🍎" },
        { name: "المنظفات", icon: "✨" },
        { name: "الزيوت", icon: "🌻" },
        { name: "الأجبان", icon: "🧀" },
        { name: "المشروبات", icon: "🥤" },
        { name: "العناية الشخصية", icon: "🧴" },
      ];

      fastbagContainer.innerHTML = cats.map(cat => `
        <div class="cat-circle" onclick="document.getElementById('categoryRows')?.scrollIntoView({behavior:'smooth'})">
          <div class="cat-circle__img">${cat.icon}</div>
          <div class="cat-circle__label">${cat.name}</div>
        </div>
      `).join("");
    }

    const list = $("#supermarketList");
    if (list) {
      list.innerHTML = supermarkets
        .map(
          (m) => `
          <div class="market" data-market="${m.id}">
            <div>
              <div class="market__name">${m.name}</div>
              <div class="market__meta">${m.area} • توصيل 25-45 دقيقة</div>
            </div>
            <div class="market__badge">${m.badge}</div>
          </div>
        `
        )
        .join("");
    }

    const chips = $("#categoryChips");
    if (chips) {
      chips.innerHTML = categories
        .map((c) => {
          const icon = productEmoji(c);
          return `
            <button class="bz-cat ${c === state.activeCategory ? "is-active" : ""}" type="button" data-cat="${c}" aria-label="${c}">
              <div class="bz-cat__icon" aria-hidden="true">${icon}</div>
              <div class="bz-cat__label">${c}</div>
            </button>
          `;
        })
        .join("");

      chips.addEventListener("click", (e) => {
        const btn = e.target.closest(".bz-cat");
        if (!btn) return;
        state.activeCategory = btn.dataset.cat || "الكل";
        $$(".bz-cat", chips).forEach((x) => x.classList.toggle("is-active", x === btn));
        renderDeals();
        renderCategoryRows();
      });
    }

    const dealsGrid = $("#dealsGrid");
    const filterWrap = $("#deals .section__actions");

    if (filterWrap) {
      filterWrap.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-filter]");
        if (!btn) return;
        state.activeDealFilter = btn.dataset.filter || "all";
        renderDeals();
      });
    }

    // Handle Search from URL or Input
    const searchForm = $(".nav-fastbag__search-form");
    const searchInput = $(".nav-fastbag__input");

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        // If we are NOT on the shop page, let the form submit naturally to action="shop.html"
        if (document.body.dataset.page !== "shop") return;

        e.preventDefault(); // Prevent reload only on shop page
        state.searchQuery = searchInput?.value?.trim() || "";

        // Update URL
        const url = new URL(window.location);
        url.searchParams.set("q", state.searchQuery);
        window.history.pushState({}, "", url);

        renderAll();
      });
    }

    if (searchInput) {
      // Real-time search
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value.trim();
        renderAll();
      });

      // Init from URL
      const urlParams = new URLSearchParams(window.location.search);
      const q = urlParams.get("query") || urlParams.get("q");
      if (q) {
        state.searchQuery = q;
        searchInput.value = q;
        // Clean URL
        window.history.replaceState({}, "", window.location.pathname);
      }
    }

    function visible(p) {
      const byCat = state.activeCategory === "الكل" || p.category === state.activeCategory;
      let byFilter = true;
      const isDeal = !!(p.deal || p.isDeal);
      if (state.activeDealFilter === "deal") byFilter = isDeal;
      if (state.activeDealFilter === "fast") byFilter = p.deliveryMin <= 30;

      // Filter by search
      const q = normalizeArabic(state.searchQuery || "").toLowerCase();
      const normName = normalizeArabic(p.name).toLowerCase();
      const normMarket = normalizeArabic(p.marketId || "").toLowerCase();

      const bySearch = !q || normName.includes(q) || normMarket.includes(q);

      return byCat && byFilter && bySearch;
    }

    function productCard(p) {
      const market = supermarkets.find((m) => m.id === p.marketId);
      const isFast = p.deliveryMin <= 30;
      const imgSrc = p.imageUrl ? resolveImageUrl(p.imageUrl) : productImage(p);
      const isDeal = !!(p.deal || p.isDeal);

      return `
        <article class="bz-product" data-product="${p.id}">
          <button class="bz-fav" type="button" data-fav="${p.id}" aria-label="مفضلة">
            <span class="icon" data-icon="heart"></span>
          </button>

          <div class="bz-product__img" aria-hidden="true">
            <img src="${imgSrc}" alt="${p.name}" loading="lazy" />
          </div>

          <div class="bz-product__body">
            <h3 class="bz-product__name">${p.name}</h3>
            <div class="bz-product__price">${formatYER(p.price)}</div>
            <div class="bz-product__meta">
              <span>${market ? market.name : ""}</span>
              <span>•</span>
              <span>${p.deliveryMin} دقيقة</span>
              ${isDeal ? `<span>• عرض</span>` : ""}
              ${p.deliveryMin <= 30 ? `<span>• سريع</span>` : ""}
            </div>
          </div>

          <button class="bz-add" type="button" data-add="${p.id}" aria-label="إضافة">+</button>
        </article>
      `;
    }

    function renderDeals() {
      if (!dealsGrid) return;
      const subset = getAllProducts().filter(visible).slice(0, 8);
      dealsGrid.innerHTML = subset.map(productCard).join("");
    }

    function renderCategoryRows() {
      const rows = $("#categoryRows");
      if (!rows) return;

      const visibleCategories = categories.filter(c => c !== "الكل" && (state.activeCategory === "الكل" || c === state.activeCategory));

      const allProds = getAllProducts();

      rows.innerHTML = visibleCategories
        .map((cat) => {
          const list = allProds.filter((p) => {
            const byCat = p.category === cat;
            const q = normalizeArabic(state.searchQuery || "").toLowerCase();
            const normName = normalizeArabic(p.name).toLowerCase();
            const normMarket = normalizeArabic(p.marketId || "").toLowerCase();
            const bySearch = !q || normName.includes(q) || normMarket.includes(q);
            return byCat && bySearch;
          });
          // Only show category if it has products matches
          if (list.length === 0) return "";

          return `
            <section class="market-row">
              <div class="market-row__head">
                <div>
                  <h3 class="market-row__title">${cat}</h3>
                  <div class="market-row__meta">${list.length} منتج</div>
                </div>
                <a class="btn btn--ghost" href="#${cat}">مشاهدة الكل</a>
              </div>
              <div class="scroller" aria-label="منتجات ${cat}">
                ${list.map((p) => `<div class="scroller__item">${productCard(p)}</div>`).join("")}
              </div>
            </section>
          `;
        })
        .join("");
    }

    function renderAll() {
      renderDeals();
      renderCategoryRows();
    }

    apiGet("/products")
      .then((r) => {
        state.products = Array.isArray(r.items) ? r.items.map((x) => ({ ...x, id: x._id })) : [];
      })
      .catch(() => {
        state.products = [];
      })
      .finally(() => {
        renderAll();
      });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".bz-arrow");
      if (!btn) return;
      const targetId = btn.dataset.scrollTarget;
      if (!targetId) return;
      const el = document.getElementById(targetId);
      if (!el) return;
      const dir = Number(btn.dataset.dir || 0);
      const amount = (el.clientWidth || 600) * 0.85 * dir;
      el.scrollBy({ left: amount, behavior: "smooth" });
    });

    if (dealsGrid) {
      dealsGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-add]");
        if (!btn) return;
        addToCart(btn.dataset.add);
      });
    }

    const categoryRows = $("#categoryRows");
    if (categoryRows) {
      categoryRows.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-add]");
        if (!btn) return;
        addToCart(btn.dataset.add);
      });
    }

    const contactForm = $("#contactForm");
    const contactNote = $("#contactNote");
    if (contactForm && contactNote) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        contactNote.textContent = "تم الإرسال بنجاح. سنعاود التواصل قريبًا.";
        contactForm.reset();
      });
    }

    const search = $(".search");
    // Only bind if NOT in shop page (shop page has its own handler inside mountHome)
    if (search && !$(".nav-fastbag__search-form")) {
      search.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = $("#searchInput")?.value?.trim();
        if (!q) return toast("اكتب كلمة بحث أولًا");
        // Redirect to shop with query
        window.location.href = `shop.html?q=${encodeURIComponent(q)}`;
      });
    }
  }

  function mountCheckout() {
    const itemsWrap = $("#checkoutItems");
    const totalEl = $("#totalPrice");
    const deliveryEl = $("#deliveryFee");
    const grandEl = $("#grandTotal");
    const form = $("#checkoutForm");
    const note = $("#checkoutNote");

    function render() {
      if (!itemsWrap) return;

      if (!state.cart.length) {
        itemsWrap.innerHTML = `<div class="form__note">سلتك فارغة. ارجع للرئيسية وأضف منتجات.</div>`;
      } else {
        itemsWrap.innerHTML = state.cart
          .map((i) => {
            const market = supermarkets.find((m) => m.id === i.marketId);
            const p = findProductById(i.id);
            const imgSrc = p?.imageUrl ? resolveImageUrl(p.imageUrl) : p ? productImage(p) : productImage({ ...i, category: "" });
            return `
              <div class="cart-item" data-item="${i.id}">
                <div class="cart-item__img" aria-hidden="true">
                  <img src="${imgSrc}" alt="${i.name}" loading="lazy" />
                </div>
                <div>
                  <div class="cart-item__name">${i.name}</div>
                  <div class="cart-item__meta">${market ? market.name : ""} • ${formatYER(i.price)}</div>
                  <div class="item-note">
                    <input type="text" placeholder="ملاحظة (اختياري)" 
                           value="${i.note || ''}"
                           onchange="updateItemNote(${state.cart.indexOf(i)}, this.value)">
                  </div>
                </div>
                <div class="qty">
                  <button type="button" data-dec>−</button>
                  <span>${i.qty}</span>
                  <button type="button" data-inc>+</button>
                  <button type="button" class="icon-btn" data-remove aria-label="حذف">
                    <span class="icon" data-icon="close"></span>
                  </button>
                </div>
              </div>
              `;
          })
          .join("");
      }

      const total = cartTotal();
      const delivery = total > 0 ? 500 : 0;
      const grand = total + delivery;

      if (totalEl) totalEl.textContent = formatYER(total);
      if (deliveryEl) deliveryEl.textContent = formatYER(delivery);
      if (grandEl) grandEl.textContent = formatYER(grand);
    }

    if (itemsWrap) {
      itemsWrap.addEventListener("click", (e) => {
        const itemEl = e.target.closest(".cart-item");
        if (!itemEl) return;
        const id = itemEl.dataset.item;
        const item = state.cart.find((x) => x.id === id);
        if (!item) return;

        if (e.target.closest("[data-inc]")) setQty(id, item.qty + 1);
        if (e.target.closest("[data-dec]")) setQty(id, item.qty - 1);
        if (e.target.closest("[data-remove]")) {
          removeFromCart(id);
          render();
        }
        render();
      });
    }

    const clearBtn = $("#clearCart");
    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.preventDefault();
        state.cart = [];
        saveCart();
        render();
      });
    }

    if (form && note) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!state.user || !state.token) {
          note.textContent = "يجب تسجيل الدخول لإتمام الطلب.";
          const loginBtn = $("#loginBtn");
          if (loginBtn) loginBtn.click();
          return;
        }

        if (!state.cart.length) return (note.textContent = "سلتك فارغة. لا يمكن إنشاء طلب.");

        const payment = (form.querySelector("input[name=payment]:checked") || {}).value || "cod";
        note.textContent = "جارٍ إرسال الطلب...";

        // Capture details for Invoice before clearing cart
        const invoiceDetails = {
          orderId: "REQ-" + Math.floor(Math.random() * 10000), // Verification fallback
          date: new Date().toLocaleDateString("en-GB"),
          customerName: $("#fullName")?.value || state.user.name,
          customerPhone: $("#phone")?.value || state.user.phone,
          address: $("#location")?.value || "",
          items: [...state.cart],
          subtotal: cartTotal(),
          delivery: 500,
          total: cartTotal() + 500
        };

        try {
          const itemsPayload = state.cart.map(i => ({
            productId: i.id.includes("-") ? undefined : i.id,
            name: i.name,
            price: i.price,
            qty: i.qty,
            marketId: i.marketId
          }));

          const res = await apiPost("/orders", {
            items: itemsPayload,
            paymentMethod: payment
          });

          if (res && res.item && res.item._id) {
            invoiceDetails.orderId = "#" + String(res.item._id).slice(-4).toUpperCase();
          }

          state.cart = [];
          saveCart();

          // Show Invoice
          const checkoutMain = $("#checkoutMain");
          const invoiceView = $("#invoiceView");

          if (checkoutMain) checkoutMain.hidden = true;
          if (invoiceView) {
            invoiceView.hidden = false;

            // Populate Invoice
            $("#invOrderId").textContent = invoiceDetails.orderId;
            $("#invDate").textContent = invoiceDetails.date;
            $("#invCustomerName").textContent = invoiceDetails.customerName;
            $("#invCustomerPhone").textContent = invoiceDetails.customerPhone;
            $("#invCustomerAddr").textContent = invoiceDetails.address;

            $("#invItems").innerHTML = invoiceDetails.items.map(i => `
              <tr>
                <td>${i.name}</td>
                <td>${i.qty}</td>
                <td>${formatYER(i.price)}</td>
                <td>${formatYER(i.price * i.qty)}</td>
              </tr>
            `).join("");

            $("#invSubtotal").textContent = formatYER(invoiceDetails.subtotal);
            $("#invDelivery").textContent = formatYER(invoiceDetails.delivery);
            $("#invTotal").textContent = formatYER(invoiceDetails.total);

            // Print Handler
            const printBtn = $("#printBtn");
            if (printBtn) {
              printBtn.onclick = () => window.print();
            }
          }

        } catch (err) {
          console.error(err);
          note.textContent = err.message || "فشل إرسال الطلب";
        }
      });
    }

    render();
  }

  function mountAdmin() {
    const role = state.role;
    const dashRole = $("#dashRole");
    if (dashRole) dashRole.textContent = roleLabel(role);

    const dashMeta = $("#dashMeta");
    if (dashMeta) {
      const now = new Date();
      dashMeta.textContent = `آخر تحديث: ${now.toLocaleString("ar-YE")} `;
    }

    // Role Security Check
    if (role !== "admin" && role !== "subadmin" && role !== "courier") {
      window.location.href = "index.html";
      return;
    }

    // Tabs
    const links = $$(".dash__link");
    links.forEach((b) =>
      b.addEventListener("click", () => {
        links.forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        const id = b.dataset.tab;
        $$(".tab").forEach((t) => t.classList.toggle("is-active", t.id === `tab-${id}`));
      })
    );

    // Role visibility: courier only sees courier tab + overview
    // Admin can now see courier tab too
    if (role === "courier") {
      links.forEach((l) => {
        const tab = l.dataset.tab;
        // Strict: only "courier" tab allowed. Hide Overview.
        const allowed = tab === "courier";
        l.style.display = allowed ? "block" : "none";
      });

      // ensure active tab is allowed
      const active = links.find((l) => l.classList.contains("is-active"));
      const activeTab = active?.dataset?.tab;

      // If current active tab is NOT courier (e.g. it was overview by default in HTML), switch to courier
      if (activeTab !== "courier") {
        links.forEach((x) => x.classList.toggle("is-active", x.dataset.tab === "courier"));
        $$(".tab").forEach((t) => t.classList.toggle("is-active", t.id === "tab-courier"));
      }
    } else if (role === "admin" || role === "subadmin") {
      // Admin sees all, no hiding needed.
      // If they click courier tab, logic in refreshCourierOrders handles it?
      // We need to make sure refreshCourierOrders fetches "all active" if admin.
    }

    // subadmin cannot add subadmins/couriers UI (just for now)
    if (role === "subadmin") {
      const subadminForm = $("#subadminForm");
      if (subadminForm) {
        subadminForm.querySelectorAll("input,button").forEach((el) => (el.disabled = true));
      }
      const courierForm = $("#courierForm");
      if (courierForm) {
        courierForm.querySelectorAll("input,button").forEach((el) => (el.disabled = true));
      }
    }

    // Tables
    const usersTable = $("#usersTable");

    function renderUsersTable(items) {
      if (!usersTable) return;
      const rows = Array.isArray(items) ? items : [];
      if (!rows.length) {
        usersTable.innerHTML = `<div class="form__note">لا توجد نتائج.</div>`;
        return;
      }

      usersTable.innerHTML = [
        `<div class="tr th"><div>اسم</div><div>هاتف</div><div>حالة</div><div>الدور</div></div>`,
        ...rows.map(u => {
          const roleMap = { admin: "أدمن", subadmin: "أدمن فرعي", courier: "موصل", user: "مستخدم" };
          return `
            <div class="tr">
              <div>${u.name}</div>
              <div>${u.phone}</div>
              <div><span class="pill pill--done">نشط</span></div>
              <div>${roleMap[u.role] || u.role}</div>
            </div>`;
        })
      ].join("");
    }

    let availableCouriers = [];

    function refreshUsers() {
      if (!usersTable) return;
      usersTable.innerHTML = `<div class="form__note">جارٍ التحميل...</div>`;
      apiGet("/users")
        .then(r => {
          const items = r.items || [];
          availableCouriers = items.filter(u => u.role === "courier");
          renderUsersTable(items);
          // Refresh orders to ensure courier dropdowns are populated
          if (role === "admin" || role === "subadmin") refreshOrders();
        })
        .catch(err => {
          console.error(err);
          usersTable.innerHTML = `<div class="form__note">فشل تحميل المستخدمين</div>`;
        });
    }

    const ordersTable = $("#ordersTable");
    const overviewTable = $("#overviewTable");
    const statOrders = $("#statOrders");

    function renderOrdersTable(items, targetTable = ordersTable) {
      if (!targetTable) return;
      const rows = Array.isArray(items) ? items : [];
      if (!rows.length) {
        targetTable.innerHTML = `<div class="form__note">لا توجد طلبات.</div>`;
        return;
      }

      const isMainTable = targetTable === ordersTable;
      const headers = `<div class="tr th"><div>رقم</div><div>المجموع</div><div>الحالة</div><div>طريقة الدفع</div><div>التاريخ</div>${isMainTable ? "<div>إسناد لموصل</div>" : ""}</div>`;

      targetTable.innerHTML = [
        headers,
        ...rows.map(o => {
          const date = new Date(o.createdAt).toLocaleDateString("ar-YE");
          const last4 = String(o._id).slice(-4);
          const stMap = { new: "جديد", preparing: "تجهيز", assigned: "مسند", out_for_delivery: "بالطريق", delivered: "تم التسليم", canceled: "ملغي" };
          const stCls = { new: "pill--new", canceled: "pill--danger", delivered: "pill--done" };

          let assignUi = "";
          if (isMainTable) {
            // Show assignment UI if status is new or preparing
            if (o.status === "new" || o.status === "preparing") {
              const options = availableCouriers.map(c => `<option value="${c._id}">${c.name}</option>`).join("");
              assignUi = `
                <div class="assign-action">
                  <select class="assign-select" id="courier-${o._id}">
                    <option value="">اختر موصل</option>
                    ${options}
                  </select>
                  <button class="btn btn--sm btn--primary" data-assign-order="${o._id}">إسناد</button>
                </div>
              `;
            } else if (o.status === "assigned" || o.status === "out_for_delivery") {
              const courierName = availableCouriers.find(c => c._id === o.courierId)?.name || "موصل";
              assignUi = `<span class="pill pill--progress">${courierName}</span>`;
            }
          }

          return `
              <div class="tr">
              <div>#${last4}</div>
              <div>${formatYER(o.total)}</div>
              <div><span class="pill ${stCls[o.status] || "pill--progress"}">${stMap[o.status] || o.status}</span></div>
              <div>${o.paymentMethod}</div>
              <div>${date}</div>
              ${isMainTable ? `<div>${assignUi}</div>` : ""}
            </div>`;
        })
      ].join("");
    }

    function refreshOrders() {
      apiGet("/orders")
        .then(r => {
          const items = r.items || [];
          if (ordersTable) renderOrdersTable(items);
          if (overviewTable) renderOrdersTable(items.slice(0, 5), overviewTable);
          if (statOrders) statOrders.textContent = String(items.length);
        })
        .catch(err => {
          console.error(err);
          if (ordersTable) ordersTable.innerHTML = `<div class="form__note">فشل التحميل</div>`;
        });
    }

    // Event Delegation for Assignment
    if (ordersTable) {
      ordersTable.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-assign-order]");
        if (!btn) return;

        const orderId = btn.dataset.assignOrder;
        const select = document.getElementById(`courier-${orderId}`);
        const courierId = select?.value;

        if (!courierId) return alert("الرجاء اختيار موصل أولاً");

        try {
          btn.disabled = true;
          btn.textContent = "...";
          await apiRequest(`/orders/${orderId}/assign`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ courierId })
          });
          refreshOrders();
          refreshStats();
        } catch (err) {
          alert(err.message || "فشل الإسناد");
          btn.disabled = false;
          btn.textContent = "إسناد";
        }
      });
    }

    // Initial load - Admin Only
    if (role === "admin" || role === "subadmin") {
      refreshOrders();
    }

    const courierOrdersTable = $("#courierOrdersTable");

    function renderCourierOrdersTable(items) {
      if (!courierOrdersTable) return;
      const rows = Array.isArray(items) ? items : [];
      if (!rows.length) {
        courierOrdersTable.innerHTML = `<div class="empty-state">
            <span class="icon" data-icon="box-open"></span>
            <p>لا توجد طلبات مسندة حاليًا.</p>
        </div>`;
        return;
      }

      courierOrdersTable.innerHTML = [
        `<div class="tr th"><div>رقم</div><div>الموقع</div><div>الحالة</div><div>الإجمالي</div><div>إجراءات</div></div>`,
        ...rows.map(o => {
          const last4 = String(o._id).slice(-4);
          const stMap = { assigned: "مسند إليك", out_for_delivery: "جاري التوصيل", delivered: "تم التسليم" };
          const st = stMap[o.status] || o.status;

          let actionBtn = "";
          if (o.status === "assigned") {
            actionBtn = `<button class="btn btn--primary btn--sm" data-action="pickup" data-id="${o._id}">استلام الطلب</button>`;
          } else if (o.status === "out_for_delivery") {
            actionBtn = `<button class="btn btn--primary btn--sm" data-action="deliver" data-id="${o._id}">تم التسليم</button>`;
          } else if (o.status === "delivered") {
            actionBtn = `<span class="pill pill--done">مكتمل</span>`;
          }

          return `
            <div class="tr">
              <div>#${last4}</div>
              <div style="font-size:0.9em">${o.deliveryAddress || "غير محدد"}</div>
              <div><span class="pill pill--progress">${st}</span></div>
              <div>${formatYER(o.total)}</div>
              <div class="actions-cell">
                ${actionBtn}
                <button class="btn btn--ghost btn--sm" data-action="view" data-id="${o._id}">تفاصيل</button>
              </div>
            </div>
          `;
        })
      ].join("");
    }

    function refreshCourierOrders() {
      if (!courierOrdersTable) return;
      courierOrdersTable.innerHTML = `<div class="form__note">جارٍ التحميل...</div>`;

      // If admin, maybe we want to see ALL active delivery orders or just "my" orders?
      // Request says: "admin should be able to see the connector's control panel".
      // We will try fetching /orders first. If we want admin to supervise, 
      // maybe we reuse the /orders/courier/me endpoint but backend needs to handle admin role there?
      // OR we fetch generic orders filtered by active status.
      // Let's assume for now admin wants to see what *they* would deliver if they were a courier OR all couriers.
      // Given "connector's control panel", it suggests global view.
      // Let's use the standard orders endpoint but filtered for the view or just the specialized endpoint?
      // Let's modify the backend call conditionally.

      const endpoint = (state.role === "admin" || state.role === "subadmin")
        ? "/orders?status=assigned,out_for_delivery" // Fetch active orders generally?
        : "/orders/courier/me";

      /* 
         NOTE: The standard /orders endpoint for admin returns all orders. 
         We might need client side filtering or backend support for comma separated status.
         Let's try standard fetch and filter client side for Admin to mimic "Courier Panel".
      */

      if (state.role === "admin" || state.role === "subadmin") {
        apiGet("/orders")
          .then(r => {
            // Filter for "delivery view"
            const relevant = (r.items || []).filter(o => o.status === 'assigned' || o.status === 'out_for_delivery');
            renderCourierOrdersTable(relevant);
          })
          .catch(err => {
            console.error(err);
            courierOrdersTable.innerHTML = `<div class="empty-state">
              <span class="icon" data-icon="box-open"></span>
              <p>فشل تحميل الطلبات</p>
              <button class="btn btn--sm btn--primary" onclick="refreshCourierOrders()">إعادة المحاولة</button>
            </div>`;
          });
      } else {
        apiGet("/orders/courier/me")
          .then(r => renderCourierOrdersTable(r.items))
          .catch(err => {
            console.error(err);
            courierOrdersTable.innerHTML = `<div class="empty-state">
              <span class="icon" data-icon="box-open"></span>
              <p>فشل تحميل الطلبات</p>
              <button class="btn btn--sm btn--primary" onclick="refreshCourierOrders()">إعادة المحاولة</button>
            </div>`;
          });
      }
    }

    if (courierOrdersTable) {
      // Actions
      courierOrdersTable.addEventListener("click", async (e) => {
        const btn = e.target.closest("button[data-action]");
        if (!btn) return;
        const action = btn.dataset.action;
        const id = btn.dataset.id;

        if (action === "view") {
          // Find the order object from the loaded list? 
          // Better to fetch or store them. For now we will refetch or store in a variable.
          // To keep it simple, we can fetch single order or find in list if we stored it.
          // Let's attach data to the row or just use the API. 
          // Since we don't have global store easily here, let's just find it from DOM or re-fetch.
          // Optimisation: Store items in memory.
          viewInvoice(id);
          return;
        }

        const nextStatus = action === "pickup" ? "out_for_delivery" : "delivered";
        const confirmMsg = action === "pickup" ? "هل استلمت الطلب من المتجر؟" : "هل تم تسليم الطلب للعميل؟";

        if (!confirm(confirmMsg)) return;

        try {
          btn.disabled = true;
          const originalText = btn.textContent;
          btn.textContent = action === "pickup" ? "جاري الاستلام..." : "جاري التسليم...";

          await apiRequest(`/orders/${id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: nextStatus }) });
          refreshCourierOrders();
          refreshStats();
        } catch (err) {
          alert(err.message || "فشل التحديث");
          btn.disabled = false;
          btn.textContent = action === "pickup" ? "استلام الطلب" : "تم التسليم";
        }
      });

      // Initial Load
      refreshCourierOrders();
    }

    // Invoice View Logic
    const invoiceOverlay = $("#invoiceOverlay");
    const invoiceClose = $("#invoiceClose");
    const invoiceCloseBtn = $("#invoiceCloseBtn");

    function closeInvoice() {
      if (invoiceOverlay) invoiceOverlay.hidden = true;
    }

    if (invoiceOverlay) {
      if (invoiceClose) invoiceClose.addEventListener("click", closeInvoice);
      if (invoiceCloseBtn) invoiceCloseBtn.addEventListener("click", closeInvoice);
    }

    async function viewInvoice(orderId) {
      if (!invoiceOverlay) return;
      // Fetch fresh order details
      /* 
       * Since we don't have a direct 'get order by id' public endpoint used commonly,
       * we can rely on the list we fetched. But simpler to just rely on the list we have.
       * We will add a global variable for courier orders to find it.
       */
      // Hack: re-fetch list is expensive just for one item. 
      // Let's assign the data to the button or use a closure variable.
      // We'll modify `renderCourierOrdersTable` to store items in `courierOrders` variable.
    }

    let courierOrdersCache = [];

    // Redefine to capture cache
    const originalRender = renderCourierOrdersTable;
    renderCourierOrdersTable = (items) => {
      courierOrdersCache = items || [];
      originalRender(items);
    };

    // Quick fix for viewInvoice using the cache
    viewInvoice = (id) => {
      const order = courierOrdersCache.find(x => x._id === id);
      if (!order) return;

      $("#invOrderId").textContent = "#" + String(order._id).slice(-4).toUpperCase();
      $("#invDate").textContent = new Date(order.createdAt).toLocaleDateString("ar-YE");
      $("#invCustomerName").textContent = order.userId ? order.userId.name : (order.customerName || "عميل");
      $("#invCustomerAddr").textContent = order.deliveryAddress || "غير محدد";
      $("#invCustomerPhone").textContent = order.userId ? order.userId.phone : "-";

      $("#invItems").innerHTML = `
        <thead>
          <tr>
            <th>المنتج</th>
            <th>المتجر</th>
            <th>الكمية</th>
            <th>السعر</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          ${(order.items || []).map(i => {
        const market = supermarkets.find(m => m.id === i.marketId);
        return `
            <tr>
              <td>${i.name}</td>
              <td>${market ? market.name : (i.marketId || "—")}</td>
              <td>${i.qty}</td>
              <td>${formatYER(i.price)}</td>
              <td>${formatYER(i.price * i.qty)}</td>
            </tr>
          `;
      }).join("")}
        </tbody>
      `;

      $("#invSubtotal").textContent = formatYER(order.subtotal);
      $("#invDelivery").textContent = formatYER(order.deliveryFee);
      $("#invTotal").textContent = formatYER(order.total);

      const printBtn = $("#printBtn");
      if (printBtn) printBtn.onclick = () => window.print();

      invoiceOverlay.hidden = false;
    };

    const rolesTable = $("#rolesTable");
    if (rolesTable) {
      rolesTable.innerHTML = `
            <div class="tr th"><div>الدور</div><div>يمكنه</div><div>قيود</div><div></div><div></div></div>
        <div class="tr"><div>أدمن رئيسي</div><div>إدارة النظام كامل</div><div>لا يوجد</div><div></div><div></div></div>
        <div class="tr"><div>أدمن فرعي</div><div>إدارة منتجات/طلبات</div><div>لا يضيف أدمن/موصل</div><div></div><div></div></div>
        <div class="tr"><div>موصل</div><div>يرى طلباته فقط</div><div>بدون إدارة عامة</div><div></div><div></div></div>
      `;
    }

    const pMarket = $("#pMarket");
    if (pMarket) {
      pMarket.innerHTML = supermarkets.map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
    }

    const pCategory = $("#pCategory");
    if (pCategory) {
      pCategory.innerHTML = categories
        .filter((c) => c !== "الكل")
        .map((c) => `<option value="${c}">${c}</option>`)
        .join("");
    }

    const productsTable = $("#productsTable");
    const statProducts = $("#statProducts");

    function renderProductsTable(items) {
      if (!productsTable) return;

      const rows = Array.isArray(items) ? items : [];
      if (!rows.length) {
        productsTable.innerHTML = `<div class="form__note">لا توجد منتجات بعد.</div>`;
        if (statProducts) statProducts.textContent = "0";
        return;
      }

      productsTable.innerHTML = [
        `<div class="tr th"><div>المنتج</div><div>السوبر ماركت</div><div>التصنيف</div><div>السعر</div><div>المخزون</div><div>عرض</div><div>التوصيل</div><div>صورة</div></div>`,
        ...rows.map((p) => {
          const market = supermarkets.find((m) => m.id === p.marketId);
          const img = p.imageUrl ? `<img src="${resolveImageUrl(p.imageUrl)}" alt="${p.name}" style="width:44px;height:44px;object-fit:cover;border-radius:10px;border:1px solid var(--border)" loading="lazy" />` : "—";
          const deal = p.isDeal ? "نعم" : "لا";
          const stock = Number.isFinite(Number(p.stock)) ? Number(p.stock) : 0;
          return `<div class="tr"><div>${p.name}</div><div>${market ? market.name : p.marketId || "—"}</div><div>${p.category || "—"}</div><div>${formatYER(p.price)}</div><div>${stock}</div><div>${deal}</div><div>${p.deliveryMin || 35} د</div><div>${img}</div></div>`;
        }),
      ].join("");

      if (statProducts) statProducts.textContent = String(rows.length);
    }

    function refreshProducts() {
      if (!productsTable) return;
      productsTable.innerHTML = `<div class="form__note">جارٍ تحميل المنتجات...</div>`;
      console.log("Loading products from API...");
      apiGet("/products")
        .then((r) => {
          console.log("Products response:", r);
          const items = Array.isArray(r.items) ? r.items : [];
          console.log("Products array:", items);
          renderProductsTable(items);
        })
        .catch((err) => {
          console.error("Failed to load products:", err);
          productsTable.innerHTML = `<div class="form__note">تعذر تحميل المنتجات. تأكد من تشغيل الباك اند.</div>`;
        });
    }

    const productForm = $("#productForm");
    const productNote = $("#productNote");
    if (productForm && productNote) {
      productForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!state.token) {
          productNote.textContent = "سجّل الدخول كأدمن أولًا.";
          return;
        }

        const name = String($("#pName")?.value || "").trim();
        const marketId = String($("#pMarket")?.value || "").trim();
        const category = String($("#pCategory")?.value || "").trim();
        const price = Number(String($("#pPrice")?.value || "").trim());
        const stock = Number(String($("#pStock")?.value || "").trim());
        const deliveryMin = Number(String($("#pDeliveryMin")?.value || "").trim());
        const isDeal = String($("#pIsDeal")?.value || "false") === "true";
        const imageFile = $("#pImageFile")?.files?.[0];

        if (!name) return (productNote.textContent = "أدخل اسم المنتج");
        if (!marketId) return (productNote.textContent = "اختر السوبر ماركت");
        if (!category) return (productNote.textContent = "اختر التصنيف");
        if (!Number.isFinite(price) || price < 0) return (productNote.textContent = "السعر غير صحيح");
        if (!Number.isFinite(stock) || stock < 0) return (productNote.textContent = "المخزون غير صحيح");
        if (!Number.isFinite(deliveryMin) || deliveryMin <= 0) return (productNote.textContent = "مدة التوصيل غير صحيحة");

        productNote.textContent = "جارٍ الرفع...";

        try {
          let imageUrl = "";
          if (imageFile) {
            const formData = new FormData();
            formData.append("image", imageFile);
            const uploadRes = await fetch(`${API_BASE}/products/upload`, {
              method: "POST",
              headers: { Authorization: `Bearer ${state.token}` },
              body: formData,
            });
            if (!uploadRes.ok) {
              const err = await uploadRes.json();
              throw new Error(err.error || "فشل رفع الصورة");
            }
            const uploadData = await uploadRes.json();
            imageUrl = uploadData.imageUrl || "";
          }

          await apiPost("/products", { name, marketId, category, price, stock, imageUrl, isDeal, deliveryMin });

          productNote.textContent = "تم الحفظ";
          productForm.reset();
          const dm = $("#pDeliveryMin");
          if (dm) dm.value = "35";
          const deal = $("#pIsDeal");
          if (deal) deal.value = "false";
          refreshProducts();
          refreshStats();
        } catch (err) {
          productNote.textContent = err.message || "فشل حفظ المنتج";
        }
      });
    }

    refreshProducts();

    const subadminForm = $("#subadminForm");
    const subadminNote = $("#subadminNote");
    if (subadminForm && subadminNote) {
      subadminForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = $("#saName")?.value;
        const phone = $("#saPhone")?.value;
        if (!name || !phone) return (subadminNote.textContent = "يرجى ملء البيانات");

        subadminNote.textContent = "...";
        apiPost("/users", { name, phone, role: "subadmin", password: "password123" })
          .then(() => {
            subadminNote.textContent = "تمت إضافة الأدمن الفرعي بنجاح";
            subadminForm.reset();
            refreshUsers();
            refreshStats(); // Update stats
          })
          .catch(err => subadminNote.textContent = err.message || "فشل الإضافة");
      });
    }

    const courierForm = $("#courierForm");
    const courierNote = $("#courierNote");
    if (courierForm && courierNote) {
      courierForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = $("#coName")?.value;
        const phone = $("#coPhone")?.value;
        const password = $("#coPassword")?.value || "password123";

        if (!name || !phone) return (courierNote.textContent = "يرجى ملء البيانات");

        courierNote.textContent = "...";
        apiPost("/users", { name, phone, role: "courier", password: password })
          .then(() => {
            courierNote.textContent = "تمت إضافة الموصل بنجاح";
            courierForm.reset();
            refreshUsers();
            refreshStats(); // Update stats
          })
          .catch(err => courierNote.textContent = err.message || "فشل الإضافة");
      });
    }

    function refreshStats() {
      apiGet("/users/stats")
        .then(r => {
          if (r.ok && r.stats) {
            const s = r.stats;
            if ($("#statUsers")) $("#statUsers").textContent = s.users;
            if ($("#statProducts")) $("#statProducts").textContent = s.products;
            if ($("#statCouriers")) $("#statCouriers").textContent = s.couriers;
            if ($("#statOrders")) $("#statOrders").textContent = s.orders;
          }
        })
        .catch(console.error);
    }

    // Initial load - Admin Only
    if (role === "admin" || role === "subadmin") {
      refreshUsers();
      refreshStats();
    }

    const logout = $("#dashLogout");
    if (logout) {
      logout.addEventListener("click", () => {
        setUser(null);
        setToken("");
        setRole("guest", "");
        toast("تم تسجيل الخروج");
        window.location.href = "index.html";
      });
    }
  }

  function mountCommon() {
    // ensurePrimaryAdmin(); // Removed client-side seeding, backend handles this.

    // Cart badge
    syncCartCount();

    const y = $("#year");
    if (y) y.textContent = String(new Date().getFullYear());

    syncCartCount();

    // Reveal animation
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("is-in");
        });
      },
      { threshold: 0.12 }
    );
    $$(".reveal").forEach((el) => obs.observe(el));

    // Nav toggle
    const toggle = $("#menuToggle");
    const nav = $("#navLinks");
    if (toggle && nav) {
      toggle.addEventListener("click", () => nav.classList.toggle("is-open"));
      document.addEventListener("click", (e) => {
        if (!nav.classList.contains("is-open")) return;
        const inside = e.target.closest("#navLinks") || e.target.closest("#menuToggle");
        if (!inside) nav.classList.remove("is-open");
      });
    }

    // Login modal
    const loginBtn = $("#loginBtn");
    const userChip = $("#userChip");
    const userChipText = $("#userChipText");
    const topLogout = $("#topLogout");
    const modal = $("#loginModal");
    const submit = $("#loginSubmit");
    const signupSubmit = $("#signupSubmit");
    const logoutBtn = $("#logoutBtn");
    const note = $("#loginNote");
    const tabLogin = $("#tabLogin");
    const tabSignup = $("#tabSignup");
    const authLogin = $("#authLogin");
    const authSignup = $("#authSignup");
    const loginPhone = $("#loginPhone");
    const loginPassword = $("#loginPassword");
    const signupName = $("#signupName");
    const signupPhone = $("#signupPhone");
    const signupLocation = $("#signupLocation");
    const signupPassword = $("#signupPassword");

    function open() {
      if (!modal) return;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
    }
    function close() {
      if (!modal) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    }

    if (loginBtn && modal) {
      loginBtn.addEventListener("click", () => {
        open();
        clearAuthForms();
        updateModalState();
      });
      userChip.addEventListener("click", () => {
        open();
        // Don't clear forms here necessarily as we are in "account" view, 
        // but if we logout we might want to.
        // Actually, better to clear forms anyway so if they logout it's clean.
        clearAuthForms();
        updateModalState();
      });
      modal.addEventListener("click", (e) => {
        if (e.target.matches("[data-close='true']") || e.target.closest("[data-close='true']")) close();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) close();
      });
    }

    // Cart Drawer Events
    const drawer = $("#cartDrawer");
    if (drawer) {
      drawer.addEventListener("click", (e) => {
        if (e.target.matches("[data-close='true']") || e.target.closest("[data-close='true']")) closeCartDrawer();

        // Remove item from drawer
        const rmBtn = e.target.closest("[data-remove-cart]");
        if (rmBtn) {
          const id = rmBtn.dataset.removeCart;
          removeFromCart(id);
          renderCartDrawer();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) closeCartDrawer();
      });
    }

    if (topLogout) {
      topLogout.addEventListener("click", () => {
        setUser(null);
        setToken("");
        setRole("guest", "");
        toast("تم تسجيل الخروج");
      });
    }

    function showAuthTab(which) {
      if (!tabLogin || !tabSignup || !authLogin || !authSignup) return;
      const isLogin = which === "login";
      tabLogin.classList.toggle("is-active", isLogin);
      tabSignup.classList.toggle("is-active", !isLogin);
      tabLogin.setAttribute("aria-selected", isLogin ? "true" : "false");
      tabSignup.setAttribute("aria-selected", !isLogin ? "true" : "false");
      authLogin.hidden = !isLogin;
      authSignup.hidden = isLogin;
      if (note) note.textContent = "";

      const modalTitle = $(".modal__title", modal);
      if (modalTitle) modalTitle.textContent = isLogin ? "تسجيل الدخول" : "إنشاء حساب جديد";
    }

    if (tabLogin && tabSignup) {
      tabLogin.addEventListener("click", () => showAuthTab("login"));
      tabSignup.addEventListener("click", () => showAuthTab("signup"));
    }

    // Enforce digits only
    function enforceDigits(el) {
      if (!el) return;
      el.addEventListener("input", () => {
        el.value = el.value.replace(/\D/g, "").slice(0, 9);
      });
    }
    enforceDigits(loginPhone);
    enforceDigits(signupPhone);

    if (submit && note) {
      submit.addEventListener("click", () => {
        const phone = normalizePhone(loginPhone?.value);
        const password = normalizePassword(loginPassword?.value);

        if (!phone) return (note.textContent = "أدخل رقم الهاتف");
        if (!password) return (note.textContent = "أدخل كلمة السر");

        note.textContent = "...";
        apiPost("/auth/login", { phone, password })
          .then((r) => {
            setToken(r.token);
            setUser(r.user);
            setRole(r.user.role || "user", r.user.name);
            note.textContent = "تم تسجيل الدخول بنجاح";
            if (logoutBtn) logoutBtn.hidden = false;

            if (loginPhone) loginPhone.value = "";
            if (loginPassword) loginPassword.value = "";

            // Close modal on success
            if (typeof close === "function") close();
          })
          .catch((err) => {
            note.textContent = err.message || "فشل تسجيل الدخول";
          });
      });
    }

    if (signupSubmit && note) {
      signupSubmit.addEventListener("click", () => {
        const name = (signupName?.value || "").trim();
        let phoneRaw = (signupPhone?.value || "").trim();
        // Remove spaces and +
        let phoneDigits = phoneRaw.replace(/\D/g, "");

        // Determine logic: 9 digits -> add 967. 
        if (phoneDigits.length === 9) {
          phoneDigits = "967" + phoneDigits;
        } else if (phoneDigits.length === 12 && phoneDigits.startsWith("967")) {
          // clean
        } else {
          // Invalid length logic or handle 077 case (size 10)
          if (phoneDigits.length === 10 && phoneDigits.startsWith("0")) {
            phoneDigits = "967" + phoneDigits.substring(1);
          }
        }

        // Final format for backend/storage: 96777xxxxxxx (12 digits)
        // Check requirement
        if (!name) return (note.textContent = "أدخل الاسم");
        if (phoneDigits.length < 12) return (note.textContent = "رقم الهاتف يجب أن يكون 9 أرقام (مثـل: 77xxxxxxx)");

        const phone = "+" + phoneDigits; // +96777xxxxxxx

        const location = (signupLocation?.value || "").trim();
        const password = normalizePassword(signupPassword?.value);
        if (!location) return (note.textContent = "أدخل الموقع");
        if (!password) return (note.textContent = "أدخل كلمة السر");
        if (!passwordHasLettersAndNumbers(password)) return (note.textContent = "كلمة السر يجب أن تحتوي على حرف واحد ورقم واحد على الأقل");

        note.textContent = "...";
        apiPost("/auth/register", { name, phone, location, password })
          .then(() => {
            note.textContent = "تم إنشاء الحساب بنجاح. سجل الدخول الآن";
            showAuthTab("login");
            if (loginPhone) loginPhone.value = phone;

            if (signupName) signupName.value = "";
            if (signupPhone) signupPhone.value = "";
            if (signupLocation) signupLocation.value = "";
            if (signupPassword) signupPassword.value = "";
          })
          .catch((err) => {
            note.textContent = err.message || "فشل إنشاء الحساب";
          });
      });
    }

    if (logoutBtn && note) {
      logoutBtn.addEventListener("click", () => {
        setUser(null);
        setToken("");
        setRole("guest", "");
        note.textContent = "تم تسجيل الخروج";
        note.textContent = "تم تسجيل الخروج";
        // Update UI immediately
        logoutBtn.hidden = true;
        clearAuthForms();
        updateModalState();

        // Close modal after short delay
        setTimeout(() => {
          if (typeof close === "function") close();
        }, 1000);

        if (loginBtn) loginBtn.hidden = false;
        if (userChip) userChip.hidden = true;
        if (topLogout) topLogout.hidden = true;
      });
    }

    // Apply stored role to UI
    if (state.user?.role) setRole(state.user.role, state.user.name || state.name);
    else setRole(state.role, state.name);

    if (logoutBtn) logoutBtn.hidden = !state.user;

    if (loginBtn) loginBtn.hidden = !!state.user;
    if (userChip) userChip.hidden = !state.user;
    if (topLogout) topLogout.hidden = !state.user;
    if (userChipText) userChipText.textContent = state.user?.name || state.name || "";
  }

  function clearAuthForms() {
    const loginPhone = $("#loginPhone");
    const loginPassword = $("#loginPassword");
    const signupName = $("#signupName");
    const signupPhone = $("#signupPhone");
    const signupLocation = $("#signupLocation");
    const signupPassword = $("#signupPassword");
    const note = $("#loginNote");

    if (loginPhone) loginPhone.value = "";
    if (loginPassword) loginPassword.value = "";
    if (signupName) signupName.value = "";
    if (signupPhone) signupPhone.value = "";
    if (signupLocation) signupLocation.value = "";
    if (signupPassword) signupPassword.value = "";
    if (note) note.textContent = "";

    // Reset autocomplete attributes to prevent browser filling if desired, 
    // though manually clearing value usually works.
  }

  function updateModalState() {
    const modalTitle = $(".modal__title", $("#loginModal"));
    const authTabs = $(".auth-tabs", $("#loginModal"));
    const authLogin = $("#authLogin");
    const authSignup = $("#authSignup");
    const logoutBtn = $("#logoutBtn");

    if (state.user) {
      // Logged in: Show Logout, Hide Forms
      if (modalTitle) modalTitle.textContent = "الحساب";
      if (authTabs) authTabs.hidden = true;
      if (authLogin) authLogin.hidden = true;
      if (authSignup) authSignup.hidden = true;
      if (logoutBtn) logoutBtn.hidden = false;
    } else {
      // Guest: Show Login, Hide Logout
      if (modalTitle) modalTitle.textContent = "تسجيل الدخول";
      if (authTabs) authTabs.hidden = false;
      if (authLogin) authLogin.hidden = false;
      // authSignup remains hidden until tab switch
      if (logoutBtn) logoutBtn.hidden = true;
      // Ensure correct tab is active (reset to login)
      const tabLogin = $("#tabLogin");
      if (tabLogin) tabLogin.click();
    }
  }

  function toast(msg) {
    let wrap = document.getElementById("toastWrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "toastWrap";
      wrap.style.position = "fixed";
      wrap.style.insetInline = "16px";
      wrap.style.bottom = "16px";
      wrap.style.display = "grid";
      wrap.style.gap = "10px";
      wrap.style.zIndex = "100";
      document.body.appendChild(wrap);
    }

    const t = document.createElement("div");
    t.textContent = msg;
    t.style.padding = "12px 14px";
    t.style.borderRadius = "16px";
    t.style.border = "1px solid rgba(255,255,255,.12)";
    t.style.background = "rgba(7,10,18,.80)";
    t.style.boxShadow = "0 18px 50px rgba(0,0,0,.45)";
    t.style.backdropFilter = "blur(10px)";
    t.style.color = "rgba(238,243,255,.95)";
    t.style.transform = "translateY(8px)";
    t.style.opacity = "0";
    t.style.transition = "opacity .2s ease, transform .2s ease";

    wrap.appendChild(t);
    requestAnimationFrame(() => {
      t.style.opacity = "1";
      t.style.transform = "translateY(0)";
    });

    setTimeout(() => {
      t.style.opacity = "0";
      t.style.transform = "translateY(6px)";
      setTimeout(() => t.remove(), 240);
    }, 2200);
  }

  // Boot
  document.addEventListener("DOMContentLoaded", () => {
    mountCommon();

    const page = document.body?.dataset?.page;
    if (page === "shop") mountHome();
    if (page === "checkout") mountCheckout();
    if (page === "admin") mountAdmin();
  });
})();
