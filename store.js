/**
 * ROYAL CAR ACCESSORIES — Store State, Money Maths, Auth & Checkout Logic
 *
 * ============================================================================
 * REPLACE WITH A REAL BACKEND BEFORE LAUNCH
 * ----------------------------------------------------------------------------
 * In this plain-HTML/CSS/JS build:
 * - User accounts, salted password hashes, sessions, orders and coupon usage
 *   are stored in browser localStorage for front-end demonstration only.
 * - Before production launch, replace the `auth`, `orders`, and `startRealPayment`
 *   methods below with HTTPS calls to your backend API (Node/Express, Django,
 *   etc.) and verify all prices, coupon rules, stock levels and payment
 *   signatures on the server.
 * ============================================================================
 */

(function () {
  "use strict";

  const KEYS = {
    CART: "hunterz_cart_v1",
    COUPON: "hunterz_coupon_v1",
    USERS: "hunterz_users_v1",
    SESSION: "hunterz_session_v1",
    ORDERS: "hunterz_orders_v1",
    ORDER_SEQ: "hunterz_order_seq_v1",
    CHECKOUT: "hunterz_checkout_v1"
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

  function getProduct(id) {
    return (window.HUNTERZ_PRODUCTS || []).find((p) => p.id === id) || null;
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
    if (!clean) return true; // optional field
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

  // ---- Password hashing (SubtleCrypto SHA-256 + per-user salt) ----
  function generateSalt(bytes = 16) {
    const arr = new Uint8Array(bytes);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function hashPassword(password, salt) {
    const input = salt + ":" + password;
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(input);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    }
    // Non-secure-context fallback (only used if opened outside localhost/https)
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
      h ^= input.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fnv1a_" + (h >>> 0).toString(16);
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

  // ---- Auth API (swap this object with real backend calls before launch) ----
  const auth = {
    getUsers() {
      return readJSON(KEYS.USERS, []);
    },

    getSession() {
      return readJSON(KEYS.SESSION, null);
    },

    getUser() {
      const session = this.getSession();
      if (!session || !session.userId) return null;
      return this.getUsers().find((u) => u.id === session.userId) || null;
    },

    async register({ name, email, mobile, password }) {
      const users = this.getUsers();
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanMobile = normalizeMobile(mobile);

      if (users.some((u) => u.email === cleanEmail)) {
        return { ok: false, field: "email", error: "An account with this email already exists." };
      }
      if (users.some((u) => u.mobile === cleanMobile)) {
        return { ok: false, field: "mobile", error: "An account with this mobile number already exists." };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const user = {
        id: "USR-" + Date.now().toString(36).toUpperCase(),
        name: String(name || "").trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        salt,
        passwordHash,
        address: null,
        usedCoupons: [],
        createdAt: new Date().toISOString()
      };

      users.push(user);
      writeJSON(KEYS.USERS, users);
      writeJSON(KEYS.SESSION, { userId: user.id, loggedInAt: new Date().toISOString() });
      return { ok: true, user };
    },

    async login({ identifier, password }) {
      const users = this.getUsers();
      const raw = String(identifier || "").trim();
      const lower = raw.toLowerCase();
      const mob = normalizeMobile(raw);

      const user = users.find((u) => u.email === lower || (mob.length === 10 && u.mobile === mob));
      if (!user) {
        return { ok: false, error: "No account matches that email or mobile number." };
      }

      const hash = await hashPassword(password, user.salt);
      if (hash !== user.passwordHash) {
        return { ok: false, error: "Incorrect password. Please try again." };
      }

      writeJSON(KEYS.SESSION, { userId: user.id, loggedInAt: new Date().toISOString() });
      return { ok: true, user };
    },

    logout() {
      localStorage.removeItem(KEYS.SESSION);
    },

    saveAddress(address) {
      const current = this.getUser();
      if (!current) return;
      const users = this.getUsers();
      const idx = users.findIndex((u) => u.id === current.id);
      if (idx === -1) return;
      users[idx].address = address;
      writeJSON(KEYS.USERS, users);
    },

    markCouponUsed(code) {
      const current = this.getUser();
      if (!current || !code) return;
      const clean = String(code).trim().toUpperCase();
      const users = this.getUsers();
      const idx = users.findIndex((u) => u.id === current.id);
      if (idx === -1) return;
      if (!Array.isArray(users[idx].usedCoupons)) users[idx].usedCoupons = [];
      if (!users[idx].usedCoupons.includes(clean)) {
        users[idx].usedCoupons.push(clean);
        writeJSON(KEYS.USERS, users);
      }
    }
  };

  // ---- Cart & Coupon Logic ----
  let lastCouponNotice = "";
  let lastCouponNoticeOk = false;

  function getCart() {
    const raw = readJSON(KEYS.CART, []);
    if (!Array.isArray(raw)) return [];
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
    revalidateAppliedCoupon(items);
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function getAppliedCouponCode() {
    return readJSON(KEYS.COUPON, "");
  }

  function setAppliedCouponCode(code) {
    if (code) writeJSON(KEYS.COUPON, String(code).trim().toUpperCase());
    else localStorage.removeItem(KEYS.COUPON);
  }

  function evaluateCoupon(code, subtotalPaise) {
    const clean = String(code || "").trim().toUpperCase();
    if (!clean) {
      return { valid: false, code: "", discountPaise: 0, message: "ENTER A COUPON CODE" };
    }
    const coupons = window.HUNTERZ_CONFIG.store.coupons || [];
    const coupon = coupons.find((c) => c.code.toUpperCase() === clean);
    if (!coupon) {
      return { valid: false, code: clean, discountPaise: 0, message: "THAT CODE ISN'T VALID" };
    }

    // Expiry check (inclusive of expiry day)
    if (coupon.expires) {
      const expEnd = new Date(coupon.expires + "T23:59:59");
      if (Date.now() > expEnd.getTime()) {
        return { valid: false, code: clean, discountPaise: 0, message: "THIS CODE HAS EXPIRED" };
      }
    }

    const user = auth.getUser();
    if (coupon.requiresLogin && !user) {
      return { valid: false, code: clean, discountPaise: 0, message: "LOG IN TO USE THIS CODE" };
    }

    if (coupon.oncePerUser && user && Array.isArray(user.usedCoupons) && user.usedCoupons.includes(clean)) {
      return { valid: false, code: clean, discountPaise: 0, message: "YOU HAVE ALREADY USED THIS CODE" };
    }

    if (coupon.minOrder && subtotalPaise < coupon.minOrder) {
      return {
        valid: false,
        code: clean,
        discountPaise: 0,
        message: "ORDER " + formatINR(coupon.minOrder) + " OR MORE TO USE THIS CODE"
      };
    }

    let discountPaise = 0;
    if (coupon.type === "percent") {
      discountPaise = Math.round((subtotalPaise * coupon.value) / 100);
      if (coupon.maxDiscount) {
        discountPaise = Math.min(discountPaise, coupon.maxDiscount);
      }
    } else if (coupon.type === "flat") {
      discountPaise = coupon.value;
    }

    discountPaise = Math.max(0, Math.min(discountPaise, subtotalPaise));
    return {
      valid: true,
      code: clean,
      coupon,
      discountPaise,
      message: clean + " APPLIED — YOU SAVE " + formatINR(discountPaise)
    };
  }

  function revalidateAppliedCoupon(cartItems) {
    const code = getAppliedCouponCode();
    if (!code) return;
    const subtotal = calcSubtotalPaise(cartItems || getCart());
    if (subtotal === 0) {
      setAppliedCouponCode("");
      lastCouponNotice = "";
      return;
    }
    const res = evaluateCoupon(code, subtotal);
    if (!res.valid) {
      setAppliedCouponCode("");
      lastCouponNotice = code + " REMOVED: " + res.message;
      lastCouponNoticeOk = false;
    } else {
      lastCouponNotice = res.message;
      lastCouponNoticeOk = true;
    }
  }

  function applyCoupon(code) {
    const subtotal = calcSubtotalPaise(getCart());
    if (subtotal === 0) {
      lastCouponNotice = "ADD ITEMS TO YOUR CART BEFORE APPLYING A CODE";
      lastCouponNoticeOk = false;
      return { valid: false, message: lastCouponNotice };
    }
    const res = evaluateCoupon(code, subtotal);
    if (res.valid) {
      setAppliedCouponCode(res.code);
      lastCouponNotice = res.message;
      lastCouponNoticeOk = true;
    } else {
      lastCouponNotice = res.message;
      lastCouponNoticeOk = false;
    }
    return res;
  }

  function removeCoupon() {
    setAppliedCouponCode("");
    lastCouponNotice = "";
    lastCouponNoticeOk = false;
  }

  function getCouponNotice() {
    return { text: lastCouponNotice, ok: lastCouponNoticeOk };
  }

  function clearCouponNotice() {
    lastCouponNotice = "";
  }

  function calcSubtotalPaise(cartItems) {
    return cartItems.reduce((sum, item) => {
      const prod = getProduct(item.id);
      return prod ? sum + prod.pricePaise * item.qty : sum;
    }, 0);
  }

  function calcSummary(deliveryModeOverride) {
    const items = getCart();
    const detailedItems = items
      .map((item) => {
        const product = getProduct(item.id);
        if (!product) return null;
        return {
          ...product,
          qty: item.qty,
          lineTotalPaise: product.pricePaise * item.qty
        };
      })
      .filter(Boolean);

    const subtotalPaise = detailedItems.reduce((sum, i) => sum + i.lineTotalPaise, 0);
    const appliedCode = getAppliedCouponCode();
    let couponEval = { valid: false, code: "", discountPaise: 0, message: "" };

    if (appliedCode && subtotalPaise > 0) {
      couponEval = evaluateCoupon(appliedCode, subtotalPaise);
      if (!couponEval.valid) {
        setAppliedCouponCode("");
        lastCouponNotice = appliedCode + " REMOVED: " + couponEval.message;
        lastCouponNoticeOk = false;
        couponEval = { valid: false, code: "", discountPaise: 0, message: "" };
      }
    }

    const discountPaise = couponEval.valid ? couponEval.discountPaise : 0;
    const cfgStore = window.HUNTERZ_CONFIG.store;
    const checkoutState = getCheckoutState();
    const deliveryMode = deliveryModeOverride || (checkoutState.details && checkoutState.details.deliveryMode) || "delivery";

    let deliveryPaise = 0;
    if (subtotalPaise > 0) {
      if (deliveryMode === "pickup") {
        deliveryPaise = cfgStore.shipping.pickupFeePaise;
      } else {
        deliveryPaise = subtotalPaise >= cfgStore.shipping.freeAbovePaise ? 0 : cfgStore.shipping.flatFeePaise;
      }
    }

    const afterDiscountPaise = Math.max(0, subtotalPaise - discountPaise);
    const totalPaise = afterDiscountPaise + deliveryPaise;
    // Prices are GST-inclusive (18%): extract included GST component
    const gstRate = cfgStore.gstRate || 0.18;
    const gstIncludedPaise = Math.round((afterDiscountPaise * gstRate) / (1 + gstRate));
    const freeDeliveryRemainingPaise =
      deliveryMode === "pickup"
        ? 0
        : Math.max(0, cfgStore.shipping.freeAbovePaise - subtotalPaise);

    return {
      items: detailedItems,
      itemCount: detailedItems.reduce((s, i) => s + i.qty, 0),
      subtotalPaise,
      couponCode: couponEval.valid ? couponEval.code : "",
      discountPaise,
      deliveryMode,
      deliveryPaise,
      gstIncludedPaise,
      totalPaise,
      freeDeliveryRemainingPaise
    };
  }

  function addToCart(productId, qty = 1) {
    const prod = getProduct(productId);
    if (!prod || prod.stock <= 0) return { ok: false, reason: "Out of stock" };
    const maxAllowed = Math.min(prod.stock, window.HUNTERZ_CONFIG.store.maxQtyPerLine);
    const cart = getCart();
    const existing = cart.find((i) => i.id === productId);
    let clamped = false;
    if (existing) {
      const next = existing.qty + qty;
      if (next > maxAllowed) clamped = true;
      existing.qty = Math.min(maxAllowed, Math.max(1, next));
    } else {
      const next = Math.max(1, qty);
      if (next > maxAllowed) clamped = true;
      cart.push({ id: productId, qty: Math.min(maxAllowed, next) });
    }
    saveCart(cart);
    return { ok: true, clamped, maxAllowed };
  }

  function updateQty(productId, nextQty) {
    const prod = getProduct(productId);
    if (!prod) return;
    const cart = getCart();
    if (nextQty <= 0) {
      const filtered = cart.filter((i) => i.id !== productId);
      saveCart(filtered);
      return;
    }
    const maxAllowed = Math.min(prod.stock, window.HUNTERZ_CONFIG.store.maxQtyPerLine);
    const item = cart.find((i) => i.id === productId);
    if (item) {
      item.qty = Math.max(1, Math.min(maxAllowed, nextQty));
      saveCart(cart);
    }
  }

  function removeItem(productId) {
    const filtered = getCart().filter((i) => i.id !== productId);
    saveCart(filtered);
  }

  function clearCart() {
    localStorage.removeItem(KEYS.CART);
    localStorage.removeItem(KEYS.COUPON);
    lastCouponNotice = "";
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
        address1: saved.address1 || "",
        address2: saved.address2 || "",
        city: saved.city || "Vijayawada",
        state: saved.state || "Andhra Pradesh",
        pin: saved.pin || "",
        gstin: saved.gstin || "",
        deliveryMode: "delivery",
        billingSame: true,
        billingAddress1: "",
        billingCity: "",
        billingState: "Andhra Pradesh",
        billingPin: "",
        note: ""
      },
      paymentMethod: "upi", // upi | netbanking | card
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
      paymentMethod: ["upi", "netbanking", "card"].includes(saved.paymentMethod) ? saved.paymentMethod : "upi",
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
    // Enforce card safety: never persist raw card number, CVV, expiry, or UPI PIN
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

  // ---- Orders ----
  function generateOrderId() {
    const seq = (readJSON(KEYS.ORDER_SEQ, 122) || 122) + 1;
    writeJSON(KEYS.ORDER_SEQ, seq);
    const year = new Date().getFullYear();
    return "RCA-" + year + "-" + String(seq).padStart(6, "0");
  }

  function getAllOrders() {
    return readJSON(KEYS.ORDERS, []);
  }

  function getOrderById(orderId) {
    return getAllOrders().find((o) => o.id === orderId) || null;
  }

  function getOrdersForCurrentUser() {
    const user = auth.getUser();
    if (!user) return [];
    return getAllOrders()
      .filter((o) => o.userId === user.id || (o.address && o.address.email === user.email))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function createOrder(checkoutState) {
    const summary = calcSummary(checkoutState.details.deliveryMode);
    if (summary.items.length === 0) return null;

    const user = auth.getUser();
    const pm = checkoutState.paymentMethod;
    let paymentLabel = "UPI";
    if (pm === "upi") {
      paymentLabel = "UPI (" + (checkoutState.paymentMeta.upiId || "Demo UPI") + ")";
    } else if (pm === "netbanking") {
      paymentLabel = "Netbanking (" + (checkoutState.paymentMeta.bank || "Bank") + ")";
    } else if (pm === "card") {
      const net = checkoutState.paymentMeta.cardNetwork ? checkoutState.paymentMeta.cardNetwork + " " : "";
      const last4 = checkoutState.paymentMeta.cardLast4 || "XXXX";
      paymentLabel = "Card (" + net + "•••• " + last4 + ")";
    }

    const order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      userId: user ? user.id : null,
      guestEmail: user ? null : checkoutState.details.email,
      status: "Confirmed",
      paymentMode: window.HUNTERZ_CONFIG.store.PAYMENT_MODE,
      paymentMethod: paymentLabel,
      paymentMethodCode: pm,
      cardLast4: pm === "card" ? checkoutState.paymentMeta.cardLast4 || "" : "",
      items: summary.items.map((item) => ({
        id: item.id,
        name: item.name,
        brand: item.brand,
        qty: item.qty,
        pricePaise: item.pricePaise,
        lineTotalPaise: item.lineTotalPaise
      })),
      address: {
        name: checkoutState.details.name,
        mobile: normalizeMobile(checkoutState.details.mobile),
        email: String(checkoutState.details.email || "").trim().toLowerCase(),
        address1: checkoutState.details.address1,
        address2: checkoutState.details.address2,
        city: checkoutState.details.city,
        state: checkoutState.details.state,
        pin: checkoutState.details.pin,
        gstin: String(checkoutState.details.gstin || "").trim().toUpperCase(),
        deliveryMode: checkoutState.details.deliveryMode,
        billingSame: checkoutState.details.billingSame,
        billingAddress1: checkoutState.details.billingAddress1,
        billingCity: checkoutState.details.billingCity,
        billingState: checkoutState.details.billingState,
        billingPin: checkoutState.details.billingPin,
        note: checkoutState.details.note
      },
      couponUsed: summary.couponCode || null,
      subtotalPaise: summary.subtotalPaise,
      discountPaise: summary.discountPaise,
      deliveryPaise: summary.deliveryPaise,
      gstIncludedPaise: summary.gstIncludedPaise,
      totalPaise: summary.totalPaise
    };

    const all = getAllOrders();
    all.unshift(order);
    writeJSON(KEYS.ORDERS, all);

    if (user) {
      auth.saveAddress({
        name: order.address.name,
        mobile: order.address.mobile,
        email: order.address.email,
        address1: order.address.address1,
        address2: order.address.address2,
        city: order.address.city,
        state: order.address.state,
        pin: order.address.pin,
        gstin: order.address.gstin
      });
      if (order.couponUsed) {
        const couponCfg = (window.HUNTERZ_CONFIG.store.coupons || []).find(
          (c) => c.code.toUpperCase() === order.couponUsed
        );
        if (couponCfg && couponCfg.oncePerUser) {
          auth.markCouponUsed(order.couponUsed);
        }
      }
    }

    clearCart();
    clearCheckoutState();
    return order;
  }

  /**
   * Documented Payment Gateway Hook
   * --------------------------------------------------------------------------
   * Plug in Razorpay, PhonePe, PayU, or Cashfree here when switching
   * `HUNTERZ_CONFIG.store.PAYMENT_MODE` from "demo" to "live".
   *
   * IMPORTANT: A live integration REQUIRES a backend server to:
   *  1. Recalculate totals, coupon eligibility, and inventory on the server.
   *  2. Create a gateway order/session using your secret API key.
   *  3. Verify the webhook / cryptographic payment signature before marking
   *     the order Confirmed.
   *
   * @param {Object} orderDraft - Server-bound draft containing order items & totals
   * @returns {Promise<{ok: boolean, error?: string}>}
   */
  async function startRealPayment(orderDraft) {
    void orderDraft;
    return {
      ok: false,
      error: "Live gateway is not connected yet. Set PAYMENT_MODE to 'demo' or wire startRealPayment(order) to your backend."
    };
  }

  window.HUNTERZ_STORE = {
    formatINR,
    discountPercent,
    getProduct,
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
    getAppliedCouponCode,
    applyCoupon,
    removeCoupon,
    getCouponNotice,
    clearCouponNotice,
    calcSummary,
    getCheckoutState,
    saveCheckoutState,
    clearCheckoutState,
    getOrderById,
    getOrdersForCurrentUser,
    createOrder,
    startRealPayment
  };
})();
