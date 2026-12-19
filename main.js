/**
 * ROYAL CAR ACCESSORIES — Main Application
 * Handles hash routing, preloader, canvas scrollytelling, statement reveal,
 * wheel dismantle callouts, 13 services, enquiry form, cart drawer, and
 * all online store pages (#/shop, #/product, #/cart, #/login, #/register,
 * #/checkout, #/order, #/account).
 */

(function () {
  "use strict";

  const CFG = window.HUNTERZ_CONFIG;
  const API = window.ROYAL_API;
  const STORE = window.HUNTERZ_STORE;

  const appEl = document.getElementById("app");
  const navEl = document.getElementById("site-nav");
  const navAuthLink = document.getElementById("nav-auth-link");
  const navCartBtn = document.getElementById("nav-cart-btn");
  const navCartCount = document.getElementById("nav-cart-count");
  const navMenuBtn = document.getElementById("nav-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const mobileMenuClose = document.getElementById("mobile-menu-close");
  const mobileMenuCartCount = document.getElementById("mobile-menu-cart-count");
  const mobileMenuAuthLink = document.getElementById("mobile-menu-auth-link");
  const megaProductsItem = document.querySelector('.nav-mega-item[data-mega="products"]');
  const megaSeatsItem = document.querySelector('.nav-mega-item[data-mega="seats"]');
  const megaProductsList = document.getElementById("mega-products-list");
  const megaMakesList = document.getElementById("mega-makes-list");
  const megaModelsHead = document.getElementById("mega-models-head");
  const megaModelsList = document.getElementById("mega-models-list");
  const megaCollectionEl = document.getElementById("mega-collection");
  const mobileProductsList = document.getElementById("m-products-list");
  const mobileSeatsDrill = document.getElementById("m-seats-drill");
  const footerAuthLink = document.getElementById("footer-auth-link");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartBackdrop = document.getElementById("cart-backdrop");
  const cartDrawerBody = document.getElementById("cart-drawer-body");
  const cartDrawerClose = document.getElementById("cart-drawer-close");
  const backToTopBtn = document.getElementById("back-to-top");
  const preloaderEl = document.getElementById("preloader");
  const preloaderBar = document.getElementById("preloader-bar");
  const preloaderPct = document.getElementById("preloader-pct");
  const grainCanvas = document.getElementById("grain-canvas");

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

  function canUseCustomCursor() {
    return (
      finePointerQuery.matches &&
      !coarsePointerQuery.matches &&
      !reducedMotionQuery.matches &&
      window.innerWidth >= 768 &&
      !(navigator.maxTouchPoints > 0 && !finePointerQuery.matches)
    );
  }

  const landedOnHome = (() => {
    const p = (window.location.hash || "#/").replace(/^#/, "") || "/";
    return p === "/" || p === "/services" || p === "/pricing" || p === "/about" || p === "/visit";
  })();

  let currentRoute = "";
  let postLoginRedirect = "#/account";
  let lastScrollY = window.scrollY;
  let homeEffectsActive = false;
  let rafId = null;
  let flameRafId = null;
  let grainTimer = null;
  let preloaderStarted = false;
  let preloaderFinished = false;
  let lastFocusBeforeDrawer = null;
  let pendingHeroFinalJump = false;

  // Navigation history stack with per-entry scroll position snapshot
  const navHistoryStack = [];
  let activeHistoryIdx = 0;
  let activeHash = window.location.hash || "#/";
  let initialRouteResolved = false;

  try {
    if (!window.history.state || typeof window.history.state.hc !== "number") {
      window.history.replaceState({ hc: 0 }, "", window.location.href);
    } else {
      activeHistoryIdx = window.history.state.hc;
    }
  } catch { }

  // Frame caches
  let frameLoadedTick = 0;
  const framePool = {
    isMobile: window.innerWidth < CFG.frames.mobileBreakpoint,
    hero: new Array(CFG.frames.hero.count),
    dismantle: new Array(CFG.frames.dismantle.count),
    heroLoaded: new Array(CFG.frames.hero.count).fill(false),
    dismantleLoaded: new Array(CFG.frames.dismantle.count).fill(false),
    streamingStarted: false
  };

  // Persistent service image cache & state (prevents reload/reset on scroll or hash navigation)
  const serviceImageCache = new Map();
  const serviceSectionState = { entered: false, activeIndex: 0 };
  let serviceCleanupFn = null;

  const SHOWCASE_ACCESSORY_MEDIA = {
    "Android Systems": {
      image: "assets/images/showcase-acc/android-systems.jpg",
      kicker: "INFOTAINMENT",
      categoryType: "INFOTAINMENT",
      collection: "X1 4+64 · 2+32 · CarPlay",
      fitment: "UNIVERSAL DASH FIT",
      desc: "Flush-mounted automotive touchscreen infotainment systems engineered for sleek dashboard integration and seamless smartphone connectivity."
    },
    "LED Headlight Bulbs": {
      image: "assets/images/showcase-acc/led-headlight-bulbs.jpg",
      kicker: "LIGHTING",
      categoryType: "AUTOMOTIVE LIGHTING",
      collection: "6000K White · 4500K Warm",
      fitment: "MULTI-SOCKET CARS",
      desc: "High-output precision LED headlight bulb kits engineered for sharp beam focus, thermal stability and confident night visibility."
    },
    "LED Projectors": {
      image: "assets/images/showcase-acc/led-projectors.jpg",
      kicker: "OPTICS",
      categoryType: "PROJECTOR OPTICS",
      collection: "Bi-LED Tri · Double Laser",
      fitment: "CUSTOM HEADLIGHT FIT",
      desc: "3-inch Bi-LED automotive projector units delivering sharp optical cutoff lines and weather-sealed nighttime clarity."
    },
    "Glass Films": {
      image: "assets/images/showcase-acc/glass-films.jpg",
      kicker: "PROTECTION",
      categoryType: "GLASS PROTECTION",
      collection: "RXC 5-Yr · RXG 3-Yr Film",
      fitment: "FULL CABIN GLAZING",
      desc: "Optical-grade automotive window tint and solar-control films crafted to reduce cabin heat and glare while preserving clarity."
    },
    "Car Speakers": {
      image: "assets/images/showcase-acc/car-speakers.jpg",
      kicker: "AUDIO",
      categoryType: "CAR AUDIO",
      collection: "3-Way · Model 62C · 60C",
      fitment: "ALL DOOR & CABIN BAYS",
      desc: "Coaxial speakers, multi-way component drivers and subwoofers tuned for crisp acoustic detail and punchy cabin bass."
    },
    "Car Mats": {
      image: "assets/images/showcase-acc/car-mats.jpg",
      kicker: "INTERIOR",
      categoryType: "FLOOR PROTECTION",
      collection: "7D · 5D · 3D Floor Liners",
      fitment: "CUSTOM CABIN FIT",
      desc: "Tailored 3D and 7D quilted automotive floor mats contoured for edge-to-edge interior cleanliness and durable elegance."
    },
    "Steering Accessories": {
      image: "assets/images/showcase-acc/steering-accessories.jpg",
      kicker: "COCKPIT",
      categoryType: "STEERING TRIM",
      collection: "Leather Wraps · Carbon",
      fitment: "CUSTOM STEERING WHEELS",
      desc: "Hand-stitched leather steering wraps, forged carbon accents and sport grip covers crafted for tactile driving precision."
    },
    "Pillows & Headrests": {
      image: "assets/images/showcase-acc/pillows-headrests.jpg",
      kicker: "COMFORT",
      categoryType: "CABIN COMFORT",
      collection: "Neck Pillows · Cushions",
      fitment: "UNIVERSAL SEAT FIT",
      desc: "Ergonomic suede neck pillows and contoured seat cushions tailored for supportive posture on every journey."
    }
  };

  function preloadServiceImages() {
    Object.values(SHOWCASE_ACCESSORY_MEDIA).forEach((entry) => {
      if (!entry || !entry.image || serviceImageCache.has(entry.image)) return;
      const img = new Image();
      img.decoding = "async";
      img.src = entry.image;
      const warm = () => {
        if (typeof img.decode === "function") {
          img.decode().catch(() => { });
        }
      };
      if (img.complete) warm();
      else img.addEventListener("load", warm, { once: true });
      serviceImageCache.set(entry.image, img);
    });
  }

  // ---- Utilities ----
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Price rendered as a glossy chip; enquiry / not-applicable values get their own state. */
  function priceChipHtml(value) {
    const text = String(value == null ? "" : value);
    let cls = "price-chip";
    if (/not applicable/i.test(text)) cls += " is-dash";
    else if (/enquiry/i.test(text)) cls += " is-muted";
    return `<span class="${cls}">${escapeHtml(text)}</span>`;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function whatsappUrl(message) {
    const num = CFG.contact.whatsappNumber;
    const text = message ? "?text=" + encodeURIComponent(message) : "";
    return "https://wa.me/" + num + text;
  }

  function frameFileName(prefix, indexOneBased, pad, ext) {
    return prefix + String(indexOneBased).padStart(pad, "0") + "." + ext;
  }

  function getFrameUrl(kind, zeroIndex) {
    const spec = CFG.frames[kind];
    if (Array.isArray(spec.clips) && spec.clips.length) {
      const versionSuffix = kind === "hero" ? "?v=20261217red" : "";
      let remaining = zeroIndex;
      for (let i = 0; i < spec.clips.length; i++) {
        const clip = spec.clips[i];
        if (remaining < clip.count) {
          return clip.dir + "/" + frameFileName(clip.prefix, remaining + 1, clip.pad, clip.ext) + versionSuffix;
        }
        remaining -= clip.count;
      }
      const lastClip = spec.clips[spec.clips.length - 1];
      return lastClip.dir + "/" + frameFileName(lastClip.prefix, lastClip.count, lastClip.pad, lastClip.ext) + versionSuffix;
    }
    const dir = framePool.isMobile ? spec.mobileDir : spec.desktopDir;
    return dir + "/" + frameFileName(spec.prefix, zeroIndex + 1, spec.pad, spec.ext);
  }

  function renderBackBarHtml(fallbackHash, rightHtml = "") {
    return `
      <div class="page-top-bar">
        <button type="button" class="page-back-btn" data-back-btn data-back-fallback="${escapeHtml(fallbackHash)}" aria-label="Go back">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13 8H3M3 8L7.5 3.5M3 8L7.5 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />
          </svg>
          <span>BACK</span>
        </button>
        ${rightHtml}
      </div>
    `;
  }

  function goBackInRouter(fallbackHash) {
    if (navHistoryStack.length > 0 && activeHistoryIdx > 0) {
      window.history.back();
      return;
    }
    window.location.hash = fallbackHash || "#/shop";
  }

  function mediaSlotHtml({ src, alt, fallbackName, cls = "", lazy = true }) {
    const fileLabel = fallbackName || (src ? src.split("/").pop() : "IMAGE");
    return `
      <div class="media-slot ${cls}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" ${lazy ? 'loading="lazy"' : ""}
             onerror="this.parentElement.classList.add('is-missing')" />
        <div class="media-fallback">
          <span class="media-fallback-tag">IMAGE PENDING</span>
          <span class="media-fallback-name">${escapeHtml(fileLabel)}</span>
        </div>
      </div>
    `;
  }

  function syncFrameResolutionForViewport() {
    const mobileNow = window.innerWidth < CFG.frames.mobileBreakpoint;
    if (framePool.isMobile === mobileNow) return;
    framePool.isMobile = mobileNow;
    const heroUsesClips = Array.isArray(CFG.frames.hero.clips) && CFG.frames.hero.clips.length > 0;
    if (!heroUsesClips) {
      framePool.hero = new Array(CFG.frames.hero.count);
      framePool.heroLoaded = new Array(CFG.frames.hero.count).fill(false);
    }
    framePool.dismantle = new Array(CFG.frames.dismantle.count);
    framePool.dismantleLoaded = new Array(CFG.frames.dismantle.count).fill(false);
    framePool.streamingStarted = false;
    if (currentRoute === "home") {
      startFramePreloading(false);
    }
  }

  function updateMotionClasses() {
    document.body.classList.toggle("reduced-motion", reducedMotionQuery.matches);
    document.body.classList.toggle("has-fine-cursor", canUseCustomCursor());
  }

  // ---- Minimal Circular Custom Cursor (desktop fine-pointer only) ----
  function initCustomCursor() {
    const cursorEl = document.getElementById("hz-cursor");
    if (!cursorEl) return;
    const ringEl = cursorEl.querySelector(".hz-cursor-ring");
    const dotEl = cursorEl.querySelector(".hz-cursor-dot");
    if (!ringEl || !dotEl) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let hasMoved = false;
    let insideWin = true;
    let overNativeOnly = false;
    let isHoveringInteractive = false;
    let cursorRaf = null;
    let clickPulseTimer = null;
    let lastTs = performance.now();

    const INTERACTIVE_SEL =
      'a, button:not(:disabled), [role="button"]:not([aria-disabled="true"]), summary, .service-slide, .hero-marquee-item, .marquee-cat-btn, .product-card-link, .hairline-row, .page-back-btn, .floating-home, .callout-card-btn, .callout-dot-btn, label[for], input[type="submit"]:not(:disabled), input[type="button"]:not(:disabled), input[type="checkbox"]:not(:disabled), input[type="radio"]:not(:disabled), [data-cursor]';

    function isNativeCursorControl(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.closest('button:disabled, input:disabled, [aria-disabled="true"]')) return true;
      const tag = el.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return true;
      if (tag === "INPUT") {
        const t = (el.getAttribute("type") || "text").toLowerCase();
        return ["text", "email", "tel", "password", "number", "search", "url"].includes(t);
      }
      return Boolean(el.closest('[contenteditable="true"]'));
    }

    function applyDotPosition() {
      dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
    }

    function applyRingPosition() {
      ringEl.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
    }

    function syncVisibility() {
      const enabled = canUseCustomCursor();
      cursorEl.classList.toggle("is-visible", enabled && hasMoved && insideWin);
      cursorEl.classList.toggle("is-native-hidden", enabled && overNativeOnly);
      cursorEl.classList.toggle("is-hover", enabled && isHoveringInteractive && !overNativeOnly);
    }

    function tickCursor(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!canUseCustomCursor() || !hasMoved || !insideWin) {
        cursorRaf = null;
        return;
      }

      const ease = 1 - Math.exp(-16 * dt);
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;

      const settled = Math.abs(mouseX - ringX) < 0.15 && Math.abs(mouseY - ringY) < 0.15;
      if (settled) {
        ringX = mouseX;
        ringY = mouseY;
      }
      applyRingPosition();

      if (!settled) {
        cursorRaf = requestAnimationFrame(tickCursor);
      } else {
        cursorRaf = null;
      }
    }

    function ensureCursorLoop() {
      if (cursorRaf === null && canUseCustomCursor() && hasMoved && insideWin) {
        lastTs = performance.now();
        cursorRaf = requestAnimationFrame(tickCursor);
      }
    }

    window.addEventListener(
      "pointermove",
      (ev) => {
        if (!canUseCustomCursor()) return;
        if (ev.pointerType && ev.pointerType !== "mouse" && ev.pointerType !== "pen") return;

        mouseX = ev.clientX;
        mouseY = ev.clientY;
        insideWin = true;
        if (!hasMoved) {
          hasMoved = true;
          ringX = mouseX;
          ringY = mouseY;
          applyRingPosition();
        }
        applyDotPosition();

        const targetEl = ev.target && ev.target.nodeType === 1 ? ev.target : null;
        overNativeOnly = isNativeCursorControl(targetEl);
        isHoveringInteractive = Boolean(targetEl && !overNativeOnly && targetEl.closest(INTERACTIVE_SEL));
        syncVisibility();
        ensureCursorLoop();
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerdown",
      (ev) => {
        if (!canUseCustomCursor()) return;
        if (ev.pointerType && ev.pointerType !== "mouse" && ev.pointerType !== "pen") return;
        cursorEl.classList.add("is-clicking");
        clearTimeout(clickPulseTimer);
        clickPulseTimer = window.setTimeout(() => {
          cursorEl.classList.remove("is-clicking");
        }, 180);
      },
      { passive: true }
    );

    window.addEventListener(
      "pointerup",
      () => {
        if (!cursorEl.classList.contains("is-clicking")) return;
        clearTimeout(clickPulseTimer);
        clickPulseTimer = window.setTimeout(() => {
          cursorEl.classList.remove("is-clicking");
        }, 90);
      },
      { passive: true }
    );

    document.addEventListener(
      "mouseleave",
      () => {
        insideWin = false;
        syncVisibility();
      },
      { passive: true }
    );

    window.addEventListener(
      "blur",
      () => {
        insideWin = false;
        cursorEl.classList.remove("is-clicking");
        syncVisibility();
      },
      { passive: true }
    );

    const onCapChange = () => {
      updateMotionClasses();
      if (!canUseCustomCursor() && cursorRaf !== null) {
        cancelAnimationFrame(cursorRaf);
        cursorRaf = null;
      }
      syncVisibility();
    };
    finePointerQuery.addEventListener("change", onCapChange);
    coarsePointerQuery.addEventListener("change", onCapChange);
    reducedMotionQuery.addEventListener("change", onCapChange);
    window.addEventListener("resize", onCapChange, { passive: true });
  }

  // ---- Chrome Initialization (Footer, Contact, Badges) ----
  function syncGlobalChrome() {
    const addr = CFG.contact.address;
    const footerAddr = document.getElementById("footer-address");
    const mobileAddr = document.getElementById("mobile-menu-addr");
    const footerPhone = document.getElementById("footer-phone");
    const footerEmail = document.getElementById("footer-email");
    const footerHours = document.getElementById("footer-hours");
    const footerCopy = document.getElementById("footer-copyright");
    const floatingWa = document.getElementById("floating-wa");

    if (footerAddr) footerAddr.textContent = addr;
    if (mobileAddr) mobileAddr.textContent = addr;
    if (footerPhone) {
      footerPhone.textContent = CFG.contact.phoneDisplay;
      footerPhone.href = "tel:" + CFG.contact.phoneTel;
    }
    if (footerEmail) {
      if (CFG.contact.email) {
        footerEmail.textContent = CFG.contact.email;
        footerEmail.href = "mailto:" + CFG.contact.email;
        footerEmail.hidden = false;
      } else {
        footerEmail.remove();
      }
    }
    if (footerHours) footerHours.textContent = CFG.contact.hours;
    if (footerCopy) footerCopy.textContent = CFG.brand.copyright;
    if (floatingWa) {
      floatingWa.href = whatsappUrl("Hi ROYAL CAR ACCESSORIES, I have a question about upgrades/accessories.");
    }

    updateAuthLinks();
    updateCartBadges();
  }

  function updateAuthLinks() {
    const user = STORE.auth.getUser();
    const avatarSvg = navAuthLink ? navAuthLink.querySelector(".nav-avatar-svg") : null;
    const avatarInitial = navAuthLink ? navAuthLink.querySelector(".nav-avatar-initial") : null;

    if (user) {
      const firstName = user.name.split(/\s+/)[0] || "Account";
      const initial = firstName.charAt(0).toUpperCase() || "A";
      if (navAuthLink) {
        navAuthLink.classList.add("is-authenticated");
        navAuthLink.href = "#/account";
        navAuthLink.setAttribute("aria-label", firstName + " Account");
        navAuthLink.setAttribute("title", firstName + " · Account");
        if (avatarSvg) avatarSvg.hidden = true;
        if (avatarInitial) {
          avatarInitial.textContent = initial;
          avatarInitial.hidden = false;
        }
      }
      if (mobileMenuAuthLink) {
        mobileMenuAuthLink.textContent = firstName.toUpperCase() + " · ACCOUNT";
        mobileMenuAuthLink.href = "#/account";
      }
      if (footerAuthLink) {
        footerAuthLink.textContent = "Account (" + firstName + ")";
        footerAuthLink.href = "#/account";
      }
    } else {
      if (navAuthLink) {
        navAuthLink.classList.remove("is-authenticated");
        navAuthLink.href = "#/login";
        navAuthLink.setAttribute("aria-label", "Login or register");
        navAuthLink.setAttribute("title", "Login");
        if (avatarSvg) avatarSvg.hidden = false;
        if (avatarInitial) {
          avatarInitial.textContent = "";
          avatarInitial.hidden = true;
        }
      }
      if (mobileMenuAuthLink) {
        mobileMenuAuthLink.textContent = "LOGIN";
        mobileMenuAuthLink.href = "#/login";
      }
      if (footerAuthLink) {
        footerAuthLink.textContent = "Login";
        footerAuthLink.href = "#/login";
      }
    }
  }

  function updateCartBadges() {
    const count = STORE.getCartCount();
    if (navCartCount) navCartCount.textContent = String(count);
    if (mobileMenuCartCount) mobileMenuCartCount.textContent = String(count);
  }

  let cartAnimTimer = null;
  function triggerCartTruckAnimation() {
    if (!navCartBtn || reducedMotionQuery.matches) return;
    navCartBtn.classList.remove("is-truck-animating");
    void navCartBtn.offsetWidth;
    navCartBtn.classList.add("is-truck-animating");
    clearTimeout(cartAnimTimer);
    cartAnimTimer = window.setTimeout(() => {
      navCartBtn.classList.remove("is-truck-animating");
    }, 820);
  }

  function scrollToWithNavOffset(el) {
    if (!el) return;
    const navH = navEl ? navEl.offsetHeight : 76;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - navH - 12);
    window.scrollTo({
      top,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth"
    });
  }

  // ---- Preloader & Frame Streaming ----
  function loadSingleFrame(kind, index) {
    return new Promise((resolve) => {
      if (kind === "hero" && framePool.heroLoaded[index]) return resolve();
      if (kind === "dismantle" && framePool.dismantleLoaded[index]) return resolve();

      const img = new Image();
      img.decoding = "async";
      img.src = getFrameUrl(kind, index);

      const finish = () => {
        const markReady = () => {
          if (kind === "hero") {
            framePool.hero[index] = img;
            framePool.heroLoaded[index] = true;
          } else {
            framePool.dismantle[index] = img;
            framePool.dismantleLoaded[index] = true;
          }
          frameLoadedTick++;
          resolve();
        };

        if (typeof img.decode === "function") {
          img.decode().then(markReady).catch(markReady);
        } else {
          markReady();
        }
      };

      img.onload = finish;
      img.onerror = () => resolve();
    });
  }

  async function runQueuedLoads(tasks, concurrency = 6) {
    let cursor = 0;
    async function worker() {
      while (cursor < tasks.length) {
        const current = cursor++;
        await tasks[current]();
      }
    }
    const workers = [];
    for (let i = 0; i < Math.min(concurrency, tasks.length); i++) {
      workers.push(worker());
    }
    await Promise.all(workers);
  }

  async function startFramePreloading(withOverlay) {
    if (framePool.streamingStarted) return;
    framePool.streamingStarted = true;

    const batchCount = Math.min(CFG.frames.preloadBatchHero, CFG.frames.hero.count);

    if (withOverlay && !preloaderStarted && !reducedMotionQuery.matches) {
      preloaderStarted = true;
      preloaderEl.classList.remove("is-hidden");
      let done = 0;
      const tasks = [];
      for (let i = 0; i < batchCount; i++) {
        tasks.push(async () => {
          await loadSingleFrame("hero", i);
          done++;
          const pct = Math.round((done / batchCount) * 100);
          if (preloaderBar) preloaderBar.style.transform = `scaleX(${pct / 100})`;
          if (preloaderPct) preloaderPct.textContent = String(pct).padStart(3, "0");
        });
      }
      await runQueuedLoads(tasks, 6);
      preloaderFinished = true;
      preloaderEl.classList.add("is-hidden");
    } else {
      preloaderFinished = true;
      preloaderEl.classList.add("is-hidden");
      const firstBatch = [];
      for (let i = 0; i < batchCount; i++) {
        firstBatch.push(() => loadSingleFrame("hero", i));
      }
      await runQueuedLoads(firstBatch, 6);
    }

    // Stream remaining hero frames and dismantle frames evenly so intermediate angles, clip seams & explosion scrub immediately
    const totalHero = CFG.frames.hero.count;
    const seenHero = new Set();
    for (let i = 0; i < batchCount; i++) seenHero.add(i);
    const restHero = [];
    const queueHero = (idx) => {
      if (idx >= 0 && idx < totalHero && !seenHero.has(idx)) {
        seenHero.add(idx);
        restHero.push(() => loadSingleFrame("hero", idx));
      }
    };
    if (Array.isArray(CFG.frames.hero.clips)) {
      let boundary = 0;
      CFG.frames.hero.clips.forEach((clip) => {
        if (boundary > 0) {
          queueHero(boundary - 1);
          queueHero(boundary);
        }
        boundary += clip.count;
      });
    }
    queueHero(totalHero - 1);
    [16, 8, 4, 2, 1].forEach((stride) => {
      for (let i = batchCount; i < totalHero; i += stride) queueHero(i);
    });

    const totalDis = CFG.frames.dismantle.count;
    const seenDis = new Set();
    const dismantleTasks = [];
    const queueDis = (idx) => {
      if (idx >= 0 && idx < totalDis && !seenDis.has(idx)) {
        seenDis.add(idx);
        dismantleTasks.push(() => loadSingleFrame("dismantle", idx));
      }
    };
    // Ensure frame 0 (first frame) and progressive intermediate strides load first so animation never jumps straight to the end
    queueDis(0);
    [8, 4, 2, 1].forEach((stride) => {
      for (let i = 0; i < totalDis; i += stride) queueDis(i);
    });
    queueDis(totalDis - 1);

    await Promise.all([runQueuedLoads(restHero, 6), runQueuedLoads(dismantleTasks, 4)]);
  }

  function findNearestLoadedImage(kind, targetIndex) {
    const arr = kind === "hero" ? framePool.hero : framePool.dismantle;
    const loaded = kind === "hero" ? framePool.heroLoaded : framePool.dismantleLoaded;
    if (loaded[targetIndex] && arr[targetIndex]) return arr[targetIndex];
    for (let offset = 1; offset < arr.length; offset++) {
      const prev = targetIndex - offset;
      if (prev >= 0 && loaded[prev] && arr[prev]) return arr[prev];
      const next = targetIndex + offset;
      if (next < arr.length && loaded[next] && arr[next]) return arr[next];
    }
    return null;
  }

  function smoothstep01(t) {
    const c = clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  }

  // Localized bottom-right Gemini sparkle removal on rendered video frames
  function removeCornerSparkle(ctx, drawX, drawY, drawW, drawH, canvasW, canvasH) {
    if (drawW < 40 || drawH < 40) return;

    const px0 = Math.floor(drawX + drawW * 0.880);
    const py0 = Math.floor(drawY + drawH * 0.790);
    const px1 = Math.ceil(drawX + drawW * 0.931);
    const py1 = Math.ceil(drawY + drawH * 0.874);

    const x0 = Math.max(0, px0);
    const y0 = Math.max(0, py0);
    const x1 = Math.min(canvasW, px1);
    const y1 = Math.min(canvasH, py1);
    const pw = x1 - x0;
    const ph = y1 - y0;
    if (pw < 2 || ph < 2) return;

    const padX = Math.max(8, Math.round(pw * 0.4));
    const padY = Math.max(6, Math.round(ph * 0.3));
    const rx = Math.max(0, x0 - padX);
    const rxEnd = Math.min(canvasW, x1 + padX);
    const ry = Math.max(0, y0 - padY);
    const ryEnd = Math.min(canvasH, y1 + padY);
    const rw = rxEnd - rx;
    const rh = ryEnd - ry;

    const leftSpan = x0 - rx;
    const rightSpan = rxEnd - x1;
    const topSpan = y0 - ry;
    const bottomSpan = ryEnd - y1;
    if ((leftSpan < 2 && rightSpan < 2) || (topSpan < 2 && bottomSpan < 2)) return;

    const imgData = ctx.getImageData(rx, ry, rw, rh);
    const d = imgData.data;
    const localStartX = x0 - rx;
    const localEndX = x1 - rx;
    const localStartY = y0 - ry;
    const localEndY = y1 - ry;
    const cx = localStartX + pw * 0.5;
    const cy = localStartY + ph * 0.5;
    const halfW = Math.max(1, pw * 0.5);
    const halfH = Math.max(1, ph * 0.5);

    for (let ly = localStartY; ly < localEndY; ly++) {
      const rowOff = ly * rw * 4;
      const ny = Math.abs((ly + 0.5 - cy) / halfH);
      const envHalfX = Math.max(0, Math.floor(halfW * Math.pow(Math.max(0, 1.25 - Math.pow(ny, 0.82)), 1 / 0.82)));
      const cleanLeft = Math.max(0, Math.round(cx - envHalfX) - 1);
      const cleanRight = Math.min(rw - 1, Math.round(cx + envHalfX) + 1);

      for (let lx = localStartX; lx < localEndX; lx++) {
        const nx = Math.abs((lx + 0.5 - cx) / halfW);
        const starDist = Math.pow(nx, 0.82) + Math.pow(ny, 0.82);
        if (starDist >= 1.25) continue;

        const alpha = smoothstep01((1.25 - starDist) / 0.22);
        const envHalfY = Math.max(0, Math.floor(halfH * Math.pow(Math.max(0, 1.25 - Math.pow(nx, 0.82)), 1 / 0.82)));
        const cleanTop = Math.max(0, Math.round(cy - envHalfY) - 1);
        const cleanBottom = Math.min(rh - 1, Math.round(cy + envHalfY) + 1);

        const spanU = cleanRight > cleanLeft ? (lx - cleanLeft) / (cleanRight - cleanLeft) : 0.5;
        const spanV = cleanBottom > cleanTop ? (ly - cleanTop) / (cleanBottom - cleanTop) : 0.5;
        const outIdx = rowOff + lx * 4;

        const sampL = leftSpan >= 2 ? Math.max(0, cleanLeft - Math.min(leftSpan - 1, Math.max(0, lx - cleanLeft))) : cleanRight;
        const sampR = rightSpan >= 2 ? Math.min(rw - 1, cleanRight + Math.min(rightSpan - 1, Math.max(0, cleanRight - lx))) : cleanLeft;
        const sampT = topSpan >= 2 ? Math.max(0, cleanTop - Math.min(topSpan - 1, Math.max(0, ly - cleanTop))) : cleanBottom;
        const sampB = bottomSpan >= 2 ? Math.min(rh - 1, cleanBottom + Math.min(bottomSpan - 1, Math.max(0, cleanBottom - ly))) : cleanTop;

        const sLIdx = rowOff + sampL * 4;
        const sRIdx = rowOff + sampR * 4;
        const eLIdx = rowOff + cleanLeft * 4;
        const eRIdx = rowOff + cleanRight * 4;

        const sTIdx = (sampT * rw + lx) * 4;
        const sBIdx = (sampB * rw + lx) * 4;
        const eTIdx = (cleanTop * rw + lx) * 4;
        const eBIdx = (cleanBottom * rw + lx) * 4;

        for (let c = 0; c < 3; c++) {
          const hRecon = (d[sLIdx + c] * (1 - spanU) + d[sRIdx + c] * spanU) * 0.6 +
            (d[eLIdx + c] * (1 - spanU) + d[eRIdx + c] * spanU) * 0.4;
          const vRecon = (d[sTIdx + c] * (1 - spanV) + d[sBIdx + c] * spanV) * 0.6 +
            (d[eTIdx + c] * (1 - spanV) + d[eBIdx + c] * spanV) * 0.4;
          const recon = hRecon * 0.5 + vRecon * 0.5;
          d[outIdx + c] = Math.round(d[outIdx + c] * (1 - alpha) + recon * alpha);
        }
      }
    }

    ctx.putImageData(imgData, rx, ry);
  }

  function createHeroGoldRenderer(canvas) {
    if (!canvas) return null;
    const gl =
      canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: false }) ||
      canvas.getContext("experimental-webgl", { alpha: false, antialias: false });
    if (!gl) return null;

    const vertSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fragSrc = `
      precision mediump float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform vec2 uCanvasSize;
      uniform vec2 uImgSize;
      uniform float uTime;
      uniform float uFrameIdx;
      uniform float uIsPortrait;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.04 + vec2(11.3, 7.1);
          a *= 0.5;
        }
        return v;
      }

      // Rich burnished Metallic Gold palette (deep bronze -> antique gold -> royal gold -> warm champagne peak)
      // Carefully balanced so highlights gleam like real molten gold and never clip into lemon yellow.
      vec3 goldRamp(float e) {
        vec3 cVoid   = vec3(0.014, 0.009, 0.004); // Obsidian void between flames
        vec3 cBronze = vec3(0.235, 0.141, 0.024); // #3C2406 dark burnished bronze
        vec3 cAntiq  = vec3(0.478, 0.310, 0.055); // #7A4F0E deep antique gold
        vec3 cDeep   = vec3(0.678, 0.482, 0.086); // #AD7B16 deep metallic gold
        vec3 cRoyal  = vec3(0.812, 0.624, 0.176); // #CF9F2D rich royal gold
        vec3 cSpec   = vec3(0.925, 0.776, 0.345); // #ECC658 warm reflective gold highlight

        vec3 col = mix(cVoid, cBronze, smoothstep(0.05, 0.26, e));
        col = mix(col, cAntiq,  smoothstep(0.24, 0.48, e));
        col = mix(col, cDeep,   smoothstep(0.46, 0.70, e));
        col = mix(col, cRoyal,  smoothstep(0.68, 0.88, e));
        col = mix(col, cSpec,   smoothstep(0.86, 1.00, e));
        return col;
      }

      float inBox(vec2 uv, vec4 b, float feather) {
        float x = smoothstep(b.x - feather, b.x, uv.x) * (1.0 - smoothstep(b.z, b.z + feather, uv.x));
        float y = smoothstep(b.y - feather, b.y, uv.y) * (1.0 - smoothstep(b.w, b.w + feather, uv.y));
        return x * y;
      }

      float ellipseMask(vec2 uv, vec2 c, vec2 r, float feather) {
        vec2 d = (uv - c) / max(r, vec2(0.001));
        return 1.0 - smoothstep(1.0 - feather, 1.0 + feather, length(d));
      }

      void main() {
        vec2 uv = vUv;
        float cAspect = uCanvasSize.x / max(uCanvasSize.y, 1.0);
        float iAspect = uImgSize.x / max(uImgSize.y, 1.0);

        vec2 imgUv = uv;
        float edgeAlpha = 1.0;

        if (uIsPortrait < 0.5) {
          // Desktop landscape: exact full-bleed cover fit
          if (cAspect > iAspect) {
            float sy = iAspect / cAspect;
            imgUv.y = 0.5 + (uv.y - 0.5) * sy;
          } else {
            float sx = cAspect / iAspect;
            imgUv.x = 0.5 + (uv.x - 0.5) * sx;
          }
        } else {
          // Mobile portrait: uncropped car cleanly scaled + feathered into obsidian gold studio
          float drawW = 1.22;
          float drawH = (drawW * cAspect) / iAspect;
          float topY = max(0.16, 0.265);
          imgUv.x = 0.5 + (uv.x - 0.5) / drawW;
          imgUv.y = (uv.y - topY) / drawH;
          float inside = step(0.0, imgUv.y) * step(imgUv.y, 1.0);
          float topFade = smoothstep(0.0, 0.20, imgUv.y);
          float botFade = 1.0 - smoothstep(0.80, 1.0, imgUv.y);
          edgeAlpha = inside * topFade * botFade;
        }

        // Remove faint grey corner sparkle watermark in bottom-right corner
        vec2 sampleUv = clamp(imgUv, 0.0, 1.0);
        float wmMask = inBox(sampleUv, vec4(0.876, 0.785, 0.934, 0.906), 0.014);
        vec3 rawCol = texture2D(uTex, sampleUv).rgb;
        if (wmMask > 0.01) {
          vec3 cleanFloor = texture2D(uTex, clamp(sampleUv - vec2(0.075, 0.0), 0.0, 1.0)).rgb;
          rawCol = mix(rawCol, cleanFloor, wmMask);
        }

        // Clip-aware car silhouette & red tail-light protection masks (verified across f2..f5)
        float f = uFrameIdx;
        float t2 = clamp(f / 95.0, 0.0, 1.0);
        float t3 = clamp((f - 96.0) / 95.0, 0.0, 1.0);
        float w2 = 1.0 - smoothstep(78.0, 96.0, f);
        float w3 = smoothstep(78.0, 96.0, f) * (1.0 - smoothstep(174.0, 192.0, f));
        float w4 = smoothstep(174.0, 192.0, f) * (1.0 - smoothstep(270.0, 288.0, f));
        float w5 = smoothstep(270.0, 288.0, f);

        // Car body silhouette mask (blocks live smoke overlay from washing over the glossy jet-black paint)
        vec2 c2 = vec2(0.50, 0.58); vec2 r2 = mix(vec2(0.215, 0.245), vec2(0.088, 0.115), t2);
        vec2 c3 = vec2(0.49, 0.57); vec2 r3 = mix(vec2(0.088, 0.115), vec2(0.335, 0.185), t3);
        vec2 c4 = vec2(0.49, 0.56); vec2 r4 = vec2(0.335, 0.205);
        vec2 c5 = vec2(0.50, 0.57); vec2 r5 = vec2(0.305, 0.235);

        float carMask = clamp(
          ellipseMask(sampleUv, c2, r2, 0.22) * w2 +
          ellipseMask(sampleUv, c3, r3, 0.22) * w3 +
          ellipseMask(sampleUv, c4, r4, 0.22) * w4 +
          ellipseMask(sampleUv, c5, r5, 0.22) * w5,
          0.0, 1.0
        );

        // Exact pixel separation: keep pure jet-black paint, cool-white headlights & badges neutral;
        // convert ALL red/pink flames, smoke, road speckles & body reflections into metallic gold,
        // preserving ONLY the actual rear LED tail lights scaled cleanly with the vehicle.
        float luma = dot(rawCol, vec3(0.2126, 0.7152, 0.0722));
        float maxC = max(rawCol.r, max(rawCol.g, rawCol.b));
        float minC = min(rawCol.r, min(rawCol.g, rawCol.b));
        float sat = (maxC - minC) / max(maxC, 0.0001);
        float rExcess = max(0.0, rawCol.r - max(rawCol.g, rawCol.b));
        // Protect ONLY true cool/neutral whites & blues (headlights, BMW roundel, chrome) — NEVER pink/red glow!
        float isCoolWhite = smoothstep(0.74, 0.92, rawCol.b / max(rawCol.r, 0.001)) * smoothstep(0.72, 0.90, rawCol.g / max(rawCol.r, 0.001));

        // Local darkness check (4 samples): actual LED tail lights sit embedded in dark trunk paint
        float lUp    = dot(texture2D(uTex, clamp(sampleUv + vec2(0.0, -0.022), 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722));
        float lDown  = dot(texture2D(uTex, clamp(sampleUv + vec2(0.0,  0.022), 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722));
        float lLeft  = dot(texture2D(uTex, clamp(sampleUv + vec2(-0.022, 0.0), 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722));
        float lRight = dot(texture2D(uTex, clamp(sampleUv + vec2( 0.022, 0.0), 0.0, 1.0)).rgb, vec3(0.2126, 0.7152, 0.0722));
        float minNeigh = min(min(lUp, lDown), min(lLeft, lRight));
        float onDarkCarBody = 1.0 - smoothstep(0.04, 0.11, minNeigh);

        // Scale-tracked rear LED tail-light ellipses (zero overlap with roof, bonnet, side doors, or smoke!)
        float zoom2 = mix(1.0, 0.36, t2);
        vec2 tailC2 = vec2(0.50, 0.548);
        vec2 tailR2 = vec2(0.185, 0.036) * zoom2;
        float tailZone2 = ellipseMask(sampleUv, tailC2, tailR2, 0.25) * (1.0 - ellipseMask(sampleUv, tailC2, vec2(0.036 * zoom2, 0.05), 0.2));

        vec2 tailC3 = mix(vec2(0.50, 0.558), vec2(0.185, 0.535), t3);
        vec2 tailR3 = mix(vec2(0.068, 0.022), vec2(0.055, 0.024), t3);
        float tailZone3 = ellipseMask(sampleUv, tailC3, tailR3, 0.25);

        float tailZone4 = ellipseMask(sampleUv, vec2(0.175, 0.535), vec2(0.048, 0.024), 0.25);
        float tailZone = clamp(tailZone2 * w2 + tailZone3 * w3 + tailZone4 * w4, 0.0, 1.0);

        float isTailLed = tailZone * onDarkCarBody * smoothstep(0.46, 0.68, rawCol.r) * smoothstep(0.62, 0.86, sat) * (1.0 - smoothstep(0.16, 0.34, rawCol.g));

        // Convert ALL red/crimson/pink environmental flames, smoke, road speckles & body reflections to metallic gold
        float isFlameRed = smoothstep(0.020, 0.11, rExcess) * smoothstep(0.14, 0.42, sat) * (1.0 - isCoolWhite);
        float goldSelect = isFlameRed * (1.0 - isTailLed);

        // Real continuous domain-warped fBM fire & volumetric smoke field (runs independently of scroll!)
        vec2 fireP = vec2((uv.x - 0.5) * 3.1 * (uIsPortrait > 0.5 ? 0.72 : 1.0), (1.0 - uv.y) * 2.5);
        vec2 q = vec2(
          fbm(fireP + vec2(0.0, -uTime * 0.26)),
          fbm(fireP + vec2(5.2, -uTime * 0.34 + 1.3))
        );
        vec2 r = vec2(
          fbm(fireP + 2.3 * q + vec2(1.7, -uTime * 0.48)),
          fbm(fireP + 2.3 * q + vec2(8.3, -uTime * 0.62))
        );
        float smokeField = fbm(fireP * 1.2 + 1.8 * r + vec2(0.0, -uTime * 0.24));
        float rawFlame = fbm(fireP * 1.75 + 2.2 * r + vec2(0.0, -uTime * 0.60));
        float flameRidge = pow(clamp(1.0 - abs(rawFlame * 2.0 - 1.0), 0.0, 1.0), 2.35);
        float liveEnergy = clamp(smokeField * 0.48 + flameRidge * 0.68, 0.0, 1.0);

        // Transform existing flame/smoke/reflection pixels into high-contrast burnished metallic gold
        float rawE = clamp(max(luma * 1.04, rawCol.r * 0.86 - 0.08), 0.0, 1.0);
        float flameE = pow(smoothstep(0.11, 0.96, rawE), 1.32);
        float surge = mix(0.86, 0.70 + 0.36 * liveEnergy, 1.0 - carMask * 0.90);
        vec3 bakedGold = goldRamp(clamp(flameE * surge, 0.0, 0.98));

        // Preserve glossy neutral jet black & white badges/headlights/red LEDs intact
        vec3 baseCol = mix(rawCol, bakedGold, goldSelect);

        // Keep car body black deep & neutral (zero yellow haze on paint, windows, or diffuser)
        float pureBlackKeep = carMask * (1.0 - smoothstep(0.04, 0.16, maxC));
        baseCol = mix(baseCol, rawCol * 0.90, pureBlackKeep);

        // Independent volumetric metallic-gold fire & bronze smoke billowing behind flanks & floor
        float bgMask = 1.0 - carMask;
        float flankShape = smoothstep(0.08, 0.32, abs(uv.x - 0.5)) * 0.78 + 0.24;
        float vertShape = smoothstep(0.05, 0.55, uv.y) * (1.0 - smoothstep(0.75, 0.98, uv.y) * 0.48);
        float floorZone = smoothstep(0.74, 0.88, uv.y);

        float volDensity = smoothstep(0.36, 0.90, liveEnergy) * vertShape * flankShape;
        float shapedVol = pow(volDensity, 1.65) * (0.34 + 0.36 * smoothstep(0.12, 0.65, rawE + 0.14));
        vec3 liveGold = goldRamp(clamp(shapedVol * 0.95, 0.0, 0.96)) * bgMask;

        // Soft screen composite (never blows out into neon/lemon yellow!)
        vec3 finalCol = mix(vec3(0.014, 0.010, 0.006), baseCol, edgeAlpha);
        vec3 liveLayer = liveGold * 0.42;
        finalCol = 1.0 - (1.0 - finalCol) * (1.0 - liveLayer);

        // Subtle shimmering burnished gold reflection across wet floor
        float floorShimmer = floorZone * bgMask * smoothstep(0.38, 0.86, fbm(vec2(uv.x * 9.0, uv.y * 4.5 - uTime * 0.42))) * 0.16;
        finalCol = 1.0 - (1.0 - finalCol) * (1.0 - goldRamp(0.74) * floorShimmer);

        // Crisp floating champagne-gold sparks / embers (subtle, never noisy)
        vec2 sparkGrid = vec2(uv.x * 18.0, uv.y * 11.0 + uTime * 1.25);
        vec2 sCell = floor(sparkGrid);
        vec2 sF = fract(sparkGrid) - 0.5;
        float sSeed = hash21(sCell);
        vec2 sOff = vec2(sin(uTime * 1.7 + sSeed * 19.0) * 0.24, (hash21(sCell + 3.7) - 0.5) * 0.34);
        float sDist = length(sF - sOff);
        float sBright = step(0.86, sSeed) * smoothstep(0.085, 0.0, sDist) * (0.45 + 0.55 * sin(uTime * 4.0 + sSeed * 25.0));
        float sparkMask = bgMask * smoothstep(0.94, 0.10, uv.y);
        finalCol = finalCol + vec3(0.92, 0.74, 0.28) * sBright * sparkMask * 0.78;

        gl_FragColor = vec4(clamp(finalCol, 0.0, 1.0), 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uTex = gl.getUniformLocation(prog, "uTex");
    const uCanvasSize = gl.getUniformLocation(prog, "uCanvasSize");
    const uImgSize = gl.getUniformLocation(prog, "uImgSize");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uFrameIdx = gl.getUniformLocation(prog, "uFrameIdx");
    const uIsPortrait = gl.getUniformLocation(prog, "uIsPortrait");

    gl.uniform1i(uTex, 0);

    let hasFrame = false;
    let imgW = 1920;
    let imgH = 1080;
    let lastW = 0;
    let lastH = 0;

    return {
      setFrame(img) {
        if (!img || !img.naturalWidth) return;
        imgW = img.naturalWidth;
        imgH = img.naturalHeight;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        hasFrame = true;
      },
      render(timeSec, frameIdx) {
        if (!hasFrame) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        const targetW = Math.max(1, Math.round(rect.width * dpr));
        const targetH = Math.max(1, Math.round(rect.height * dpr));
        if (targetW !== lastW || targetH !== lastH) {
          canvas.width = targetW;
          canvas.height = targetH;
          gl.viewport(0, 0, targetW, targetH);
          lastW = targetW;
          lastH = targetH;
        }
        gl.uniform2f(uCanvasSize, targetW, targetH);
        gl.uniform2f(uImgSize, imgW, imgH);
        gl.uniform1f(uTime, timeSec);
        gl.uniform1f(uFrameIdx, frameIdx);
        gl.uniform1f(uIsPortrait, rect.height > rect.width ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      dispose() {
        gl.deleteTexture(tex);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    };
  }

  function drawFrameToCanvas(canvas, img) {
    if (!canvas || !img || !img.naturalWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isDismantle = canvas.id === "dismantle-canvas";
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, targetW, targetH);

    const isPortrait = rect.height > rect.width;
    const isMobileCanvas = window.innerWidth < CFG.frames.mobileBreakpoint || isPortrait;
    const imgRatio = img.naturalWidth / img.naturalHeight;

    let drawW, drawH, drawX, drawY;
    if (isDismantle) {
      // Wheel dismantle: fit 100% uncropped wheel & exploded components inside safe callout stage
      const safeTop = !isMobileCanvas
        ? Math.round((rect.width < 1180 ? 156 : 168) * dpr)
        : Math.round(4 * dpr);
      const safeBottom = Math.round((isMobileCanvas ? 4 : 104) * dpr);
      const safeSide = Math.round((isMobileCanvas ? 4 : 24) * dpr);
      const availW = Math.max(40, targetW - safeSide * 2);
      const availH = Math.max(40, targetH - safeTop - safeBottom);
      const availRatio = availW / availH;

      if (availRatio > imgRatio) {
        drawH = availH;
        drawW = availH * imgRatio;
      } else {
        drawW = availW;
        drawH = availW / imgRatio;
      }
      drawX = (targetW - drawW) / 2;
      drawY = safeTop + (availH - drawH) / 2;

      const calloutsLayer = document.getElementById("dismantle-callouts");
      if (calloutsLayer) {
        calloutsLayer.style.setProperty("--w-x", (drawX / dpr).toFixed(2) + "px");
        calloutsLayer.style.setProperty("--w-y", (drawY / dpr).toFixed(2) + "px");
        calloutsLayer.style.setProperty("--w-w", (drawW / dpr).toFixed(2) + "px");
        calloutsLayer.style.setProperty("--w-h", (drawH / dpr).toFixed(2) + "px");
        syncDismantleConnectors();
      }
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      removeCornerSparkle(ctx, drawX, drawY, drawW, drawH, targetW, targetH);
    } else if (!isPortrait) {
      // Hero landscape (desktop): full-bleed cover-fit edge-to-edge
      const boxRatio = targetW / targetH;
      if (boxRatio > imgRatio) {
        drawW = targetW;
        drawH = targetW / imgRatio;
      } else {
        drawH = targetH;
        drawW = targetH * imgRatio;
      }
      drawX = (targetW - drawW) / 2;
      drawY = (targetH - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      removeCornerSparkle(ctx, drawX, drawY, drawW, drawH, targetW, targetH);
    } else {
      // Hero portrait (mobile fallback): original sharp car cleanly scaled + feathered
      ctx.clearRect(0, 0, targetW, targetH);

      drawW = Math.round(targetW * 1.22);
      drawH = Math.round(drawW / imgRatio);
      drawX = Math.round((targetW - drawW) / 2);
      drawY = Math.round(Math.max(138, targetH * 0.265));

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      removeCornerSparkle(ctx, drawX, drawY, drawW, drawH, targetW, targetH);

      // Softly dissolve top and bottom edges of the 16:9 frame into transparency (zero box seams)
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";

      const topMaskH = Math.round(drawH * 0.22);
      const topMask = ctx.createLinearGradient(0, drawY - 1, 0, drawY + topMaskH);
      topMask.addColorStop(0, "rgba(0, 0, 0, 1)");
      topMask.addColorStop(0.35, "rgba(0, 0, 0, 0.72)");
      topMask.addColorStop(0.7, "rgba(0, 0, 0, 0.25)");
      topMask.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = topMask;
      ctx.fillRect(0, drawY - 1, targetW, topMaskH + 2);

      const botMaskH = Math.round(drawH * 0.20);
      const botMaskStart = drawY + drawH - botMaskH;
      const botMask = ctx.createLinearGradient(0, botMaskStart, 0, drawY + drawH + 1);
      botMask.addColorStop(0, "rgba(0, 0, 0, 0)");
      botMask.addColorStop(0.35, "rgba(0, 0, 0, 0.22)");
      botMask.addColorStop(0.7, "rgba(0, 0, 0, 0.70)");
      botMask.addColorStop(1, "rgba(0, 0, 0, 1)");
      ctx.fillStyle = botMask;
      ctx.fillRect(0, botMaskStart, targetW, botMaskH + 2);

      // Paint continuous studio atmosphere & wet floor ember glow behind the feathered car
      ctx.globalCompositeOperation = "destination-over";

      const floorGlowY = drawY + Math.round(drawH * 0.88);
      const floorSheen = ctx.createRadialGradient(
        targetW * 0.5,
        floorGlowY,
        targetW * 0.04,
        targetW * 0.5,
        floorGlowY + targetH * 0.08,
        targetW * 0.85
      );
      floorSheen.addColorStop(0, "rgba(201, 152, 46, 0.24)");
      floorSheen.addColorStop(0.45, "rgba(130, 88, 16, 0.14)");
      floorSheen.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = floorSheen;
      ctx.fillRect(0, Math.max(0, floorGlowY - 60), targetW, targetH - Math.max(0, floorGlowY - 60));

      const haloY = drawY + Math.round(drawH * 0.52);
      const skyHalo = ctx.createRadialGradient(
        targetW * 0.5,
        haloY,
        targetW * 0.06,
        targetW * 0.5,
        haloY,
        targetW * 0.96
      );
      skyHalo.addColorStop(0, "rgba(201, 152, 46, 0.22)");
      skyHalo.addColorStop(0.5, "rgba(138, 94, 18, 0.12)");
      skyHalo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = skyHalo;
      ctx.fillRect(0, 0, targetW, targetH);

      const topSpot = ctx.createRadialGradient(
        targetW * 0.5,
        targetH * 0.14,
        targetW * 0.05,
        targetW * 0.5,
        targetH * 0.18,
        targetW * 0.92
      );
      topSpot.addColorStop(0, "rgba(191, 196, 201, 0.14)");
      topSpot.addColorStop(0.5, "rgba(52, 58, 64, 0.18)");
      topSpot.addColorStop(1, "rgba(23, 26, 30, 0)");
      ctx.fillStyle = topSpot;
      ctx.fillRect(0, 0, targetW, targetH);

      const showroomBg = ctx.createLinearGradient(0, 0, 0, targetH);
      showroomBg.addColorStop(0, "#171A1E");
      showroomBg.addColorStop(0.55, "#292D32");
      showroomBg.addColorStop(0.82, "#343A40");
      showroomBg.addColorStop(1, "#171A1E");
      ctx.fillStyle = showroomBg;
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.restore();
    }
  }

  function syncDismantleConnectors() {
    const layer = document.getElementById("dismantle-callouts");
    const svg = document.getElementById("dismantle-svg");
    if (!layer || !svg) return;
    const W = layer.clientWidth;
    const H = layer.clientHeight;
    if (W < 10 || H < 10) return;

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const wx = parseFloat(layer.style.getPropertyValue("--w-x")) || 0;
    const wy = parseFloat(layer.style.getPropertyValue("--w-y")) || 0;
    const ww = parseFloat(layer.style.getPropertyValue("--w-w")) || W;
    const wh = parseFloat(layer.style.getPropertyValue("--w-h")) || H;

    const lines = Array.from(svg.querySelectorAll(".callout-line"));
    const cards = Array.from(layer.querySelectorAll(".callout-card-btn"));

    lines.forEach((line, i) => {
      const dotX = parseFloat(line.getAttribute("data-dot-x") || "50");
      const dotY = parseFloat(line.getAttribute("data-dot-y") || "50");
      const edge = line.getAttribute("data-edge") || "top";
      const sx = wx + (dotX / 100) * ww;
      const sy = wy + (dotY / 100) * wh;

      const cardBtn = cards[i];
      if (!cardBtn) return;
      const cardInner = cardBtn.querySelector(".callout-card") || cardBtn;
      const cLeft = cardBtn.offsetLeft;
      const cTop = cardBtn.offsetTop;
      const cW = cardInner.offsetWidth || cardBtn.offsetWidth;
      const cH = cardInner.offsetHeight || cardBtn.offsetHeight;
      if (cW < 2 || cH < 2) return;

      const pad = Math.min(18, cW * 0.2);
      const ex = clamp(sx, cLeft + pad, cLeft + cW - pad);
      const ey = edge === "bottom" ? cTop : cTop + cH;

      if (Math.abs(ex - sx) > 6) {
        const elbowY = edge === "bottom" ? Math.max(sy + 14, ey - 22) : Math.min(sy - 14, ey + 22);
        line.setAttribute(
          "points",
          `${sx.toFixed(1)},${sy.toFixed(1)} ${sx.toFixed(1)},${elbowY.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`
        );
      } else {
        line.setAttribute("points", `${sx.toFixed(1)},${sy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`);
      }
    });
  }

  // ---- Home Effects (Scrollytelling RAF) ----
  function startGrain() {
    if (grainCanvas) {
      grainCanvas.style.display = "none";
    }
  }

  function stopHomeEffects() {
    homeEffectsActive = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (flameRafId !== null) {
      cancelAnimationFrame(flameRafId);
      flameRafId = null;
    }
    if (grainTimer !== null) {
      clearInterval(grainTimer);
      grainTimer = null;
    }
    if (typeof serviceCleanupFn === "function") {
      serviceCleanupFn();
      serviceCleanupFn = null;
    }
  }

  // ---- Home Page Render ----
  function getFeaturedProductsList() {
    const all = STORE.getProducts();
    const featured = all.filter((p) => p.featured);
    return (featured.length > 0 ? featured : all).slice(0, 4);
  }

  function getRecommendedProductsList() {
    const all = STORE.getProducts();
    const featuredIds = new Set(getFeaturedProductsList().map((p) => p.id));
    const pool = all.filter((p) => p && p.id && !featuredIds.has(p.id));
    const recommended = pool.filter((p) => p.recommended);
    return (recommended.length > 0 ? recommended : pool).slice(0, 4);
  }

  function resolveCategoryMeta(catKey) {
    const raw = String(catKey || "").trim();
    if (!raw || raw.toLowerCase() === "all") return null;
    const lower = raw.toLowerCase();
    const list = (CFG.navigation && CFG.navigation.productCategories) || [];
    return (
      list.find(
        (c) =>
          (c.label && c.label.toLowerCase() === lower) ||
          (c.category && c.category.toLowerCase() === lower) ||
          (c.query && c.query.toLowerCase() === lower)
      ) || { label: raw, category: raw, query: raw, aliases: [lower] }
    );
  }

  function productMatchesCategory(prod, catOrMeta) {
    if (!prod || !catOrMeta) return false;
    const meta = typeof catOrMeta === "string" ? resolveCategoryMeta(catOrMeta) : catOrMeta;
    if (!meta) return false;
    const prodCat = String(prod.category || "").trim().toLowerCase();
    const targetCats = [meta.category, meta.label].filter(Boolean).map((s) => String(s).trim().toLowerCase());
    if (prodCat && targetCats.includes(prodCat)) return true;

    const hay = [prod.name, prod.category, prod.summary, prod.description].filter(Boolean).join(" ").toLowerCase();
    const terms = Array.isArray(meta.aliases) && meta.aliases.length > 0 ? meta.aliases : [meta.query, meta.label];
    return terms.some((term) => {
      const t = String(term || "").trim().toLowerCase();
      if (!t) return false;
      if (t.length <= 4 && !t.includes(" ")) {
        const escaped = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("\\b" + escaped + "\\b", "i").test(hay);
      }
      return hay.includes(t);
    });
  }

  function getHomeCategoryList() {
    const all = STORE.getProducts();
    const seen = new Set();
    const cats = [];
    for (const p of all) {
      const c = String((p && p.category) || "").trim();
      if (c && !seen.has(c)) {
        seen.add(c);
        cats.push(c);
      }
    }
    return cats;
  }

  function renderHomeCategoryChipsHtml(activeCategory = "ALL") {
    const cats = getHomeCategoryList();
    if (!cats.length) return "";
    const chips = ["ALL", ...cats];
    return chips
      .map((cat) => {
        const isActive = cat === activeCategory;
        const label = cat === "ALL" ? "All Featured" : cat;
        return `<button type="button" class="racex-cat-chip ${isActive ? "is-active" : ""}" data-home-cat="${escapeHtml(cat)}">${escapeHtml(label)}</button>`;
      })
      .join("");
  }

  function getHomeCategoryProducts(activeCategory = "ALL") {
    if (!activeCategory || activeCategory === "ALL") {
      return getFeaturedProductsList();
    }
    return STORE.getProducts().filter((p) => productMatchesCategory(p, activeCategory)).slice(0, 8);
  }

  function getAdditionalCatalogueEntries() {
    const all = STORE.getProducts();
    const featuredIds = new Set(getFeaturedProductsList().map((p) => p.id));
    const recommendedIds = new Set(getRecommendedProductsList().map((p) => p.id));
    const dropdownCats = (CFG.navigation && CFG.navigation.productCategories) || [];
    const remaining = all.filter((p) => p && p.id && !featuredIds.has(p.id) && !recommendedIds.has(p.id));

    // Prioritize remaining products matching the 8 store categories, then all other remaining SKUs without duplicating
    const ordered = [];
    const usedIds = new Set();

    dropdownCats.forEach((cat) => {
      remaining.forEach((p) => {
        if (!usedIds.has(p.id) && productMatchesCategory(p, cat)) {
          ordered.push({ type: "product", product: p, catMeta: cat });
          usedIds.add(p.id);
        }
      });
    });

    remaining.forEach((p) => {
      if (!usedIds.has(p.id)) {
        ordered.push({ type: "product", product: p, catMeta: null });
        usedIds.add(p.id);
      }
    });

    // Include any core dropdown category that has zero SKUs published anywhere in STORE as clearly unavailable (no fake prices/IDs)
    dropdownCats.forEach((cat) => {
      const hasAnyInCatalogue = all.some((p) => productMatchesCategory(p, cat));
      if (!hasAnyInCatalogue) {
        ordered.push({ type: "unavailable", catMeta: cat });
      }
    });

    return ordered;
  }

  function renderAccessoryAccordionSlidesHtml() {
    const cats = (CFG.navigation && CFG.navigation.productCategories) || [];

    return cats
      .map((cat, idx) => {
        const num = String(idx + 1).padStart(2, "0");
        const isOpen = idx === serviceSectionState.activeIndex;
        const meta = SHOWCASE_ACCESSORY_MEDIA[cat.label] || {};
        const aiImage = meta.image || "";
        const kicker = meta.kicker || "ACCESSORIES";
        const desc = meta.desc || cat.collectionDesc || cat.tagline || "";
        const catUrl = `#/shop?cat=${encodeURIComponent(cat.label)}`;

        return `
          <div id="acc-cat-${escapeHtml(slugifyNav(cat.label))}"
               class="service-slide ${isOpen ? "is-open" : ""}"
               data-index="${idx}"
               data-service-name="${escapeHtml(cat.label)}"
               role="button"
               tabindex="0"
               aria-expanded="${isOpen ? "true" : "false"}"
               aria-label="${escapeHtml(num + " " + cat.label)}">

            <div class="service-slide-media">
              <div class="media-slot">
                <img src="${escapeHtml(aiImage)}"
                     alt="${escapeHtml(cat.label)}"
                     loading="${idx === 0 ? "eager" : "lazy"}" />
              </div>
            </div>

            <div class="service-slide-closed-ui">
              <span class="num-badge">${escapeHtml(num)}</span>
              <span class="service-closed-title">${escapeHtml(cat.label)}</span>
            </div>

            <div class="service-slide-open-ui">
              <div class="service-open-top">
                <span class="mono-label gold" style="letter-spacing:0.16em;">${escapeHtml(num + " · " + kicker)}</span>
                <h3 class="service-open-title">${escapeHtml(cat.label)}</h3>
              </div>

              <div class="service-open-bottom">
                <p class="body-copy service-open-line" data-stagger="1" style="color: var(--white);">
                  ${escapeHtml(desc)}
                </p>

                <div class="service-meta-grid service-open-line" data-stagger="2">
                  <div class="service-meta-cell">
                    <span class="mono-label gold" style="font-size:10px;">CATEGORY</span>
                    <span class="service-meta-val">${escapeHtml(meta.categoryType || cat.label)}</span>
                  </div>
                  <div class="service-meta-cell">
                    <span class="mono-label gold" style="font-size:10px;">COLLECTION</span>
                    <span class="service-meta-val">${escapeHtml(meta.collection || cat.label)}</span>
                  </div>
                  <div class="service-meta-cell">
                    <span class="mono-label gold" style="font-size:10px;">FITMENT</span>
                    <span class="service-meta-val">${escapeHtml(meta.fitment || "STUDIO FITMENT")}</span>
                  </div>
                </div>

                <div class="service-open-actions service-open-line" data-stagger="3">
                  <a href="${catUrl}" class="btn btn-gold-primary" data-cursor="VIEW">EXPLORE PRODUCTS &rarr;</a>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderExploreAccessoriesCardsHtml() {
    const cats = (CFG.navigation && CFG.navigation.productCategories) || [];
    const allProducts = STORE.getProducts();
    const usedImages = new Set();

    return cats
      .map((cat) => {
        const matches = allProducts.filter((p) => productMatchesCategory(p, cat));
        const leadProd = matches.find((p) => p.image && !usedImages.has(p.image)) || matches[0] || null;
        const imgSrc = leadProd && leadProd.image && !usedImages.has(leadProd.image) ? leadProd.image : "";
        if (imgSrc) usedImages.add(imgSrc);

        const prices = matches.map((p) => Number(p.pricePaise || 0)).filter((n) => n > 0);
        const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
        const catUrl = `#/shop?cat=${encodeURIComponent(cat.label)}`;
        const countLabel =
          matches.length > 0
            ? `${matches.length} ${matches.length === 1 ? "PRODUCT" : "PRODUCTS"}${minPrice > 0 ? " · FROM " + STORE.formatINR(minPrice) : ""}`
            : "STUDIO ENQUIRY";

        const mediaHtml = imgSrc
          ? `<div class="explore-card-media">
               <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(cat.label)}" loading="lazy" />
             </div>`
          : `<div class="explore-card-media is-icon-stage">
               <span class="explore-card-icon-badge" aria-hidden="true">${productCategoryIconSvg(cat.icon)}</span>
               <span class="mono-label explore-card-pending">CATALOGUE ITEMS PENDING</span>
             </div>`;

        const addOrEnquireBtn =
          leadProd && leadProd.id && leadProd.stock > 0
            ? `<button type="button"
                       class="btn btn-primary btn-quick-add explore-btn-cart"
                       data-product-id="${escapeHtml(leadProd.id)}"
                       data-cursor="BOOK">
                 <span>Add to Cart</span>
               </button>`
            : `<a href="${escapeHtml(whatsappUrl("Hi ROYAL CAR ACCESSORIES, please share options and pricing for " + cat.label + "."))}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn explore-btn-enquire"
                  data-cursor="ENQUIRE">Enquire</a>`;

        return `
          <article class="explore-acc-card">
            <a href="${catUrl}" class="explore-card-media-link" data-cursor="VIEW" aria-label="View ${escapeHtml(cat.label)}">
              ${mediaHtml}
            </a>
            <div class="explore-card-body">
              <div class="explore-card-meta-row">
                <span class="mono-label explore-card-count">${escapeHtml(countLabel)}</span>
              </div>
              <h3 class="explore-card-title">${escapeHtml(cat.label)}</h3>
              <p class="explore-card-desc">${escapeHtml(cat.collectionDesc || cat.tagline || "")}</p>
            </div>
            <div class="explore-card-actions">
              <a href="${catUrl}" class="btn explore-btn-view" data-cursor="VIEW">View Products</a>
              ${addOrEnquireBtn}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderAdditionalCatalogueRowsHtml(entries) {
    if (!STORE.isProductsLoaded() && STORE.getProducts().length === 0) {
      return `<div class="inline-banner">LOADING ADDITIONAL PRODUCTS FROM STUDIO CATALOGUE...</div>`;
    }
    if (!entries.length) {
      return `<div class="inline-banner">ALL PUBLISHED ACCESSORIES ARE FEATURED BELOW. VISIT THE <a href="#/shop" class="cat-inline-link">FULL SHOP</a>.</div>`;
    }
    return entries
      .map((entry, idx) => {
        const numStr = String(idx + 1).padStart(2, "0");
        if (entry.type === "unavailable") {
          const cat = entry.catMeta;
          return `
            <div class="cat-row is-unavailable">
              <span class="num-badge">${numStr}</span>
              <a href="#/shop?q=${encodeURIComponent(cat.query)}" class="cat-row-thumb cat-row-thumb-icon" aria-label="${escapeHtml(cat.label)}">
                ${productCategoryIconSvg(cat.icon)}
              </a>
              <div class="cat-row-head">
                <span class="cat-row-cat">${escapeHtml(cat.label.toUpperCase())}</span>
                <a href="#/shop?q=${encodeURIComponent(cat.query)}" class="cat-row-title">${escapeHtml(cat.label)}</a>
              </div>
              <p class="cat-row-desc">Part of the RACEX studio range. Live stock is currently unavailable online.</p>
              <div class="cat-row-price-col">
                <span class="cat-price-unavail">UNAVAILABLE ONLINE</span>
              </div>
              <div class="cat-row-cta-col">
                <button type="button" class="cat-add-btn is-unavailable" disabled aria-disabled="true">UNAVAILABLE</button>
              </div>
            </div>
          `;
        }

        const p = entry.product;
        const outOfStock = Number(p.stock) <= 0;
        const productKey = p.slug || p.id;
        const imgSrc = p.image || "";
        const fallbackFile = imgSrc ? imgSrc.split("/").pop() : p.slug;
        const desc = p.summary || p.description || "";
        const shortDesc = desc.length > 130 ? desc.slice(0, 127).trimEnd() + "..." : desc;

        return `
          <div id="catalogue-item-${escapeHtml(p.id)}" class="cat-row ${outOfStock ? "is-unavailable" : ""}">
            <span class="num-badge">${numStr}</span>
            <a href="#/product/${escapeHtml(productKey)}" class="cat-row-thumb" data-cursor="VIEW" aria-label="${escapeHtml(p.name)}">
              ${mediaSlotHtml({
          src: imgSrc,
          alt: p.name,
          fallbackName: fallbackFile,
          lazy: true
        })}
            </a>
            <div class="cat-row-head">
              <span class="cat-row-cat">${escapeHtml(p.category || p.brand || "ACCESSORY")}</span>
              <a href="#/product/${escapeHtml(productKey)}" class="cat-row-title" data-cursor="VIEW">${escapeHtml(p.name)}</a>
            </div>
            <p class="cat-row-desc">${escapeHtml(shortDesc || "Genuine RACEX automotive accessory from our Vijayawada studio catalogue.")}</p>
            <div class="cat-row-price-col">
              <span class="cat-price-val">${STORE.formatINR(p.pricePaise)}</span>
              ${p.mrpPaise > p.pricePaise ? `<span class="cat-price-mrp">${STORE.formatINR(p.mrpPaise)}</span>` : ""}
            </div>
            <div class="cat-row-cta-col">
              ${outOfStock
            ? `<button type="button" class="cat-add-btn is-unavailable" disabled aria-disabled="true">OUT OF STOCK</button>`
            : `<button type="button"
                             class="cat-add-btn btn-quick-add"
                             data-product-id="${escapeHtml(p.id)}"
                             data-no-drawer="true"
                             data-cursor="BOOK">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <circle cx="9" cy="20" r="1.5" />
                        <circle cx="18" cy="20" r="1.5" />
                        <path d="M2.5 4h2.8l2.2 11h11.3l2.2-8H6.1" />
                      </svg>
                      <span>ADD TO CART</span>
                    </button>`
          }
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderHome() {
    const featuredServices = CFG.services.filter((s) => s.featured);
    const featuredProducts = getFeaturedProductsList();
    const recommendedProducts = getRecommendedProductsList();
    const additionalCatalogue = getAdditionalCatalogueEntries();
    const statementWords = "We enhance the way you experience your car".split(" ");
    const dismantleParts = [
      {
        id: "tyre",
        category: "TYRE ASSEMBLY",
        name: "PREMIUM PERFORMANCE TYRE",
        desc: "High-performance rubber compound with precision-engineered tread patterns.",
        dotX: 12.2,
        dotY: 54.0,
        edge: "bottom",
        posClass: "pos-tyre",
        threshold: 0.56
      },
      {
        id: "barrel",
        category: "INNER BARREL",
        name: "ALLOY WHEEL BARREL",
        desc: "Deep-dish forged outer barrel structure.",
        dotX: 30.2,
        dotY: 31.5,
        edge: "top",
        posClass: "pos-barrel",
        threshold: 0.62
      },
      {
        id: "rim",
        category: "ALLOY WHEEL",
        name: "MULTI-SPOKE ALLOY RIM",
        desc: "Lightweight multi-spoke alloy construction with a precision-machined finish.",
        dotX: 55.2,
        dotY: 24.5,
        edge: "top",
        posClass: "pos-rim",
        threshold: 0.68
      },
      {
        id: "cap",
        category: "HUB COVER",
        name: "CENTRE CAP",
        desc: "Precision-fitted centre hub cover for a clean wheel finish.",
        dotX: 67.6,
        dotY: 49.0,
        edge: "top",
        posClass: "pos-cap",
        threshold: 0.74
      },
      {
        id: "bolts",
        category: "FASTENERS",
        name: "WHEEL BOLTS / LUG NUTS",
        desc: "High-strength precision fasteners securing the wheel assembly.",
        dotX: 74.6,
        dotY: 60.8,
        edge: "bottom",
        posClass: "pos-bolts",
        threshold: 0.79
      },
      {
        id: "disc",
        category: "BRAKE ROTOR",
        name: "VENTILATED BRAKE DISC",
        desc: "Cross-drilled ventilated rotor designed for effective heat dissipation.",
        dotX: 82.0,
        dotY: 63.5,
        edge: "bottom",
        posClass: "pos-disc",
        threshold: 0.84
      },
      {
        id: "caliper",
        category: "BRAKE SYSTEM",
        name: "BRAKE CALIPER",
        desc: "High-performance braking caliper providing controlled braking force.",
        dotX: 91.6,
        dotY: 46.5,
        edge: "top",
        posClass: "pos-caliper",
        threshold: 0.88
      }
    ];

    const isReduced = reducedMotionQuery.matches;

    appEl.innerHTML = `
      <!-- SECTION 1 — HERO (Pinned 600vh) -->
      <section id="section-hero" class="pinned-wrapper" style="height: ${CFG.sections.heroHeightVh}vh;" aria-label="ROYAL CAR ACCESSORIES Hero Showcase">
        <div class="sticky-stage">
          ${isReduced
        ? `<div class="rm-gallery" id="rm-hero-gallery"></div>`
        : `<canvas id="hero-canvas" class="scrub-canvas"></canvas>`
      }
          <div id="hero-curtain" class="hero-fade-curtain" aria-hidden="true"></div>

          <div class="hero-chapters">
            <!-- Slide 01/04 — Main Brand Hero (0-12%) -->
            <div class="hero-chapter hero-ch-1 is-active" data-ch="0">
              <div class="hero-accent-block">
                <h1 class="display-home hero-slide-title" data-page-heading tabindex="-1">
                  <span class="hero-line">DRIVE BEYOND</span>
                  <span class="hero-line"><span class="accent-word">ORDINARY</span></span>
                </h1>
                <p class="hero-subtitle">Premium automotive upgrades. Precision detailing. Protection that makes every drive exceptional.</p>
              </div>
            </div>

            <!-- Slide 02/04 — PPF / Protection (22-40%) -->
            <div class="hero-chapter hero-ch-2" data-ch="1">
              <div class="hero-editorial-grid">
                <div class="hero-accent-block">
                  <span class="mono-label orange hero-kicker">PAINT PROTECTION FILM</span>
                  <h2 class="display-home hero-slide-title">KEEP YOUR CAR LOOKING <span class="accent-word">NEW</span></h2>
                  <p class="hero-copy">Your car faces scratches, stone chips, road debris and everyday wear. Paint Protection Film adds an invisible protective layer that helps preserve your vehicle's original finish.</p>
                </div>
                <ul class="hero-highlights" aria-label="Paint Protection Film benefits">
                  <li><span class="hero-hl-dot" aria-hidden="true"></span><span>Helps protect against everyday scratches.</span></li>
                  <li><span class="hero-hl-dot" aria-hidden="true"></span><span>Preserves the original paint appearance.</span></li>
                  <li><span class="hero-hl-dot" aria-hidden="true"></span><span>Maintains a premium finish.</span></li>
                </ul>
              </div>
            </div>

            <!-- Slide 03/04 — Audio / Sound Experience (50-68%) -->
            <div class="hero-chapter hero-ch-3" data-ch="2">
              <div class="hero-editorial-grid hero-editorial-split">
                <div class="hero-accent-block">
                  <span class="mono-label orange hero-kicker">CAR AUDIO EXPERIENCE</span>
                  <h2 class="display-home hero-slide-title">FEEL EVERY <span class="accent-word">BEAT</span></h2>
                  <p class="hero-copy">Transform every journey into an immersive listening experience with premium automotive audio upgrades.</p>
                </div>
                <ul class="hero-highlights" aria-label="Car audio upgrade highlights">
                  <li><span class="hero-hl-dot" aria-hidden="true"></span><span>Rich and balanced sound.</span></li>
                  <li><span class="hero-hl-dot" aria-hidden="true"></span><span>Powerful bass experience.</span></li>
                  <li><span class="hero-hl-dot" aria-hidden="true"></span><span>Premium in-car audio upgrades.</span></li>
                </ul>
              </div>
            </div>

            <!-- Slide 04/04 — Services & Products CTA (80-100%) -->
            <div class="hero-chapter hero-ch-4" data-ch="3">
              <div class="hero-ch4-top">
                <div class="hero-accent-block">
                  <h2 class="display-home hero-slide-title">MORE THAN <span class="accent-word">ACCESSORIES</span></h2>
                </div>
              </div>

              <div class="hero-ch4-bottom">
                <div class="hero-ch4-actions">
                  <a href="#/services" class="btn btn-primary" data-scroll-target="services">EXPLORE OUR SERVICES</a>
                  <a href="#/shop" class="btn btn-outline-orange">VIEW PRODUCTS</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Persistent continuous black/gold/red category bar visible from frame 1 through final frame -->
          <div class="hero-marquee hero-persistent-marquee" role="region" aria-label="Featured service categories">
            <svg width="0" height="0" style="position:absolute; pointer-events:none;" aria-hidden="true">
              <defs>
                <linearGradient id="marqueeGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#FFF0A6" />
                  <stop offset="52%" stop-color="#D4AF37" />
                  <stop offset="100%" stop-color="#A87916" />
                </linearGradient>
              </defs>
            </svg>
            <div class="hero-marquee-rail hero-marquee-rail-top" aria-hidden="true"></div>
            <div class="hero-marquee-rail hero-marquee-rail-bottom" aria-hidden="true"></div>
            <span class="hero-marquee-endcap hero-marquee-endcap-left" aria-hidden="true"></span>
            <span class="hero-marquee-endcap hero-marquee-endcap-right" aria-hidden="true"></span>
            <div class="hero-marquee-viewport">
              <div class="hero-marquee-track">
                ${[0, 1]
        .map((dupIdx) => {
          const cats = [
            {
              key: "wheels",
              label: "WHEELS",
              icon: `<svg class="marquee-cat-icon" viewBox="0 0 24 24" fill="none" stroke="url(#marqueeGoldGrad)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.2" /><path d="M12 3v6.8M20.5 9.2l-6.4 2.1M17.3 19.3l-4-5.5M6.7 19.3l4-5.5M3.5 9.2l6.4 2.1" /></svg>`
            },
            {
              key: "ppf",
              label: "PPF",
              icon: `<svg class="marquee-cat-icon" viewBox="0 0 24 24" fill="none" stroke="url(#marqueeGoldGrad)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" fill="url(#marqueeGoldGrad)" fill-opacity="0.16" /><path d="m3 12 9 4.5 9-4.5" /><path d="m3 16.5 9 4.5 9-4.5" /></svg>`
            },
            {
              key: "ceramic",
              label: "CERAMIC",
              icon: `<svg class="marquee-cat-icon" viewBox="0 0 24 24" fill="none" stroke="url(#marqueeGoldGrad)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6.2V12c0 4.8 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.7 7.5-9.5V6.2L12 3Z" /><path d="m8.8 12.2 2.2 2.2 4.3-4.3" /></svg>`
            },
            {
              key: "4x4",
              label: "4X4",
              icon: `<svg class="marquee-cat-icon" viewBox="0 0 24 24" fill="none" stroke="url(#marqueeGoldGrad)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 17.5 5.2-8.2 3.8 5.2 4.3-7.5 5.7 10.5H2.5Z" /><path d="M6.4 13.5h3.1M14.3 13l3.1 1" /></svg>`
            },
            {
              key: "audio",
              label: "AUDIO",
              icon: `<svg class="marquee-cat-icon" viewBox="0 0 24 24" fill="none" stroke="url(#marqueeGoldGrad)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.5v5h3.8l4.7 3.8V5.7L7.3 9.5H3.5Z" /><path d="M15.2 8.8a4.6 4.6 0 0 1 0 6.4M17.8 6.5a8 8 0 0 1 0 11M20.3 4.5a11 11 0 0 1 0 15" /></svg>`
            },
            {
              key: "mats",
              label: "MATS",
              icon: `<svg class="marquee-cat-icon" viewBox="0 0 24 24" fill="none" stroke="url(#marqueeGoldGrad)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4h7.5a2 2 0 0 1 2 2v12.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V11.5L7.5 4Z" /><path d="M8.5 8.5h5M8 12h6M7.5 15.5h6.5" /></svg>`
            }
          ];
          const cycleHtml = cats
            .map(
              (c) => `
                        <button type="button" class="marquee-cat-btn" data-marquee-cat="${c.key}" ${dupIdx === 1 ? 'tabindex="-1"' : ""}>
                          ${c.icon}
                          <span class="marquee-cat-label">${c.label}</span>
                        </button>
                        <span class="marquee-sep" aria-hidden="true"></span>`
            )
            .join("");
          return `<div class="hero-marquee-group" ${dupIdx === 1 ? 'aria-hidden="true"' : ""}>${cycleHtml}${cycleHtml}</div>`;
        })
        .join("")}
              </div>
            </div>
          </div>

          <div id="hero-scroll-hint" class="hero-scroll-hint">
            <span class="mono-label">SCROLL</span>
            <span class="hero-scroll-line"></span>
          </div>

          <div class="stage-progress-track" aria-hidden="true">
            <div id="hero-progress-fill" class="stage-progress-fill"></div>
          </div>
        </div>
      </section>

      <!-- SECTION 2 — THE ROYAL CAR ACCESSORIES EXPERIENCE (Cinematic Storytelling) -->
      <section id="section-statement" class="statement-section" aria-label="The ROYAL CAR ACCESSORIES Experience">
        <div class="statement-visual-layer" aria-hidden="true">
          <div class="exp-media-left">
            <img src="assets/images/services/ppf.png" alt="" loading="lazy" />
          </div>
          <div class="exp-media-right">
            <img src="assets/images/services/interior.png" alt="" loading="lazy" />
          </div>
          <div class="exp-glow-wash"></div>
        </div>

        <div class="statement-inner">
          <div class="exp-kicker-row">
            <span class="exp-sweep-line" aria-hidden="true"></span>
            <span class="mono-label orange">THE ROYAL CAR ACCESSORIES EXPERIENCE</span>
            <span class="exp-sweep-line exp-sweep-right" aria-hidden="true"></span>
          </div>

          <p id="statement-headline" class="statement-headline">
            ${statementWords
        .map(
          (w, wIdx) =>
            `<span class="statement-word" style="--w-idx: ${wIdx};">${escapeHtml(w)}</span>`
        )
        .join(" ")}
          </p>

          <p id="statement-subcopy" class="body-copy statement-subcopy">
            A premium automotive customization destination in Vijayawada, bringing together protection, styling, comfort, technology and performance solutions for modern vehicles.
          </p>

          <div id="statement-pillars" class="statement-pillars">
            <div class="exp-pillar">
              <span class="mono-label orange">PROTECTION</span>
              <span class="exp-pillar-text">Self-healing PPF &amp; ceramic gloss shield</span>
            </div>
            <div class="exp-pillar">
              <span class="mono-label orange">CRAFTSMANSHIP</span>
              <span class="exp-pillar-text">Bespoke 4&times;4 builds &amp; leather interiors</span>
            </div>
            <div class="exp-pillar">
              <span class="mono-label orange">PRECISION</span>
              <span class="exp-pillar-text">Engineering-grade fit &amp; wheel alignment</span>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 3 — ALLOY WHEELS & TYRES EXPLODED ENGINEERING VIEW -->
      <section id="section-dismantle" class="pinned-wrapper" style="height: ${CFG.sections.dismantleHeightVh}vh;" aria-label="Alloy Wheels and Tyres Breakdown">
        <div class="sticky-stage">
          ${isReduced
        ? `<div class="rm-gallery" id="rm-dismantle-gallery"></div>`
        : `<canvas id="dismantle-canvas" class="scrub-canvas"></canvas>`
      }

          <div class="dismantle-header">
            <span class="mono-label orange">ALLOY WHEELS &amp; TYRES</span>
            <h2 class="display-store reveal-headline">
              <span class="line-mask"><span class="line-inner">Look <span class="accent-word">closer</span></span></span>
            </h2>
          </div>

          <div id="dismantle-callouts" class="dismantle-callouts-layer">
            <svg id="dismantle-svg" class="dismantle-svg" aria-hidden="true">
              ${dismantleParts
        .map(
          (c, idx) => `
                  <polyline class="callout-line" data-callout-idx="${idx}" data-part-id="${c.id}"
                        data-dot-x="${c.dotX}" data-dot-y="${c.dotY}" data-edge="${c.edge}"
                        points="0,0 0,0"
                        pathLength="100"
                        style="opacity: ${isReduced ? 1 : 0};" />`
        )
        .join("")}
            </svg>

            <div class="dismantle-wheel-box" aria-hidden="true">
              ${dismantleParts
        .map(
          (c, idx) => `
                  <button type="button"
                          class="callout-dot-btn ${isReduced ? "is-visible" : ""}"
                          data-callout-idx="${idx}"
                          data-part-id="${c.id}"
                          aria-label="Inspect ${c.name}"
                          style="left: ${c.dotX}%; top: ${c.dotY}%; pointer-events: auto;">
                    <span class="callout-dot"></span>
                  </button>`
        )
        .join("")}
            </div>

            <div class="dismantle-cards-grid">
              ${dismantleParts
        .map(
          (c, idx) => `
                  <button type="button"
                          class="callout-item callout-card-btn ${c.posClass} ${isReduced ? "is-visible" : ""}"
                          data-callout-idx="${idx}"
                          data-part-id="${c.id}"
                          data-threshold="${c.threshold}"
                          aria-pressed="false">
                    <span class="callout-card">
                      <span class="callout-card-head">
                        <span class="callout-card-pip" aria-hidden="true"></span>
                        <span class="mono-label orange">${c.category}</span>
                      </span>
                      <span class="callout-sub">${c.name}</span>
                      <span class="callout-desc">${c.desc}</span>
                    </span>
                  </button>`
        )
        .join("")}
            </div>

            <div id="dismantle-alignment-pill" class="dismantle-alignment-pill ${isReduced ? "is-visible" : ""}">
              <span class="alignment-tag">RELATED SERVICE</span>
              <span class="alignment-title">WHEEL ALIGNMENT — Precision Wheel Alignment</span>
              <a href="#/services" class="text-link-orange" id="alignment-service-link">View Alignment Service &rarr;</a>
            </div>
          </div>

          <div class="stage-progress-track" aria-hidden="true">
            <div id="dismantle-progress-fill" class="stage-progress-fill"></div>
          </div>
        </div>
      </section>

      <!-- SECTION 4 — COMPLETE AUTOMOTIVE ACCESSORIES (8 Expandable Category Panels) -->
      <section id="section-services" class="services-section acc-showcase-section" aria-label="Complete Automotive Accessories">
        <div class="container">
          <div class="section-header">
            <span class="mono-label gold">ROYAL CAR ACCESSORIES · CATALOGUE</span>
            <h2 class="display-store reveal-headline">
              <span class="line-mask"><span class="line-inner">COMPLETE AUTOMOTIVE <span class="gold-word">ACCESSORIES</span></span></span>
              <span class="line-mask" data-stagger="1"><span class="line-inner">UPGRADE YOUR DRIVE</span></span>
            </h2>
          </div>
        </div>

        <!-- Part 1: 8 Expandable Product Category Panels -->
        <div id="services-accordion" class="services-accordion acc-accordion${serviceSectionState.entered ? " is-entered is-interactive" : ""}" role="region" aria-label="Automotive accessory collections">
          ${renderAccessoryAccordionSlidesHtml()}
        </div>

        <!-- Part 2: "And more" — Additional Product Catalogue -->
        <div id="section-and-more" class="container services-more">
          <div class="services-more-head">
            <span class="mono-label gold">AND MORE</span>
            <h3 class="display-store services-more-title">Additional <span class="gold-word">Catalogue</span></h3>
          </div>
          <div id="andmore-catalogue-list" class="catalogue-list">
            ${renderAdditionalCatalogueRowsHtml(additionalCatalogue)}
          </div>
        </div>
      </section>

      <!-- SECTION 4B — EXPLORE OUR ACCESSORIES (8 Category Collections) -->
      <section id="section-explore-accessories" class="explore-acc-section section-pad" aria-label="Explore Our Accessories">
        <div class="container">
          <div class="explore-acc-head">
            <div class="section-header" style="margin-bottom: 0;">
              <span class="mono-label racex-kicker-gold">PRODUCT COLLECTIONS</span>
              <h2 class="display-store reveal-headline">
                <span class="line-mask"><span class="line-inner">EXPLORE OUR <span class="accent-word">ACCESSORIES</span></span></span>
              </h2>
              <p class="body-copy explore-acc-sub">Discover premium automotive accessories designed to enhance your driving experience.</p>
            </div>
            <a href="#/shop" class="btn racex-btn-viewall" data-cursor="VIEW">View All Products &rarr;</a>
          </div>

          <div id="explore-accessories-grid" class="explore-acc-grid">
            ${renderExploreAccessoriesCardsHtml()}
          </div>
        </div>
      </section>

      <!-- SECTION 5 — PRICING -->
      <section id="section-pricing" class="pricing-section section-pad" aria-label="Pricing Guide">
        <div class="container">
          <div class="section-header">
            <span class="mono-label orange">PRICING</span>
            <h2 class="display-store reveal-headline">
              <span class="line-mask"><span class="line-inner"><span class="accent-word">Honest</span> prices, starting points</span></span>
            </h2>
          </div>

          <div class="pricing-table-wrap">
            <table class="pricing-table">
              <thead>
                <tr>
                  <th scope="col" class="col-num">No.</th>
                  <th scope="col">Service</th>
                  <th scope="col" class="col-price">Hatchback / Sedan</th>
                  <th scope="col" class="col-price">SUV / Pickup</th>
                </tr>
              </thead>
              <tbody>
                ${CFG.pricing
        .map((row, idx) => {
          const pillCls = (val) => {
            const low = String(val || "").toLowerCase();
            if (low === "on enquiry") return "gloss-pill is-enquiry";
            if (low === "not applicable") return "gloss-pill is-na";
            return "gloss-pill";
          };
          return `
                  <tr>
                    <td class="col-num">${String(idx + 1).padStart(2, "0")}</td>
                    <td class="col-service">${escapeHtml(row.service)}</td>
                    <td class="price-cell col-price" data-label="Hatchback / Sedan"><span class="${pillCls(row.hatchSedan)}">${escapeHtml(row.hatchSedan)}</span></td>
                    <td class="price-cell col-price" data-label="SUV / Pickup"><span class="${pillCls(row.suvPickup)}">${escapeHtml(row.suvPickup)}</span></td>
                  </tr>
                `;
        })
        .join("")}
              </tbody>
            </table>
          </div>

          <p class="mono-label pricing-footnote">FINAL PRICE DEPENDS ON VEHICLE MODEL AND OPTIONS</p>
        </div>
      </section>

      <!-- SECTION 6 — CURATED ACCESSORIES SHOWCASE -->
      <section id="section-featured-shop" class="teaser-section racex-showcase section-pad" aria-label="Curated Car Accessories">
        <div class="container">
          <div class="racex-showcase-head">
            <div class="section-header" style="margin-bottom: 0;">
              <span class="mono-label racex-kicker-gold">RACEX CATALOGUE · CURATED ACCESSORIES</span>
              <h2 class="display-store reveal-headline">
                <span class="line-mask"><span class="line-inner"><span class="accent-word">Accessories</span>, delivered</span></span>
              </h2>
            </div>
            <a href="#/shop" class="btn racex-btn-viewall" data-cursor="VIEW">View All Products &rarr;</a>
          </div>

          <div class="racex-cat-bar" aria-label="Shop by Category">
            <span class="mono-label racex-cat-label">SHOP BY CATEGORY</span>
            <div id="home-category-chips" class="racex-cat-chips">
              ${STORE.isProductsLoaded() ? renderHomeCategoryChipsHtml("ALL") : ""}
            </div>
          </div>

          <div class="racex-subhead-row">
            <span class="mono-label racex-subhead-kicker" id="home-featured-heading">FEATURED ACCESSORIES</span>
            <span class="mono-label racex-subhead-meta" id="home-featured-count">${featuredProducts.length > 0 ? featuredProducts.length + " CURATED PICKS" : ""}</span>
          </div>

          <div id="home-featured-grid" class="product-grid racex-product-grid">
            ${STORE.isProductsLoaded()
        ? featuredProducts.length > 0
          ? featuredProducts.map((p) => renderProductCardHtml(p)).join("")
          : `<div class="inline-banner">NO FEATURED ACCESSORIES PUBLISHED YET.</div>`
        : `<div class="inline-banner">LOADING ACCESSORIES FROM STUDIO CATALOGUE...</div>`
      }
          </div>

          <div id="home-recommended-wrap" class="racex-recommended-wrap">
            <div class="racex-subhead-row">
              <span class="mono-label racex-subhead-kicker">RECOMMENDED PRODUCTS</span>
              <span class="mono-label racex-subhead-meta">TOP STUDIO UPGRADES</span>
            </div>
            <div id="home-recommended-grid" class="product-grid racex-product-grid">
              ${STORE.isProductsLoaded()
        ? recommendedProducts.map((p) => renderProductCardHtml(p)).join("")
        : `<div class="inline-banner">LOADING RECOMMENDED PRODUCTS...</div>`
      }
            </div>
          </div>

          <div class="teaser-footer">
            <a href="#/shop" class="btn btn-primary" data-cursor="VIEW">View All Products</a>
          </div>
        </div>
      </section>

      <!-- SECTION 7 — VISIT & BOOK (100vh) -->
      <section id="section-visit" class="visit-section section-pad" aria-label="Visit and Book">
        <div class="container">
          <div class="visit-grid">
            <div>
              <span class="mono-label orange">GET IN TOUCH</span>
              <h2 class="display-store reveal-headline" style="margin-top: 12px;">
                <span class="line-mask"><span class="line-inner">Let's talk about your <span class="accent-word">car</span></span></span>
              </h2>
              <p class="body-copy" style="margin-top: 18px;">
                Looking for the right upgrade, protection solution or customization for your vehicle? Talk to the ROYAL CAR ACCESSORIES team and let us help you find the right solution.
              </p>

              <div class="visit-contact-list">
                <div class="visit-contact-row">
                  <span class="mono-label orange">CALL US</span>
                  <span class="visit-contact-val">
                    <a href="tel:${escapeHtml(CFG.contact.phoneTel)}" data-cursor="VIEW">${escapeHtml(CFG.contact.phoneDisplay)}</a>
                  </span>
                </div>
                <div class="visit-contact-row">
                  <span class="mono-label orange">WHATSAPP</span>
                  <span class="visit-contact-val">
                    <a href="${escapeHtml(whatsappUrl("Hi ROYAL CAR ACCESSORIES, I'd like to discuss an upgrade."))}" target="_blank" rel="noopener noreferrer" data-cursor="BOOK">Chat With Us</a>
                  </span>
                </div>
                ${CFG.contact.email
        ? `<div class="visit-contact-row">
                  <span class="mono-label orange">EMAIL</span>
                  <span class="visit-contact-val">
                    <a href="mailto:${escapeHtml(CFG.contact.email)}" data-cursor="VIEW">${escapeHtml(CFG.contact.email)}</a>
                  </span>
                </div>`
        : ""
      }
                <div class="visit-contact-row">
                  <span class="mono-label orange">VISIT US</span>
                  <span class="visit-contact-val">${escapeHtml(CFG.contact.address)}</span>
                </div>
                <div class="visit-contact-row">
                  <span class="mono-label orange">HOURS</span>
                  <span class="visit-contact-val">${escapeHtml(CFG.contact.hours)}</span>
                </div>
              </div>

              <div class="visit-map-links">
                <a href="${escapeHtml(CFG.contact.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="text-link-orange" data-cursor="VIEW">View on Google Maps &rarr;</a>
                <a href="${escapeHtml(CFG.contact.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="text-link-orange" data-cursor="VIEW">Get directions &rarr;</a>
              </div>

              <div class="shopfront-wrap">
                <div class="bracket-frame">
                  <div class="bracket-inner shopfront-media">
                    ${CFG.images.shopfront
        ? mediaSlotHtml({
          src: CFG.images.shopfront,
          alt: "ROYAL CAR ACCESSORIES shopfront — Governerpet, Vijayawada",
          fallbackName: "royal-shopfront.jpg",
          lazy: true
        })
        : `<div class="shopfront-placeholder" role="img" aria-label="ROYAL CAR ACCESSORIES studio — Governerpet, Vijayawada">
                             <span class="mono-label orange">AUTOMOTIVE CUSTOMIZATION STUDIO</span>
                             <span class="shopfront-placeholder-title">ROYAL CAR ACCESSORIES</span>
                             <span class="mono-label">GOVERNERPET · VIJAYAWADA</span>
                           </div>`
      }
                  </div>
                </div>
                <span class="mono-label shopfront-caption">VIJAYAWADA</span>
              </div>
            </div>

            <div id="enquiry-form" class="enquiry-panel">
              <h3 class="display-sub">Tell us what <span class="accent-word">your car needs</span></h3>
              <form id="home-enquiry-form" class="form-stack" novalidate>
                <div class="field">
                  <label for="enq-name" class="field-label">Your name</label>
                  <input id="enq-name" name="name" type="text" class="input" required autocomplete="name" />
                  <span class="field-error" id="err-enq-name" aria-live="polite"></span>
                </div>

                <div class="field">
                  <label for="enq-phone" class="field-label">Phone number</label>
                  <div class="input-group">
                    <span class="input-prefix">+91</span>
                    <input id="enq-phone" name="phone" type="tel" class="input" inputmode="numeric" maxlength="10" placeholder="9876543210" required autocomplete="tel-national" />
                  </div>
                  <span class="field-error" id="err-enq-phone" aria-live="polite"></span>
                </div>

                <div class="field">
                  <label for="enq-vehicle" class="field-label">Vehicle make and model</label>
                  <input id="enq-vehicle" name="vehicle" type="text" class="input" placeholder="e.g. Mahindra Thar ROXX / Hyundai Creta" required />
                  <span class="field-error" id="err-enq-vehicle" aria-live="polite"></span>
                </div>

                <div class="field">
                  <label for="enq-service" class="field-label">Service needed</label>
                  <select id="enq-service" name="service" class="select">
                    ${CFG.services
        .map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.num + " — " + s.name)}</option>`)
        .join("")}
                  </select>
                </div>

                <div class="field">
                  <label for="enq-msg" class="field-label">Message</label>
                  <textarea id="enq-msg" name="message" class="textarea" placeholder="Tell us your goals, preferred timeline, or questions."></textarea>
                </div>

                <button type="submit" class="btn btn-primary btn-full" data-cursor="BOOK">Send Enquiry</button>
                <div id="enq-feedback" aria-live="polite"></div>
              </form>
            </div>
          </div>
        </div>
      </section>
    `;

    initHomeBehavior();
  }

  function initHomeBehavior() {
    homeEffectsActive = true;
    const isReduced = reducedMotionQuery.matches;

    // 1. Reduced-motion static frames (rendered on canvas so sparkle cleanup applies)
    if (isReduced) {
      const renderReducedCardCanvas = (canvas, kind, idx) => {
        if (!canvas) return;
        const img = new Image();
        img.decoding = "async";
        img.src = getFrameUrl(kind, idx);
        img.onload = () => drawFrameToCanvas(canvas, img);
      };

      const heroGal = document.getElementById("rm-hero-gallery");
      if (heroGal) {
        const chapterIndices = [
          0,
          Math.round((CFG.frames.hero.count - 1) * 0.35),
          Math.round((CFG.frames.hero.count - 1) * 0.65),
          CFG.frames.hero.count - 1
        ];
        const labels = ["ARRIVAL", "PROTECTION", "STYLE", "COMPLETE BUILD"];
        heroGal.innerHTML = chapterIndices
          .map(
            (idx, i) => `
          <div class="rm-frame-card">
            <canvas class="rm-frame-canvas" data-rm-kind="hero" data-rm-idx="${idx}" aria-label="ROYAL CAR ACCESSORIES hero chapter ${i + 1}"></canvas>
            <span class="mono-label orange">${labels[i]}</span>
          </div>`
          )
          .join("");
        heroGal.querySelectorAll(".rm-frame-canvas").forEach((c) => {
          renderReducedCardCanvas(c, "hero", Number(c.getAttribute("data-rm-idx")));
        });
      }

      const disGal = document.getElementById("rm-dismantle-gallery");
      if (disGal) {
        const firstIdx = CFG.frames.dismantle.reverse ? CFG.frames.dismantle.count - 1 : 0;
        const lastIdx = CFG.frames.dismantle.reverse ? 0 : CFG.frames.dismantle.count - 1;
        disGal.innerHTML = `
          <div class="rm-frame-card">
            <canvas class="rm-frame-canvas" data-rm-kind="dismantle" data-rm-idx="${firstIdx}" aria-label="Assembled alloy wheel and brake assembly"></canvas>
            <span class="mono-label orange">ASSEMBLED</span>
          </div>
          <div class="rm-frame-card">
            <canvas class="rm-frame-canvas" data-rm-kind="dismantle" data-rm-idx="${lastIdx}" aria-label="Exploded alloy wheel, tyre, rim barrel, hub, disc and caliper"></canvas>
            <span class="mono-label orange">EXPLODED BREAKDOWN</span>
          </div>
        `;
        disGal.querySelectorAll(".rm-frame-canvas").forEach((c) => {
          renderReducedCardCanvas(c, "dismantle", Number(c.getAttribute("data-rm-idx")));
        });
      }
    }

    // 2. Headline & accordion entrance IntersectionObservers
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    document.querySelectorAll(".reveal-headline").forEach((el) => revealObs.observe(el));

    const accordionEl = document.getElementById("services-accordion");
    if (accordionEl) {
      if (!serviceSectionState.entered) {
        const accObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                serviceSectionState.entered = true;
                accordionEl.classList.add("is-entered");
                window.setTimeout(() => {
                  accordionEl.classList.add("is-interactive");
                }, 950);
                accObs.disconnect();
              }
            });
          },
          { threshold: 0.15 }
        );
        accObs.observe(accordionEl);
      } else {
        accordionEl.classList.add("is-entered", "is-interactive");
      }
      setupServicesAccordion(accordionEl);
    }

    // 2b. Marquee category clickable navigation -> accessory panels & store
    document.querySelectorAll("[data-marquee-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.getAttribute("data-marquee-cat");
        const panelMap = { ppf: 3, audio: 4, mats: 5 };
        if (typeof panelMap[cat] === "number") {
          const acc = document.getElementById("services-accordion");
          if (acc) {
            acc.dataset.hoverLockUntil = String(Date.now() + 1300);
            if (typeof acc._openSlide === "function") acc._openSlide(panelMap[cat]);
            scrollToWithNavOffset(acc);
            return;
          }
        }
        window.location.hash = "#/shop";
      });
    });

    // 2c. Exploded wheel interactive component exploration + related alignment service link
    const dismantleLayer = document.getElementById("dismantle-callouts");
    if (dismantleLayer) {
      const partCards = Array.from(dismantleLayer.querySelectorAll(".callout-card-btn"));
      const partDots = Array.from(dismantleLayer.querySelectorAll(".callout-dot-btn"));
      const partLines = Array.from(dismantleLayer.querySelectorAll(".callout-line"));
      let selectedPartIdx = -1;

      const setSelectedPart = (idx) => {
        selectedPartIdx = idx;
        dismantleLayer.classList.toggle("has-selection", idx >= 0);
        partCards.forEach((c, i) => {
          const active = i === idx;
          c.classList.toggle("is-selected", active);
          c.setAttribute("aria-pressed", active ? "true" : "false");
        });
        partDots.forEach((d, i) => d.classList.toggle("is-selected", i === idx));
        partLines.forEach((l, i) => l.classList.toggle("is-selected", i === idx));
      };

      const bindPartEvents = (el, idx) => {
        el.addEventListener("mouseenter", () => {
          if (window.innerWidth >= 768) setSelectedPart(idx);
        });
        el.addEventListener("mouseleave", () => {
          if (window.innerWidth >= 768 && dismantleLayer.dataset.lockedIdx !== String(idx)) {
            setSelectedPart(dismantleLayer.dataset.lockedIdx ? Number(dismantleLayer.dataset.lockedIdx) : -1);
          }
        });
        el.addEventListener("click", () => {
          const alreadyLocked = dismantleLayer.dataset.lockedIdx === String(idx);
          if (alreadyLocked) {
            delete dismantleLayer.dataset.lockedIdx;
            setSelectedPart(-1);
          } else {
            dismantleLayer.dataset.lockedIdx = String(idx);
            setSelectedPart(idx);
          }
        });
      };

      partCards.forEach((c, i) => bindPartEvents(c, i));
      partDots.forEach((d, i) => bindPartEvents(d, i));
      window.requestAnimationFrame(syncDismantleConnectors);

      const alignLink = document.getElementById("alignment-service-link");
      if (alignLink) {
        alignLink.addEventListener("click", (e) => {
          e.preventDefault();
          const row = document.getElementById("service-alignment");
          scrollToWithNavOffset(row || document.getElementById("section-services"));
          if (row) {
            row.classList.add("is-target-highlight");
            window.setTimeout(() => row.classList.remove("is-target-highlight"), 1500);
          }
        });
      }
    }

    // 3. Enquiry buttons -> scroll + preselect service
    document.querySelectorAll(".btn-enquire-service").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const srv = btn.getAttribute("data-service");
        const select = document.getElementById("enq-service");
        if (select && srv) select.value = srv;
        const target = document.getElementById("enquiry-form");
        if (target) {
          scrollToWithNavOffset(target);
          const nameInput = document.getElementById("enq-name");
          if (nameInput) window.setTimeout(() => nameInput.focus({ preventScroll: true }), 650);
        }
      });
    });

    // 4. Studio Enquiry Form (persisted via backend API + WhatsApp hand-off)
    const enqForm = document.getElementById("home-enquiry-form");
    if (enqForm) {
      enqForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("enq-name");
        const phoneEl = document.getElementById("enq-phone");
        const vehEl = document.getElementById("enq-vehicle");
        const srvEl = document.getElementById("enq-service");
        const msgEl = document.getElementById("enq-msg");
        const fbEl = document.getElementById("enq-feedback");
        const submitBtn = enqForm.querySelector('button[type="submit"]');

        const errName = document.getElementById("err-enq-name");
        const errPhone = document.getElementById("err-enq-phone");
        const errVeh = document.getElementById("err-enq-vehicle");

        errName.textContent = "";
        errPhone.textContent = "";
        errVeh.textContent = "";
        nameEl.classList.remove("is-invalid");
        phoneEl.classList.remove("is-invalid");
        vehEl.classList.remove("is-invalid");

        let firstInvalid = null;
        if (nameEl.value.trim().length < 2) {
          errName.textContent = "PLEASE ENTER YOUR NAME (MIN 2 CHARACTERS)";
          nameEl.classList.add("is-invalid");
          firstInvalid = firstInvalid || nameEl;
        }
        if (!STORE.validateMobile(phoneEl.value)) {
          errPhone.textContent = "ENTER A VALID 10-DIGIT INDIAN MOBILE NUMBER";
          phoneEl.classList.add("is-invalid");
          firstInvalid = firstInvalid || phoneEl;
        }
        if (!vehEl.value.trim()) {
          errVeh.textContent = "ENTER YOUR VEHICLE MAKE AND MODEL";
          vehEl.classList.add("is-invalid");
          firstInvalid = firstInvalid || vehEl;
        }

        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }

        const cleanPhone = STORE.normalizeMobile(phoneEl.value);
        const origLabel = submitBtn ? submitBtn.textContent : "Send Enquiry";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Sending...";
        }
        fbEl.innerHTML = `<div class="inline-banner is-orange">SAVING ENQUIRY...</div>`;

        try {
          const saved = await STORE.submitEnquiry({
            name: nameEl.value.trim(),
            phone: "+91 " + cleanPhone,
            vehicle: vehEl.value.trim(),
            service: srvEl.value,
            ...(msgEl.value.trim() ? { requirement: msgEl.value.trim() } : {}),
            source: window.location.hash || "#/"
          });

          const waText =
            "Hi ROYAL CAR ACCESSORIES,\n" +
            "Name: " + nameEl.value.trim() + "\n" +
            "Phone: +91 " + cleanPhone + "\n" +
            "Vehicle: " + vehEl.value.trim() + "\n" +
            "Service: " + srvEl.value +
            (msgEl.value.trim() ? "\nNotes: " + msgEl.value.trim() : "");

          const url = whatsappUrl(waText);
          window.open(url, "_blank", "noopener,noreferrer");
          fbEl.innerHTML = `<div class="inline-banner is-ok">ENQUIRY SAVED (REF ${escapeHtml(saved && saved.id ? saved.id.slice(0, 8).toUpperCase() : "OK")}) — WHATSAPP OPENED FOR ${escapeHtml(srvEl.value.toUpperCase())}.</div>`;
          enqForm.reset();
        } catch (err) {
          fbEl.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT SUBMIT ENQUIRY. PLEASE TRY AGAIN.")}</div>`;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        }
      });
    }

    // 5. Hydrate & bind landing page featured + recommended + category filter + additional products
    const renderHomeShowcaseContent = (activeCat = "ALL") => {
      const catChipsEl = document.getElementById("home-category-chips");
      if (catChipsEl) {
        catChipsEl.innerHTML = renderHomeCategoryChipsHtml(activeCat);
        catChipsEl.querySelectorAll("[data-home-cat]").forEach((chip) => {
          chip.addEventListener("click", () => {
            const selected = chip.getAttribute("data-home-cat") || "ALL";
            renderHomeShowcaseContent(selected);
          });
        });
      }

      const grid = document.getElementById("home-featured-grid");
      const headingEl = document.getElementById("home-featured-heading");
      const countEl = document.getElementById("home-featured-count");
      if (grid) {
        const list = getHomeCategoryProducts(activeCat);
        if (headingEl) {
          headingEl.textContent = activeCat === "ALL" ? "FEATURED ACCESSORIES" : activeCat.toUpperCase();
        }
        if (countEl) {
          countEl.textContent = `${list.length} ${list.length === 1 ? "ITEM" : "ITEMS"}`;
        }
        grid.innerHTML =
          list.length > 0
            ? list.map((p) => renderProductCardHtml(p)).join("")
            : `<div class="inline-banner">NO ACCESSORIES FOUND IN THIS CATEGORY.</div>`;
        bindQuickAddButtons(grid);
      }

      const recGrid = document.getElementById("home-recommended-grid");
      if (recGrid) {
        const recList = getRecommendedProductsList();
        recGrid.innerHTML =
          recList.length > 0
            ? recList.map((p) => renderProductCardHtml(p)).join("")
            : `<div class="inline-banner">NO RECOMMENDED PRODUCTS YET.</div>`;
        bindQuickAddButtons(recGrid);
      }

      const accEl = document.getElementById("services-accordion");
      if (accEl) {
        accEl.innerHTML = renderAccessoryAccordionSlidesHtml();
        if (typeof serviceCleanupFn === "function") {
          serviceCleanupFn();
          serviceCleanupFn = null;
        }
        setupServicesAccordion(accEl);
        bindQuickAddButtons(accEl);
      }

      const exploreEl = document.getElementById("explore-accessories-grid");
      if (exploreEl) {
        exploreEl.innerHTML = renderExploreAccessoriesCardsHtml();
        bindQuickAddButtons(exploreEl);
      }

      const moreEl = document.getElementById("andmore-catalogue-list");
      if (moreEl) {
        moreEl.innerHTML = renderAdditionalCatalogueRowsHtml(getAdditionalCatalogueEntries());
        bindQuickAddButtons(moreEl);
      }
      updateCartBadges();
    };

    const homeFeaturedGrid = document.getElementById("home-featured-grid");
    const homeRecGrid = document.getElementById("home-recommended-grid");
    const exploreAccGrid = document.getElementById("explore-accessories-grid");
    const moreCatalogueEl = document.getElementById("andmore-catalogue-list");
    if (STORE.isProductsLoaded()) {
      renderHomeShowcaseContent("ALL");
      bindQuickAddButtons(appEl);
    } else if (homeFeaturedGrid || homeRecGrid || exploreAccGrid || moreCatalogueEl) {
      STORE.ensureProducts()
        .then(() => {
          if (currentRoute !== "home") return;
          renderHomeShowcaseContent("ALL");
        })
        .catch((err) => {
          const grid = document.getElementById("home-featured-grid");
          if (grid) {
            grid.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT LOAD ACCESSORIES FROM BACKEND.")}</div>`;
          }
          const recGrid = document.getElementById("home-recommended-grid");
          if (recGrid) {
            recGrid.innerHTML = "";
          }
          const moreEl = document.getElementById("andmore-catalogue-list");
          if (moreEl) {
            moreEl.innerHTML = `
              <div class="inline-banner is-error" style="margin-bottom: 14px;">
                ${escapeHtml((err && err.message) || "BACKEND CATALOGUE UNAVAILABLE.")}
              </div>
              ${renderAdditionalCatalogueRowsHtml(getAdditionalCatalogueEntries())}
            `;
          }
        });
    }

    // 6. Start canvas loop (desktop & standard motion; grain disabled for pure #000000 black)
    if (!isReduced) {
      startHomeCanvasLoop();
    }
  }

  function setupServicesAccordion(accordionEl) {
    const slides = Array.from(accordionEl.querySelectorAll(".service-slide"));
    let hoverTimer = null;
    let widthRaf = null;
    let activeIndex = Math.max(0, slides.findIndex((s) => s.classList.contains("is-open")));

    preloadServiceImages();

    // Decode all visible service images immediately so transitions stay GPU-ready
    slides.forEach((slide) => {
      const img = slide.querySelector(".service-slide-media img");
      if (!img) return;
      img.decoding = "async";
      const decodeLoaded = () => {
        if (typeof img.decode === "function") img.decode().catch(() => { });
      };
      if (img.complete) decodeLoaded();
      else img.addEventListener("load", decodeLoaded, { once: true });
    });

    // Lock expanded desktop image width so flex transitions never re-rasterize pixels per frame
    function syncOpenPanelWidth() {
      widthRaf = null;
      if (window.innerWidth < 768) {
        accordionEl.style.removeProperty("--service-open-w");
        return;
      }
      const totalW = accordionEl.clientWidth || window.innerWidth;
      const closedW = Math.max(68, window.innerWidth * 0.07);
      const openW = Math.max(480, Math.round(totalW - (slides.length - 1) * closedW));
      accordionEl.style.setProperty("--service-open-w", openW + "px");
    }

    function scheduleWidthSync() {
      if (widthRaf === null) {
        widthRaf = requestAnimationFrame(syncOpenPanelWidth);
      }
    }

    syncOpenPanelWidth();

    let resizeObs = null;
    if ("ResizeObserver" in window) {
      resizeObs = new ResizeObserver(scheduleWidthSync);
      resizeObs.observe(accordionEl);
    } else {
      window.addEventListener("resize", scheduleWidthSync, { passive: true });
    }

    serviceCleanupFn = () => {
      clearTimeout(hoverTimer);
      if (widthRaf !== null) {
        cancelAnimationFrame(widthRaf);
        widthRaf = null;
      }
      if (resizeObs) resizeObs.disconnect();
      else window.removeEventListener("resize", scheduleWidthSync);
    };

    function openSlide(index) {
      if (index === activeIndex || index < 0 || index >= slides.length) return;
      activeIndex = index;
      serviceSectionState.activeIndex = index;
      serviceSectionState.entered = true;
      accordionEl.classList.add("is-entered", "is-interactive");
      slides.forEach((slide, i) => {
        const active = i === index;
        slide.classList.toggle("is-open", active);
        slide.setAttribute("aria-expanded", active ? "true" : "false");
      });
    }

    accordionEl._openSlide = openSlide;

    slides.forEach((slide, idx) => {
      slide.addEventListener("mouseenter", () => {
        if (window.innerWidth < 768) return;
        if (Date.now() < Number(accordionEl.dataset.hoverLockUntil || 0)) return;
        clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => openSlide(idx), 30);
      });

      slide.addEventListener("mouseleave", () => {
        clearTimeout(hoverTimer);
      });

      slide.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        clearTimeout(hoverTimer);
        openSlide(idx);
      });

      slide.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target === slide) {
            e.preventDefault();
            openSlide(idx);
          }
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          const next = (idx + 1) % slides.length;
          openSlide(next);
          slides[next].focus();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          const prev = (idx - 1 + slides.length) % slides.length;
          openSlide(prev);
          slides[prev].focus();
        }
      });
    });
  }

  function startHomeCanvasLoop() {
    const heroWrapper = document.getElementById("section-hero");
    const heroStage = heroWrapper ? heroWrapper.querySelector(".sticky-stage") : null;
    const heroCanvas = document.getElementById("hero-canvas");
    const heroGoldRenderer = createHeroGoldRenderer(heroCanvas);
    const heroProgressFill = document.getElementById("hero-progress-fill");
    const heroScrollHint = document.getElementById("hero-scroll-hint");
    const heroCurtain = document.getElementById("hero-curtain");
    const heroChapters = Array.from(document.querySelectorAll(".hero-chapter"));

    const dismantleWrapper = document.getElementById("section-dismantle");
    const dismantleStage = dismantleWrapper ? dismantleWrapper.querySelector(".sticky-stage") : null;
    const dismantleCanvas = document.getElementById("dismantle-canvas");
    const dismantleProgressFill = document.getElementById("dismantle-progress-fill");
    const calloutItems = Array.from(document.querySelectorAll(".callout-card-btn"));
    const calloutDots = Array.from(document.querySelectorAll(".callout-dot-btn"));
    const calloutLines = Array.from(document.querySelectorAll(".callout-line"));
    const alignmentPill = document.getElementById("dismantle-alignment-pill");

    const statementEl = document.getElementById("section-statement");
    const statementWords = Array.from(document.querySelectorAll(".statement-word"));

    let heroCurrent = 0;
    let heroLastDrawn = -1;
    let heroLastDrawnExact = false;
    let dismantleCurrent = CFG.frames.dismantle.reverse ? CFG.frames.dismantle.count - 1 : 0;
    let dismantleLastDrawn = -1;
    let dismantleLastDrawnExact = false;
    let forceRedraw = true;
    let lastSeenFrameTick = -1;
    let wasMobileView = window.innerWidth < CFG.frames.mobileBreakpoint;
    let lastHeroProgress = -1;
    let lastStProgress = -1;
    let lastDisProgress = -1;
    let lastCalloutMask = -1;

    const onResize = () => {
      syncFrameResolutionForViewport();
      const isMobileNow = window.innerWidth < CFG.frames.mobileBreakpoint;
      if (isMobileNow !== wasMobileView) {
        wasMobileView = isMobileNow;
        if (heroCurtain) heroCurtain.style.opacity = "0";
      }
      forceRedraw = true;
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    function tick(ts) {
      if (!homeEffectsActive) {
        window.removeEventListener("resize", onResize);
        window.removeEventListener("orientationchange", onResize);
        if (heroGoldRenderer) heroGoldRenderer.dispose();
        return;
      }

      const vh = window.innerHeight;
      const isMobileView = window.innerWidth < CFG.frames.mobileBreakpoint;
      const framesUpdated = frameLoadedTick !== lastSeenFrameTick;
      lastSeenFrameTick = frameLoadedTick;

      // 1. Unified Hero Scroll-Scrubbed Canvas (live GPU metallic gold flames even when stationary!)
      if (heroWrapper && heroCanvas) {
        const heroRect = heroWrapper.getBoundingClientRect();
        const heroNear = forceRedraw || (heroRect.bottom > -120 && heroRect.top < vh + 120);
        if (heroNear) {
          const heroStageH = heroStage ? heroStage.offsetHeight : vh;
          const denom = Math.max(1, heroWrapper.offsetHeight - heroStageH);
          const progress = clamp(-heroRect.top / denom, 0, 1);
          const targetFrame = progress * (CFG.frames.hero.count - 1);
          const lerp = isMobileView ? 0.22 : 0.15;
          heroCurrent =
            Math.abs(targetFrame - heroCurrent) < 0.05
              ? targetFrame
              : heroCurrent + (targetFrame - heroCurrent) * lerp;
          const roundedHero = Math.round(heroCurrent);

          const needHeroUpgrade = framesUpdated && !heroLastDrawnExact && framePool.heroLoaded[roundedHero];
          if (roundedHero !== heroLastDrawn || forceRedraw || needHeroUpgrade) {
            const img = findNearestLoadedImage("hero", roundedHero);
            if (img) {
              if (heroGoldRenderer) {
                heroGoldRenderer.setFrame(img);
              } else {
                drawFrameToCanvas(heroCanvas, img);
              }
              heroLastDrawn = roundedHero;
              heroLastDrawnExact = Boolean(framePool.heroLoaded[roundedHero]);
            }
          }
          if (heroGoldRenderer) {
            heroGoldRenderer.render((ts || performance.now()) * 0.001, heroCurrent);
          }

          if (Math.abs(progress - lastHeroProgress) > 0.0008 || forceRedraw) {
            lastHeroProgress = progress;
            if (heroProgressFill) heroProgressFill.style.transform = `scaleX(${progress})`;
            if (heroScrollHint) heroScrollHint.classList.toggle("is-hidden", progress > 0.04);

            // Fade cleanly to black over final transition into Statement
            if (heroCurtain) {
              const fadeStart = CFG.sections.heroFadeOutStart;
              const fadeAlpha = progress >= fadeStart ? clamp((progress - fadeStart) / (1 - fadeStart), 0, 1) : 0;
              heroCurtain.style.opacity = String(isMobileView ? fadeAlpha * 0.55 : fadeAlpha * 0.85);
            }

            // Chapters (desktop + mobile)
            CFG.sections.heroChapters.forEach((ch, idx) => {
              const visible = progress >= ch.start && progress <= ch.end;
              if (heroChapters[idx]) heroChapters[idx].classList.toggle("is-active", visible);
            });
          }
        }
      }

      // 2. Statement SplitText-style progressive word, blur-to-sharp & parallax reveal
      if (statementEl && statementWords.length) {
        const rect = statementEl.getBoundingClientRect();
        if (forceRedraw || (rect.bottom > -120 && rect.top < vh + 120)) {
          const ramp = isMobileView ? vh * 0.48 : vh * 0.65;
          const stProgress = clamp((vh * 0.98 - rect.top) / ramp, 0, 1);
          if (Math.abs(stProgress - lastStProgress) > 0.004 || forceRedraw) {
            lastStProgress = stProgress;
            statementEl.style.setProperty("--exp-p", stProgress.toFixed(3));
            statementEl.classList.toggle("is-story-active", stProgress > 0.08);
            const litCount = stProgress * (statementWords.length + 0.6);
            statementWords.forEach((wEl, i) => {
              const t = clamp(litCount - i, 0, 1);
              const eased = t * t * (3 - 2 * t);
              const wordAlpha = 0.28 + eased * 0.72;
              const liftY = (1 - eased) * 20;
              const slideX = (1 - eased) * ((i % 2 === 0 ? -8 : 8));
              const blurPx = (1 - eased) * 4;
              wEl.style.opacity = wordAlpha.toFixed(2);
              wEl.style.transform = `translate3d(${slideX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0)`;
              wEl.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "none";
            });
          }
        }
      }

      // 3. Unified Wheel Dismantle Scroll-Scrubbed Canvas (progressive from first frame on entry)
      if (dismantleWrapper && dismantleCanvas) {
        const disRect = dismantleWrapper.getBoundingClientRect();
        const disNear = forceRedraw || (disRect.bottom > -120 && disRect.top < vh + 120);
        if (disNear) {
          let progress;
          if (isMobileView) {
            const canvasRect = dismantleCanvas.getBoundingClientRect();
            progress = clamp((vh * 0.92 - canvasRect.top) / Math.max(1, vh * 0.92 - 92), 0, 1);
          } else {
            const disStageH = dismantleStage ? dismantleStage.offsetHeight : vh;
            const denom = Math.max(1, dismantleWrapper.offsetHeight - Math.max(disStageH, vh));
            if (disRect.top > 0) {
              progress = clamp((vh * 0.88 - disRect.top) / Math.max(1, vh * 0.88), 0, 1) * 0.22;
            } else {
              progress = 0.22 + clamp(-disRect.top / denom, 0, 1) * 0.78;
            }
          }
          const maxIdx = CFG.frames.dismantle.count - 1;
          const targetFrame = CFG.frames.dismantle.reverse
            ? maxIdx - Math.round(progress * maxIdx)
            : Math.round(progress * maxIdx);

          const lerp = isMobileView ? 0.28 : 0.24;
          dismantleCurrent =
            Math.abs(targetFrame - dismantleCurrent) < 0.08
              ? targetFrame
              : dismantleCurrent + (targetFrame - dismantleCurrent) * lerp;
          const roundedDis = Math.round(dismantleCurrent);

          const needDisUpgrade = framesUpdated && !dismantleLastDrawnExact && framePool.dismantleLoaded[roundedDis];
          if (roundedDis !== dismantleLastDrawn || forceRedraw || needDisUpgrade) {
            const img = findNearestLoadedImage("dismantle", roundedDis);
            if (img) {
              drawFrameToCanvas(dismantleCanvas, img);
              dismantleLastDrawn = roundedDis;
              dismantleLastDrawnExact = Boolean(framePool.dismantleLoaded[roundedDis]);
            }
          }

          if (Math.abs(progress - lastDisProgress) > 0.001 || forceRedraw) {
            lastDisProgress = progress;
            if (dismantleProgressFill) dismantleProgressFill.style.transform = `scaleX(${progress})`;

            let mask = 0;
            calloutItems.forEach((item, idx) => {
              const threshold = Number(item.getAttribute("data-threshold") || (0.2 + idx * 0.1));
              if (progress >= threshold) mask |= (1 << idx);
            });
            const showAlign = progress >= 0.88;
            const combinedMask = mask | (showAlign ? (1 << 10) : 0);

            if (combinedMask !== lastCalloutMask || forceRedraw) {
              lastCalloutMask = combinedMask;
              calloutItems.forEach((item, idx) => {
                const show = Boolean(mask & (1 << idx));
                item.classList.toggle("is-visible", show);
                if (calloutDots[idx]) calloutDots[idx].classList.toggle("is-visible", show);
                if (calloutLines[idx]) {
                  calloutLines[idx].style.opacity = show ? "1" : "0";
                  calloutLines[idx].classList.toggle("is-drawn", show);
                }
              });
              if (alignmentPill) alignmentPill.classList.toggle("is-visible", showAlign);
            }
          }
        }
      }

      forceRedraw = false;
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  // ---- Shared Store UI Renderers ----
  function renderProductCardHtml(product) {
    const offPct = STORE.discountPercent(product.mrpPaise, product.pricePaise);
    const outOfStock = product.stock <= 0;
    const productKey = product.slug || product.id;
    const imgSrc = product.image || "";
    const fallbackFile = imgSrc ? imgSrc.split("/").pop() : product.slug;
    const detailsText = product.summary || product.description || "";
    return `
      <article class="product-card racex-card">
        <a href="#/product/${escapeHtml(productKey)}" class="product-card-link" data-cursor="VIEW">
          <div class="product-card-media">
            ${mediaSlotHtml({
      src: imgSrc,
      alt: product.name,
      fallbackName: fallbackFile,
      lazy: true
    })}
          </div>
          <div class="product-card-body">
            <span class="mono-label racex-card-cat">${escapeHtml(product.category || product.brand)}</span>
            <h3 class="product-card-title">${escapeHtml(product.name)}</h3>
            ${detailsText ? `<p class="product-card-details">${escapeHtml(detailsText)}</p>` : ""}
            <div class="price-row">
              <span class="price-selling">${STORE.formatINR(product.pricePaise)}</span>
              ${product.mrpPaise > product.pricePaise ? `<span class="price-mrp">${STORE.formatINR(product.mrpPaise)}</span>` : ""}
              ${offPct > 0 ? `<span class="price-off-tag">${offPct}% OFF</span>` : ""}
            </div>
          </div>
        </a>
        <div class="product-card-footer">
          <button type="button"
                  class="btn btn-primary btn-full btn-quick-add racex-add-btn"
                  data-product-id="${escapeHtml(product.id)}"
                  ${outOfStock ? "disabled" : ""}
                  data-cursor="BOOK">
            <span>${outOfStock ? "OUT OF STOCK" : "Add to Cart"}</span>
          </button>
        </div>
      </article>
    `;
  }

  let cartToastTimer = null;
  function showCartToast(message, isError = false) {
    let toast = document.getElementById("cart-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "cart-toast";
      toast.className = "cart-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.classList.toggle("is-error", Boolean(isError));
    toast.innerHTML = `<span class="cart-toast-badge">${isError ? "!" : "&#10003;"}</span><span class="cart-toast-text">${escapeHtml(message)}</span>`;
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    window.clearTimeout(cartToastTimer);
    cartToastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function bindQuickAddButtons(root = document) {
    if (!root) return;
    root.querySelectorAll(".btn-quick-add").forEach((btn) => {
      if (btn.dataset.quickAddBound === "1") return;
      btn.dataset.quickAddBound = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (btn.dataset.adding === "1" || btn.disabled) return;
        const id = btn.getAttribute("data-product-id");
        if (!id) return;
        const prod = STORE.getProduct(id);
        const res = STORE.addToCart(id, 1);
        if (!res.ok) {
          showCartToast(res.reason || "Unable to add item to cart", true);
          return;
        }
        btn.dataset.adding = "1";
        updateCartBadges();
        triggerCartTruckAnimation();
        const itemLabel = prod ? prod.name : "Item";
        showCartToast(
          res.clamped
            ? `Added to cart (max ${res.maxAllowed} per order): ${itemLabel}`
            : `Added to cart: ${itemLabel}`
        );
        const span = btn.querySelector("span");
        const orig = btn.dataset.origLabel || (span ? span.textContent.trim() : btn.textContent.trim());
        btn.dataset.origLabel = orig;
        if (span) span.textContent = "ADDED ✓";
        else btn.textContent = "ADDED";
        btn.disabled = true;
        window.setTimeout(() => {
          if (span) span.textContent = orig;
          else btn.textContent = orig;
          btn.disabled = false;
          delete btn.dataset.adding;
        }, 950);
        if (btn.getAttribute("data-no-drawer") !== "true") {
          openCartDrawer();
        }
      });
    });
  }

  function renderSummaryBoxHtml(summary, { showCheckoutBtn = false } = {}) {
    return `
      <div class="summary-box">
        <div class="summary-lines">
          <div class="summary-line">
            <span>Subtotal</span>
            <span class="mono-label" style="color: var(--white);">${STORE.formatINR(summary.subtotalPaise)}</span>
          </div>
          <div class="summary-line">
            <span>Studio Fitting</span>
            <span class="mono-label" style="color: var(--white);">${summary.fittingPaise > 0 ? STORE.formatINR(summary.fittingPaise) : "INCLUDED"}</span>
          </div>
          <div class="summary-line">
            <span>GST (incl. 18% GST)</span>
            <span class="mono-label">${STORE.formatINR(summary.gstIncludedPaise)}</span>
          </div>
          <div class="summary-line total">
            <span>Total</span>
            <span>${STORE.formatINR(summary.totalPaise)}</span>
          </div>
        </div>
        ${showCheckoutBtn
        ? `<a href="#/checkout" class="btn btn-primary btn-full btn-go-checkout">Proceed to Checkout</a>`
        : ""
      }
      </div>
    `;
  }

  function bindCartItemAndCouponHandlers(container, onUpdate) {
    container.querySelectorAll(".btn-qty-dec").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const cur = Number(btn.getAttribute("data-qty"));
        STORE.updateQty(id, cur - 1);
        updateCartBadges();
        onUpdate();
      });
    });

    container.querySelectorAll(".btn-qty-inc").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const cur = Number(btn.getAttribute("data-qty"));
        STORE.updateQty(id, cur + 1);
        updateCartBadges();
        onUpdate();
      });
    });

    container.querySelectorAll(".btn-remove-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        STORE.removeItem(btn.getAttribute("data-id"));
        updateCartBadges();
        onUpdate();
      });
    });
  }

  function renderCartItemsListHtml(summary) {
    return `
      <div class="cart-items-list">
        ${summary.items
        .map((item) => {
          const maxAllowed = Math.min(item.stock, CFG.store.maxQtyPerLine);
          const productKey = item.slug || item.id;
          return `
            <div class="cart-item-row">
              <a href="#/product/${escapeHtml(productKey)}" class="cart-item-thumb">
                ${mediaSlotHtml({
            src: item.image,
            alt: item.name,
            fallbackName: item.slug || item.id,
            lazy: true
          })}
              </a>
              <div>
                <span class="mono-label orange">${escapeHtml(item.category || item.brand)}</span>
                <p class="cart-item-title"><a href="#/product/${escapeHtml(productKey)}">${escapeHtml(item.name)}</a></p>
                <span class="mono-label">${STORE.formatINR(item.pricePaise)} each${item.fittingChargePaise > 0 ? " + " + STORE.formatINR(item.fittingChargePaise) + " fitting" : ""}</span>
                <div class="cart-item-controls">
                  <div class="stepper">
                    <button type="button" class="btn-qty-dec" data-id="${escapeHtml(item.id)}" data-qty="${item.qty}" aria-label="Decrease quantity">&minus;</button>
                    <span class="stepper-val">${item.qty}</span>
                    <button type="button" class="btn-qty-inc" data-id="${escapeHtml(item.id)}" data-qty="${item.qty}" ${item.qty >= maxAllowed ? "disabled" : ""} aria-label="Increase quantity">+</button>
                  </div>
                  <button type="button" class="text-link-orange btn-remove-item" data-id="${escapeHtml(item.id)}">Remove</button>
                </div>
              </div>
              <div class="mono-label" style="color: var(--white);">${STORE.formatINR(item.lineTotalPaise + item.lineFittingPaise)}</div>
            </div>
          `;
        })
        .join("")}
      </div>
    `;
  }

  // ---- Cart Drawer (Focus Trap + Escape) ----
  function renderCartDrawerContents() {
    if (!STORE.isProductsLoaded()) {
      cartDrawerBody.innerHTML = `<div class="inline-banner">LOADING GARAGE BAG...</div>`;
      STORE.ensureProducts()
        .then(() => {
          updateCartBadges();
          if (!cartDrawer.hidden) renderCartDrawerContents();
        })
        .catch((err) => {
          cartDrawerBody.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT LOAD CART.")}</div>`;
        });
      return;
    }

    const summary = STORE.calcSummary();
    if (summary.items.length === 0) {
      cartDrawerBody.innerHTML = `
        <div class="inline-banner">YOUR CART IS CURRENTLY EMPTY.</div>
        <a href="#/shop" id="drawer-go-shop" class="btn btn-primary btn-full">Browse Accessories</a>
      `;
      const goShop = document.getElementById("drawer-go-shop");
      if (goShop) goShop.addEventListener("click", closeCartDrawer);
      return;
    }

    cartDrawerBody.innerHTML = `
      ${renderCartItemsListHtml(summary)}
      ${renderSummaryBoxHtml(summary, { showCheckoutBtn: true })}
      <a href="#/cart" id="drawer-view-cart" class="btn btn-ghost btn-full">View full cart</a>
    `;

    bindCartItemAndCouponHandlers(cartDrawerBody, () => {
      renderCartDrawerContents();
      if (currentRoute === "cart") renderCartPage();
      if (currentRoute === "checkout") renderCheckoutPage();
    });

    cartDrawerBody.querySelectorAll(".btn-go-checkout, #drawer-view-cart, .cart-item-row a").forEach((link) => {
      link.addEventListener("click", closeCartDrawer);
    });
  }

  function openCartDrawer() {
    lastFocusBeforeDrawer = document.activeElement;
    renderCartDrawerContents();
    cartBackdrop.hidden = false;
    cartDrawer.hidden = false;
    document.body.classList.add("drawer-open");
    cartDrawerClose.focus();
  }

  function closeCartDrawer() {
    cartBackdrop.hidden = true;
    cartDrawer.hidden = true;
    document.body.classList.remove("drawer-open");
    if (lastFocusBeforeDrawer && typeof lastFocusBeforeDrawer.focus === "function") {
      lastFocusBeforeDrawer.focus();
    }
  }

  // ---- Store Route Views ----
  const shopFilterState = { search: "", category: "All", sort: "featured", make: "", model: "" };
  const shopReturnState = { visitedShop: false, scrollY: 0, restorePending: false };

  function isProductVehicleSpecific(prod) {
    if (!prod) return false;
    const cat = String(prod.category || "").toLowerCase();
    const text = `${prod.name || ""} ${prod.compatibility || ""}`.toLowerCase();
    if (/frame|seat cover/i.test(cat)) return true;
    const makes = (CFG.navigation && CFG.navigation.seatCoverMakes) || [];
    if (/\buniversal\b|\bmulti-socket\b|\ball\b/i.test(text)) return false;
    return makes.some((m) => text.includes(m.name.toLowerCase()));
  }

  function productMatchesVehicle(prod, makeName, modelName) {
    if (!makeName && !modelName) return true;
    if (!isProductVehicleSpecific(prod)) return true; // Keep universal products accessible
    const hay = `${prod.name || ""} ${prod.compatibility || ""} ${prod.summary || ""} ${prod.description || ""}`.toLowerCase();
    if (modelName) {
      return hay.includes(modelName.toLowerCase());
    }
    const cleanMake = makeName.toLowerCase().replace("maruti suzuki", "suzuki");
    return hay.includes(makeName.toLowerCase()) || hay.includes(cleanMake);
  }

  function renderShopPage() {
    const hashQuery = getHashQueryParams();
    const initialCategory = hashQuery.get("cat");
    const initialQuery = hashQuery.get("q");
    if (initialCategory !== null && initialCategory.trim() !== "") {
      const meta = resolveCategoryMeta(initialCategory);
      shopFilterState.category = meta ? meta.category || meta.label : initialCategory.trim();
      shopFilterState.search = "";
    } else if (initialQuery !== null) {
      shopFilterState.search = initialQuery;
      shopFilterState.category = "All";
    } else if (!shopReturnState.restorePending) {
      shopFilterState.search = "";
      shopFilterState.category = "All";
      shopFilterState.make = "";
      shopFilterState.model = "";
    }

    const allMakes = (CFG.navigation && CFG.navigation.seatCoverMakes) || [];

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/")}
          <div class="section-header" style="margin-bottom: 24px;">
            <span class="mono-label orange">SHOP — ROYAL CAR ACCESSORIES</span>
            <h1 class="display-store" data-page-heading tabindex="-1"><span class="accent-word">Shop</span> accessories</h1>
          </div>

          <div class="shop-controls">
            <div class="shop-search-wrap">
              <label for="shop-search" class="sr-only">Search products by name or category</label>
              <input id="shop-search" type="search" class="input" placeholder="Search LED bulbs, projectors, Android systems, speakers, films..." value="${escapeHtml(shopFilterState.search)}" />
            </div>

            <div id="shop-chips" class="shop-chips" role="group" aria-label="Filter by category"></div>

            <div class="shop-sort-meta shop-filter-meta">
              <span id="shop-result-count" class="mono-label"></span>
              <div class="shop-fitment-selects">
                <label for="shop-vehicle-make" class="sr-only">Filter by car manufacturer</label>
                <select id="shop-vehicle-make" class="select">
                  <option value="">All Vehicles (Universal + Specific)</option>
                  ${allMakes.map((m) => `<option value="${escapeHtml(m.name)}" ${shopFilterState.make === m.name ? "selected" : ""}>${escapeHtml(m.name)}</option>`).join("")}
                </select>
                <label for="shop-vehicle-model" class="sr-only">Filter by car model</label>
                <select id="shop-vehicle-model" class="select" ${shopFilterState.make ? "" : "disabled"}>
                  <option value="">All Models</option>
                </select>
                <label for="shop-sort" class="sr-only">Sort products</label>
                <select id="shop-sort" class="select">
                  <option value="featured" ${shopFilterState.sort === "featured" ? "selected" : ""}>Featured</option>
                  <option value="price-asc" ${shopFilterState.sort === "price-asc" ? "selected" : ""}>Price: Low to High</option>
                  <option value="price-desc" ${shopFilterState.sort === "price-desc" ? "selected" : ""}>Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          <div id="shop-grid-mount">
            <div class="inline-banner">LOADING STUDIO CATALOGUE...</div>
          </div>
        </div>
      </div>
    `;

    const searchInput = document.getElementById("shop-search");
    const chipsWrap = document.getElementById("shop-chips");
    const makeSelect = document.getElementById("shop-vehicle-make");
    const modelSelect = document.getElementById("shop-vehicle-model");
    const sortSelect = document.getElementById("shop-sort");
    const countEl = document.getElementById("shop-result-count");
    const gridMount = document.getElementById("shop-grid-mount");

    function populateModelSelect() {
      if (!modelSelect) return;
      const mk = allMakes.find((m) => m.name === shopFilterState.make);
      if (!mk) {
        shopFilterState.model = "";
        modelSelect.innerHTML = `<option value="">All Models</option>`;
        modelSelect.disabled = true;
        return;
      }
      const models = (mk.models || []).map((m) => (typeof m === "string" ? m : m.modelName)).filter(Boolean);
      if (!models.includes(shopFilterState.model)) shopFilterState.model = "";
      modelSelect.disabled = false;
      modelSelect.innerHTML = `<option value="">All ${escapeHtml(mk.name)} Models</option>` +
        models.map((mdl) => `<option value="${escapeHtml(mdl)}" ${shopFilterState.model === mdl ? "selected" : ""}>${escapeHtml(mdl)}</option>`).join("");
    }
    populateModelSelect();

    if (makeSelect) {
      makeSelect.addEventListener("change", () => {
        shopFilterState.make = makeSelect.value;
        shopFilterState.model = "";
        populateModelSelect();
        updateGrid();
      });
    }
    if (modelSelect) {
      modelSelect.addEventListener("change", () => {
        shopFilterState.model = modelSelect.value;
        updateGrid();
      });
    }

    function renderCategoryChips() {
      const products = STORE.getProducts();
      const dynamicCats = Array.from(
        new Set(products.map((p) => p.category).filter(Boolean))
      );
      const navCats = ((CFG.navigation && CFG.navigation.productCategories) || [])
        .map((c) => c.category || c.label)
        .filter(Boolean);
      const categories = ["All", ...Array.from(new Set([...dynamicCats, ...navCats]))];
      const activeMeta = resolveCategoryMeta(shopFilterState.category);
      if (shopFilterState.category !== "All" && activeMeta && categories.includes(activeMeta.category)) {
        shopFilterState.category = activeMeta.category;
      } else if (!categories.includes(shopFilterState.category)) {
        shopFilterState.category = "All";
      }
      chipsWrap.innerHTML = categories
        .map(
          (cat) => `
          <button type="button" class="chip-btn ${shopFilterState.category === cat ? "is-active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
        `
        )
        .join("");
      chipsWrap.querySelectorAll(".chip-btn").forEach((chip) => {
        chip.addEventListener("click", () => {
          shopFilterState.category = chip.getAttribute("data-cat");
          chipsWrap.querySelectorAll(".chip-btn").forEach((c) => c.classList.toggle("is-active", c === chip));
          updateGrid();
        });
      });
    }

    function updateGrid() {
      const products = STORE.getProducts();
      const q = shopFilterState.search.trim().toLowerCase();
      let list = products.filter((p) => {
        const matchCat = shopFilterState.category === "All" || productMatchesCategory(p, shopFilterState.category);
        const matchQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.category && p.category.toLowerCase().includes(q)) ||
          (p.summary && p.summary.toLowerCase().includes(q)) ||
          (p.compatibility && p.compatibility.toLowerCase().includes(q)) ||
          p.brand.toLowerCase().includes(q);
        const matchVehicle = productMatchesVehicle(p, shopFilterState.make, shopFilterState.model);
        return matchCat && matchQuery && matchVehicle;
      });

      if (shopFilterState.sort === "price-asc") {
        list = [...list].sort((a, b) => a.pricePaise - b.pricePaise);
      } else if (shopFilterState.sort === "price-desc") {
        list = [...list].sort((a, b) => b.pricePaise - a.pricePaise);
      } else {
        list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
      }

      countEl.textContent = list.length + (list.length === 1 ? " PRODUCT" : " PRODUCTS");

      if (list.length === 0) {
        const activeLabel = shopFilterState.category !== "All" ? shopFilterState.category : "";
        const emptyMsg = activeLabel
          ? `No ${activeLabel} products are published from the uploaded catalogue yet. Enquire on WhatsApp for available models and custom-fit options.`
          : "Nothing matches that. Try another word, or ask us on WhatsApp.";
        const waQuery = activeLabel || shopFilterState.search;
        gridMount.innerHTML = `
          <div class="summary-box" style="max-width: 580px;">
            <p class="body-copy">${escapeHtml(emptyMsg)}</p>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <a href="${escapeHtml(whatsappUrl("Hi ROYAL CAR ACCESSORIES, I'm looking for: " + waQuery))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Enquire on WhatsApp</a>
              <button type="button" id="shop-reset-filter-btn" class="btn btn-ghost">View All Products</button>
            </div>
          </div>
        `;
        const resetBtn = document.getElementById("shop-reset-filter-btn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            shopFilterState.category = "All";
            shopFilterState.search = "";
            if (searchInput) searchInput.value = "";
            window.location.hash = "#/shop";
          });
        }
        return;
      }

      gridMount.innerHTML = `<div class="product-grid">${list.map((p) => renderProductCardHtml(p)).join("")}</div>`;
      bindQuickAddButtons(gridMount);
      gridMount.querySelectorAll(".product-card-link").forEach((cardLink) => {
        cardLink.addEventListener("click", () => {
          shopReturnState.visitedShop = true;
          shopReturnState.scrollY = window.scrollY;
        });
      });
    }

    searchInput.addEventListener("input", () => {
      shopFilterState.search = searchInput.value;
      updateGrid();
    });

    sortSelect.addEventListener("change", () => {
      shopFilterState.sort = sortSelect.value;
      updateGrid();
    });

    function hydrateShop() {
      renderCategoryChips();
      updateGrid();
    }

    if (STORE.isProductsLoaded()) {
      hydrateShop();
    } else {
      countEl.textContent = "LOADING";
      STORE.ensureProducts()
        .then(() => {
          if (currentRoute !== "shop" && currentRoute !== "products") return;
          hydrateShop();
          updateCartBadges();
        })
        .catch((err) => {
          countEl.textContent = "ERROR";
          gridMount.innerHTML = `
            <div class="summary-box" style="max-width: 560px;">
              <div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT LOAD PRODUCTS FROM BACKEND.")}</div>
              <button type="button" id="shop-retry-btn" class="btn btn-primary">Retry</button>
            </div>
          `;
          const retryBtn = document.getElementById("shop-retry-btn");
          if (retryBtn) retryBtn.addEventListener("click", () => renderShopPage());
        });
    }
  }

  function renderProductPage(productKey) {
    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/shop")}
          <div class="inline-banner">LOADING PRODUCT DETAILS...</div>
        </div>
      </div>
    `;

    Promise.all([STORE.ensureProducts().catch(() => []), STORE.fetchProduct(productKey)])
      .then(([, product]) => {
        if (currentRoute !== "product") return;
        renderProductDetailView(product);
      })
      .catch((err) => {
        if (currentRoute !== "product") return;
        appEl.innerHTML = `
          <div class="store-page">
            <div class="container">
              ${renderBackBarHtml("#/shop")}
              <div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT LOAD PRODUCT.")}</div>
              <a href="#/shop" class="btn btn-primary" style="margin-top: 16px;">Back to Shop</a>
            </div>
          </div>
        `;
      });
  }

  function renderProductDetailView(product) {
    if (!product) {
      appEl.innerHTML = `
        <div class="store-page">
          <div class="container">
            ${renderBackBarHtml("#/shop")}
            <h1 class="display-store" data-page-heading tabindex="-1">Product not <span class="accent-word">found</span></h1>
            <p class="body-copy" style="margin: 16px 0 24px;">This item may have moved or been removed from the catalogue.</p>
            <a href="#/shop" class="btn btn-primary">Back to Shop</a>
          </div>
        </div>
      `;
      return;
    }

    const allProducts = STORE.getProducts();
    const offPct = STORE.discountPercent(product.mrpPaise, product.pricePaise);
    const maxQty = Math.min(product.stock, CFG.store.maxQtyPerLine);
    const outOfStock = product.stock <= 0;
    const sameCat = allProducts.filter((p) => p.id !== product.id && p.category === product.category);
    const fallbackPool = allProducts.filter((p) => p.id !== product.id && p.category !== product.category);
    const related = [...sameCat, ...fallbackPool].slice(0, 3);
    const images = product.images && product.images.length > 0 ? product.images : [product.image || ""];
    const mainImg = images[0] || "";

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          <div class="pdp-top-nav">
            <button type="button" id="pdp-back-btn" class="page-back-btn" data-back-btn data-back-fallback="#/shop" aria-label="Go back">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M13 8H3M3 8L7.5 3.5M3 8L7.5 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" />
              </svg>
              <span>BACK</span>
            </button>
            <nav class="breadcrumb mono-label" aria-label="Breadcrumb">
              <a href="#/shop">PRODUCTS</a>
              <span>/</span>
              <span>${escapeHtml(product.category)}</span>
              <span>/</span>
              <span style="color: var(--white);">${escapeHtml(product.name)}</span>
            </nav>
          </div>

          <div class="product-detail-grid">
            <div>
              <div class="bracket-frame">
                <div id="pdp-main-media" class="bracket-inner product-detail-media">
                  ${mediaSlotHtml({
      src: mainImg,
      alt: product.name,
      fallbackName: mainImg ? mainImg.split("/").pop() : product.slug,
      lazy: false
    })}
                </div>
              </div>
              ${images.length > 1
        ? `<div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;">
                       ${images
          .map(
            (imgUrl, idx) => `
                         <button type="button" class="chip-btn pdp-thumb-btn ${idx === 0 ? "is-active" : ""}" data-img="${escapeHtml(imgUrl)}" style="padding:4px; height:60px; width:60px;">
                           <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(product.name)} view ${idx + 1}" style="width:100%; height:100%; object-fit:cover;" />
                         </button>`
          )
          .join("")}
                     </div>`
        : ""
      }
            </div>

            <div class="product-detail-info">
              <span class="mono-label orange">${escapeHtml(product.category + " · " + product.brand)}</span>
              <h1 class="display-store pdp-title" data-page-heading tabindex="-1">${escapeHtml(product.name)}</h1>

              <div class="price-row pdp-price-row">
                <span class="price-selling" style="font-size: 26px;">${STORE.formatINR(product.pricePaise)}</span>
                ${product.mrpPaise > product.pricePaise ? `<span class="price-mrp" style="font-size: 16px;">${STORE.formatINR(product.mrpPaise)}</span>` : ""}
                ${offPct > 0 ? `<span class="price-off-tag">${offPct}% OFF</span>` : ""}
              </div>
              <span class="mono-label pdp-stock-label">
                ${outOfStock ? "OUT OF STOCK" : "IN STOCK (" + product.stock + " AVAILABLE)"}
                ${product.fittingChargePaise > 0 ? " · +" + STORE.formatINR(product.fittingChargePaise) + " STUDIO FITTING" : " · STUDIO FITTING INCLUDED"}
                · INCL. 18% GST
              </span>

              <p class="body-copy pdp-desc">${escapeHtml(product.description)}</p>

              ${(Array.isArray(product.specs) && product.specs.length > 0) ||
        (Array.isArray(product.variants) && product.variants.length > 0) ||
        product.compatibility
        ? `<div class="pdp-catalogue-meta">
                       ${Array.isArray(product.specs) && product.specs.length > 0
          ? `<div class="pdp-meta-block">
                                <span class="mono-label racex-kicker-gold">SPECIFICATIONS</span>
                                <div class="pdp-meta-pills">
                                  ${product.specs.map((s) => `<span class="pdp-meta-pill">${escapeHtml(s)}</span>`).join("")}
                                </div>
                              </div>`
          : ""
        }
                       ${Array.isArray(product.variants) && product.variants.length > 0
          ? `<div class="pdp-meta-block">
                                <span class="mono-label racex-kicker-gold">AVAILABLE OPTIONS</span>
                                <div class="pdp-meta-pills">
                                  ${product.variants.map((v) => `<span class="pdp-meta-pill">${escapeHtml(v)}</span>`).join("")}
                                </div>
                              </div>`
          : ""
        }
                       ${product.compatibility
          ? `<div class="pdp-meta-block">
                                <span class="mono-label racex-kicker-gold">VEHICLE COMPATIBILITY</span>
                                <p class="body-copy" style="margin:4px 0 0; font-size:13px; color:#d4d4d8;">${escapeHtml(product.compatibility)}</p>
                              </div>`
          : ""
        }
                     </div>`
        : ""
      }

              <div class="pdp-qty-row">
                <span class="mono-label">QUANTITY</span>
                <div class="stepper">
                  <button type="button" id="pdp-qty-dec" aria-label="Decrease quantity" ${outOfStock ? "disabled" : ""}>&minus;</button>
                  <span id="pdp-qty-val" class="stepper-val">1</span>
                  <button type="button" id="pdp-qty-inc" aria-label="Increase quantity" ${outOfStock ? "disabled" : ""}>+</button>
                </div>
              </div>

              <div class="product-buy-actions">
                <button type="button" id="pdp-add-btn" class="btn btn-primary" ${outOfStock ? "disabled" : ""}>
                  ${outOfStock ? "OUT OF STOCK" : "Add to cart"}
                </button>
                <button type="button" id="pdp-buy-btn" class="btn btn-outline-orange" ${outOfStock ? "disabled" : ""}>
                  Buy now
                </button>
              </div>

              <div class="pdp-notes-grid">
                <div class="product-note-box">
                  <span class="mono-label orange">BOOKING &amp; FITTING</span>
                  <p class="body-copy">Reserve online with instant booking code · Fitted at our Vijayawada studio</p>
                </div>

                <div class="product-note-box">
                  <span class="mono-label orange">FITMENT HELP</span>
                  <p class="body-copy">
                    Not sure it fits your car?
                    <a href="${escapeHtml(whatsappUrl("Hi ROYAL CAR ACCESSORIES, will " + product.name + " fit my car?"))}" target="_blank" rel="noopener noreferrer" class="text-link-orange">Chat with us on WhatsApp &rarr;</a>
                  </p>
                  ${product.isAudio
        ? `<p class="body-copy">
                           Installation available at our Vijayawada store.
                           <a href="#/visit" id="pdp-audio-enq" class="text-link-orange">Book audio installation &rarr;</a>
                         </p>`
        : ""
      }
                </div>
              </div>
            </div>
          </div>

          ${related.length > 0
        ? `<section class="related-section" aria-label="You may also like">
                   <span class="mono-label orange">RELATED</span>
                   <h2 class="display-sub" style="margin-top: 8px;">You may also <span class="accent-word">like</span></h2>
                   <div class="related-grid">
                     ${related.map((p) => renderProductCardHtml(p)).join("")}
                   </div>
                 </section>`
        : ""
      }
        </div>
      </div>
    `;

    appEl.querySelectorAll(".pdp-thumb-btn").forEach((thumbBtn) => {
      thumbBtn.addEventListener("click", () => {
        const nextSrc = thumbBtn.getAttribute("data-img");
        const mediaWrap = document.getElementById("pdp-main-media");
        if (mediaWrap && nextSrc) {
          mediaWrap.innerHTML = mediaSlotHtml({
            src: nextSrc,
            alt: product.name,
            fallbackName: nextSrc.split("/").pop(),
            lazy: false
          });
        }
        appEl.querySelectorAll(".pdp-thumb-btn").forEach((b) => b.classList.toggle("is-active", b === thumbBtn));
      });
    });

    let qty = 1;
    const qtyVal = document.getElementById("pdp-qty-val");
    const decBtn = document.getElementById("pdp-qty-dec");
    const incBtn = document.getElementById("pdp-qty-inc");
    const addBtn = document.getElementById("pdp-add-btn");
    const buyBtn = document.getElementById("pdp-buy-btn");
    const audioEnq = document.getElementById("pdp-audio-enq");

    const syncQtyUI = () => {
      qtyVal.textContent = String(qty);
      decBtn.disabled = outOfStock || qty <= 1;
      incBtn.disabled = outOfStock || qty >= maxQty;
    };

    if (!outOfStock) {
      decBtn.addEventListener("click", () => {
        if (qty > 1) {
          qty--;
          syncQtyUI();
        }
      });
      incBtn.addEventListener("click", () => {
        if (qty < maxQty) {
          qty++;
          syncQtyUI();
        }
      });
      addBtn.addEventListener("click", () => {
        const res = STORE.addToCart(product.id, qty);
        if (!res.ok) {
          showCartToast(res.reason || "Unable to add item to cart", true);
          return;
        }
        updateCartBadges();
        triggerCartTruckAnimation();
        showCartToast(
          res.clamped
            ? `Added to cart (max ${res.maxAllowed} per order): ${product.name}`
            : `Added to cart: ${product.name}`
        );
        openCartDrawer();
      });
      buyBtn.addEventListener("click", () => {
        STORE.addToCart(product.id, qty);
        updateCartBadges();
        triggerCartTruckAnimation();
        window.location.hash = "#/checkout";
      });
      syncQtyUI();
    }

    if (audioEnq) {
      audioEnq.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.hash = "#/visit";
        window.setTimeout(() => {
          const select = document.getElementById("enq-service");
          if (select) select.value = "Premium Car Audio";
        }, 120);
      });
    }

    bindQuickAddButtons(appEl);
  }

  function renderCartPage(bannerMessage = "") {
    if (!STORE.isProductsLoaded()) {
      appEl.innerHTML = `
        <div class="store-page">
          <div class="container">
            ${renderBackBarHtml("#/shop")}
            <div class="inline-banner">LOADING YOUR CART...</div>
          </div>
        </div>
      `;
      STORE.ensureProducts()
        .then(() => {
          if (currentRoute === "cart") renderCartPage(bannerMessage);
        })
        .catch((err) => {
          appEl.innerHTML = `
            <div class="store-page">
              <div class="container">
                ${renderBackBarHtml("#/shop")}
                <div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT LOAD CART.")}</div>
              </div>
            </div>
          `;
        });
      return;
    }

    const summary = STORE.calcSummary();
    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/shop")}
          <div class="section-header" style="margin-bottom: 24px;">
            <span class="mono-label orange">CART — ROYAL CAR ACCESSORIES</span>
            <h1 class="display-store" data-page-heading tabindex="-1">Your <span class="accent-word">cart</span></h1>
          </div>

          ${bannerMessage ? `<div class="inline-banner is-orange" style="margin-bottom: 20px;">${escapeHtml(bannerMessage)}</div>` : ""}

          ${summary.items.length === 0
        ? `<div class="summary-box" style="max-width: 560px;">
                   <p class="body-copy">Your cart is empty. Explore alloy wheels, 4×4 Thar mods, car audio, seat covers and detailing gear.</p>
                   <div><a href="#/shop" class="btn btn-primary">Shop Accessories</a></div>
                 </div>`
        : `<div class="cart-layout" id="cart-page-layout">
                   <div>${renderCartItemsListHtml(summary)}</div>
                   <div>${renderSummaryBoxHtml(summary, { showCheckoutBtn: true })}</div>
                 </div>`
      }
        </div>
      </div>
    `;

    const layout = document.getElementById("cart-page-layout");
    if (layout) {
      bindCartItemAndCouponHandlers(appEl, () => renderCartPage());
    }
  }

  // ---- Auth Pages (#/login, #/register, #/account) ----
  function renderAuthShell(titleHtml, formHtml, fallbackHash = "#/") {
    return `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml(fallbackHash)}
          <div class="auth-grid">
            <div class="auth-brand-panel">
              <img src="${escapeHtml(CFG.brand.logoPath)}" alt="RACEX — Royal Accessories" class="auth-logo" />
              <span class="mono-label orange">MEMBER GARAGE</span>
              <h2 class="display-sub">Your garage, <span class="accent-word">online</span></h2>
              <ul class="auth-bullets">
                <li>01 · Track orders</li>
                <li>02 · Save your details</li>
                <li>03 · Use member coupons</li>
              </ul>
            </div>

            <div class="auth-form-panel">
              <h1 class="display-store" data-page-heading tabindex="-1" style="margin-bottom: 18px;">${titleHtml}</h1>
              ${formHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function getHashQueryParams() {
    const raw = window.location.hash || "";
    const qIdx = raw.indexOf("?");
    const searchParams = new URLSearchParams(window.location.search || "");
    if (qIdx >= 0) {
      const hashParams = new URLSearchParams(raw.slice(qIdx + 1));
      hashParams.forEach((v, k) => searchParams.set(k, v));
    }
    return searchParams;
  }

  function renderLoginPage() {
    if (STORE.auth.getUser()) {
      window.location.hash = "#/account";
      return;
    }

    const queryParams = getHashQueryParams();
    const oauthErrMsg = queryParams.get("message");

    appEl.innerHTML = renderAuthShell(
      `Sign <span class="accent-word">in</span>`,
      `
      <form id="login-form" class="form-stack" novalidate>
        <div class="field">
          <label for="login-id" class="field-label">Email address</label>
          <input id="login-id" type="email" class="input" required autocomplete="email" placeholder="you@example.com" />
          <span class="field-error" id="err-login-id" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="login-pw" class="field-label">Password</label>
          <div class="input-action-wrap">
            <input id="login-pw" type="password" class="input" required autocomplete="current-password" />
            <button type="button" class="input-inline-btn" id="toggle-login-pw">SHOW</button>
          </div>
          <span class="field-error" id="err-login-pw" aria-live="polite"></span>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <button type="button" id="forgot-pw-btn" class="text-link-orange">Forgot password?</button>
          <a href="#/register" class="text-link-orange">Create an account &rarr;</a>
        </div>

        <div id="login-info" aria-live="polite">
          ${oauthErrMsg ? `<div class="inline-banner is-error">${escapeHtml(oauthErrMsg)}</div>` : ""}
        </div>
        <button type="submit" id="login-submit-btn" class="btn btn-primary btn-full">Sign In</button>
        <div id="login-oauth-slot"></div>
      </form>
      `
    );

    const idEl = document.getElementById("login-id");
    const pwEl = document.getElementById("login-pw");
    const toggleBtn = document.getElementById("toggle-login-pw");
    const forgotBtn = document.getElementById("forgot-pw-btn");
    const infoEl = document.getElementById("login-info");
    const submitBtn = document.getElementById("login-submit-btn");
    const oauthSlot = document.getElementById("login-oauth-slot");

    STORE.auth.getProviders().then((providers) => {
      if (currentRoute !== "login" || !oauthSlot) return;
      if (providers && providers.google) {
        const nextHash = postLoginRedirect && postLoginRedirect !== "#/account" ? "/#/account" : "/";
        oauthSlot.innerHTML = `
          <a href="${escapeHtml(API.auth.googleStartUrl(nextHash))}" class="btn btn-ghost btn-full" style="margin-top: 8px;">
            Continue with Google
          </a>
        `;
      }
    });

    toggleBtn.addEventListener("click", () => {
      const nextType = pwEl.type === "password" ? "text" : "password";
      pwEl.type = nextType;
      toggleBtn.textContent = nextType === "password" ? "SHOW" : "HIDE";
    });

    forgotBtn.addEventListener("click", () => {
      infoEl.innerHTML = `<div class="inline-banner is-orange">CONTACT US ON WHATSAPP (${escapeHtml(CFG.contact.phoneDisplay)}) FOR PASSWORD RESET HELP.</div>`;
    });

    const validateField = (field) => {
      if (field === "id") {
        const val = idEl.value.trim();
        const ok = STORE.validateEmail(val);
        document.getElementById("err-login-id").textContent = ok ? "" : "ENTER A VALID EMAIL ADDRESS";
        idEl.classList.toggle("is-invalid", !ok);
        return ok;
      }
      const ok = pwEl.value.length > 0;
      document.getElementById("err-login-pw").textContent = ok ? "" : "ENTER YOUR PASSWORD";
      pwEl.classList.toggle("is-invalid", !ok);
      return ok;
    };

    idEl.addEventListener("blur", () => validateField("id"));
    pwEl.addEventListener("blur", () => validateField("pw"));

    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const okId = validateField("id");
      const okPw = validateField("pw");
      if (!okId) { idEl.focus(); return; }
      if (!okPw) { pwEl.focus(); return; }

      submitBtn.disabled = true;
      submitBtn.textContent = "Signing in...";
      infoEl.innerHTML = "";

      const res = await STORE.auth.login({ email: idEl.value, password: pwEl.value });
      if (!res.ok) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Sign In";
        infoEl.innerHTML = `<div class="inline-banner is-error">${escapeHtml(res.error)}</div>`;
        pwEl.focus();
        return;
      }
      updateAuthLinks();
      const dest =
        postLoginRedirect && postLoginRedirect !== "#/account"
          ? postLoginRedirect
          : STORE.auth.isStaff()
            ? "#/admin"
            : "#/account";
      postLoginRedirect = "#/account";
      window.location.hash = dest;
    });
  }

  function renderRegisterPage() {
    if (STORE.auth.getUser()) {
      window.location.hash = "#/account";
      return;
    }

    appEl.innerHTML = renderAuthShell(
      `Create <span class="accent-word">account</span>`,
      `
      <form id="register-form" class="form-stack" novalidate>
        <div class="field">
          <label for="reg-name" class="field-label">Full name</label>
          <input id="reg-name" type="text" class="input" required autocomplete="name" />
          <span class="field-error" id="err-reg-name" aria-live="polite"></span>
        </div>

        <div class="form-row-2">
          <div class="field">
            <label for="reg-email" class="field-label">Email address</label>
            <input id="reg-email" type="email" class="input" required autocomplete="email" />
            <span class="field-error" id="err-reg-email" aria-live="polite"></span>
          </div>

          <div class="field">
            <label for="reg-mobile" class="field-label">Mobile number</label>
            <div class="input-group">
              <span class="input-prefix">+91</span>
              <input id="reg-mobile" type="tel" class="input" inputmode="numeric" maxlength="10" required autocomplete="tel-national" />
            </div>
            <span class="field-error" id="err-reg-mobile" aria-live="polite"></span>
          </div>
        </div>

        <div class="field">
          <label for="reg-pw" class="field-label">Password (min 8 characters)</label>
          <div class="input-action-wrap">
            <input id="reg-pw" type="password" class="input" required autocomplete="new-password" />
            <button type="button" class="input-inline-btn" id="toggle-reg-pw">SHOW</button>
          </div>
          <span class="field-hint" id="reg-pw-strength">MINIMUM 8 CHARACTERS</span>
          <span class="field-error" id="err-reg-pw" aria-live="polite"></span>
        </div>

        <div class="field">
          <label for="reg-pw2" class="field-label">Confirm password</label>
          <input id="reg-pw2" type="password" class="input" required autocomplete="new-password" />
          <span class="field-error" id="err-reg-pw2" aria-live="polite"></span>
        </div>

        <label class="checkbox-row">
          <input type="checkbox" id="reg-terms" />
          <span>I agree to the ROYAL CAR ACCESSORIES store terms &amp; privacy notice.</span>
        </label>
        <span class="field-error" id="err-reg-terms" aria-live="polite"></span>

        <div id="reg-info" aria-live="polite"></div>

        <button type="submit" id="reg-submit-btn" class="btn btn-primary btn-full">Create Account</button>
        <div style="text-align: right;">
          <a href="#/login" class="text-link-orange">Already have an account? Sign in &rarr;</a>
        </div>
      </form>
      `,
      "#/login"
    );

    const nameEl = document.getElementById("reg-name");
    const emailEl = document.getElementById("reg-email");
    const mobEl = document.getElementById("reg-mobile");
    const pwEl = document.getElementById("reg-pw");
    const pw2El = document.getElementById("reg-pw2");
    const termsEl = document.getElementById("reg-terms");
    const strengthEl = document.getElementById("reg-pw-strength");
    const infoEl = document.getElementById("reg-info");
    const submitBtn = document.getElementById("reg-submit-btn");

    document.getElementById("toggle-reg-pw").addEventListener("click", (e) => {
      const nextType = pwEl.type === "password" ? "text" : "password";
      pwEl.type = nextType;
      e.currentTarget.textContent = nextType === "password" ? "SHOW" : "HIDE";
    });

    pwEl.addEventListener("input", () => {
      const st = STORE.passwordStrength(pwEl.value);
      strengthEl.textContent = "STRENGTH: " + st.label;
      strengthEl.classList.toggle("is-ok", st.ok && st.label !== "EMPTY");
    });

    function check(which) {
      if (which === "name") {
        const ok = nameEl.value.trim().length >= 2;
        document.getElementById("err-reg-name").textContent = ok ? "" : "ENTER YOUR FULL NAME";
        nameEl.classList.toggle("is-invalid", !ok);
        return ok;
      }
      if (which === "email") {
        const ok = STORE.validateEmail(emailEl.value);
        document.getElementById("err-reg-email").textContent = ok ? "" : "ENTER A VALID EMAIL ADDRESS";
        emailEl.classList.toggle("is-invalid", !ok);
        return ok;
      }
      if (which === "mobile") {
        const ok = STORE.validateMobile(mobEl.value);
        document.getElementById("err-reg-mobile").textContent = ok ? "" : "ENTER A VALID 10-DIGIT INDIAN MOBILE";
        mobEl.classList.toggle("is-invalid", !ok);
        return ok;
      }
      if (which === "pw") {
        const ok = pwEl.value.length >= 8;
        document.getElementById("err-reg-pw").textContent = ok ? "" : "PASSWORD MUST BE AT LEAST 8 CHARACTERS";
        pwEl.classList.toggle("is-invalid", !ok);
        return ok;
      }
      if (which === "pw2") {
        const ok = pw2El.value === pwEl.value && pw2El.value.length > 0;
        document.getElementById("err-reg-pw2").textContent = ok ? "" : "PASSWORDS DO NOT MATCH";
        pw2El.classList.toggle("is-invalid", !ok);
        return ok;
      }
      if (which === "terms") {
        const ok = termsEl.checked;
        document.getElementById("err-reg-terms").textContent = ok ? "" : "PLEASE ACCEPT THE TERMS";
        return ok;
      }
      return true;
    }

    nameEl.addEventListener("blur", () => check("name"));
    emailEl.addEventListener("blur", () => check("email"));
    mobEl.addEventListener("blur", () => check("mobile"));
    pwEl.addEventListener("blur", () => check("pw"));
    pw2El.addEventListener("blur", () => check("pw2"));

    document.getElementById("register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const order = [
        ["name", nameEl],
        ["email", emailEl],
        ["mobile", mobEl],
        ["pw", pwEl],
        ["pw2", pw2El],
        ["terms", termsEl]
      ];
      let firstBad = null;
      for (const [k, el] of order) {
        if (!check(k) && !firstBad) firstBad = el;
      }
      if (firstBad) {
        firstBad.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Creating account...";
      infoEl.innerHTML = "";

      const res = await STORE.auth.register({
        name: nameEl.value,
        email: emailEl.value,
        mobile: mobEl.value,
        password: pwEl.value
      });

      if (!res.ok) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account";
        infoEl.innerHTML = `<div class="inline-banner is-error">${escapeHtml(res.error)}</div>`;
        if (res.field === "email") emailEl.focus();
        else if (res.field === "mobile") mobEl.focus();
        return;
      }

      updateAuthLinks();
      const dest = postLoginRedirect || "#/account";
      postLoginRedirect = "#/account";
      window.location.hash = dest;
    });
  }

  function renderAccountPage() {
    if (!STORE.auth.isSessionChecked()) {
      appEl.innerHTML = `
        <div class="store-page">
          <div class="container">
            ${renderBackBarHtml("#/shop")}
            <div class="inline-banner">CHECKING SESSION...</div>
          </div>
        </div>
      `;
      STORE.auth.refreshSession().then(() => {
        updateAuthLinks();
        if (currentRoute === "account") renderAccountPage();
      });
      return;
    }

    const user = STORE.auth.getUser();
    if (!user) {
      postLoginRedirect = "#/account";
      window.location.hash = "#/login";
      return;
    }

    const recentOrders = STORE.getRecentOrders();
    const addr = user.address;
    const isStaff = STORE.auth.isStaff();

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/shop")}
          <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 16px; margin-bottom: 32px;">
            <div>
              <span class="mono-label orange">MY ACCOUNT · ${escapeHtml(user.role)}</span>
              <h1 class="display-store" data-page-heading tabindex="-1">Hello, <span class="accent-word">${escapeHtml(user.name.split(/\s+/)[0])}</span></h1>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              ${isStaff ? `<a href="#/admin" class="btn btn-primary">Admin Console</a>` : ""}
              <button type="button" id="logout-btn" class="btn btn-ghost">Log out</button>
            </div>
          </div>

          <div class="account-grid">
            <div class="order-card" style="display: flex; flex-direction: column; gap: 18px;">
              <div>
                <span class="mono-label orange">PROFILE</span>
                <p style="margin: 8px 0 4px; color: var(--white); font-weight: 500;">${escapeHtml(user.name)}</p>
                <p class="mono-label">${escapeHtml(user.email)}</p>
                ${user.mobile ? `<p class="mono-label">+91 ${escapeHtml(user.mobile)}</p>` : ""}
              </div>
              <div style="border-top: 1px solid var(--hairline); padding-top: 16px;">
                <span class="mono-label orange">SAVED DETAILS</span>
                ${addr
        ? `<p style="margin: 8px 0 0; font-size: 14px; color: var(--white);">
                         ${addr.vehicle ? "Vehicle: " + escapeHtml(addr.vehicle) + "<br />" : ""}
                         ${addr.address1 ? escapeHtml(addr.address1) + (addr.address2 ? ", " + escapeHtml(addr.address2) : "") + "<br />" : ""}
                         ${addr.city ? escapeHtml(addr.city) + ", " + escapeHtml(addr.state) + (addr.pin ? " — " + escapeHtml(addr.pin) : "") : ""}
                       </p>`
        : `<p class="body-copy" style="margin-top: 8px;">Saved automatically on your first booking.</p>`
      }
              </div>
              <div style="border-top: 1px solid var(--hairline); padding-top: 16px;">
                <span class="mono-label orange">LOOKUP BOOKING BY CODE</span>
                <form id="acc-order-lookup" class="coupon-form" style="margin-top: 10px;">
                  <input id="acc-order-code" type="text" class="input" placeholder="e.g. HZ-7K3M9" style="text-transform:uppercase;" />
                  <button type="submit" class="btn btn-ghost">Find</button>
                </form>
              </div>
            </div>

            <div class="order-card">
              <span class="mono-label orange">RECENT BOOKINGS (${recentOrders.length})</span>
              ${recentOrders.length === 0
        ? `<p class="body-copy" style="margin-top: 12px;">No bookings placed from this browser yet. Enter any booking code on the left to view it.</p>
                     <a href="#/shop" class="btn btn-primary" style="margin-top: 16px;">Shop Accessories</a>`
        : `<div class="hairline-list" style="margin-top: 16px;">
                       ${recentOrders
          .map(
            (o) => `
                         <div style="padding: 16px 0; border-bottom: 1px solid var(--hairline); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
                           <div>
                             <span class="mono-label orange">${escapeHtml(o.code)}</span>
                             <p style="margin: 4px 0; color: var(--white);">${o.itemCount} item(s) · ${STORE.formatINR(o.total)}</p>
                             <span class="mono-label">${new Date(o.createdAt).toLocaleDateString("en-IN")} · ${escapeHtml(o.status)}</span>
                           </div>
                           <a href="#/order/${escapeHtml(o.code)}" class="btn btn-ghost btn-sm">View booking</a>
                         </div>`
          )
          .join("")}
                     </div>`
      }
            </div>
          </div>
        </div>
      </div>
    `;

    const lookupForm = document.getElementById("acc-order-lookup");
    if (lookupForm) {
      lookupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const code = (document.getElementById("acc-order-code").value || "").trim().toUpperCase();
        if (code) window.location.hash = "#/order/" + encodeURIComponent(code);
      });
    }

    document.getElementById("logout-btn").addEventListener("click", async () => {
      await STORE.auth.logout();
      updateAuthLinks();
      window.location.hash = "#/login";
    });
  }

  // ---- Checkout Page (#/checkout) ----
  function renderCheckoutPage() {
    if (!STORE.isProductsLoaded()) {
      appEl.innerHTML = `
        <div class="store-page">
          <div class="container">
            ${renderBackBarHtml("#/cart")}
            <div class="inline-banner">PREPARING CHECKOUT...</div>
          </div>
        </div>
      `;
      STORE.ensureProducts()
        .then(() => {
          if (currentRoute === "checkout") renderCheckoutPage();
        })
        .catch((err) => {
          appEl.innerHTML = `
            <div class="store-page">
              <div class="container">
                ${renderBackBarHtml("#/cart")}
                <div class="inline-banner is-error">${escapeHtml((err && err.message) || "COULD NOT LOAD CHECKOUT.")}</div>
              </div>
            </div>
          `;
        });
      return;
    }

    const summary = STORE.calcSummary();
    if (summary.items.length === 0) {
      renderCartPage("YOUR CART IS EMPTY. ADD ACCESSORIES BEFORE CHECKING OUT.");
      return;
    }

    const user = STORE.auth.getUser();
    const state = STORE.getCheckoutState();

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/cart")}
          <div class="section-header" style="margin-bottom: 20px;">
            <span class="mono-label orange">BOOKING CHECKOUT — ROYAL CAR ACCESSORIES</span>
            <h1 class="display-store" data-page-heading tabindex="-1">Confirm <span class="accent-word">booking</span></h1>
          </div>

          ${!user
        ? `<div class="summary-box" style="margin-bottom: 24px; flex-direction: row; justify-content: space-between; align-items: center; flex-wrap: wrap;">
                   <div>
                     <span class="mono-label orange">ACCOUNT OR GUEST</span>
                     <p class="body-copy" style="margin-top: 4px;">Sign in to save your vehicle details, or continue below as a guest.</p>
                   </div>
                   <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                     <button type="button" id="chk-go-login" class="btn btn-ghost btn-sm">Login / Register</button>
                     <span class="chip-btn is-active" style="cursor: default;">Continuing as Guest</span>
                   </div>
                 </div>`
        : ""
      }

          <div class="checkout-stepper" role="tablist" aria-label="Checkout steps">
            <div class="step-pill ${state.step === 1 ? "is-active" : state.step > 1 ? "is-done" : ""}">
              <span class="num-badge">01</span> DETAILS
            </div>
            <div class="step-pill ${state.step === 2 ? "is-active" : state.step > 2 ? "is-done" : ""}">
              <span class="num-badge">02</span> PAYMENT PREF
            </div>
            <div class="step-pill ${state.step === 3 ? "is-active" : ""}">
              <span class="num-badge">03</span> REVIEW
            </div>
          </div>

          <div class="checkout-grid">
            <div id="checkout-step-mount"></div>

            <aside class="checkout-summary-sticky">
              <button type="button" id="mobile-summary-btn" class="btn btn-ghost mobile-summary-toggle" aria-expanded="false">
                <span>Order Summary (${summary.itemCount} items)</span>
                <span>${STORE.formatINR(summary.totalPaise)}</span>
              </button>
              <div id="checkout-summary-content" class="checkout-summary-content is-collapsed">
                ${renderSummaryBoxHtml(summary, { showCheckoutBtn: false })}
              </div>
            </aside>
          </div>
        </div>
      </div>
    `;

    const loginBtn = document.getElementById("chk-go-login");
    if (loginBtn) {
      loginBtn.addEventListener("click", () => {
        postLoginRedirect = "#/checkout";
        window.location.hash = "#/login";
      });
    }

    const mobileToggle = document.getElementById("mobile-summary-btn");
    const summaryContent = document.getElementById("checkout-summary-content");
    if (mobileToggle && summaryContent) {
      mobileToggle.addEventListener("click", () => {
        const collapsed = summaryContent.classList.toggle("is-collapsed");
        mobileToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      });
    }

    const stepMount = document.getElementById("checkout-step-mount");
    if (state.step === 1) renderCheckoutStep1(stepMount, state);
    else if (state.step === 2) renderCheckoutStep2(stepMount, state, summary);
    else renderCheckoutStep3(stepMount, state, summary);
  }

  function renderCheckoutStep1(mount, state) {
    const d = state.details;
    const isDelivery = d.deliveryMode === "delivery";
    mount.innerHTML = `
      <form id="chk-step1-form" class="order-card" novalidate>
        <h2 class="display-sub">01 — Contact &amp; <span class="accent-word">vehicle</span> details</h2>
        <div class="form-stack">
          <div class="field">
            <span class="field-label">Fulfilment option</span>
            <div class="form-row-2">
              <label class="payment-panel ${!isDelivery ? "is-selected" : ""}" style="padding: 12px 14px; cursor: pointer;">
                <span class="radio-row" style="display:flex; align-items:center; gap:10px;">
                  <input type="radio" name="deliveryMode" value="pickup" ${!isDelivery ? "checked" : ""} />
                  <span>Studio pickup &amp; fitting</span>
                </span>
              </label>
              <label class="payment-panel ${isDelivery ? "is-selected" : ""}" style="padding: 12px 14px; cursor: pointer;">
                <span class="radio-row" style="display:flex; align-items:center; gap:10px;">
                  <input type="radio" name="deliveryMode" value="delivery" ${isDelivery ? "checked" : ""} />
                  <span>Delivery to address</span>
                </span>
              </label>
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="chk-name" class="field-label">Full name</label>
              <input id="chk-name" type="text" class="input" value="${escapeHtml(d.name)}" required autocomplete="name" />
              <span class="field-error" id="err-chk-name" aria-live="polite"></span>
            </div>

            <div class="field">
              <label for="chk-vehicle" class="field-label">Vehicle make &amp; model</label>
              <input id="chk-vehicle" type="text" class="input" value="${escapeHtml(d.vehicle || "")}" placeholder="e.g. Mahindra Thar / Creta" />
              <span class="field-error" id="err-chk-vehicle" aria-live="polite"></span>
            </div>
          </div>

          <div class="form-row-2">
            <div class="field">
              <label for="chk-mobile" class="field-label">Mobile number</label>
              <div class="input-group">
                <span class="input-prefix">+91</span>
                <input id="chk-mobile" type="tel" class="input" inputmode="numeric" maxlength="10" value="${escapeHtml(d.mobile)}" required autocomplete="tel-national" />
              </div>
              <span class="field-error" id="err-chk-mobile" aria-live="polite"></span>
            </div>

            <div class="field">
              <label for="chk-email" class="field-label">Email address (optional)</label>
              <input id="chk-email" type="email" class="input" value="${escapeHtml(d.email)}" autocomplete="email" />
              <span class="field-error" id="err-chk-email" aria-live="polite"></span>
            </div>
          </div>

          <div id="chk-delivery-fields" style="display: ${isDelivery ? "flex" : "none"}; flex-direction: column; gap: 16px;">
            <div class="field">
              <label for="chk-addr1" class="field-label">Address line 1</label>
              <input id="chk-addr1" type="text" class="input" value="${escapeHtml(d.address1)}" autocomplete="address-line1" />
              <span class="field-error" id="err-chk-addr1" aria-live="polite"></span>
            </div>

            <div class="field">
              <label for="chk-addr2" class="field-label">Address line 2 (optional)</label>
              <input id="chk-addr2" type="text" class="input" value="${escapeHtml(d.address2)}" autocomplete="address-line2" />
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="chk-city" class="field-label">City</label>
                <input id="chk-city" type="text" class="input" value="${escapeHtml(d.city)}" autocomplete="address-level2" />
                <span class="field-error" id="err-chk-city" aria-live="polite"></span>
              </div>

              <div class="field">
                <label for="chk-state" class="field-label">State / UT</label>
                <select id="chk-state" class="select">
                  ${CFG.store.indianStates
        .map((st) => `<option value="${escapeHtml(st)}" ${d.state === st ? "selected" : ""}>${escapeHtml(st)}</option>`)
        .join("")}
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="field">
                <label for="chk-pin" class="field-label">PIN code (6 digits)</label>
                <input id="chk-pin" type="text" class="input" inputmode="numeric" maxlength="6" value="${escapeHtml(d.pin)}" autocomplete="postal-code" />
                <span class="field-error" id="err-chk-pin" aria-live="polite"></span>
              </div>

              <div class="field">
                <label for="chk-gstin" class="field-label">GSTIN (optional)</label>
                <input id="chk-gstin" type="text" class="input" maxlength="15" value="${escapeHtml(d.gstin)}" placeholder="e.g. 37AAAAA0000A1Z5" />
                <span class="field-error" id="err-chk-gstin" aria-live="polite"></span>
              </div>
            </div>
          </div>

          <div class="field">
            <label for="chk-note" class="field-label">Booking note (optional)</label>
            <textarea id="chk-note" class="textarea" placeholder="Preferred fitting date, colour choice, or delivery note">${escapeHtml(d.note)}</textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-full">Continue &rarr;</button>
        </div>
      </form>
    `;

    mount.querySelectorAll('input[name="deliveryMode"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        STORE.saveCheckoutState({ details: { deliveryMode: radio.value } });
        renderCheckoutPage();
      });
    });

    document.getElementById("chk-step1-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("chk-name");
      const vehicle = document.getElementById("chk-vehicle");
      const mobile = document.getElementById("chk-mobile");
      const email = document.getElementById("chk-email");
      const addr1 = document.getElementById("chk-addr1");
      const addr2 = document.getElementById("chk-addr2");
      const city = document.getElementById("chk-city");
      const stateSel = document.getElementById("chk-state");
      const pin = document.getElementById("chk-pin");
      const gstin = document.getElementById("chk-gstin");
      const note = document.getElementById("chk-note");
      const mode = mount.querySelector('input[name="deliveryMode"]:checked').value;

      const checks = [
        [name, name.value.trim().length >= 2, "err-chk-name", "ENTER YOUR FULL NAME"],
        [mobile, STORE.validateMobile(mobile.value), "err-chk-mobile", "ENTER A VALID 10-DIGIT INDIAN MOBILE"],
        [email, !email.value.trim() || STORE.validateEmail(email.value), "err-chk-email", "ENTER A VALID EMAIL ADDRESS"]
      ];

      if (mode === "delivery") {
        checks.push(
          [addr1, addr1.value.trim().length >= 4, "err-chk-addr1", "ENTER YOUR STREET ADDRESS"],
          [city, city.value.trim().length >= 2, "err-chk-city", "ENTER YOUR CITY"],
          [pin, STORE.validatePIN(pin.value), "err-chk-pin", "ENTER A VALID 6-DIGIT PIN CODE"],
          [gstin, STORE.validateGSTIN(gstin.value), "err-chk-gstin", "INVALID 15-CHARACTER GSTIN FORMAT"]
        );
      }

      let firstBad = null;
      for (const [el, ok, errId, msg] of checks) {
        const errSpan = document.getElementById(errId);
        if (errSpan) errSpan.textContent = ok ? "" : msg;
        el.classList.toggle("is-invalid", !ok);
        if (!ok && !firstBad) firstBad = el;
      }

      if (firstBad) {
        firstBad.focus();
        return;
      }

      STORE.saveCheckoutState({
        step: 2,
        details: {
          name: name.value.trim(),
          vehicle: vehicle.value.trim(),
          mobile: STORE.normalizeMobile(mobile.value),
          email: email.value.trim(),
          address1: addr1.value.trim(),
          address2: addr2.value.trim(),
          city: city.value.trim(),
          state: stateSel.value,
          pin: pin.value.trim(),
          gstin: gstin.value.trim().toUpperCase(),
          deliveryMode: mode,
          note: note.value.trim()
        }
      });

      renderCheckoutPage();
    });
  }

  function renderCheckoutStep2(mount, state, summary) {
    const pm = state.paymentMethod || "studio";
    const totalLabel = STORE.formatINR(summary.totalPaise);
    const meta = state.paymentMeta;

    mount.innerHTML = `
      <div class="order-card">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
          <h2 class="display-sub">02 — Payment <span class="accent-word">preference</span></h2>
          <button type="button" id="chk-back-1" class="text-link-orange">&larr; Edit details</button>
        </div>

        <div class="payment-panels" role="radiogroup" aria-label="Payment preference">
          <!-- 1. Pay at Studio -->
          <div class="payment-panel ${pm === "studio" ? "is-selected" : ""}" data-pm="studio">
            <div class="payment-panel-head">
              <label>
                <input type="radio" name="paymentMethod" value="studio" ${pm === "studio" ? "checked" : ""} />
                <span>Pay at Studio / On Delivery</span>
              </label>
              <span class="mono-label orange">RECOMMENDED</span>
            </div>
            <div class="payment-panel-body">
              <p class="body-copy" style="margin-bottom: 14px;">Reserve your accessories now and pay at our Vijayawada studio via UPI, card, or cash after fitment check.</p>
              <button type="button" id="btn-pay-studio" class="btn btn-primary btn-full">Review Booking · ${totalLabel}</button>
            </div>
          </div>

          <!-- 2. UPI Preference -->
          <div class="payment-panel ${pm === "upi" ? "is-selected" : ""}" data-pm="upi">
            <div class="payment-panel-head">
              <label>
                <input type="radio" name="paymentMethod" value="upi" ${pm === "upi" ? "checked" : ""} />
                <span>UPI (Google Pay, PhonePe, Paytm, BHIM)</span>
              </label>
              <span class="mono-label">STUDIO COUNTER</span>
            </div>
            <div class="payment-panel-body">
              <div class="form-stack" style="margin-top: 0;">
                <div class="shop-chips" role="group" aria-label="UPI apps">
                  ${CFG.store.upiApps
        .map(
          (app) => `
                    <button type="button" class="chip-btn upi-app-chip ${meta.upiApp === app ? "is-active" : ""}" data-app="${escapeHtml(app)}">${escapeHtml(app)}</button>
                  `
        )
        .join("")}
                </div>
                <div class="field">
                  <label for="pay-upi-id" class="field-label">UPI ID</label>
                  <input id="pay-upi-id" type="text" class="input" placeholder="yourname@okhdfcbank" value="${escapeHtml(meta.upiId)}" autocomplete="off" />
                  <span class="field-error" id="err-pay-upi" aria-live="polite"></span>
                </div>
                <button type="button" id="btn-pay-upi" class="btn btn-primary btn-full">Continue · ${totalLabel}</button>
              </div>
            </div>
          </div>

          <!-- 3. Netbanking Preference -->
          <div class="payment-panel ${pm === "netbanking" ? "is-selected" : ""}" data-pm="netbanking">
            <div class="payment-panel-head">
              <label>
                <input type="radio" name="paymentMethod" value="netbanking" ${pm === "netbanking" ? "checked" : ""} />
                <span>Netbanking</span>
              </label>
              <span class="mono-label">INDIAN BANKS</span>
            </div>
            <div class="payment-panel-body">
              <div class="bank-grid">
                ${CFG.store.popularBanks
        .map(
          (bank) => `
                  <button type="button" class="bank-tile ${meta.bank === bank ? "is-selected" : ""}" data-bank="${escapeHtml(bank)}">${escapeHtml(bank)}</button>
                `
        )
        .join("")}
              </div>
              <div class="field" style="margin-bottom: 16px;">
                <label for="pay-other-bank" class="field-label">Other banks</label>
                <select id="pay-other-bank" class="select">
                  <option value="">Select another bank...</option>
                  ${CFG.store.otherBanks
        .map((b) => `<option value="${escapeHtml(b)}" ${meta.bank === b ? "selected" : ""}>${escapeHtml(b)}</option>`)
        .join("")}
                </select>
                <span class="field-error" id="err-pay-bank" aria-live="polite"></span>
              </div>
              <button type="button" id="btn-pay-netbanking" class="btn btn-primary btn-full">Continue · ${totalLabel}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("chk-back-1").addEventListener("click", () => {
      STORE.saveCheckoutState({ step: 1 });
      renderCheckoutPage();
    });

    mount.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        STORE.saveCheckoutState({ paymentMethod: radio.value });
        renderCheckoutPage();
      });
    });

    document.getElementById("btn-pay-studio").addEventListener("click", () => {
      STORE.saveCheckoutState({ step: 3, paymentMethod: "studio" });
      renderCheckoutPage();
    });

    const upiInput = document.getElementById("pay-upi-id");
    mount.querySelectorAll(".upi-app-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const app = chip.getAttribute("data-app");
        STORE.saveCheckoutState({ paymentMeta: { upiApp: app } });
        mount.querySelectorAll(".upi-app-chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      });
    });

    document.getElementById("btn-pay-upi").addEventListener("click", () => {
      const val = upiInput.value.trim();
      const err = document.getElementById("err-pay-upi");
      if (!STORE.validateUPI(val)) {
        err.textContent = "ENTER A VALID UPI ID (FORMAT: NAME@BANK)";
        upiInput.classList.add("is-invalid");
        upiInput.focus();
        return;
      }
      err.textContent = "";
      upiInput.classList.remove("is-invalid");
      STORE.saveCheckoutState({
        step: 3,
        paymentMethod: "upi",
        paymentMeta: { upiId: val }
      });
      renderCheckoutPage();
    });

    const otherBankSel = document.getElementById("pay-other-bank");
    let chosenBank = meta.bank || "SBI";

    mount.querySelectorAll(".bank-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        chosenBank = tile.getAttribute("data-bank");
        otherBankSel.value = "";
        mount.querySelectorAll(".bank-tile").forEach((t) => t.classList.toggle("is-selected", t === tile));
      });
    });

    otherBankSel.addEventListener("change", () => {
      if (otherBankSel.value) {
        chosenBank = otherBankSel.value;
        mount.querySelectorAll(".bank-tile").forEach((t) => t.classList.remove("is-selected"));
      }
    });

    document.getElementById("btn-pay-netbanking").addEventListener("click", () => {
      if (!chosenBank) {
        document.getElementById("err-pay-bank").textContent = "SELECT A BANK TO CONTINUE";
        return;
      }
      STORE.saveCheckoutState({
        step: 3,
        paymentMethod: "netbanking",
        paymentMeta: { bank: chosenBank }
      });
      renderCheckoutPage();
    });
  }

  function renderCheckoutStep3(mount, state, summary) {
    const d = state.details;
    let methodLine = "Pay at Studio / On Delivery";
    if (state.paymentMethod === "upi") methodLine = "UPI (" + (state.paymentMeta.upiId || "Studio UPI") + ")";
    else if (state.paymentMethod === "netbanking") methodLine = "Netbanking (" + (state.paymentMeta.bank || "Bank") + ")";

    mount.innerHTML = `
      <div class="order-card" id="chk-review-box">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
          <h2 class="display-sub">03 — Review &amp; <span class="accent-word">confirm</span></h2>
          <button type="button" id="chk-back-2" class="text-link-orange">&larr; Change payment</button>
        </div>

        <div class="hairline-list" style="margin-top: 20px;">
          <div style="padding: 14px 0; border-bottom: 1px solid var(--hairline);">
            <span class="mono-label orange">BOOKING DETAILS</span>
            <p style="margin: 6px 0 0; color: var(--white);">
              ${escapeHtml(d.name)} · +91 ${escapeHtml(d.mobile)}${d.email ? " · " + escapeHtml(d.email) : ""}
              ${d.vehicle ? "<br />Vehicle: " + escapeHtml(d.vehicle) : ""}
              ${d.deliveryMode === "delivery" && d.address1 ? "<br />" + escapeHtml(d.address1) + (d.address2 ? ", " + escapeHtml(d.address2) : "") + ", " + escapeHtml(d.city) + ", " + escapeHtml(d.state) + " — " + escapeHtml(d.pin) : "<br />Studio pickup &amp; fitting — Vijayawada"}
            </p>
          </div>
          <div style="padding: 14px 0; border-bottom: 1px solid var(--hairline);">
            <span class="mono-label orange">PAYMENT PREFERENCE</span>
            <p style="margin: 6px 0 0; color: var(--white);">${escapeHtml(methodLine)}</p>
          </div>
          <div style="padding: 14px 0; border-bottom: 1px solid var(--hairline);">
            <span class="mono-label orange">ITEMS (${summary.itemCount})</span>
            ${summary.items
        .map(
          (i) => `
              <div style="display:flex; justify-content:space-between; margin-top:8px; color:var(--white); font-size:14px;">
                <span>${escapeHtml(i.name)} &times; ${i.qty}</span>
                <span class="mono-label" style="color:var(--white);">${STORE.formatINR(i.lineTotalPaise + i.lineFittingPaise)}</span>
              </div>
            `
        )
        .join("")}
          </div>
        </div>

        <div class="form-stack">
          <label class="checkbox-row">
            <input type="checkbox" id="chk-terms" />
            <span>I accept the ROYAL CAR ACCESSORIES booking terms and studio fitting schedule.</span>
          </label>
          <span class="field-error" id="err-chk-terms" aria-live="polite"></span>

          <div id="chk-process-status" aria-live="polite"></div>

          <button type="button" id="btn-place-order" class="btn btn-primary btn-full">Confirm Booking · ${STORE.formatINR(summary.totalPaise)}</button>
        </div>
      </div>
    `;

    document.getElementById("chk-back-2").addEventListener("click", () => {
      STORE.saveCheckoutState({ step: 2 });
      renderCheckoutPage();
    });

    const placeBtn = document.getElementById("btn-place-order");
    const termsChk = document.getElementById("chk-terms");
    const errTerms = document.getElementById("err-chk-terms");
    const statusBox = document.getElementById("chk-process-status");

    placeBtn.addEventListener("click", async () => {
      if (!termsChk.checked) {
        errTerms.textContent = "PLEASE ACCEPT THE BOOKING TERMS";
        termsChk.focus();
        return;
      }
      errTerms.textContent = "";
      placeBtn.disabled = true;
      statusBox.innerHTML = `<div class="inline-banner is-orange">SUBMITTING BOOKING TO STUDIO...</div>`;

      const res = await STORE.placeOrder(state);
      if (!res.ok) {
        statusBox.innerHTML = `<div class="inline-banner is-error">${escapeHtml(res.error || "COULD NOT PLACE BOOKING.")}</div>`;
        placeBtn.disabled = false;
        return;
      }

      updateCartBadges();
      window.location.hash = "#/order/" + encodeURIComponent(res.order.code);
    });
  }

  // ---- Order Confirmation & Printable Invoice (#/order/<code>) ----
  function renderOrderPage(orderCode) {
    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/shop")}
          <div class="inline-banner">FETCHING BOOKING ${escapeHtml(orderCode)}...</div>
        </div>
      </div>
    `;

    STORE.fetchOrderByCode(orderCode)
      .then((order) => {
        if (currentRoute !== "order" && currentRoute !== "booking") return;
        if (!order) {
          appEl.innerHTML = `
            <div class="store-page">
              <div class="container">
                ${renderBackBarHtml("#/shop")}
                <h1 class="display-store" data-page-heading tabindex="-1">Booking not <span class="accent-word">found</span></h1>
                <p class="body-copy" style="margin: 16px 0 24px;">We could not find booking ${escapeHtml(orderCode)}.</p>
                <a href="#/shop" class="btn btn-primary">Continue shopping</a>
              </div>
            </div>
          `;
          return;
        }
        renderOrderDetailView(order);
      })
      .catch((err) => {
        if (currentRoute !== "order" && currentRoute !== "booking") return;
        appEl.innerHTML = `
          <div class="store-page">
            <div class="container">
              ${renderBackBarHtml("#/shop")}
              <h1 class="display-store" data-page-heading tabindex="-1">Booking not <span class="accent-word">found</span></h1>
              <div class="inline-banner is-error" style="margin: 16px 0 24px;">${escapeHtml((err && err.message) || "Could not load booking.")}</div>
              <a href="#/shop" class="btn btn-primary">Continue shopping</a>
            </div>
          </div>
        `;
      });
  }

  function renderOrderDetailView(order) {
    const firstName = (order.name || "Customer").split(/\s+/)[0];
    const waOrderMsg = "Hi ROYAL CAR ACCESSORIES, regarding my booking " + order.code + ".";
    const gstIncludedPaise = Math.round((order.total * (CFG.store.gstRate || 0.18)) / (1 + (CFG.store.gstRate || 0.18)));

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/shop")}
          <div class="order-card" style="max-width: 820px;">
            <img src="${escapeHtml(CFG.brand.logoPath)}" alt="RACEX — Royal Accessories" style="max-width: 230px; width: 100%; height: auto; object-fit: contain; margin-bottom: 18px;" />
            <span class="mono-label orange">BOOKING ${escapeHtml(String(order.status || "NEW").toUpperCase())}</span>
            <h1 class="display-store" data-page-heading tabindex="-1" style="margin-top: 8px;">Thank you, <span class="accent-word">${escapeHtml(firstName)}</span></h1>
            <p class="mono-label" style="margin-top: 12px; color: var(--white);">BOOKING CODE: ${escapeHtml(order.code)} · ${new Date(order.createdAt).toLocaleString("en-IN")}</p>
            ${order.vehicle ? `<p class="mono-label" style="margin-top: 6px;">VEHICLE: ${escapeHtml(order.vehicle)}</p>` : ""}

            <div class="hairline-list" style="margin-top: 24px;">
              ${order.items
        .map(
          (i) => `
                <div style="display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid var(--hairline); color:var(--white); gap: 12px;">
                  <span>
                    ${escapeHtml(i.name)} &times; ${i.quantity}
                    ${i.fittingCharge > 0 ? `<br /><span class="mono-label" style="font-size:10px;">Fitting: ${STORE.formatINR(i.fittingCharge * i.quantity)}</span>` : ""}
                  </span>
                  <span class="mono-label" style="color:var(--white);">${STORE.formatINR((i.price + i.fittingCharge) * i.quantity)}</span>
                </div>
              `
        )
        .join("")}
            </div>

            <div class="summary-lines" style="margin-top: 16px;">
              <div class="summary-line"><span>Items Subtotal</span><span>${STORE.formatINR(order.subtotal)}</span></div>
              <div class="summary-line"><span>Studio Fitting</span><span>${order.fitting > 0 ? STORE.formatINR(order.fitting) : "INCLUDED"}</span></div>
              <div class="summary-line"><span>GST (incl. 18% GST)</span><span>${STORE.formatINR(gstIncludedPaise)}</span></div>
              <div class="summary-line total"><span>Total Quote</span><span>${STORE.formatINR(order.total)}</span></div>
            </div>

            ${order.notes ? `<p class="body-copy" style="margin-top: 14px; font-size: 13px;">Notes: ${escapeHtml(order.notes)}</p>` : ""}

            <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px;">
              <button type="button" id="btn-download-invoice" class="btn btn-primary">Print / Save Quote</button>
              <a href="${escapeHtml(whatsappUrl(waOrderMsg))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-orange">Chat on WhatsApp about this booking</a>
              <a href="#/shop" class="btn btn-ghost">Continue shopping</a>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btn-download-invoice").addEventListener("click", () => {
      const invMount = document.getElementById("print-invoice");
      invMount.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #000; padding-bottom:14px;">
          <div>
            <img src="${escapeHtml(CFG.brand.logoPath)}" alt="RACEX — Royal Accessories" style="width:180px; height:auto; display:block; margin-bottom:8px;" />
            <h1 style="margin:0; font-size:22px;">ROYAL CAR ACCESSORIES</h1>
            <p style="margin:4px 0 0; font-size:12px;">${escapeHtml(CFG.contact.address)}</p>
            <p style="margin:2px 0 0; font-size:12px;">Phone: ${escapeHtml(CFG.contact.phoneDisplay)}</p>
          </div>
          <div style="text-align:right;">
            <strong>BOOKING SUMMARY</strong><br />
            Code: ${escapeHtml(order.code)}<br />
            Status: ${escapeHtml(order.status)}<br />
            Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}
          </div>
        </div>
        <p style="margin-top:14px; font-size:13px;">
          <strong>Customer:</strong> ${escapeHtml(order.name)} (${escapeHtml(order.phone)})<br />
          ${order.email ? "Email: " + escapeHtml(order.email) + "<br />" : ""}
          ${order.vehicle ? "Vehicle: " + escapeHtml(order.vehicle) + "<br />" : ""}
          ${order.notes ? "Notes: " + escapeHtml(order.notes) : ""}
        </p>
        <table class="inv-table">
          <thead>
            <tr><th>Item</th><th>Qty</th><th>Unit Price</th><th>Fitting</th><th>Total</th></tr>
          </thead>
          <tbody>
            ${order.items
          .map(
            (i) => `
              <tr>
                <td>${escapeHtml(i.name)}</td>
                <td>${i.quantity}</td>
                <td>${STORE.formatINR(i.price)}</td>
                <td>${STORE.formatINR(i.fittingCharge * i.quantity)}</td>
                <td>${STORE.formatINR((i.price + i.fittingCharge) * i.quantity)}</td>
              </tr>`
          )
          .join("")}
          </tbody>
        </table>
        <p style="text-align:right; font-size:14px;">
          Subtotal: ${STORE.formatINR(order.subtotal)}<br />
          Fitting: ${STORE.formatINR(order.fitting)}<br />
          Included 18% GST: ${STORE.formatINR(gstIncludedPaise)}<br />
          <strong>Total: ${STORE.formatINR(order.total)}</strong>
        </p>
      `;
      window.print();
    });
  }

  // ---- Admin Console (#/admin) ----
  const adminUiState = { tab: "overview", editingProductId: null };

  function renderAdminPage() {
    if (!STORE.auth.isSessionChecked()) {
      appEl.innerHTML = `
        <div class="store-page">
          <div class="container">
            ${renderBackBarHtml("#/")}
            <div class="inline-banner">VERIFYING ADMIN SESSION...</div>
          </div>
        </div>
      `;
      STORE.auth.refreshSession().then(() => {
        updateAuthLinks();
        if (currentRoute === "admin") renderAdminPage();
      });
      return;
    }

    const user = STORE.auth.getUser();
    if (!user) {
      postLoginRedirect = "#/admin";
      window.location.hash = "#/login";
      return;
    }

    if (!STORE.auth.isStaff()) {
      appEl.innerHTML = `
        <div class="store-page">
          <div class="container">
            ${renderBackBarHtml("#/account")}
            <div class="order-card" style="max-width: 560px;">
              <span class="mono-label orange">ACCESS DENIED</span>
              <h1 class="display-sub" data-page-heading tabindex="-1" style="margin-top:8px;">Staff permission required</h1>
              <p class="body-copy" style="margin: 12px 0 20px;">Signed in as ${escapeHtml(user.email)} (${escapeHtml(user.role)}). Only ADMIN or STAFF accounts can access the studio console.</p>
              <a href="#/account" class="btn btn-primary">Back to Account</a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/account")}
          <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px; margin-bottom:24px;">
            <div>
              <span class="mono-label orange">STUDIO ADMIN CONSOLE · ${escapeHtml(user.role)}</span>
              <h1 class="display-store" data-page-heading tabindex="-1">Royal <span class="accent-word">Operations</span></h1>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="chip-btn admin-tab-btn ${adminUiState.tab === "overview" ? "is-active" : ""}" data-tab="overview">Overview</button>
              <button type="button" class="chip-btn admin-tab-btn ${adminUiState.tab === "products" ? "is-active" : ""}" data-tab="products">Products</button>
              <button type="button" class="chip-btn admin-tab-btn ${adminUiState.tab === "orders" ? "is-active" : ""}" data-tab="orders">Orders</button>
              <button type="button" class="chip-btn admin-tab-btn ${adminUiState.tab === "enquiries" ? "is-active" : ""}" data-tab="enquiries">Enquiries</button>
            </div>
          </div>

          <div id="admin-mount">
            <div class="inline-banner">LOADING STUDIO DATA...</div>
          </div>
        </div>
      </div>
    `;

    appEl.querySelectorAll(".admin-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        adminUiState.tab = btn.getAttribute("data-tab") || "overview";
        adminUiState.editingProductId = null;
        renderAdminPage();
      });
    });

    const mount = document.getElementById("admin-mount");
    if (adminUiState.tab === "overview") loadAdminOverview(mount);
    else if (adminUiState.tab === "products") loadAdminProducts(mount);
    else if (adminUiState.tab === "orders") loadAdminOrders(mount);
    else if (adminUiState.tab === "enquiries") loadAdminEnquiries(mount);
  }

  async function loadAdminOverview(mount) {
    try {
      const summary = await API.admin.summary();
      if (currentRoute !== "admin" || adminUiState.tab !== "overview") return;
      mount.innerHTML = `
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:16px;">
          <div class="order-card">
            <span class="mono-label orange">PUBLISHED PRODUCTS</span>
            <p class="display-sub" style="margin:10px 0 4px;">${summary.products.published}</p>
            <span class="mono-label">${summary.products.draft} draft · ${summary.products.archived} archived</span>
          </div>
          <div class="order-card">
            <span class="mono-label orange">BOOKINGS</span>
            <p class="display-sub" style="margin:10px 0 4px;">${summary.orders.total}</p>
            <span class="mono-label">${summary.orders.new} new · Pipeline ${STORE.formatINR(summary.orders.value)}</span>
          </div>
          <div class="order-card">
            <span class="mono-label orange">ENQUIRIES</span>
            <p class="display-sub" style="margin:10px 0 4px;">${summary.enquiries.total}</p>
            <span class="mono-label">${summary.enquiries.new} new · ${summary.enquiries.byStatus.CONTACTED} contacted</span>
          </div>
        </div>
      `;
    } catch (err) {
      mount.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "Could not load summary.")}</div>`;
    }
  }

  async function loadAdminProducts(mount) {
    try {
      const res = await API.admin.products.list({ take: 100 });
      if (currentRoute !== "admin" || adminUiState.tab !== "products") return;
      const products = res.products || [];
      const editing = adminUiState.editingProductId
        ? products.find((p) => p.id === adminUiState.editingProductId) || null
        : null;

      mount.innerHTML = `
        <div style="display:grid; grid-template-columns: minmax(0, 1fr); gap:24px;">
          <form id="admin-product-form" class="order-card" novalidate>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
              <h2 class="display-sub">${editing ? "Edit product" : "Add product"}</h2>
              ${editing ? `<button type="button" id="adm-cancel-edit" class="btn btn-ghost btn-sm">Cancel edit</button>` : ""}
            </div>
            <div class="form-stack">
              <div class="form-row-2">
                <div class="field">
                  <label for="adm-p-name" class="field-label">Product name</label>
                  <input id="adm-p-name" type="text" class="input" required value="${escapeHtml(editing ? editing.name : "")}" />
                </div>
                <div class="field">
                  <label for="adm-p-cat" class="field-label">Category</label>
                  <input id="adm-p-cat" type="text" class="input" placeholder="e.g. Wheels & Tyres" value="${escapeHtml(editing && editing.category ? editing.category : "")}" />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label for="adm-p-price" class="field-label">Price (Rupees)</label>
                  <input id="adm-p-price" type="number" min="0" step="1" class="input" required value="${editing ? Math.round(editing.price / 100) : ""}" />
                </div>
                <div class="field">
                  <label for="adm-p-fitting" class="field-label">Fitting Charge (Rupees)</label>
                  <input id="adm-p-fitting" type="number" min="0" step="1" class="input" value="${editing ? Math.round(editing.fittingCharge / 100) : 0}" />
                </div>
              </div>
              <div class="form-row-2">
                <div class="field">
                  <label for="adm-p-stock" class="field-label">Stock</label>
                  <input id="adm-p-stock" type="number" min="0" step="1" class="input" value="${editing ? editing.stock : 5}" />
                </div>
                <div class="field">
                  <label for="adm-p-status" class="field-label">Status</label>
                  <select id="adm-p-status" class="select">
                    <option value="DRAFT" ${editing && editing.status === "DRAFT" ? "selected" : ""}>DRAFT</option>
                    <option value="PUBLISHED" ${!editing || editing.status === "PUBLISHED" ? "selected" : ""}>PUBLISHED</option>
                    <option value="ARCHIVED" ${editing && editing.status === "ARCHIVED" ? "selected" : ""}>ARCHIVED</option>
                  </select>
                </div>
              </div>
              <div class="field">
                <label for="adm-p-summary" class="field-label">Summary</label>
                <input id="adm-p-summary" type="text" class="input" value="${escapeHtml(editing && editing.summary ? editing.summary : "")}" />
              </div>
              <div class="field">
                <label for="adm-p-desc" class="field-label">Description</label>
                <textarea id="adm-p-desc" class="textarea">${escapeHtml(editing && editing.description ? editing.description : "")}</textarea>
              </div>
              <div class="field">
                <label for="adm-p-files" class="field-label">Upload images (Supabase Storage)</label>
                <input id="adm-p-files" type="file" accept="image/*" multiple class="input" />
                <span class="field-hint">${editing && editing.images && editing.images.length ? editing.images.length + " image(s) currently attached" : "Optional — requires Supabase Storage keys in backend/.env"}</span>
              </div>
              <div id="adm-p-status-msg" aria-live="polite"></div>
              <button type="submit" id="adm-p-submit" class="btn btn-primary">${editing ? "Save Changes" : "Create Product"}</button>
            </div>
          </form>

          <div class="order-card">
            <span class="mono-label orange">CATALOGUE (${products.length})</span>
            <div class="hairline-list" style="margin-top: 12px;">
              ${products
          .map(
            (p) => `
                <div style="padding: 14px 0; border-bottom:1px solid var(--hairline); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                  <div>
                    <span class="mono-label orange">${escapeHtml(p.status)} · ${escapeHtml(p.category || "Uncategorized")}</span>
                    <p style="margin:4px 0; color:var(--white); font-weight:500;">${escapeHtml(p.name)}</p>
                    <span class="mono-label">${STORE.formatINR(p.price)} · Fitting ${STORE.formatINR(p.fittingCharge)} · Stock ${p.stock}</span>
                  </div>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-ghost btn-sm adm-edit-prod" data-id="${escapeHtml(p.id)}">Edit</button>
                    <button type="button" class="btn btn-ghost btn-sm adm-del-prod" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name)}">Delete</button>
                  </div>
                </div>`
          )
          .join("")}
            </div>
          </div>
        </div>
      `;

      const cancelBtn = document.getElementById("adm-cancel-edit");
      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => {
          adminUiState.editingProductId = null;
          loadAdminProducts(mount);
        });
      }

      mount.querySelectorAll(".adm-edit-prod").forEach((btn) => {
        btn.addEventListener("click", () => {
          adminUiState.editingProductId = btn.getAttribute("data-id");
          loadAdminProducts(mount);
        });
      });

      mount.querySelectorAll(".adm-del-prod").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const id = btn.getAttribute("data-id");
          const name = btn.getAttribute("data-name");
          if (!window.confirm("Delete product \"" + name + "\"?")) return;
          try {
            await API.admin.products.remove(id);
            await STORE.loadProducts(true).catch(() => { });
            loadAdminProducts(mount);
          } catch (err) {
            window.alert((err && err.message) || "Delete failed.");
          }
        });
      });

      document.getElementById("admin-product-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const msgBox = document.getElementById("adm-p-status-msg");
        const submitBtn = document.getElementById("adm-p-submit");
        const filesInput = document.getElementById("adm-p-files");

        submitBtn.disabled = true;
        msgBox.innerHTML = `<div class="inline-banner is-orange">SAVING PRODUCT...</div>`;

        try {
          let uploadedUrls = editing && Array.isArray(editing.images) ? editing.images.filter((u) => /^https?:\/\//i.test(u)) : [];
          if (filesInput.files && filesInput.files.length > 0) {
            const upRes = await API.admin.uploads.upload(filesInput.files, "products");
            const newUrls = (upRes.images || []).map((img) => img.url).filter(Boolean);
            uploadedUrls = [...uploadedUrls, ...newUrls].slice(0, 8);
          }

          const payload = {
            name: document.getElementById("adm-p-name").value.trim(),
            price: Math.round(Number(document.getElementById("adm-p-price").value || 0) * 100),
            fittingCharge: Math.round(Number(document.getElementById("adm-p-fitting").value || 0) * 100),
            stock: parseInt(document.getElementById("adm-p-stock").value || "0", 10),
            status: document.getElementById("adm-p-status").value,
            ...(document.getElementById("adm-p-cat").value.trim() ? { category: document.getElementById("adm-p-cat").value.trim() } : {}),
            ...(document.getElementById("adm-p-summary").value.trim() ? { summary: document.getElementById("adm-p-summary").value.trim() } : {}),
            ...(document.getElementById("adm-p-desc").value.trim() ? { description: document.getElementById("adm-p-desc").value.trim() } : {}),
            ...(uploadedUrls.length > 0 ? { images: uploadedUrls } : {})
          };

          if (editing) {
            await API.admin.products.update(editing.id, payload);
            adminUiState.editingProductId = null;
          } else {
            await API.admin.products.create(payload);
          }
          await STORE.loadProducts(true).catch(() => { });
          loadAdminProducts(mount);
        } catch (err) {
          msgBox.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "Save failed.")}</div>`;
          submitBtn.disabled = false;
        }
      });
    } catch (err) {
      mount.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "Could not load products.")}</div>`;
    }
  }

  async function loadAdminOrders(mount) {
    const statuses = ["NEW", "CONFIRMED", "READY", "COMPLETED", "CANCELLED"];
    try {
      const res = await API.admin.orders.list({ take: 100 });
      if (currentRoute !== "admin" || adminUiState.tab !== "orders") return;
      const orders = res.orders || [];
      mount.innerHTML = `
        <div class="order-card">
          <span class="mono-label orange">BOOKING QUEUE (${orders.length})</span>
          ${orders.length === 0
          ? `<p class="body-copy" style="margin-top: 12px;">No bookings yet.</p>`
          : `<div class="hairline-list" style="margin-top: 12px;">
                   ${orders
            .map(
              (o) => `
                     <div style="padding: 16px 0; border-bottom:1px solid var(--hairline); display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
                       <div>
                         <span class="mono-label orange">${escapeHtml(o.code)} · ${new Date(o.createdAt).toLocaleString("en-IN")}</span>
                         <p style="margin:4px 0; color:var(--white);">${escapeHtml(o.name)} (${escapeHtml(o.phone)})${o.vehicle ? " · " + escapeHtml(o.vehicle) : ""}</p>
                         <span class="mono-label">${o.items.length} item(s) · Total ${STORE.formatINR(o.total)}</span>
                         ${o.notes ? `<p class="body-copy" style="margin:6px 0 0; font-size:12px;">${escapeHtml(o.notes)}</p>` : ""}
                       </div>
                       <div style="display:flex; gap:8px; align-items:center;">
                         <select class="select adm-order-status" data-id="${escapeHtml(o.id)}" style="min-width: 150px;">
                           ${statuses.map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
                         </select>
                         <a href="#/order/${escapeHtml(o.code)}" class="btn btn-ghost btn-sm">View</a>
                       </div>
                     </div>`
            )
            .join("")}
                 </div>`
        }
        </div>
      `;

      mount.querySelectorAll(".adm-order-status").forEach((sel) => {
        sel.addEventListener("change", async () => {
          const id = sel.getAttribute("data-id");
          sel.disabled = true;
          try {
            await API.admin.orders.updateStatus(id, sel.value);
            showCartToast("Booking status updated to " + sel.value);
          } catch (err) {
            showCartToast((err && err.message) || "Status update failed", true);
          } finally {
            sel.disabled = false;
          }
        });
      });
    } catch (err) {
      mount.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "Could not load orders.")}</div>`;
    }
  }

  async function loadAdminEnquiries(mount) {
    const statuses = ["NEW", "CONTACTED", "QUOTED", "WON", "LOST"];
    try {
      const res = await API.admin.enquiries.list({ take: 100 });
      if (currentRoute !== "admin" || adminUiState.tab !== "enquiries") return;
      const enquiries = res.enquiries || [];
      mount.innerHTML = `
        <div class="order-card">
          <span class="mono-label orange">SERVICE ENQUIRIES (${enquiries.length})</span>
          ${enquiries.length === 0
          ? `<p class="body-copy" style="margin-top: 12px;">No enquiries yet.</p>`
          : `<div class="hairline-list" style="margin-top: 12px;">
                   ${enquiries
            .map(
              (enq) => `
                     <div style="padding: 16px 0; border-bottom:1px solid var(--hairline); display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
                       <div style="max-width: 600px;">
                         <span class="mono-label orange">${escapeHtml(enq.service)} · ${new Date(enq.createdAt).toLocaleString("en-IN")}</span>
                         <p style="margin:4px 0; color:var(--white);">${escapeHtml(enq.name)} (${escapeHtml(enq.phone)})${enq.vehicle ? " · " + escapeHtml(enq.vehicle) : ""}</p>
                         ${enq.requirement ? `<p class="body-copy" style="margin:4px 0 0; font-size:13px;">${escapeHtml(enq.requirement)}</p>` : ""}
                       </div>
                       <div style="display:flex; gap:8px; align-items:center;">
                         <select class="select adm-enq-status" data-id="${escapeHtml(enq.id)}" style="min-width: 150px;">
                           ${statuses.map((st) => `<option value="${st}" ${enq.status === st ? "selected" : ""}>${st}</option>`).join("")}
                         </select>
                       </div>
                     </div>`
            )
            .join("")}
                 </div>`
        }
        </div>
      `;

      mount.querySelectorAll(".adm-enq-status").forEach((sel) => {
        sel.addEventListener("change", async () => {
          const id = sel.getAttribute("data-id");
          sel.disabled = true;
          try {
            await API.admin.enquiries.update(id, { status: sel.value });
            showCartToast("Enquiry updated to " + sel.value);
          } catch (err) {
            showCartToast((err && err.message) || "Enquiry update failed", true);
          } finally {
            sel.disabled = false;
          }
        });
      });
    } catch (err) {
      mount.innerHTML = `<div class="inline-banner is-error">${escapeHtml((err && err.message) || "Could not load enquiries.")}</div>`;
    }
  }

  // ---- Router ----
  function resolveRoute() {
    const raw = window.location.hash || "#/";
    const rawWithoutQuery = raw.split("?")[0];
    const path = rawWithoutQuery.replace(/^#/, "") || "/";
    const parts = path.split("/").filter(Boolean);

    let restoreEntry = null;
    if (!initialRouteResolved) {
      initialRouteResolved = true;
      activeHash = raw;
    } else {
      const stHc =
        window.history.state && typeof window.history.state.hc === "number"
          ? window.history.state.hc
          : null;
      if (stHc !== null && stHc < activeHistoryIdx) {
        while (navHistoryStack.length > 0 && navHistoryStack[navHistoryStack.length - 1].hc > stHc) {
          navHistoryStack.pop();
        }
        if (navHistoryStack.length > 0 && navHistoryStack[navHistoryStack.length - 1].hc === stHc) {
          restoreEntry = navHistoryStack.pop();
        }
        activeHistoryIdx = stHc;
      } else if (stHc !== null && stHc > activeHistoryIdx) {
        navHistoryStack.push({ hash: activeHash, scrollY: lastScrollY, hc: activeHistoryIdx });
        activeHistoryIdx = stHc;
      } else {
        navHistoryStack.push({ hash: activeHash, scrollY: lastScrollY, hc: activeHistoryIdx });
        activeHistoryIdx = navHistoryStack.length;
        try {
          window.history.replaceState({ hc: activeHistoryIdx }, "", window.location.href);
        } catch { }
      }
      activeHash = raw;
    }

    const homeSectionAlias = {
      services: "section-services",
      pricing: "section-pricing",
      about: "section-statement",
      visit: "section-visit"
    };

    const isHomeRoute = path === "/" || Boolean(homeSectionAlias[parts[0]]);
    const alreadyOnMountedHome =
      isHomeRoute &&
      currentRoute === "home" &&
      Boolean(document.getElementById("services-accordion"));

    if (alreadyOnMountedHome) {
      closeMobileMenu();
      document.body.classList.toggle("is-home", true);
      navEl.classList.toggle("is-solid", false);
      if (restoreEntry && typeof restoreEntry.scrollY === "number") {
        const y = restoreEntry.scrollY;
        window.requestAnimationFrame(() => window.scrollTo(0, y));
      } else if (parts[0] && homeSectionAlias[parts[0]]) {
        const targetEl = document.getElementById(homeSectionAlias[parts[0]]);
        if (targetEl) {
          window.requestAnimationFrame(() => scrollToWithNavOffset(targetEl));
        }
      } else if (pendingHeroFinalJump) {
        pendingHeroFinalJump = false;
        window.requestAnimationFrame(() => scrollToHeroFinalFrame());
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
      }
      syncNavScrollState();
      syncNavActiveLinks(path);
      return;
    }

    stopHomeEffects();
    closeMobileMenu();

    document.body.classList.toggle("is-home", isHomeRoute);
    navEl.classList.toggle("is-solid", !isHomeRoute);

    if (isHomeRoute) {
      currentRoute = "home";
      renderHome();
      startFramePreloading(landedOnHome && !preloaderStarted);

      if (restoreEntry && typeof restoreEntry.scrollY === "number") {
        const y = restoreEntry.scrollY;
        window.requestAnimationFrame(() => window.scrollTo(0, y));
      } else if (parts[0] && homeSectionAlias[parts[0]]) {
        const targetEl = document.getElementById(homeSectionAlias[parts[0]]);
        if (targetEl) {
          window.requestAnimationFrame(() => scrollToWithNavOffset(targetEl));
        }
      } else if (pendingHeroFinalJump) {
        pendingHeroFinalJump = false;
        window.requestAnimationFrame(() => scrollToHeroFinalFrame());
      } else {
        window.scrollTo(0, 0);
      }
    } else {
      currentRoute = parts[0];
      preloaderEl.classList.add("is-hidden");

      if (!restoreEntry) {
        window.scrollTo(0, 0);
      }

      if (parts[0] === "shop" || parts[0] === "products") {
        renderShopPage();
      } else if (parts[0] === "seat-covers") {
        renderSeatCoversCollectionPage(parts[1] || "honda", parts[2] || "");
      } else if (parts[0] === "product" && parts[1]) renderProductPage(parts[1]);
      else if (parts[0] === "cart") renderCartPage();
      else if (parts[0] === "login") renderLoginPage();
      else if (parts[0] === "register") renderRegisterPage();
      else if (parts[0] === "account") renderAccountPage();
      else if (parts[0] === "admin") renderAdminPage();
      else if (parts[0] === "checkout") renderCheckoutPage();
      else if ((parts[0] === "order" || parts[0] === "booking") && parts[1]) renderOrderPage(parts[1]);
      else {
        window.location.hash = "#/";
        return;
      }

      if (restoreEntry && typeof restoreEntry.scrollY === "number") {
        const y = restoreEntry.scrollY;
        window.requestAnimationFrame(() => window.scrollTo(0, y));
      }
    }

    // Move keyboard focus to page heading after route render (unless restoring scroll position)
    const heading = appEl.querySelector("[data-page-heading]");
    if (heading && !restoreEntry) {
      heading.focus({ preventScroll: true });
    }
    syncNavScrollState();
    syncNavActiveLinks(path);
  }

  function syncNavActiveLinks(path) {
    const shopTrigger = document.getElementById("mega-trigger-products");
    const seatsTrigger = document.getElementById("mega-trigger-seats");
    const servicesLink = document.querySelector('.nav-link[data-scroll-target="services"]');
    const aboutLink = document.querySelector('.nav-link[data-scroll-target="about"]');
    if (shopTrigger) shopTrigger.classList.toggle("is-active", path.startsWith("/shop") || path.startsWith("/product"));
    if (seatsTrigger) seatsTrigger.classList.toggle("is-active", path.startsWith("/seat-covers"));
    if (servicesLink) servicesLink.classList.toggle("is-active", path === "/services");
    if (aboutLink) aboutLink.classList.toggle("is-active", path === "/about");
  }

  // ---- Desktop Mega Menus & Mobile Accordion / Drilldown ----
  function slugifyNav(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function productCategoryIconSvg(iconKey) {
    const common = 'width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    switch (iconKey) {
      case "android":
        return `<svg ${common}><rect x="2.5" y="4.5" width="19" height="12.5" rx="2" /><path d="M6.5 20h11M9.5 17v3M14.5 17v3" /><circle cx="12" cy="10.7" r="2.2" /></svg>`;
      case "bulb":
        return `<svg ${common}><path d="M9 14.5c-1.8-1.1-3-3-3-5.2a6 6 0 1 1 12 0c0 2.2-1.2 4.1-3 5.2V17H9v-2.5Z" /><path d="M9.5 20h5M10 17v3M14 17v3" /></svg>`;
      case "projector":
        return `<svg ${common}><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="2" /><path d="M3 12h4M17 12h4M5.5 7l2 1.5M18.5 7l-2 1.5M5.5 17l2-1.5M18.5 17l-2-1.5" /></svg>`;
      case "film":
        return `<svg ${common}><path d="M4 17 8.5 7H19a2 2 0 0 1 2 2v8H4Z" /><path d="M9 11l3-2M12 14l4-3" /></svg>`;
      case "speaker":
        return `<svg ${common}><path d="M4 10v4h4l5 4V6L8 10H4Z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>`;
      case "mats":
        return `<svg ${common}><rect x="4" y="4" width="7" height="16" rx="1.5" /><rect x="13" y="4" width="7" height="16" rx="1.5" /><path d="M6.5 8.5h2M6.5 12h2M6.5 15.5h2M15.5 8.5h2M15.5 12h2M15.5 15.5h2" /></svg>`;
      case "steering":
        return `<svg ${common}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.2" /><path d="M4 11h6M14 11h6M12 14.2V20" /></svg>`;
      case "pillow":
        return `<svg ${common}><path d="M5 7c2.5 1.5 11.5 1.5 14 0a2.5 2.5 0 0 1 1.5 3.5c-1.2 1.2-1.2 1.8 0 3A2.5 2.5 0 0 1 19 17c-2.5-1.5-11.5-1.5-14 0a2.5 2.5 0 0 1-1.5-3.5c1.2-1.2 1.2-1.8 0-3A2.5 2.5 0 0 1 5 7Z" /></svg>`;
      default:
        return `<svg ${common}><circle cx="12" cy="12" r="8" /></svg>`;
    }
  }

  const preloadedMenuAssets = new Set();

  function preloadImageAsset(url) {
    if (!url || preloadedMenuAssets.has(url)) return;
    preloadedMenuAssets.add(url);
    const img = new Image();
    img.src = url;
  }

  function preloadMakeVehicles(make) {
    if (!make || !Array.isArray(make.models)) return;
    if (make.officialLogo) preloadImageAsset(make.officialLogo);
    make.models.forEach((m) => {
      if (m && m.vehicleImage) preloadImageAsset(m.vehicleImage);
    });
  }

  function manufacturerLogoHtml(make) {
    const src = (make && make.officialLogo) || "";
    const alt = (make && make.name) || "Manufacturer";
    const fallbackText = escapeHtml(alt.slice(0, 3).toUpperCase());
    if (!src) return `<span class="mega-logo-fallback">${fallbackText}</span>`;
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)} logo" loading="eager" decoding="async" onerror="this.outerHTML='<span class=&quot;mega-logo-fallback&quot;>${fallbackText}</span>'" />`;
  }

  function getModelEntry(make, modelNameOrObj) {
    const models = (make && make.models) || [];
    const targetName =
      typeof modelNameOrObj === "string"
        ? modelNameOrObj
        : modelNameOrObj && modelNameOrObj.modelName;
    const found = models.find((m) => (typeof m === "string" ? m : m.modelName) === targetName) || models[0];
    if (!found) {
      return { modelName: String(targetName || ""), vehicleImage: "", bodyType: "sedan", compatibleSeatCoverProducts: [] };
    }
    if (typeof found === "string") {
      return { modelName: found, vehicleImage: "", bodyType: "sedan", compatibleSeatCoverProducts: [] };
    }
    return found;
  }

  function vehicleThumbHtml(modelObj, isLarge = false) {
    const name = (modelObj && modelObj.modelName) || "Vehicle";
    const src = (modelObj && modelObj.vehicleImage) || "";
    const cls = isLarge ? "mega-col-stage-img" : "";
    const eagerAttr = isLarge ? 'loading="eager" decoding="async"' : 'loading="lazy" decoding="async"';
    if (!src) {
      return `<span class="mega-car-fallback">${escapeHtml(name)}</span>`;
    }
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(name)}" ${cls ? `class="${cls}"` : ""} ${eagerAttr} onerror="this.outerHTML='<span class=&quot;mega-car-fallback&quot;>${escapeHtml(name)}</span>'" />`;
  }

  function resolveCompatibleSeatOptions(make, modelObj) {
    const catalogOptions = (CFG.navigation && CFG.navigation.seatCoverOptions) || [];
    const compatIds = (modelObj && Array.isArray(modelObj.compatibleSeatCoverProducts) && modelObj.compatibleSeatCoverProducts.length)
      ? modelObj.compatibleSeatCoverProducts
      : catalogOptions.map((o) => o.id);
    const ordered = compatIds
      .map((id) => catalogOptions.find((o) => o.id === id))
      .filter(Boolean);
    return ordered.length ? ordered : catalogOptions;
  }

  function findSeatCoverProducts(make, modelName) {
    const all = STORE.getProducts();
    if (!all.length) return [];
    const mLow = String(modelName || "").toLowerCase().trim();
    const makeLow = String((make && make.name) || "").toLowerCase().trim();
    const makes = (CFG.navigation && CFG.navigation.seatCoverMakes) || [];
    const allModels = makes.flatMap((mk) =>
      (mk.models || []).map((m) => String(typeof m === "string" ? m : m.modelName).toLowerCase().trim())
    );
    const otherModels = allModels.filter((m) => m && m !== mLow);
    const otherMakes = makes.map((mk) => mk.name.toLowerCase()).filter((n) => n && n !== makeLow);

    const seatLike = all.filter((p) => {
      const hay = (p.name + " " + p.category + " " + p.summary + " " + p.description).toLowerCase();
      return /seat\s*cover|upholstery/i.test(hay) || (/nappa|leatherette/i.test(hay) && /seat/i.test(hay));
    });

    const exactModelMatches = seatLike.filter((p) => {
      const hay = (p.name + " " + p.summary + " " + p.description).toLowerCase();
      return mLow && hay.includes(mLow);
    });
    if (exactModelMatches.length > 0) return exactModelMatches;

    return seatLike.filter((p) => {
      const hay = (p.name + " " + p.summary + " " + p.description).toLowerCase();
      const mentionsOtherModel = otherModels.some((om) => hay.includes(om));
      const mentionsOtherMake = otherMakes.some((omk) => hay.includes(omk));
      if (mentionsOtherModel || mentionsOtherMake) return false;
      return (makeLow && hay.includes(makeLow)) || /universal|custom\s*-?fit|tailored|all\s*cars/i.test(hay);
    });
  }

  function getSeatCoverStudioRate(modelObj) {
    const pricingRow = (CFG.pricing || []).find((r) => /seat cover|interior/i.test(r.service));
    const body = (modelObj && modelObj.bodyType) || "sedan";
    if (!pricingRow) return "on enquiry";
    return body === "suv" || body === "mpv" || body === "csuv" ? pricingRow.suvPickup : pricingRow.hatchSedan;
  }

  function initMegaMenus() {
    if (!CFG.navigation) return;
    const categories = CFG.navigation.productCategories || [];
    const makes = CFG.navigation.seatCoverMakes || [];
    if (!makes.length) return;

    const megaSeatsPanel = document.getElementById("mega-panel-seats");
    const megaModelsPanel = document.getElementById("mega-panel-models");
    const megaCollectionPanel = document.getElementById("mega-collection");

    const state = {
      openMenu: null,
      seatStage: 0,
      makeId: "",
      model: "",
      productIdx: 0
    };

    function getActiveMake() {
      return makes.find((m) => m.id === state.makeId) || null;
    }

    function positionSeatsDropdown() {
      if (!megaSeatsItem || !megaSeatsPanel || state.openMenu !== "seats") return;
      megaSeatsPanel.style.setProperty("--seats-offset-x", "0px");
      const rect = megaSeatsPanel.getBoundingClientRect();
      const gutter = 12;
      const rightOverflow = rect.right - (window.innerWidth - gutter);
      if (rightOverflow > 0) {
        const minLeftShift = -(rect.left - gutter);
        const shift = Math.max(minLeftShift, -Math.ceil(rightOverflow));
        megaSeatsPanel.style.setProperty("--seats-offset-x", shift + "px");
      }
    }

    function syncSeatStageDom() {
      if (!megaSeatsPanel) return;
      megaSeatsPanel.setAttribute("data-stage", String(state.seatStage));
      if (megaModelsPanel) megaModelsPanel.hidden = state.seatStage < 2;
      if (megaCollectionPanel) megaCollectionPanel.hidden = state.seatStage < 3;
      if (state.openMenu === "seats") {
        window.requestAnimationFrame(positionSeatsDropdown);
      }
    }

    let makeHoverTimer = null;
    let modelHoverTimer = null;

    function clearCascadeTimers() {
      if (makeHoverTimer !== null) {
        window.clearTimeout(makeHoverTimer);
        makeHoverTimer = null;
      }
      if (modelHoverTimer !== null) {
        window.clearTimeout(modelHoverTimer);
        modelHoverTimer = null;
      }
    }

    function openMenu(which) {
      clearCascadeTimers();
      state.openMenu = which;
      if (which === "seats") {
        state.seatStage = 1;
        state.makeId = "";
        state.model = "";
        state.productIdx = 0;
        renderMakesColumn();
        syncSeatStageDom();
        makes.forEach((m) => {
          if (m.officialLogo) preloadImageAsset(m.officialLogo);
        });
      }
      [megaProductsItem, megaSeatsItem].forEach((item) => {
        if (!item) return;
        const isOpen = item.getAttribute("data-mega") === which;
        item.classList.toggle("is-open", isOpen);
        const btn = item.querySelector(".nav-mega-trigger");
        if (btn) btn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    function closeAllMenus() {
      clearCascadeTimers();
      state.openMenu = null;
      state.seatStage = 0;
      state.makeId = "";
      state.model = "";
      if (megaSeatsPanel) {
        megaSeatsPanel.style.setProperty("--seats-offset-x", "0px");
      }
      syncSeatStageDom();
      [megaProductsItem, megaSeatsItem].forEach((item) => {
        if (!item) return;
        item.classList.remove("is-open");
        const btn = item.querySelector(".nav-mega-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }

    function renderProductsList() {
      if (megaProductsList) {
        megaProductsList.innerHTML = categories
          .map(
            (cat) => `
            <li>
              <a href="#/shop?cat=${encodeURIComponent(cat.label)}" class="mega-cat-link" data-mega-close="true">
                <span class="mega-row-left">
                  <span class="mega-cat-icon">${productCategoryIconSvg(cat.icon)}</span>
                  <span class="mega-row-label">${escapeHtml(cat.label)}</span>
                </span>
              </a>
            </li>
          `
          )
          .join("");
      }
      if (mobileProductsList) {
        mobileProductsList.innerHTML = categories
          .map(
            (cat) => `
            <li>
              <a href="#/shop?cat=${encodeURIComponent(cat.label)}" class="m-item-link">
                <span class="mega-row-left">
                  <span class="mega-cat-icon">${productCategoryIconSvg(cat.icon)}</span>
                  <span class="mega-row-label">${escapeHtml(cat.label)}</span>
                </span>
                <span class="mega-row-arrow" aria-hidden="true">&#8250;</span>
              </a>
            </li>
          `
          )
          .join("");
      }
    }

    function renderMakesColumn() {
      if (!megaMakesList) return;
      megaMakesList.innerHTML = makes
        .map(
          (mk) => `
          <li>
            <button type="button"
                    class="mega-row-btn ${mk.id === state.makeId ? "is-active" : ""}"
                    data-make-id="${escapeHtml(mk.id)}"
                    aria-pressed="${mk.id === state.makeId}">
              <span class="mega-row-left">
                <span class="mega-make-badge">${manufacturerLogoHtml(mk)}</span>
                <span class="mega-row-label">${escapeHtml(mk.name)}</span>
              </span>
              <span class="mega-row-arrow" aria-hidden="true">&#8250;</span>
            </button>
          </li>
        `
        )
        .join("");
    }

    function renderModelsColumn() {
      const mk = getActiveMake();
      if (!mk) {
        if (megaModelsHead) megaModelsHead.innerHTML = "";
        if (megaModelsList) megaModelsList.innerHTML = "";
        return;
      }
      preloadMakeVehicles(mk);
      if (megaModelsHead) {
        megaModelsHead.innerHTML = `
          <span class="mega-make-badge">${manufacturerLogoHtml(mk)}</span>
          <span>${escapeHtml(mk.name)} Models</span>
        `;
      }
      if (!megaModelsList) return;

      megaModelsList.innerHTML = mk.models
        .map((rawModel) => {
          const mObj = getModelEntry(mk, rawModel);
          const on = mObj.modelName === state.model;
          return `
          <li>
            <button type="button"
                    class="mega-row-btn ${on ? "is-active" : ""}"
                    data-model-name="${escapeHtml(mObj.modelName)}"
                    aria-pressed="${on}">
              <span class="mega-row-left">
                <span class="mega-car-thumb">${vehicleThumbHtml(mObj, false)}</span>
                <span class="mega-row-label">${escapeHtml(mObj.modelName)}</span>
              </span>
              <span class="mega-row-arrow" aria-hidden="true">&#8250;</span>
            </button>
          </li>
        `;
        })
        .join("");
    }

    function syncActiveMakeClasses() {
      if (!megaMakesList) return;
      megaMakesList.querySelectorAll("[data-make-id]").forEach((btn) => {
        const on = btn.getAttribute("data-make-id") === state.makeId;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", String(on));
      });
    }

    function syncActiveModelClasses() {
      if (!megaModelsList) return;
      megaModelsList.querySelectorAll("[data-model-name]").forEach((btn) => {
        const on = btn.getAttribute("data-model-name") === state.model;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", String(on));
      });
    }

    function renderCollectionColumn() {
      if (!megaCollectionEl) return;
      const mk = getActiveMake();
      if (!mk || !state.model) {
        megaCollectionEl.innerHTML = "";
        return;
      }
      const modelObj = getModelEntry(mk, state.model);
      const mdl = modelObj.modelName;
      const matches = findSeatCoverProducts(mk, mdl);
      const collectionHash = "#/seat-covers/" + encodeURIComponent(mk.id) + "/" + encodeURIComponent(slugifyNav(mdl));
      const waMsg = `Hi ROYAL CAR ACCESSORIES, I'd like compatible seat cover options and pricing for my ${mk.name} ${mdl}.`;

      let middleHtml = "";
      let headerRightHtml = `<span class="mega-col-rate">ON ENQUIRY</span>`;

      if (matches.length > 0) {
        const minPrice = Math.min(...matches.map((p) => Number(p.pricePaise || 0)).filter((n) => n > 0));
        headerRightHtml = minPrice > 0 ? `<span class="mega-col-rate">from ${escapeHtml(STORE.formatINR(minPrice))}</span>` : "";
        middleHtml = `
          <div class="mega-col-sku-list">
            ${matches
            .slice(0, 3)
            .map((p) => {
              const displayName = (p.name || "Seat Cover Set").replace(/^royal car accessories\s*/i, "");
              const metaParts = [p.summary || p.category || "", p.stock > 0 ? "In stock" : "Made to order"].filter(Boolean);
              return `
                <a href="#/product/${escapeHtml(encodeURIComponent(p.slug || p.id))}" class="mega-col-sku" data-mega-close="true">
                  <img src="${escapeHtml(p.image || modelObj.vehicleImage)}" alt="${escapeHtml(displayName)}" loading="lazy" />
                  <span class="mega-col-sku-info">
                    <span class="mega-col-sku-name">${escapeHtml(displayName)}</span>
                    <span class="mega-col-sku-meta">${escapeHtml(metaParts.join(" · "))}</span>
                  </span>
                  <span class="mega-col-sku-price">${escapeHtml(STORE.formatINR(p.pricePaise))}</span>
                </a>
              `;
            })
            .join("")}
          </div>
        `;
      } else {
        middleHtml = `
          <div class="mega-col-enquiry">
            <div class="mega-col-enquiry-title">Custom Pattern &amp; Stock Enquiry</div>
            <p class="mega-col-enquiry-copy">
              No ready-stocked SKU is listed in the catalogue for the ${escapeHtml(mk.name + " " + mdl)}. Enquire for verified model-year fitment, leatherette/Nappa material swatches and fitting slot.
            </p>
            <a href="${escapeHtml(whatsappUrl(waMsg))}" target="_blank" rel="noopener noreferrer" class="mega-col-enquiry-link" data-mega-close="true">
              WhatsApp Enquiry for ${escapeHtml(mdl)} &rarr;
            </a>
          </div>
        `;
      }

      megaCollectionEl.innerHTML = `
        <div class="mega-col-head">
          <div>
            <div class="mega-col-crumb">SEAT COVERS &rsaquo; ${escapeHtml(mk.name)} &rsaquo; ${escapeHtml(mdl)}</div>
            <h3 class="mega-col-title">${escapeHtml(mk.name + " " + mdl)} Seat Covers</h3>
          </div>
          ${headerRightHtml}
        </div>

        <div class="mega-col-stage">
          ${vehicleThumbHtml(modelObj, true)}
        </div>

        ${middleHtml}

        <div class="mega-col-actions">
          <a href="${collectionHash}" class="mega-col-btn-gold" data-mega-close="true">View Collection &rsaquo;</a>
          <a href="#/visit" class="mega-col-btn-dark" data-scroll-target="enquiry-form" data-mega-close="true">Book Fitting</a>
        </div>
      `;
    }

    // Mobile drilldown state: stage 0 = makes, stage 1 = models, stage 2 = model collection summary
    const mState = { stage: 0, makeId: makes[0].id, model: getModelEntry(makes[0], makes[0].models[0]).modelName };
    function renderMobileSeatsDrill() {
      if (!mobileSeatsDrill) return;
      const mk = makes.find((m) => m.id === mState.makeId) || makes[0];
      if (mState.stage === 0) {
        mobileSeatsDrill.innerHTML = `
          <ul class="m-list">
            ${makes
            .map(
              (m) => `
              <li>
                <button type="button" class="m-item-btn" data-m-make="${escapeHtml(m.id)}">
                  <span class="mega-row-left">
                    <span class="mega-make-badge">${manufacturerLogoHtml(m)}</span>
                    <span class="mega-row-label">${escapeHtml(m.name)}</span>
                  </span>
                  <span class="mega-row-arrow" aria-hidden="true">&#8250;</span>
                </button>
              </li>
            `
            )
            .join("")}
          </ul>
        `;
      } else if (mState.stage === 1) {
        mobileSeatsDrill.innerHTML = `
          <div class="m-drill-head">
            <button type="button" class="m-drill-back" data-m-back="0">&larr; MANUFACTURERS</button>
            <span class="m-drill-title">${escapeHtml(mk.name)} Models</span>
          </div>
          <ul class="m-list">
            ${mk.models
            .map((rawModel) => {
              const mObj = getModelEntry(mk, rawModel);
              return `
              <li>
                <button type="button" class="m-item-btn" data-m-model="${escapeHtml(mObj.modelName)}">
                  <span class="mega-row-left">
                    <span class="mega-car-thumb">${vehicleThumbHtml(mObj, false)}</span>
                    <span class="mega-row-label">${escapeHtml(mObj.modelName)}</span>
                  </span>
                  <span class="mega-row-arrow" aria-hidden="true">&#8250;</span>
                </button>
              </li>
            `;
            })
            .join("")}
          </ul>
        `;
      } else {
        const modelObj = getModelEntry(mk, mState.model);
        const mdl = modelObj.modelName;
        const colUrl = "#/seat-covers/" + encodeURIComponent(mk.id) + "/" + encodeURIComponent(slugifyNav(mdl));
        const matches = findSeatCoverProducts(mk, mdl);
        const waMsg = `Hi ROYAL CAR ACCESSORIES, I'd like compatible seat cover options and pricing for my ${mk.name} ${mdl}.`;
        mobileSeatsDrill.innerHTML = `
          <div class="m-drill-head">
            <button type="button" class="m-drill-back" data-m-back="1">&larr; ${escapeHtml(mk.name)}</button>
            <span class="m-drill-title">${escapeHtml(mdl)}</span>
          </div>
          <div class="m-drill-card">
            <div class="mega-col-hero">
              <div class="mega-col-hero-car" style="width:92px;">${vehicleThumbHtml(modelObj, false)}</div>
              <div class="mega-col-compat">
                <strong>${escapeHtml(mk.name + " " + mdl)} Seat Covers</strong>
                <span>${matches.length > 0 ? escapeHtml(matches[0].name + " · " + STORE.formatINR(matches[0].pricePaise)) : "Custom pattern &amp; fitment confirmed on enquiry."}</span>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:8px;">
              <a href="${colUrl}" class="btn btn-primary btn-sm">View Collection &rarr;</a>
              ${matches.length === 0
            ? `<a href="${escapeHtml(whatsappUrl(waMsg))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Enquire on WhatsApp</a>`
            : `<a href="#/visit" class="btn btn-outline btn-sm" data-scroll-target="enquiry-form">Book Fitting</a>`
          }
            </div>
          </div>
        `;
      }
    }

    renderProductsList();
    renderMakesColumn();
    syncSeatStageDom();
    renderMobileSeatsDrill();

    function activateMake(makeId) {
      if (!makeId) return;
      if (state.makeId === makeId && state.seatStage >= 2) return;
      state.makeId = makeId;
      state.model = "";
      state.productIdx = 0;
      state.seatStage = 2;
      syncActiveMakeClasses();
      renderModelsColumn();
      syncSeatStageDom();
    }

    function activateModelPreview(mdl) {
      if (!mdl) return;
      if (state.model === mdl && state.seatStage >= 3) return;
      state.model = mdl;
      state.productIdx = 0;
      state.seatStage = 3;
      syncActiveModelClasses();
      renderCollectionColumn();
      syncSeatStageDom();
    }

    // Desktop triggers (click to open/toggle)
    [megaProductsItem, megaSeatsItem].forEach((item) => {
      if (!item) return;
      const key = item.getAttribute("data-mega");
      const trigger = item.querySelector(".nav-mega-trigger");
      if (trigger) {
        trigger.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          clearCascadeTimers();
          if (state.openMenu === key) closeAllMenus();
          else openMenu(key);
        });
      }
    });

    // Manufacturer Level 1 -> Level 2 Models on hover (also click/focus)
    if (megaMakesList) {
      megaMakesList.addEventListener("mouseover", (e) => {
        if (state.openMenu !== "seats") return;
        const btn = e.target.closest("[data-make-id]");
        if (!btn) return;
        const makeId = btn.getAttribute("data-make-id");
        if (makeHoverTimer !== null) window.clearTimeout(makeHoverTimer);
        makeHoverTimer = window.setTimeout(() => {
          makeHoverTimer = null;
          if (state.openMenu === "seats") activateMake(makeId);
        }, 55);
      });
      megaMakesList.addEventListener("mouseleave", () => {
        if (makeHoverTimer !== null) {
          window.clearTimeout(makeHoverTimer);
          makeHoverTimer = null;
        }
      });
      megaMakesList.addEventListener("focusin", (e) => {
        const btn = e.target.closest("[data-make-id]");
        if (btn && state.openMenu === "seats") activateMake(btn.getAttribute("data-make-id"));
      });
      megaMakesList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-make-id]");
        if (!btn) return;
        e.stopPropagation();
        if (makeHoverTimer !== null) {
          window.clearTimeout(makeHoverTimer);
          makeHoverTimer = null;
        }
        activateMake(btn.getAttribute("data-make-id"));
      });
    }

    // Car Model Level 2 -> Level 3 Preview on hover; Click navigates directly to collection
    if (megaModelsList) {
      megaModelsList.addEventListener("mouseover", (e) => {
        if (state.openMenu !== "seats" || state.seatStage < 2) return;
        const btn = e.target.closest("[data-model-name]");
        if (!btn) return;
        const mdl = btn.getAttribute("data-model-name");
        if (modelHoverTimer !== null) window.clearTimeout(modelHoverTimer);
        modelHoverTimer = window.setTimeout(() => {
          modelHoverTimer = null;
          if (state.openMenu === "seats" && state.seatStage >= 2) activateModelPreview(mdl);
        }, 55);
      });
      megaModelsList.addEventListener("mouseleave", () => {
        if (modelHoverTimer !== null) {
          window.clearTimeout(modelHoverTimer);
          modelHoverTimer = null;
        }
      });
      megaModelsList.addEventListener("focusin", (e) => {
        const btn = e.target.closest("[data-model-name]");
        if (btn && state.openMenu === "seats" && state.seatStage >= 2) {
          activateModelPreview(btn.getAttribute("data-model-name"));
        }
      });
      megaModelsList.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-model-name]");
        if (!btn) return;
        e.stopPropagation();
        clearCascadeTimers();
        const mdl = btn.getAttribute("data-model-name");
        const mk = getActiveMake();
        if (mk && mdl) {
          window.location.hash = "#/seat-covers/" + encodeURIComponent(mk.id) + "/" + encodeURIComponent(slugifyNav(mdl));
          closeAllMenus();
        }
      });
    }

    window.addEventListener("resize", () => {
      if (state.openMenu === "seats") positionSeatsDropdown();
    });

    // Close mega menu on link click or outside click
    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-mega-close="true"]')) {
        closeAllMenus();
        return;
      }
      if (state.openMenu && !e.target.closest(".nav-mega-item")) {
        closeAllMenus();
      }
    });

    // Keyboard navigation inside desktop mega menus
    document.addEventListener("keydown", (e) => {
      if (!state.openMenu) return;
      if (e.key === "Escape") {
        const activeTrigger = document.querySelector(`.nav-mega-item[data-mega="${state.openMenu}"] .nav-mega-trigger`);
        closeAllMenus();
        if (activeTrigger) activeTrigger.focus();
        return;
      }

      const activeEl = document.activeElement;
      const moveVertical = (container, selector, delta) => {
        if (!container) return false;
        const items = Array.from(container.querySelectorAll(selector));
        if (!items.length) return false;
        const idx = items.indexOf(activeEl);
        const nextIdx = idx < 0 ? 0 : (idx + delta + items.length) % items.length;
        items[nextIdx].focus();
        return true;
      };

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const delta = e.key === "ArrowDown" ? 1 : -1;
        if (state.openMenu === "products" && megaProductsList && (megaProductsList.contains(activeEl) || activeEl.id === "mega-trigger-products")) {
          e.preventDefault();
          moveVertical(megaProductsList, ".mega-cat-link", delta);
        } else if (state.openMenu === "seats") {
          if (megaMakesList && (megaMakesList.contains(activeEl) || activeEl.id === "mega-trigger-seats")) {
            e.preventDefault();
            moveVertical(megaMakesList, "[data-make-id]", delta);
          } else if (megaModelsList && !megaModelsPanel?.hidden && megaModelsList.contains(activeEl)) {
            e.preventDefault();
            moveVertical(megaModelsList, "[data-model-name]", delta);
          }
        }
      } else if (e.key === "ArrowRight" && state.openMenu === "seats") {
        if (megaMakesList && megaMakesList.contains(activeEl) && state.seatStage >= 2 && megaModelsList) {
          e.preventDefault();
          const target = megaModelsList.querySelector(".is-active") || megaModelsList.querySelector("[data-model-name]");
          if (target) target.focus();
        } else if (megaModelsList && megaModelsList.contains(activeEl) && state.seatStage >= 3 && megaCollectionEl) {
          e.preventDefault();
          const target = megaCollectionEl.querySelector("a, button");
          if (target) target.focus();
        }
      } else if (e.key === "ArrowLeft" && state.openMenu === "seats") {
        if (megaCollectionEl && megaCollectionEl.contains(activeEl) && megaModelsList) {
          e.preventDefault();
          const target = megaModelsList.querySelector(".is-active") || megaModelsList.querySelector("[data-model-name]");
          if (target) target.focus();
        } else if (megaModelsList && megaModelsList.contains(activeEl) && megaMakesList) {
          e.preventDefault();
          const target = megaMakesList.querySelector(".is-active") || megaMakesList.querySelector("[data-make-id]");
          if (target) target.focus();
        }
      }
    });

    // Mobile accordions & drilldown click wiring
    if (mobileMenu) {
      mobileMenu.querySelectorAll(".m-acc-trigger").forEach((btn) => {
        btn.addEventListener("click", () => {
          const panelId = btn.getAttribute("aria-controls");
          const panel = panelId ? document.getElementById(panelId) : null;
          if (!panel) return;
          const willOpen = btn.getAttribute("aria-expanded") !== "true";
          btn.setAttribute("aria-expanded", String(willOpen));
          panel.hidden = !willOpen;
          if (panelId === "m-acc-seats" && willOpen) {
            mState.stage = 0;
            renderMobileSeatsDrill();
          }
        });
      });

      if (mobileSeatsDrill) {
        mobileSeatsDrill.addEventListener("click", (e) => {
          const makeBtn = e.target.closest("[data-m-make]");
          if (makeBtn) {
            mState.makeId = makeBtn.getAttribute("data-m-make");
            mState.stage = 1;
            renderMobileSeatsDrill();
            return;
          }
          const modelBtn = e.target.closest("[data-m-model]");
          if (modelBtn) {
            mState.model = modelBtn.getAttribute("data-m-model");
            mState.stage = 2;
            renderMobileSeatsDrill();
            return;
          }
          const backBtn = e.target.closest("[data-m-back]");
          if (backBtn) {
            mState.stage = Number(backBtn.getAttribute("data-m-back") || 0);
            renderMobileSeatsDrill();
          }
        });
      }
    }

    // Re-render Column 3 & mobile drilldown when live product catalogue finishes loading
    window.addEventListener("racex:products-ready", () => {
      if (state.seatStage >= 3) renderCollectionColumn();
      renderMobileSeatsDrill();
    });
  }

  function renderSeatCoversCollectionPage(makeId, modelSlug) {
    const makes = (CFG.navigation && CFG.navigation.seatCoverMakes) || [];
    const make = makes.find((m) => m.id === String(makeId || "").toLowerCase()) || makes[0];
    if (!make) {
      window.location.hash = "#/shop";
      return;
    }
    const targetSlug = String(modelSlug || "").toLowerCase();
    const matchedEntry = make.models.find((m) => slugifyNav(typeof m === "string" ? m : m.modelName) === targetSlug);
    const modelObj = getModelEntry(make, matchedEntry || make.models[0]);
    const model = modelObj.modelName;
    const waMsg = `Hi ROYAL CAR ACCESSORIES, I'd like custom-fit seat covers for ${make.name} ${model}.`;

    appEl.innerHTML = `
      <div class="store-page">
        <div class="container">
          ${renderBackBarHtml("#/")}
          <div class="seat-col-banner">
            <div>
              <div class="seat-col-crumb">
                <span>SEAT COVERS</span>
                <span>&rsaquo;</span>
                <span>${escapeHtml(make.name)}</span>
                <span>&rsaquo;</span>
                <span>${escapeHtml(model)}</span>
              </div>
              <h1 class="display-store" data-page-heading tabindex="-1">
                ${escapeHtml(make.name)} <span class="accent-word">${escapeHtml(model)}</span> Seat Covers
              </h1>
              <p class="body-copy" style="margin-top: 12px;">
                Tailored seat covers and upholstery upgrades prepared for the ${escapeHtml(make.name + " " + model)} at our Vijayawada studio.
              </p>
              <div class="seat-col-specs">
                <span class="seat-col-pill">STUDIO INSTALLATION: VIJAYAWADA</span>
                <span class="seat-col-pill">FITMENT: VERIFIED PER MODEL YEAR ON ENQUIRY</span>
                <span class="seat-col-pill">PRICING: LIVE CATALOGUE OR STUDIO QUOTE</span>
              </div>
              <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:20px;">
                <a href="${escapeHtml(whatsappUrl(waMsg))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" data-cursor="BOOK">Enquire for ${escapeHtml(model)}</a>
                <a href="#/visit" class="btn btn-outline" data-scroll-target="enquiry-form" data-cursor="BOOK">Book Studio Fitting</a>
              </div>
            </div>
            <div class="seat-col-visual">
              <span class="mega-make-badge">${manufacturerLogoHtml(make)}</span>
              ${vehicleThumbHtml(modelObj, true)}
              <span class="mono-label">${escapeHtml(make.name.toUpperCase() + " · " + model.toUpperCase())}</span>
            </div>
          </div>

          <div class="seat-model-tabs" role="navigation" aria-label="${escapeHtml(make.name)} models">
            ${make.models
        .map((rawM) => {
          const mdl = typeof rawM === "string" ? rawM : rawM.modelName;
          return `
              <a href="#/seat-covers/${escapeHtml(make.id)}/${escapeHtml(slugifyNav(mdl))}"
                 class="chip-btn ${mdl === model ? "is-active" : ""}"
                 data-cursor="VIEW">${escapeHtml(mdl)}</a>
            `;
        })
        .join("")}
          </div>

          <div id="seat-collection-grid">
            <div class="inline-banner">CHECKING LIVE SEAT COVER CATALOGUE...</div>
          </div>
        </div>
      </div>
    `;

    const gridMount = document.getElementById("seat-collection-grid");
    function paintMatches() {
      if (!gridMount) return;
      const matches = findSeatCoverProducts(make, model);
      if (matches.length > 0) {
        gridMount.innerHTML = `<div class="product-grid">${matches.map((p) => renderProductCardHtml(p)).join("")}</div>`;
        bindQuickAddButtons(gridMount);
      } else {
        gridMount.innerHTML = `
          <div class="inline-banner" style="display:flex; flex-direction:column; align-items:flex-start; gap:14px; padding:24px;">
            <div>
              <strong style="display:block; font-size:16px; color:#FFFFFF; margin-bottom:6px;">
                Custom-Pattern Seat Covers for ${escapeHtml(make.name + " " + model)} — Available on Studio Enquiry
              </strong>
              <p class="body-copy" style="margin:0;">
                There is currently no pre-stocked ready SKU listed in the online catalogue for ${escapeHtml(make.name + " " + model)}.
                Contact ROYAL CAR ACCESSORIES on WhatsApp or visit our Prakasam Road, Governerpet, Vijayawada studio to inspect Nappa/art-leather swatches and confirm exact model-year pricing and fitting slots.
              </p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:12px;">
              <a href="${escapeHtml(whatsappUrl(waMsg))}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Enquire on WhatsApp</a>
              <a href="tel:${escapeHtml(CFG.contact.phoneHref || "+919912438876")}" class="btn btn-outline btn-sm">Call ${escapeHtml(CFG.contact.phoneDisplay || "9912438876")}</a>
              <a href="#/visit" class="btn btn-outline btn-sm" data-scroll-target="enquiry-form">Book Studio Fitting</a>
            </div>
          </div>
        `;
      }
    }

    if (STORE.isProductsLoaded()) {
      paintMatches();
    } else {
      STORE.ensureProducts()
        .then(() => {
          if (currentRoute === "seat-covers") paintMatches();
        })
        .catch(() => {
          if (currentRoute === "seat-covers") paintMatches();
        });
    }
  }

  // ---- Nav, Scroll, Mobile Menu & Drawer Events ----
  function syncNavScrollState() {
    const y = window.scrollY;
    if (currentRoute === "home") {
      navEl.classList.toggle("is-scrolled", y > 24);
    } else {
      navEl.classList.add("is-solid");
      navEl.classList.add("is-scrolled");
    }
    navEl.classList.remove("is-hidden");
    lastScrollY = y;

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", y > 420);
    }
  }

  function openMobileMenu() {
    mobileMenu.hidden = false;
    document.body.classList.add("menu-open");
    navMenuBtn.setAttribute("aria-expanded", "true");
    mobileMenuClose.focus();
  }

  function closeMobileMenu() {
    if (mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    document.body.classList.remove("menu-open");
    navMenuBtn.setAttribute("aria-expanded", "false");
  }

  window.addEventListener("scroll", syncNavScrollState, { passive: true });
  window.addEventListener("hashchange", resolveRoute);

  navCartBtn.addEventListener("click", openCartDrawer);
  cartDrawerClose.addEventListener("click", closeCartDrawer);
  cartBackdrop.addEventListener("click", closeCartDrawer);
  navMenuBtn.addEventListener("click", openMobileMenu);
  mobileMenuClose.addEventListener("click", closeMobileMenu);
  if (mobileMenu) {
    mobileMenu.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMobileMenu();
    });
  }

  function getHeroFinalScrollTop() {
    const heroWrapper = document.getElementById("section-hero");
    if (!heroWrapper) return 0;
    const heroStage = heroWrapper.querySelector(".sticky-stage");
    const heroStageH = heroStage ? heroStage.offsetHeight : window.innerHeight;
    const heroTop = heroWrapper.getBoundingClientRect().top + window.scrollY;
    return Math.max(0, Math.round(heroTop + Math.max(0, heroWrapper.offsetHeight - heroStageH)));
  }

  function scrollToHeroFinalFrame() {
    const lastIdx = Math.max(0, CFG.frames.hero.count - 1);
    loadSingleFrame("hero", lastIdx);
    const targetY = getHeroFinalScrollTop();
    window.scrollTo({
      top: targetY,
      behavior: reducedMotionQuery.matches ? "auto" : "smooth"
    });
  }

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotionQuery.matches ? "auto" : "smooth" });
  });

  const floatingHomeBtn = document.getElementById("floating-home");
  if (floatingHomeBtn) {
    floatingHomeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (currentRoute === "home" && document.getElementById("section-hero")) {
        scrollToHeroFinalFrame();
      } else {
        pendingHeroFinalJump = true;
        window.location.hash = "#/";
      }
    });
  }

  // Delegated universal BACK button handler across all inner pages
  document.addEventListener("click", (e) => {
    const backBtn = e.target.closest("[data-back-btn]");
    if (!backBtn) return;
    e.preventDefault();
    goBackInRouter(backBtn.getAttribute("data-back-fallback"));
  });

  // Same-route smooth scroll for Services/Pricing/Visit links
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-scroll-target]");
    if (!link) return;
    const targetKey = link.getAttribute("data-scroll-target");
    const idMap = {
      services: "section-services",
      pricing: "section-pricing",
      about: "section-statement",
      visit: "section-visit",
      "enquiry-form": "enquiry-form"
    };
    const targetId = idMap[targetKey];
    if (currentRoute === "home" && targetId) {
      e.preventDefault();
      closeMobileMenu();
      const el = document.getElementById(targetId);
      if (el) scrollToWithNavOffset(el);
    }
  });

  // Escape & Focus trap for Cart Drawer + Mobile Menu
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!cartDrawer.hidden) closeCartDrawer();
      else if (!mobileMenu.hidden) closeMobileMenu();
    } else if (e.key === "Tab" && !cartDrawer.hidden) {
      const focusables = cartDrawer.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])');
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  reducedMotionQuery.addEventListener("change", () => {
    updateMotionClasses();
    resolveRoute();
  });
  finePointerQuery.addEventListener("change", updateMotionClasses);

  function initRoyalCinemaBand() {
    const band = document.getElementById("royal-cinema-band");
    const scaler = document.getElementById("royal-cinema-scaler");
    const video = document.getElementById("royal-mask-video");
    if (!band || !scaler) return;

    let isBandVisible = false;
    let scrollRaf = null;

    function syncRoyalVideoPlayback() {
      if (!video) return;
      if (reducedMotionQuery.matches) {
        video.pause();
        scaler.style.setProperty("--royal-scroll-scale", "1");
        return;
      }
      video.muted = true;
      video.playsInline = true;
      if (isBandVisible) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => { });
        }
      }
    }

    function updateRoyalScrollScale() {
      scrollRaf = null;
      if (reducedMotionQuery.matches) {
        scaler.style.setProperty("--royal-scroll-scale", "1");
        return;
      }
      const rect = band.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const totalTravel = vh + rect.height;
      const progress = totalTravel > 0 ? clamp((vh - rect.top) / totalTravel, 0, 1) : 0;
      const scale = 1.04 - progress * 0.14;
      scaler.style.setProperty("--royal-scroll-scale", scale.toFixed(4));
    }

    function scheduleRoyalScale() {
      if (scrollRaf === null) {
        scrollRaf = requestAnimationFrame(updateRoyalScrollScale);
      }
    }

    if ("IntersectionObserver" in window) {
      if (!reducedMotionQuery.matches) {
        band.classList.add("js-royal-reveal");
      }
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isBandVisible = entry.isIntersecting;
            if (entry.isIntersecting) {
              band.classList.add("is-revealed");
              syncRoyalVideoPlayback();
              scheduleRoyalScale();
            } else if (video && !video.paused) {
              video.pause();
            }
          });
        },
        { threshold: 0.12 }
      );
      io.observe(band);
    } else {
      isBandVisible = true;
      band.classList.add("is-revealed");
      syncRoyalVideoPlayback();
    }

    window.addEventListener("scroll", scheduleRoyalScale, { passive: true });
    window.addEventListener("resize", scheduleRoyalScale, { passive: true });
    reducedMotionQuery.addEventListener("change", () => {
      if (reducedMotionQuery.matches) {
        band.classList.add("is-revealed");
      }
      syncRoyalVideoPlayback();
      scheduleRoyalScale();
    });

    updateRoyalScrollScale();
  }

  // ---- Boot ----
  updateMotionClasses();
  initCustomCursor();
  syncGlobalChrome();
  initMegaMenus();
  preloadServiceImages();
  initRoyalCinemaBand();
  STORE.auth.refreshSession().then(() => {
    updateAuthLinks();
    if (currentRoute === "account") renderAccountPage();
    else if (currentRoute === "admin") renderAdminPage();
    else if (currentRoute === "login" && STORE.auth.getUser()) {
      window.location.hash = STORE.auth.isStaff() ? "#/admin" : "#/account";
    }
  });
  STORE.ensureProducts()
    .then(() => {
      updateCartBadges();
      window.dispatchEvent(new CustomEvent("racex:products-ready"));
    })
    .catch(() => { });
  resolveRoute();
})();
