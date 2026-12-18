/**
 * ROYAL CAR ACCESSORIES — Store State, API Hydration, Money Maths, Auth & Checkout
 * Backed by the Express + Prisma + PostgreSQL API via `window.ROYAL_API`.
 */

(function () {
  "use strict";

  const API = window.ROYAL_API;

  const KEYS = {
    CART: "hunterz_cart_v1",
    CHECKOUT: "hunterz_checkout_v1",
    ADDRESSES: "hunterz_addresses_v1",
    RECENT_ORDERS: "hunterz_recent_orders_v1"
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore quota errors cleanly
    }
  }

  // ---- Money formatting (whole paise internally) ----
  function formatINR(paise) {
    const safe = Math.round(Number(paise) || 0);
    const sign = safe < 0 ? "-" : "";
    const abs = Math.abs(safe);
    const rupees = abs / 100;
    const isWhole = abs % 100 === 0;
    const formatted = rupees.toLocaleString("en-IN", {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: 2
    });
    return sign + "₹" + formatted;
  }

  function discountPercent(mrpPaise, pricePaise) {
    if (!mrpPaise || mrpPaise <= pricePaise) return 0;
    return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
  }

  // ---- Product Catalog Hydration ----
  let productsLoaded = false;
  let productsError = "";
  let productsPromise = null;

  function resolveProductImage(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:") || trimmed.startsWith("assets/")) {
      return trimmed;
    }
    const legacyMap = window.HUNTERZ_LEGACY_IMAGE_MAP || {};
    if (legacyMap[trimmed]) return legacyMap[trimmed];
    return trimmed.replace(/^\/+/, "");
  }

  function normalizeProduct(dto) {
    if (!dto) return null;
    const rawImages = Array.isArray(dto.images) ? dto.images : [];
    const resolvedImages = rawImages.map(resolveProductImage).filter(Boolean);
    const category = dto.category || "Accessories";
    const pricePaise = Number(dto.price ?? dto.pricePaise ?? 0);
    const fittingChargePaise = Number(dto.fittingCharge ?? dto.fittingChargePaise ?? 0);
    return {
      id: dto.id,
      slug: dto.slug || dto.id,
      name: dto.name || "Accessory",
      brand: dto.brand || "ROYAL CAR ACCESSORIES",
      category,
      summary: dto.summary || "",
      description: dto.description || dto.summary || "",
      pricePaise,
      mrpPaise: Number(dto.mrpPaise ?? pricePaise),
      fittingChargePaise,
      stock: Number(dto.stock ?? 0),
      featured: Boolean(dto.featured),
      recommended: Boolean(dto.recommended),
      variants: Array.isArray(dto.variants) ? dto.variants : [],
      specs: Array.isArray(dto.specs) ? dto.specs : [],
      compatibility: dto.compatibility || "",
      status: dto.status || "PUBLISHED",
      images: resolvedImages,
      image: resolvedImages[0] || "",
      isAudio: /audio|stereo|speaker|tech/i.test(category + " " + (dto.name || "")),
      createdAt: dto.createdAt || null,
      updatedAt: dto.updatedAt || null
    };
  }

  function mergeWithCatalogueSeed(normalizedApiProducts) {
    const seed = Array.isArray(window.RACEX_CATALOGUE_SEED) ? window.RACEX_CATALOGUE_SEED : [];
    const merged = [...normalizedApiProducts];
    const seenSlugs = new Set(merged.map((p) => String(p.slug || "").toLowerCase()).filter(Boolean));
    const seenNames = new Set(merged.map((p) => String(p.name || "").trim().toLowerCase()).filter(Boolean));
    for (const rawSeed of seed) {
      const normalizedSeed = normalizeProduct(rawSeed);
      if (!normalizedSeed) continue;
      const slugKey = String(normalizedSeed.slug || "").toLowerCase();
      const nameKey = String(normalizedSeed.name || "").trim().toLowerCase();
      if ((slugKey && seenSlugs.has(slugKey)) || (nameKey && seenNames.has(nameKey))) continue;
      merged.push(normalizedSeed);
      if (slugKey) seenSlugs.add(slugKey);
      if (nameKey) seenNames.add(nameKey);
    }
    return merged;
  }

  function setProductsList(dtos) {
    const normalized = (dtos || []).map(normalizeProduct).filter(Boolean);
    const merged = mergeWithCatalogueSeed(normalized);
    window.HUNTERZ_PRODUCTS = merged;
    productsLoaded = true;
    productsError = "";
    try {
      window.dispatchEvent(new CustomEvent("racex:products-ready", { detail: { count: merged.length } }));
    } catch (_) {}
    return merged;
  }

  function upsertProduct(dto) {
    const norm = normalizeProduct(dto);
    if (!norm) return null;
    const list = window.HUNTERZ_PRODUCTS || [];
    const idx = list.findIndex((p) => p.id === norm.id || p.slug === norm.slug);
    if (idx >= 0) list[idx] = norm;
    else list.push(norm);
    window.HUNTERZ_PRODUCTS = list;
    return norm;
  }

  async function loadProducts(force = false) {
    if (productsPromise && !force) return productsPromise;
    productsPromise = API.products
      .list({ take: 60 })
      .then((res) => setProductsList(res && res.products ? res.products : []))
      .catch((err) => {
        productsError = err && err.message ? err.message : "Could not load products from backend.";
        if (Array.isArray(window.RACEX_CATALOGUE_SEED) && window.RACEX_CATALOGUE_SEED.length > 0) {
          return setProductsList([]);
        }
        throw err;
      })
      .finally(() => {
        productsPromise = null;
      });
    return productsPromise;
  }

  async function ensureProducts() {
    if (productsLoaded && (window.HUNTERZ_PRODUCTS || []).length > 0) {
      return window.HUNTERZ_PRODUCTS;
    }
    return loadProducts(false);
  }

  function getProducts() {
    return window.HUNTERZ_PRODUCTS || [];
  }

  function getProduct(idOrSlug) {
    const key = String(idOrSlug || "");
    return getProducts().find((p) => p.id === key || p.slug === key) || null;
  }

  async function fetchProduct(slugOrId) {
    let cached = getProduct(slugOrId);
    if (!cached && !productsLoaded) {
      await ensureProducts().catch(() => []);
      cached = getProduct(slugOrId);
    }
    const lookupSlug = cached ? cached.slug : String(slugOrId || "");
    if (!lookupSlug) return null;
    try {
      const res = await API.products.getBySlug(lookupSlug);
      if (res && res.product) {
        return upsertProduct(res.product);
      }
    } catch (err) {
      if (cached) return cached;
      if (err && err.status === 404) return null;
      throw err;
    }
    return cached;
  }

  // ---- Validation helpers ----
  function normalizeMobile(input) {
    let digits = String(input || "").replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    return digits;
  }

  function validateMobile(input) {
    const digits = normalizeMobile(input);
    return /^[6-9][0-9]{9}$/.test(digits);
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function validatePIN(pin) {
    return /^[1-9][0-9]{5}$/.test(String(pin || "").trim());
  }

  function validateGSTIN(gstin) {
    const clean = String(gstin || "").trim().toUpperCase();
    if (!clean) return true;
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(clean);
  }

  function validateUPI(upiId) {
    return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(String(upiId || "").trim());
  }

  function luhnCheck(numberDigits) {
    if (!/^[0-9]{13,19}$/.test(numberDigits)) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = numberDigits.length - 1; i >= 0; i--) {
      let digit = parseInt(numberDigits.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  }

  function detectCardNetwork(numberDigits) {
    if (!numberDigits) return "";
    if (/^3[47]/.test(numberDigits)) return "AMEX";
    if (/^4/.test(numberDigits)) return "VISA";
    if (/^(60|65|81|82|508)/.test(numberDigits)) return "RUPAY";
    if (/^(5[1-5]|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)/.test(numberDigits)) {
      return "MASTERCARD";
    }
    return "";
  }

  function validateCardExpiry(mmYY) {
    const match = String(mmYY || "").trim().match(/^(\d{2})\s*\/\s*(\d{2})$/);
    if (!match) return false;
    const month = parseInt(match[1], 10);
    const year = 2000 + parseInt(match[2], 10);
    if (month < 1 || month > 12) return false;
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;
    return year > curYear || (year === curYear && month >= curMonth);
  }

  function passwordStrength(pw) {
    if (!pw) return { label: "EMPTY", ok: false };
    if (pw.length < 8) return { label: "TOO SHORT (MIN 8 CHARS)", ok: false };
    let score = 0;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (pw.length >= 12) score++;
    if (score >= 4) return { label: "STRONG", ok: true };
    if (score >= 2) return { label: "MEDIUM", ok: true };
    return { label: "WEAK — ADD NUMBERS OR SYMBOLS", ok: true };
  }

  // ---- Real Backend Auth State ----
  let currentUser = null;
  let sessionChecked = false;
  let sessionPromise = null;
  let cachedProviders = null;

  function enrichUser(raw) {
    if (!raw) return null;
    const allAddr = readJSON(KEYS.ADDRESSES, {});
    const savedAddress = allAddr && raw.id ? allAddr[raw.id] || null : null;
    return {
      ...raw,
      mobile: raw.phone ? normalizeMobile(raw.phone) : "",
      address: savedAddress
    };
  }

  const auth = {
    getUser() {
      return currentUser;
    },

    isSessionChecked() {
      return sessionChecked;
    },

    isStaff() {
      return Boolean(currentUser && (currentUser.role === "ADMIN" || currentUser.role === "STAFF"));
    },

    async refreshSession(force = false) {
      if (sessionPromise && !force) return sessionPromise;
      sessionPromise = API.auth
        .session()
        .then((res) => {
          currentUser = res && res.user ? enrichUser(res.user) : null;
          sessionChecked = true;
          return currentUser;
        })
        .catch(() => {
          sessionChecked = true;
          return currentUser;
        })
        .finally(() => {
          sessionPromise = null;
        });
      return sessionPromise;
    },

    async getProviders() {
      if (cachedProviders) return cachedProviders;
      try {
        cachedProviders = await API.auth.providers();
      } catch (_) {
        cachedProviders = { google: false };
      }
      return cachedProviders;
    },

    async register({ name, email, mobile, password }) {
      const cleanPhone = normalizeMobile(mobile);
      const payload = {
        name: String(name || "").trim(),
        email: String(email || "").trim().toLowerCase(),
        password: String(password || ""),
        ...(cleanPhone ? { phone: "+91 " + cleanPhone } : {})
      };
      try {
        const res = await API.auth.signup(payload);
        currentUser = res && res.user ? enrichUser(res.user) : null;
        sessionChecked = true;
        return { ok: true, user: currentUser };
      } catch (err) {
        const firstDetail = err && Array.isArray(err.details) && err.details[0] ? err.details[0] : null;
        const field =
          err && err.code === "EMAIL_TAKEN"
            ? "email"
            : firstDetail && firstDetail.field
              ? firstDetail.field === "phone"
                ? "mobile"
                : firstDetail.field
              : null;
        return {
          ok: false,
          field,
          error: (firstDetail && firstDetail.message) || (err && err.message) || "Signup failed."
        };
      }
    },

    async login({ email, identifier, password }) {
      const cleanEmail = String(email || identifier || "").trim().toLowerCase();
      try {
        const res = await API.auth.login({
          email: cleanEmail,
          password: String(password || "")
        });
        currentUser = res && res.user ? enrichUser(res.user) : null;
        sessionChecked = true;
        return { ok: true, user: currentUser };
      } catch (err) {
        return {
          ok: false,
          error: (err && err.message) || "Sign in failed. Please check your credentials."
        };
      }
    },

    async logout() {
      try {
        await API.auth.logout();
      } catch (_) {
        // Ignore if session already expired
      }
      currentUser = null;
      sessionChecked = true;
    },

    saveAddress(address) {
      if (!currentUser || !currentUser.id) return;
      const allAddr = readJSON(KEYS.ADDRESSES, {});
      allAddr[currentUser.id] = address;
      writeJSON(KEYS.ADDRESSES, allAddr);
      currentUser.address = address;
    }
  };

  // ---- Cart Logic ----
  function getCart() {
    const raw = readJSON(KEYS.CART, []);
    if (!Array.isArray(raw)) return [];
    if (!productsLoaded) {
      return raw
        .filter((item) => item && typeof item.id === "string")
        .map((item) => ({
          id: item.id,
          qty: Math.max(1, Math.min(window.HUNTERZ_CONFIG.store.maxQtyPerLine, parseInt(item.qty, 10) || 1))
        }));
    }
    const valid = [];
    for (const item of raw) {
      const prod = getProduct(item.id);
      if (!prod || prod.stock <= 0) continue;
      const maxAllowed = Math.min(prod.stock, window.HUNTERZ_CONFIG.store.maxQtyPerLine);
      const qty = Math.max(1, Math.min(maxAllowed, parseInt(item.qty, 10) || 1));
      valid.push({ id: prod.id, qty });
    }
    return valid;
  }

  function saveCart(items) {
    writeJSON(KEYS.CART, items);
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function calcSummary(deliveryModeOverride) {
    const items = getCart();
    const detailedItems = items
      .map((item) => {
        const product = getProduct(item.id);
        if (!product) return null;
        const fittingChargePaise = product.fittingChargePaise || 0;
        return {
          ...product,
          qty: item.qty,
          lineTotalPaise: product.pricePaise * item.qty,
          lineFittingPaise: fittingChargePaise * item.qty
        };
      })
      .filter(Boolean);

    const subtotalPaise = detailedItems.reduce((sum, i) => sum + i.lineTotalPaise, 0);
    const fittingPaise = detailedItems.reduce((sum, i) => sum + i.lineFittingPaise, 0);
    const cfgStore = window.HUNTERZ_CONFIG.store;
    const checkoutState = getCheckoutState();
    const deliveryMode =
      deliveryModeOverride || (checkoutState.details && checkoutState.details.deliveryMode) || "pickup";

    // Backend order total is strictly server-computed: subtotal + fitting
    const totalPaise = subtotalPaise + fittingPaise;
    const gstRate = cfgStore.gstRate || 0.18;
    const gstIncludedPaise = Math.round((totalPaise * gstRate) / (1 + gstRate));

    return {
      items: detailedItems,
      itemCount: detailedItems.reduce((s, i) => s + i.qty, 0),
      subtotalPaise,
      fittingPaise,
      deliveryMode,
      deliveryPaise: 0,
      gstIncludedPaise,
      totalPaise
    };
  }

  function addToCart(productId, qty = 1) {
    const prod = getProduct(productId);
    if (!prod || prod.stock <= 0) return { ok: false, reason: "Out of stock" };
    const maxAllowed = Math.min(prod.stock, window.HUNTERZ_CONFIG.store.maxQtyPerLine);
    const cart = getCart();
    const existing = cart.find((i) => i.id === prod.id);
    let clamped = false;
    if (existing) {
      const next = existing.qty + qty;
      if (next > maxAllowed) clamped = true;
      existing.qty = Math.min(maxAllowed, Math.max(1, next));
    } else {
      const next = Math.max(1, qty);
      if (next > maxAllowed) clamped = true;
      cart.push({ id: prod.id, qty: Math.min(maxAllowed, next) });
    }
    saveCart(cart);
    return { ok: true, clamped, maxAllowed };
  }

  function updateQty(productId, nextQty) {
    const prod = getProduct(productId);
    const targetId = prod ? prod.id : productId;
    const cart = getCart();
    if (nextQty <= 0) {
      saveCart(cart.filter((i) => i.id !== targetId));
      return;
    }
    if (!prod) return;
    const maxAllowed = Math.min(prod.stock, window.HUNTERZ_CONFIG.store.maxQtyPerLine);
    const item = cart.find((i) => i.id === targetId);
    if (item) {
      item.qty = Math.max(1, Math.min(maxAllowed, nextQty));
      saveCart(cart);
    }
  }

  function removeItem(productId) {
    const prod = getProduct(productId);
    const targetId = prod ? prod.id : productId;
    saveCart(getCart().filter((i) => i.id !== targetId));
  }

  function clearCart() {
    localStorage.removeItem(KEYS.CART);
  }

  // ---- Checkout persistence (never stores card number, CVV, expiry or UPI PIN) ----
  function defaultCheckoutState() {
    const user = auth.getUser();
    const saved = (user && user.address) || {};
    return {
      step: 1,
      guestMode: false,
      details: {
        name: saved.name || (user ? user.name : ""),
        mobile: saved.mobile || (user ? user.mobile : ""),
        email: saved.email || (user ? user.email : ""),
        vehicle: saved.vehicle || "",
        address1: saved.address1 || "",
        address2: saved.address2 || "",
        city: saved.city || "Vijayawada",
        state: saved.state || "Andhra Pradesh",
        pin: saved.pin || "",
        gstin: saved.gstin || "",
        deliveryMode: "pickup",
        note: ""
      },
      paymentMethod: "studio", // studio | upi | netbanking | card
      paymentMeta: {
        upiId: "",
        upiApp: "",
        bank: "SBI",
        cardLast4: "",
        cardNetwork: ""
      }
    };
  }

  function getCheckoutState() {
    const saved = readJSON(KEYS.CHECKOUT, null);
    const base = defaultCheckoutState();
    if (!saved) return base;
    return {
      step: Math.min(3, Math.max(1, parseInt(saved.step, 10) || 1)),
      guestMode: Boolean(saved.guestMode),
      details: { ...base.details, ...(saved.details || {}) },
      paymentMethod: ["studio", "upi", "netbanking", "card"].includes(saved.paymentMethod)
        ? saved.paymentMethod
        : "studio",
      paymentMeta: { ...base.paymentMeta, ...(saved.paymentMeta || {}) }
    };
  }

  function saveCheckoutState(partial) {
    const current = getCheckoutState();
    const next = {
      ...current,
      ...partial,
      details: { ...current.details, ...(partial.details || {}) },
      paymentMeta: { ...current.paymentMeta, ...(partial.paymentMeta || {}) }
    };
    delete next.cardNumber;
    delete next.cvv;
    delete next.expiry;
    delete next.upiPin;
    writeJSON(KEYS.CHECKOUT, next);
    return next;
  }

  function clearCheckoutState() {
    localStorage.removeItem(KEYS.CHECKOUT);
  }

  // ---- Orders (Real Backend API) ----
  function recordRecentOrder(order) {
    if (!order || !order.code) return;
    const user = auth.getUser();
    const bucketKey = user && user.id ? user.id : "guest";
    const map = readJSON(KEYS.RECENT_ORDERS, {});
    const list = Array.isArray(map[bucketKey]) ? map[bucketKey] : [];
    const filtered = list.filter((entry) => entry && entry.code !== order.code);
    filtered.unshift({
      code: order.code,
      total: order.total,
      status: order.status,
      itemCount: Array.isArray(order.items) ? order.items.length : 0,
      createdAt: order.createdAt
    });
    map[bucketKey] = filtered.slice(0, 20);
    writeJSON(KEYS.RECENT_ORDERS, map);
  }

  function getRecentOrders() {
    const user = auth.getUser();
    const bucketKey = user && user.id ? user.id : "guest";
    const map = readJSON(KEYS.RECENT_ORDERS, {});
    return Array.isArray(map[bucketKey]) ? map[bucketKey] : [];
  }

  function buildOrderNotes(details, paymentMethod, paymentMeta) {
    const parts = [];
    parts.push("Mode: " + (details.deliveryMode === "pickup" ? "Store pickup & fitting" : "Delivery"));
    if (details.deliveryMode !== "pickup" && details.address1) {
      const addr = [
        details.address1,
        details.address2,
        details.city,
        details.state,
        details.pin
      ]
        .filter(Boolean)
        .join(", ");
      parts.push("Address: " + addr);
    }
    if (details.gstin) parts.push("GSTIN: " + details.gstin);
    if (paymentMethod === "studio") parts.push("Payment: Pay at studio");
    else if (paymentMethod === "upi") parts.push("Payment pref: UPI (" + (paymentMeta.upiId || "UPI") + ")");
    else if (paymentMethod === "netbanking") parts.push("Payment pref: Netbanking (" + (paymentMeta.bank || "Bank") + ")");
    else if (paymentMethod === "card") parts.push("Payment pref: Card (•••• " + (paymentMeta.cardLast4 || "XXXX") + ")");
    if (details.note) parts.push("Note: " + details.note);
    return parts.join(" | ").slice(0, 1000);
  }

  async function placeOrder(checkoutState) {
    const cart = getCart();
    if (cart.length === 0) {
      return { ok: false, error: "Your cart is empty." };
    }

    const d = checkoutState.details;
    const cleanPhone = normalizeMobile(d.mobile);
    const payload = {
      name: String(d.name || "").trim(),
      phone: cleanPhone ? "+91 " + cleanPhone : String(d.mobile || "").trim(),
      ...(d.email && String(d.email).trim() ? { email: String(d.email).trim().toLowerCase() } : {}),
      ...(d.vehicle && String(d.vehicle).trim() ? { vehicle: String(d.vehicle).trim().slice(0, 80) } : {}),
      notes: buildOrderNotes(d, checkoutState.paymentMethod, checkoutState.paymentMeta || {}),
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.qty
      }))
    };

    try {
      const res = await API.orders.create(payload);
      const order = res && res.order ? res.order : null;
      if (!order) {
        return { ok: false, error: "Order confirmation was not returned by server." };
      }

      if (auth.getUser()) {
        auth.saveAddress({
          name: d.name,
          mobile: cleanPhone,
          email: String(d.email || "").trim().toLowerCase(),
          vehicle: d.vehicle || "",
          address1: d.address1 || "",
          address2: d.address2 || "",
          city: d.city || "Vijayawada",
          state: d.state || "Andhra Pradesh",
          pin: d.pin || "",
          gstin: String(d.gstin || "").trim().toUpperCase()
        });
      }

      recordRecentOrder(order);
      clearCart();
      clearCheckoutState();
      return { ok: true, order };
    } catch (err) {
      const firstDetail = err && Array.isArray(err.details) && err.details[0] ? err.details[0] : null;
      return {
        ok: false,
        code: err && err.code ? err.code : "ORDER_FAILED",
        error: (firstDetail && firstDetail.message) || (err && err.message) || "Could not place order."
      };
    }
  }

  async function fetchOrderByCode(code) {
    const cleanCode = String(code || "").trim().toUpperCase();
    if (!cleanCode) return null;
    const res = await API.orders.getByCode(cleanCode);
    const order = res && res.order ? res.order : null;
    if (order) recordRecentOrder(order);
    return order;
  }

  async function submitEnquiry(payload) {
    return API.enquiries.create(payload);
  }

  window.HUNTERZ_STORE = {
    formatINR,
    discountPercent,
    resolveProductImage,
    normalizeProduct,
    loadProducts,
    ensureProducts,
    isProductsLoaded: () => productsLoaded,
    getProductsError: () => productsError,
    getProducts,
    getProduct,
    fetchProduct,
    normalizeMobile,
    validateMobile,
    validateEmail,
    validatePIN,
    validateGSTIN,
    validateUPI,
    luhnCheck,
    detectCardNetwork,
    validateCardExpiry,
    passwordStrength,
    auth,
    getCart,
    getCartCount,
    addToCart,
    updateQty,
    removeItem,
    clearCart,
    calcSummary,
    getCheckoutState,
    saveCheckoutState,
    clearCheckoutState,
    placeOrder,
    fetchOrderByCode,
    getRecentOrders,
    submitEnquiry
  };
})();
