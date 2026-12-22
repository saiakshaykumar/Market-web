import { CONFIG } from "./config.js";
import { getSavedLang, saveLang, applyStaticI18n, t } from "./i18n.js";
import {
  loadProducts,
  getActiveDeals,
  getBestSellers,
  getNearestDealExpiry,
  buildCategoriesList,
} from "./products.js";
import {
  loadCart,
  getCartQuantities,
  addToCart,
  decrementCart,
  removeFromCart,
  clearCart,
  computeCartSummary,
  buildWhatsAppOrderUrl,
  loadShoppingList,
  saveShoppingList,
  buildWhatsAppListUrl,
  buildWhatsAppContactUrl,
} from "./cart.js";
import {
  applyConfigTheme,
  hydrateSeoMetadata,
  renderStoreIdentity,
  renderCategories,
  renderCategoryChips,
  renderProductsGrid,
  renderDealsSection,
  renderBestSellersSection,
  renderPricesUpdated,
  renderCartUI,
  renderShoppingListUI,
  initRevealObserver,
  revealVisibleNow,
  showToast,
  stepTestimonial,
  setTestimonialIndex,
} from "./ui.js";

const state = {
  lang: getSavedLang(),
  activeCategory: "ALL",
  inStockOnly: false,
  searchQuery: "",
  products: [],
  categories: CONFIG.categories || [],
  updatedAt: null,
  source: "catalog",
  cart: loadCart(),
  orderType: "delivery",
  shoppingList: loadShoppingList(),
};

function getDefaultWaUrl() {
  const greeting =
    state.lang === "te"
      ? `నమస్కారం ${CONFIG.shopName_te || CONFIG.shopName}, నేను కిరాణా సరుకులు ఆర్డర్ చేయాలనుకుంటున్నాను.`
      : `Hello ${CONFIG.shopName}, I would like to place a grocery order.`;
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(greeting)}`;
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.products.filter((p) => {
    if (state.activeCategory !== "ALL" && p.category !== state.activeCategory) {
      return false;
    }
    if (state.inStockOnly && !p.in_stock) {
      return false;
    }
    if (q) {
      const hay = `${p.name_en} ${p.name_te} ${p.category} ${p.unit}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function syncSearchInputs(val) {
  ["category-search", "product-search"].forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.value !== val) el.value = val;
  });
}

function renderCatalogSections() {
  const cartQuantities = getCartQuantities(state.cart);
  const filtered = getFilteredProducts();
  const hasFilters =
    state.activeCategory !== "ALL" ||
    state.inStockOnly ||
    state.searchQuery.trim().length > 0;

  renderCategories(state.categories, state.products, state.activeCategory, state.lang);
  renderCategoryChips(state.categories, state.activeCategory, state.inStockOnly, state.lang);
  renderProductsGrid(
    filtered,
    state.products.length,
    cartQuantities,
    state.categories,
    state.lang,
    hasFilters
  );

  const activeDeals = getActiveDeals(state.products);
  const nearestExpiry = getNearestDealExpiry(activeDeals);
  renderDealsSection(activeDeals, nearestExpiry, cartQuantities, state.categories, state.lang);

  const bestSellers = getBestSellers(state.products);
  renderBestSellersSection(bestSellers, cartQuantities, state.categories, state.lang);

  renderPricesUpdated(state.updatedAt, state.source, state.lang);
  revealVisibleNow();
}

function renderCartAndBadges() {
  const summary = computeCartSummary(state.cart, state.products, state.orderType);
  renderCartUI(summary, state.orderType, state.lang);
}

function setCartDrawerOpen(open) {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (!drawer || !backdrop) return;
  drawer.hidden = !open;
  backdrop.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    document.getElementById("cart-close-btn")?.focus();
  }
}

async function openWhatsAppResult(res, targetEl = null) {
  if (targetEl) {
    targetEl.setAttribute("data-last-wa-url", res.url);
  }
  if (res.tooLong) {
    try {
      await navigator.clipboard.writeText(res.text);
      showToast(t(state.lang, "orderCopiedFallback"));
    } catch {
      showToast(t(state.lang, "orderCopiedFallback"));
    }
  }
  window.open(res.url, "_blank", "noopener");
}

function setupHeaderNavigation() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (!menuBtn || !drawer) return;

  const setOpen = (open) => {
    drawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  };

  menuBtn.addEventListener("click", () => setOpen(drawer.hidden));
  drawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setOpen(false));
  });
}

function setupSearchAndFilters() {
  ["category-search", "product-search"].forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        syncSearchInputs(state.searchQuery);
        renderCatalogSections();
      });
    }
  });

  document.addEventListener("click", (e) => {
    const catTile = e.target.closest("[data-category-id]");
    if (catTile) {
      const catId = catTile.getAttribute("data-category-id");
      state.activeCategory = state.activeCategory === catId ? "ALL" : catId;
      renderCatalogSections();
      document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const chipCat = e.target.closest("[data-chip-category]");
    if (chipCat) {
      state.activeCategory = chipCat.getAttribute("data-chip-category");
      renderCatalogSections();
      return;
    }

    if (e.target.closest("[data-chip-stock]")) {
      state.inStockOnly = !state.inStockOnly;
      renderCatalogSections();
      return;
    }

    if (e.target.closest("#reset-filters-btn") || e.target.closest("#empty-reset-btn")) {
      state.activeCategory = "ALL";
      state.inStockOnly = false;
      state.searchQuery = "";
      syncSearchInputs("");
      renderCatalogSections();
    }
  });
}

function setupCartAndForms() {
  // Cart drawer triggers
  ["cart-open-btn", "mobile-cart-bar"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => {
      renderCartAndBadges();
      setCartDrawerOpen(true);
    });
  });

  ["cart-close-btn", "cart-backdrop", "cart-browse-btn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => setCartDrawerOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setCartDrawerOpen(false);
      const modal = document.getElementById("qr-modal");
      if (modal) modal.hidden = true;
    }
  });

  // Cart item add/inc/dec/remove
  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-cart-add]");
    if (addBtn) {
      const id = addBtn.getAttribute("data-cart-add");
      state.cart = addToCart(state.cart, id);
      renderCatalogSections();
      renderCartAndBadges();
      showToast(t(state.lang, "addedToCart"));
      return;
    }

    const incBtn = e.target.closest("[data-cart-inc]");
    if (incBtn) {
      state.cart = addToCart(state.cart, incBtn.getAttribute("data-cart-inc"));
      renderCatalogSections();
      renderCartAndBadges();
      return;
    }

    const decBtn = e.target.closest("[data-cart-dec]");
    if (decBtn) {
      state.cart = decrementCart(state.cart, decBtn.getAttribute("data-cart-dec"));
      renderCatalogSections();
      renderCartAndBadges();
      return;
    }

    const remBtn = e.target.closest("[data-cart-remove]");
    if (remBtn) {
      state.cart = removeFromCart(state.cart, remBtn.getAttribute("data-cart-remove"));
      renderCatalogSections();
      renderCartAndBadges();
    }
  });

  document.getElementById("cart-clear-btn")?.addEventListener("click", () => {
    state.cart = clearCart();
    renderCatalogSections();
    renderCartAndBadges();
  });

  // Order type toggle (delivery vs pickup)
  document.querySelectorAll('input[name="orderType"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      state.orderType = e.target.value === "pickup" ? "pickup" : "delivery";
      renderCartAndBadges();
    });
  });

  // Checkout WhatsApp submission
  document.getElementById("checkout-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const summary = computeCartSummary(state.cart, state.products, state.orderType);
    if (summary.items.length === 0) return;

    const name = document.getElementById("checkout-name").value.trim();
    const phone = document.getElementById("checkout-phone").value.trim();
    const address = document.getElementById("checkout-address").value.trim();
    const paymentMode = document.getElementById("checkout-payment").value;
    const note = document.getElementById("checkout-note").value.trim();

    if (state.orderType === "delivery" && !address) {
      showToast(t(state.lang, "addressRequired"));
      document.getElementById("checkout-address")?.focus();
      return;
    }

    if (summary.belowMinOrder) {
      showToast(
        state.lang === "te"
          ? `డెలివరీ కనీస ఆర్డర్ ₹${CONFIG.minOrder}`
          : `Minimum order for delivery is ₹${CONFIG.minOrder}`
      );
      return;
    }

    const res = buildWhatsAppOrderUrl(
      summary,
      { name, phone, address, orderType: state.orderType, paymentMode, note },
      state.lang
    );
    openWhatsAppResult(res, e.currentTarget);
  });

  // Smart Shopping List
  const listForm = document.getElementById("list-form");
  const listInput = document.getElementById("list-item-input");
  listForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = listInput?.value.trim();
    if (!val) return;
    state.shoppingList = [...state.shoppingList, val];
    saveShoppingList(state.shoppingList);
    listInput.value = "";
    renderShoppingListUI(state.shoppingList, state.lang);
  });

  document.addEventListener("click", (e) => {
    const rem = e.target.closest("[data-list-remove]");
    if (rem) {
      const idx = Number(rem.getAttribute("data-list-remove"));
      state.shoppingList = state.shoppingList.filter((_, i) => i !== idx);
      saveShoppingList(state.shoppingList);
      renderShoppingListUI(state.shoppingList, state.lang);
    }
  });

  document.getElementById("list-clear-btn")?.addEventListener("click", () => {
    state.shoppingList = [];
    saveShoppingList([]);
    renderShoppingListUI(state.shoppingList, state.lang);
  });

  document.getElementById("list-wa-btn")?.addEventListener("click", (e) => {
    if (!state.shoppingList.length) {
      showToast(t(state.lang, "addAtLeastOneList"));
      listInput?.focus();
      return;
    }
    const res = buildWhatsAppListUrl(state.shoppingList, state.lang);
    openWhatsAppResult(res, e.currentTarget);
  });

  // Contact WhatsApp Form
  document.getElementById("contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const phone = document.getElementById("contact-phone-input").value.trim();
    const message = document.getElementById("contact-message").value.trim();
    if (!name || !phone || !message) return;
    const res = buildWhatsAppContactUrl({ name, phone, message }, state.lang);
    openWhatsAppResult(res, e.currentTarget);
  });
}

function setupGlobalActions() {
  ["lang-toggle", "mobile-lang-toggle"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener("click", () => {
        state.lang = state.lang === "en" ? "te" : "en";
        saveLang(state.lang);
        renderAll();
      });
    }
  });

  const fabTop = document.getElementById("fab-top");
  if (fabTop) {
    window.addEventListener(
      "scroll",
      () => {
        fabTop.hidden = window.scrollY < 450;
      },
      { passive: true }
    );
    fabTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.addEventListener("click", async (e) => {
    const copyBtn = e.target.closest("[data-copy-upi]");
    if (copyBtn) {
      const upi = copyBtn.getAttribute("data-copy-upi");
      try {
        await navigator.clipboard.writeText(upi);
        showToast(t(state.lang, "upiCopied"));
      } catch {
        showToast(upi);
      }
      return;
    }

    if (e.target.closest("#open-qr-modal-btn")) {
      openQrModal();
      return;
    }

    if (e.target.closest("#qr-close-btn") || e.target.id === "qr-modal") {
      const modal = document.getElementById("qr-modal");
      if (modal) modal.hidden = true;
    }

    const dot = e.target.closest("[data-test-dot]");
    if (dot) {
      setTestimonialIndex(Number(dot.getAttribute("data-test-dot")), state.lang);
    }
  });

  const prevBtn = document.getElementById("test-prev-btn");
  const nextBtn = document.getElementById("test-next-btn");
  if (prevBtn) prevBtn.addEventListener("click", () => stepTestimonial(-1, state.lang));
  if (nextBtn) nextBtn.addEventListener("click", () => stepTestimonial(1, state.lang));
}

function openQrModal() {
  const modal = document.getElementById("qr-modal");
  const body = document.getElementById("qr-modal-body");
  if (!modal || !body) return;

  if (CONFIG.upiQrImage) {
    body.innerHTML = `
      <img src="${CONFIG.upiQrImage}" alt="${CONFIG.shopName} UPI QR" width="240" height="240" loading="lazy">
      ${CONFIG.upiId ? `<p class="upi-pill">${CONFIG.upiId}</p>` : ""}
    `;
  } else {
    body.innerHTML = `
      <p>${t(state.lang, "qrUnavailable")}</p>
      ${CONFIG.upiId ? `<p class="upi-pill">${CONFIG.upiId}</p>` : ""}
      ${
        CONFIG.upiId
          ? `<button type="button" class="pill-btn pill-btn--soft" data-copy-upi="${CONFIG.upiId}">${t(state.lang, "copyUpi")}</button>`
          : ""
      }
    `;
  }
  modal.hidden = false;
}

function renderAll() {
  applyStaticI18n(state.lang);
  renderStoreIdentity(state.lang, getDefaultWaUrl());
  renderCatalogSections();
  renderCartAndBadges();
  renderShoppingListUI(state.shoppingList, state.lang);
}

async function init() {
  applyConfigTheme();
  hydrateSeoMetadata();
  setupHeaderNavigation();
  setupSearchAndFilters();
  setupCartAndForms();
  setupGlobalActions();
  renderAll();
  initRevealObserver();

  const isFallbackTest =
    new URLSearchParams(window.location.search).get("test_sheet_fallback") === "1";
  const result = await loadProducts(isFallbackTest ? "does-not-exist-sheet.csv" : null);
  state.products = result.products;
  state.updatedAt = result.updatedAt;
  state.source = result.source;
  state.categories = buildCategoriesList(CONFIG.categories || [], state.products);
  renderCatalogSections();
  renderCartAndBadges();

  setInterval(() => {
    const activeDeals = getActiveDeals(state.products);
    const nearestExpiry = getNearestDealExpiry(activeDeals);
    renderDealsSection(
      activeDeals,
      nearestExpiry,
      getCartQuantities(state.cart),
      state.categories,
      state.lang
    );
  }, 60000);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
