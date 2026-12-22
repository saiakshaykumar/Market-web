import { CONFIG } from "./config.js";
import { t } from "./i18n.js";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount) {
  return inrFormatter.format(Math.round(Number(amount) || 0));
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

export function applyConfigTheme() {
  const root = document.documentElement;
  const c = CONFIG.brandColors || {};
  if (c.primary) root.style.setProperty("--color-primary", c.primary);
  if (c.primaryDark) root.style.setProperty("--color-primary-dark", c.primaryDark);
  if (c.gold) root.style.setProperty("--color-gold", c.gold);
  if (c.bg) root.style.setProperty("--color-bg", c.bg);
  if (c.ink) root.style.setProperty("--color-ink", c.ink);
  if (c.muted) root.style.setProperty("--color-muted", c.muted);
  if (c.whatsapp) root.style.setProperty("--color-whatsapp", c.whatsapp);
}

function toTitleCase(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function hydrateSeoMetadata() {
  const fullName = `${CONFIG.shopName} ${toTitleCase(CONFIG.shopSubtitle)}`.trim();
  const title = `${fullName} — ${CONFIG.area}, ${CONFIG.city}`;
  document.title = title;

  const setMeta = (selector, attr, value) => {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', "content", CONFIG.tagline);
  setMeta('meta[property="og:title"]', "content", fullName);
  setMeta('meta[property="og:description"]', "content", CONFIG.tagline);
  setMeta('meta[property="og:image"]', "content", CONFIG.heroImage);

  const ldScript = document.getElementById("local-business-ld");
  if (ldScript) {
    const schema = {
      "@context": "https://schema.org",
      "@type": "GroceryStore",
      name: fullName,
      description: CONFIG.tagline,
      telephone: CONFIG.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: CONFIG.address,
        addressLocality: CONFIG.area,
        addressRegion: CONFIG.city,
        addressCountry: "IN",
      },
      areaServed: CONFIG.deliveryAreas,
      openingHours: CONFIG.openingHours,
      image: CONFIG.heroImage,
    };
    if (CONFIG.siteUrl) schema.url = CONFIG.siteUrl;
    if (CONFIG.sinceYear) schema.foundingDate = String(CONFIG.sinceYear);
    ldScript.textContent = JSON.stringify(schema);
  }
}

export function renderStoreIdentity(lang, defaultWaUrl) {
  const isTe = lang === "te";
  const shopName = isTe && CONFIG.shopName_te ? CONFIG.shopName_te : CONFIG.shopName;
  const shopSub = isTe && CONFIG.shopSubtitle_te ? CONFIG.shopSubtitle_te : CONFIG.shopSubtitle;
  const area = isTe && CONFIG.area_te ? CONFIG.area_te : CONFIG.area;
  const tagline = isTe && CONFIG.tagline_te ? CONFIG.tagline_te : CONFIG.tagline;
  const address = isTe && CONFIG.address_te ? CONFIG.address_te : CONFIG.address;
  const hours = isTe && CONFIG.openingHours_te ? CONFIG.openingHours_te : CONFIG.openingHours;
  const areas = isTe && CONFIG.deliveryAreas_te ? CONFIG.deliveryAreas_te : CONFIG.deliveryAreas;

  // Demo ribbon
  const demoRibbon = document.getElementById("demo-ribbon");
  if (demoRibbon) demoRibbon.hidden = !CONFIG.demoMode;

  // Brand header & footer
  setText("brand-initials", CONFIG.shopShortInitials || "KS");
  setText("footer-initials", CONFIG.shopShortInitials || "KS");
  setText("header-shop-name", shopName);
  setText("header-shop-sub", shopSub);
  setText("footer-shop-name", shopName);
  setText("footer-shop-sub", shopSub);
  setText("footer-tagline", tagline);
  setText("footer-address", address);
  setText("footer-hours", hours);
  setText("footer-copy", `© ${new Date().getFullYear()} ${shopName} ${shopSub}. ${address}`);

  // Hero
  const eyebrowParts = [`${t(lang, "trustedPrefix")} · ${area.toUpperCase()}`];
  if (CONFIG.sinceYear) {
    eyebrowParts.push(`${t(lang, "sincePrefix")} ${CONFIG.sinceYear}`);
  }
  setText("hero-eyebrow", eyebrowParts.join(" · "));
  setText("hero-subtext", tagline);
  setText("badge-delivery-area", areas);

  const heroImg = document.getElementById("hero-img");
  if (heroImg && CONFIG.heroImage) {
    heroImg.src = CONFIG.heroImage;
    heroImg.alt = `${CONFIG.shopName} ${CONFIG.shopSubtitle} — ${CONFIG.area}`;
  }

  const deliveryImg = document.getElementById("delivery-img");
  if (deliveryImg && CONFIG.deliveryImage) {
    deliveryImg.src = CONFIG.deliveryImage;
    deliveryImg.alt = isTe
      ? `${shopName} హోమ్ డెలివరీ`
      : `Friendly local grocery delivery from ${CONFIG.shopName}`;
  }

  // WhatsApp & Phone links
  ["header-wa-btn", "mobile-wa-btn", "hero-wa-btn", "contact-wa-link", "fab-wa"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = defaultWaUrl;
  });

  const cleanPhone = String(CONFIG.phone || "").replace(/\s+/g, "");
  const heroCall = document.getElementById("hero-call-btn");
  if (heroCall) heroCall.href = `tel:${cleanPhone}`;
  const contactPhoneLink = document.getElementById("contact-phone-link");
  if (contactPhoneLink) contactPhoneLink.href = `tel:${cleanPhone}`;

  // Why #4 + Delivery cards
  setText(
    "why4-desc",
    isTe
      ? `${areas} ప్రాంతాలలో త్వరితగతిన ఇంటి వద్దకు డెలివరీ.`
      : `Quick doorstep delivery across ${areas}.`
  );

  const feeText = CONFIG.freeDeliveryAbove
    ? (isTe
        ? `${formatINR(CONFIG.deliveryCharge)} డెలివరీ ఛార్జీ (${formatINR(CONFIG.freeDeliveryAbove)}+ ఆర్డర్లపై ఉచితం). కనీస ఆర్డర్ ${formatINR(CONFIG.minOrder)}.`
        : `${formatINR(CONFIG.deliveryCharge)} delivery fee (free above ${formatINR(CONFIG.freeDeliveryAbove)}). Minimum order ${formatINR(CONFIG.minOrder)}.`)
    : (isTe
        ? `డెలివరీ ఛార్జీ ${formatINR(CONFIG.deliveryCharge)}. కనీస ఆర్డర్ ${formatINR(CONFIG.minOrder)}.`
        : `Delivery fee ${formatINR(CONFIG.deliveryCharge)}. Minimum order ${formatINR(CONFIG.minOrder)}.`);

  setText(
    "delivery-home-desc",
    isTe ? `${areas} అంతటా డెలివరీ. ${feeText}` : `Doorstep delivery across ${areas}. ${feeText}`
  );
  setText(
    "delivery-pickup-desc",
    isTe ? `ముందుగా ఆర్డర్ చేసి నేరుగా తీసుకోండి: ${address}` : `Order ahead and collect directly from ${address}.`
  );

  // About heading
  setText(
    "about-heading",
    isTe ? `${shopName} ${shopSub}` : `${CONFIG.shopName} ${toTitleCase(CONFIG.shopSubtitle)}`
  );

  // Contact cards & Maps
  setText("contact-address", address);
  setText("contact-phone", CONFIG.phone);
  setText("contact-wa", CONFIG.whatsappDisplay || `+${CONFIG.whatsappNumber}`);
  setText("contact-hours", hours);

  const mapCard = document.getElementById("map-card");
  const mapIframe = document.getElementById("maps-iframe");
  const mapLink = document.getElementById("maps-external-link");
  if (mapCard && mapIframe) {
    if (CONFIG.mapsEmbedUrl) {
      mapCard.hidden = false;
      if (mapIframe.getAttribute("src") !== CONFIG.mapsEmbedUrl) {
        mapIframe.src = CONFIG.mapsEmbedUrl;
      }
      if (mapLink) mapLink.href = CONFIG.mapsLinkUrl || CONFIG.mapsEmbedUrl;
    } else {
      mapCard.hidden = true;
    }
  }

  renderOptionalStats(lang);
  renderPayments(lang);
  renderOptionalTestimonials(lang);
}

function renderOptionalStats(lang) {
  const el = document.getElementById("hero-stats");
  if (!el) return;
  if (!CONFIG.showStats || !Array.isArray(CONFIG.stats) || CONFIG.stats.length === 0) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  el.hidden = false;
  el.innerHTML = CONFIG.stats
    .map((item) => {
      const label = lang === "te" && item.label_te ? item.label_te : item.label_en;
      return `<div class="stat-pill"><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(label)}</span></div>`;
    })
    .join("");
}

function renderPayments(lang) {
  const grid = document.getElementById("payments-grid");
  if (!grid) return;
  const modes = CONFIG.paymentModes || {};
  const cards = [];

  if (modes.upi) {
    cards.push(`
      <article class="card payment-card">
        <div class="payment-card__top">
          <div class="icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M21 7H3c-1.1 0-2 .9-2 2v8a2 2 0 002 2h18a2 2 0 002-2V9a2 2 0 00-2-2zm0 10H3V9h18v8zm-4-5h2v2h-2v-2z"/></svg>
          </div>
          <div>
            <h3>${escapeHtml(t(lang, "upiTitle"))}</h3>
            <p>${escapeHtml(t(lang, "upiDesc"))}</p>
          </div>
        </div>
        ${
          CONFIG.upiId
            ? `<div class="payment-action-row">
                 <span class="upi-pill">${escapeHtml(CONFIG.upiId)}</span>
                 <button type="button" class="pill-btn pill-btn--soft" data-copy-upi="${escapeHtml(CONFIG.upiId)}">${escapeHtml(t(lang, "copyUpi"))}</button>
               </div>`
            : ""
        }
      </article>
    `);
  }

  if (modes.cod) {
    cards.push(`
      <article class="card payment-card">
        <div class="payment-card__top">
          <div class="icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M13.66 7C13.1 5.82 11.9 5 10.5 5H6V3h12v2h-3.26c.48.58.84 1.26 1.05 2H18v2h-2.02c-.25 2.8-2.61 5-5.48 5h-.73l6.73 7h-2.77L7 14v-2h3.5c1.76 0 3.22-1.3 3.46-3H6V7h7.66z"/></svg>
          </div>
          <div>
            <h3>${escapeHtml(t(lang, "codTitle"))}</h3>
            <p>${escapeHtml(t(lang, "codDesc"))}</p>
          </div>
        </div>
      </article>
    `);
  }

  if (modes.qr) {
    cards.push(`
      <article class="card payment-card">
        <div class="payment-card__top">
          <div class="icon-tile" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M3 11h8V3H3v8zm2-6h4v4H5V5zm8-2v8h8V3h-8zm6 6h-4V5h4v4zM3 21h8v-8H3v8zm2-6h4v4H5v-4zm13-2h3v2h-3v-2zm-5 0h2v4h-2v-4zm2 4h3v2h-3v-2zm3 2h3v2h-3v-2zm-5 0h2v2h-2v-2z"/></svg>
          </div>
          <div>
            <h3>${escapeHtml(t(lang, "qrTitle"))}</h3>
            <p>${escapeHtml(t(lang, "qrDesc"))}</p>
          </div>
        </div>
        <div class="payment-action-row">
          <button type="button" class="pill-btn pill-btn--outline" id="open-qr-modal-btn">${escapeHtml(t(lang, "viewQr"))}</button>
        </div>
      </article>
    `);
  }

  grid.innerHTML = cards.join("");
}

let activeTestimonialIdx = 0;
export function renderOptionalTestimonials(lang) {
  const section = document.getElementById("testimonials");
  const card = document.getElementById("testimonial-card");
  const dots = document.getElementById("test-dots");
  if (!section || !card || !dots) return;

  const list = Array.isArray(CONFIG.testimonials) ? CONFIG.testimonials : [];
  if (!CONFIG.showTestimonials || list.length === 0) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  if (activeTestimonialIdx >= list.length) activeTestimonialIdx = 0;
  const item = list[activeTestimonialIdx];
  const quote = lang === "te" && item.quote_te ? item.quote_te : item.quote_en;
  const role = lang === "te" && item.role_te ? item.role_te : item.role_en;
  const stars = "★".repeat(Math.max(1, Math.min(5, Number(item.rating) || 5)));

  card.innerHTML = `
    <div class="testimonial-stars" aria-label="${Number(item.rating) || 5} out of 5 stars">${stars}</div>
    <blockquote class="testimonial-quote">“${escapeHtml(quote)}”</blockquote>
    <div class="testimonial-author">${escapeHtml(item.name)}</div>
    <div class="testimonial-role">${escapeHtml(role)}</div>
  `;

  dots.innerHTML = list
    .map(
      (_, i) =>
        `<button type="button" class="test-dot ${i === activeTestimonialIdx ? "is-active" : ""}" data-test-dot="${i}" aria-label="Show testimonial ${i + 1}"></button>`
    )
    .join("");
}

export function stepTestimonial(delta, lang) {
  const list = Array.isArray(CONFIG.testimonials) ? CONFIG.testimonials : [];
  if (!list.length) return;
  activeTestimonialIdx = (activeTestimonialIdx + delta + list.length) % list.length;
  renderOptionalTestimonials(lang);
}

export function setTestimonialIndex(idx, lang) {
  activeTestimonialIdx = idx;
  renderOptionalTestimonials(lang);
}

export function renderCategories(categories, products, activeCategory, lang) {
  const grid = document.getElementById("category-grid");
  if (!grid) return;

  const counts = {};
  products.forEach((p) => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  grid.innerHTML = categories
    .map((cat) => {
      const name = lang === "te" && cat.name_te ? cat.name_te : cat.name_en;
      const sub = lang === "te" && cat.sub_te ? cat.sub_te : cat.sub_en;
      const count = counts[cat.id] || 0;
      const isActive = activeCategory === cat.id;
      const initial = (name || "K").charAt(0).toUpperCase();

      return `
        <button type="button" class="cat-tile ${isActive ? "is-active" : ""}" data-category-id="${escapeHtml(cat.id)}" aria-pressed="${isActive}">
          ${
            cat.image
              ? `<img class="cat-tile__img" src="${escapeHtml(cat.image)}" alt="${escapeHtml(name)}" width="600" height="450" loading="lazy" onerror="this.remove()">`
              : `<span class="cat-tile__initial" aria-hidden="true">${escapeHtml(initial)}</span>`
          }
          <span class="cat-tile__scrim" aria-hidden="true"></span>
          <span class="cat-tile__count">${count}</span>
          <span class="cat-tile__body">
            <span class="cat-tile__title">${escapeHtml(name)}</span>
            ${sub ? `<span class="cat-tile__sub">${escapeHtml(sub)}</span>` : ""}
          </span>
        </button>
      `;
    })
    .join("");
}

export function renderCategoryChips(categories, activeCategory, inStockOnly, lang) {
  const bar = document.getElementById("category-chips");
  if (!bar) return;

  const chips = [
    `<button type="button" class="chip ${activeCategory === "ALL" ? "is-active" : ""}" data-chip-category="ALL" role="tab" aria-selected="${activeCategory === "ALL"}">${escapeHtml(t(lang, "allCategories"))}</button>`,
    ...categories.map((cat) => {
      const name = lang === "te" && cat.name_te ? cat.name_te : cat.name_en;
      const active = activeCategory === cat.id;
      return `<button type="button" class="chip ${active ? "is-active" : ""}" data-chip-category="${escapeHtml(cat.id)}" role="tab" aria-selected="${active}">${escapeHtml(name)}</button>`;
    }),
    `<button type="button" class="chip ${inStockOnly ? "is-active" : ""}" data-chip-stock="toggle" aria-pressed="${inStockOnly}">${escapeHtml(t(lang, "inStockOnly"))}</button>`,
  ];

  bar.innerHTML = chips.join("");
}

function getCategoryLabel(categoryId, categories, lang) {
  const found = categories.find((c) => c.id === categoryId);
  if (!found) return categoryId;
  return lang === "te" && found.name_te ? found.name_te : found.name_en;
}

export function renderProductCardHtml(product, qtyInCart, categories, lang, options = {}) {
  const name = lang === "te" && product.name_te ? product.name_te : product.name_en;
  const catLabel = getCategoryLabel(product.category, categories, lang);
  const initial = (name || "K").charAt(0).toUpperCase();
  const hasDiscount = product.mrp > product.price && product.price > 0;
  const discountPct = hasDiscount
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
  const isOut = !product.in_stock;

  const stockBadge = isOut
    ? `<span class="badge badge--out">${escapeHtml(t(lang, "outOfStock"))}</span>`
    : options.isDealCard
      ? `<span class="badge badge--deal">${escapeHtml(t(lang, "dealBadge"))}</span>`
      : `<span class="badge badge--stock">${escapeHtml(t(lang, "inStock"))}</span>`;

  const discountBadge =
    discountPct > 0
      ? `<span class="badge badge--discount">${discountPct}${escapeHtml(t(lang, "offSuffix"))}</span>`
      : "";

  const imgSrc = product.image
    ? product.image.startsWith("http") || product.image.startsWith("/") || product.image.startsWith("photos/")
      ? product.image
      : `photos/${product.image}`
    : "";

  const mediaHtml = imgSrc
    ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(name)}" width="320" height="240" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';">
       <div class="product-placeholder" style="display:none" aria-hidden="true">${escapeHtml(initial)}</div>`
    : `<div class="product-placeholder" aria-hidden="true">${escapeHtml(initial)}</div>`;

  const actionHtml = isOut
    ? `<button type="button" class="pill-btn pill-btn--outline add-btn" disabled>${escapeHtml(t(lang, "outOfStock"))}</button>`
    : qtyInCart > 0
      ? `<div class="qty-stepper" aria-label="${escapeHtml(name)}">
           <button type="button" class="qty-btn" data-cart-dec="${escapeHtml(product.id)}" aria-label="Decrease quantity">−</button>
           <span class="qty-val">${qtyInCart}</span>
           <button type="button" class="qty-btn" data-cart-inc="${escapeHtml(product.id)}" aria-label="Increase quantity">+</button>
         </div>`
      : `<button type="button" class="pill-btn pill-btn--primary add-btn" data-cart-add="${escapeHtml(product.id)}">${escapeHtml(t(lang, "addToCart"))}</button>`;

  return `
    <article class="card product-card ${isOut ? "is-out" : ""}">
      <div class="product-media">
        ${mediaHtml}
        <div class="product-badges">
          ${stockBadge}
          ${discountBadge}
        </div>
      </div>
      <span class="product-cat">${escapeHtml(catLabel)}</span>
      <h3 class="product-name">${escapeHtml(name)}</h3>
      <p class="product-unit">${escapeHtml(product.unit)}</p>
      <div class="product-footer">
        <div class="price-block">
          <span class="price-now">${escapeHtml(formatINR(product.price))}</span>
          ${hasDiscount ? `<span class="price-mrp">${escapeHtml(formatINR(product.mrp))}</span>` : ""}
        </div>
        ${actionHtml}
      </div>
    </article>
  `;
}

export function renderProductsGrid(filtered, totalCount, cartQuantities, categories, lang, hasFilters) {
  const grid = document.getElementById("products-grid");
  const empty = document.getElementById("products-empty");
  const countEl = document.getElementById("products-count-label");
  const resetBtn = document.getElementById("reset-filters-btn");
  const skeleton = document.getElementById("products-skeleton");
  if (skeleton) skeleton.hidden = true;
  if (!grid || !empty) return;

  if (countEl) {
    countEl.textContent = `${t(lang, "showingProducts")} ${filtered.length} ${t(lang, "ofProducts")} ${totalCount} ${t(lang, "productsLabel")}`;
  }
  if (resetBtn) {
    resetBtn.hidden = !hasFilters;
  }

  if (filtered.length === 0) {
    grid.innerHTML = "";
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  grid.innerHTML = filtered
    .map((p) => renderProductCardHtml(p, cartQuantities[p.id] || 0, categories, lang))
    .join("");
}

export function renderDealsSection(deals, nearestExpiry, cartQuantities, categories, lang) {
  const section = document.getElementById("deals");
  const grid = document.getElementById("deals-grid");
  const navLink = document.getElementById("nav-deals-link");
  const mobileNavLink = document.getElementById("mobile-nav-deals-link");
  const countdownBox = document.getElementById("deals-countdown");
  const countdownText = document.getElementById("deals-countdown-text");
  if (!section || !grid) return;

  if (!deals || deals.length === 0) {
    section.hidden = true;
    if (navLink) navLink.hidden = true;
    if (mobileNavLink) mobileNavLink.hidden = true;
    return;
  }

  section.hidden = false;
  if (navLink) navLink.hidden = false;
  if (mobileNavLink) mobileNavLink.hidden = false;

  grid.innerHTML = deals
    .map((p) =>
      renderProductCardHtml(p, cartQuantities[p.id] || 0, categories, lang, {
        isDealCard: true,
      })
    )
    .join("");

  if (countdownBox && countdownText) {
    if (nearestExpiry) {
      const diffMs = nearestExpiry.getTime() - Date.now();
      if (diffMs > 0) {
        const totalMins = Math.floor(diffMs / 60000);
        const days = Math.floor(totalMins / (60 * 24));
        const hours = Math.floor((totalMins % (60 * 24)) / 60);
        const mins = totalMins % 60;
        const parts = [];
        if (days > 0) parts.push(`${days}d`);
        parts.push(`${hours}h`);
        parts.push(`${mins}m`);
        countdownText.textContent = `${t(lang, "endsIn")} ${parts.join(" ")}`;
        countdownBox.hidden = false;
      } else {
        countdownBox.hidden = true;
      }
    } else {
      countdownBox.hidden = true;
    }
  }
}

export function renderBestSellersSection(bestSellers, cartQuantities, categories, lang) {
  const section = document.getElementById("best-sellers");
  const grid = document.getElementById("bestsellers-grid");
  if (!section || !grid) return;

  if (!bestSellers || bestSellers.length === 0) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  grid.innerHTML = bestSellers
    .map((p) => renderProductCardHtml(p, cartQuantities[p.id] || 0, categories, lang))
    .join("");
}

export function renderPricesUpdated(updatedAt, source, lang) {
  const el = document.getElementById("prices-updated");
  if (!el || !updatedAt) return;
  try {
    const dt = new Date(updatedAt);
    const formatted = dt.toLocaleString(lang === "te" ? "te-IN" : "en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
    el.textContent = `${t(lang, "pricesUpdated")} ${formatted}`;
  } catch {
    el.textContent = `${t(lang, "pricesUpdated")} ${updatedAt}`;
  }
}

export function renderCartUI(summary, orderType, lang) {
  const isTe = lang === "te";
  const countBadge = document.getElementById("header-cart-count");
  const mobileBar = document.getElementById("mobile-cart-bar");
  const mobileSummary = document.getElementById("mobile-cart-summary");
  const drawerSub = document.getElementById("cart-drawer-sub");
  const emptyEl = document.getElementById("cart-empty-state");
  const summaryEl = document.getElementById("cart-summary");
  const itemsEl = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");
  const feeEl = document.getElementById("cart-delivery-fee");
  const totalEl = document.getElementById("cart-total");
  const noteEl = document.getElementById("cart-min-order-note");
  const addrField = document.getElementById("checkout-address-field");
  const addrInput = document.getElementById("checkout-address");
  const paySelect = document.getElementById("checkout-payment");

  if (countBadge) countBadge.textContent = String(summary.itemCount);

  const countWord = summary.itemCount === 1 ? t(lang, "itemLabel") : t(lang, "itemsLabel");
  const brief = `${summary.itemCount} ${countWord} · ${formatINR(summary.subtotal)}`;
  if (drawerSub) drawerSub.textContent = brief;

  if (mobileBar && mobileSummary) {
    mobileBar.hidden = summary.itemCount === 0;
    mobileSummary.textContent = brief;
  }

  if (addrField && addrInput) {
    const isPickup = orderType === "pickup";
    addrField.hidden = isPickup;
    addrInput.required = !isPickup;
  }

  if (paySelect) {
    const prevVal = paySelect.value;
    const modes = CONFIG.paymentModes || {};
    const options = [];
    if (modes.upi) options.push({ val: "UPI", label: t(lang, "upiTitle") });
    if (modes.cod) options.push({ val: "Cash on Delivery", label: t(lang, "codTitle") });
    if (modes.qr) options.push({ val: "QR Code", label: t(lang, "qrTitle") });
    if (options.length === 0) options.push({ val: "Cash on Delivery", label: t(lang, "codTitle") });

    paySelect.innerHTML = options
      .map((o) => `<option value="${escapeHtml(o.val)}">${escapeHtml(o.label)}</option>`)
      .join("");
    if (options.some((o) => o.val === prevVal)) {
      paySelect.value = prevVal;
    }
  }

  if (!itemsEl || !emptyEl || !summaryEl) return;

  if (summary.items.length === 0) {
    itemsEl.innerHTML = "";
    emptyEl.hidden = false;
    summaryEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  summaryEl.hidden = false;

  itemsEl.innerHTML = summary.items
    .map(({ product, qty, lineTotal }) => {
      const name = isTe && product.name_te ? product.name_te : product.name_en;
      return `
        <li class="cart-item">
          <div>
            <div class="cart-item__title">${escapeHtml(name)}</div>
            <div class="cart-item__meta">${escapeHtml(product.unit)} · ${escapeHtml(formatINR(product.price))} × ${qty} = <strong>${escapeHtml(formatINR(lineTotal))}</strong></div>
          </div>
          <div class="cart-item__controls">
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-cart-dec="${escapeHtml(product.id)}" aria-label="Decrease quantity">−</button>
              <span class="qty-val">${qty}</span>
              <button type="button" class="qty-btn" data-cart-inc="${escapeHtml(product.id)}" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="text-btn" data-cart-remove="${escapeHtml(product.id)}" aria-label="${escapeHtml(t(lang, "remove"))}">✕</button>
          </div>
        </li>
      `;
    })
    .join("");

  if (subtotalEl) subtotalEl.textContent = formatINR(summary.subtotal);
  if (feeEl) {
    feeEl.textContent =
      summary.deliveryFee === 0 ? t(lang, "freeLabel") : formatINR(summary.deliveryFee);
  }
  if (totalEl) totalEl.textContent = formatINR(summary.total);

  if (noteEl) {
    if (summary.belowMinOrder) {
      noteEl.hidden = false;
      noteEl.textContent = isTe
        ? `హోమ్ డెలివరీ కోసం కనీస ఆర్డర్ ${formatINR(CONFIG.minOrder)}. ఇంకా ${formatINR(summary.amountToMin)} జోడించండి లేదా స్టోర్ పికప్ ఎంచుకోండి.`
        : `Minimum order for delivery is ${formatINR(CONFIG.minOrder)}. Add ${formatINR(summary.amountToMin)} more or choose Store Pickup.`;
    } else if (summary.amountToFree > 0) {
      noteEl.hidden = false;
      noteEl.textContent = isTe
        ? `ఉచిత డెలివరీ కోసం ఇంకా ${formatINR(summary.amountToFree)} సరుకులు జోడించండి.`
        : `Add ${formatINR(summary.amountToFree)} more for free delivery.`;
    } else {
      noteEl.hidden = true;
    }
  }
}

export function renderShoppingListUI(list, lang) {
  const ul = document.getElementById("list-items");
  const empty = document.getElementById("list-empty-msg");
  const clearBtn = document.getElementById("list-clear-btn");
  if (!ul || !empty) return;

  if (!list.length) {
    ul.innerHTML = "";
    empty.hidden = false;
    if (clearBtn) clearBtn.hidden = true;
    return;
  }

  empty.hidden = true;
  if (clearBtn) clearBtn.hidden = false;

  ul.innerHTML = list
    .map(
      (item, idx) => `
      <li class="shopping-list-item">
        <span>${idx + 1}. ${escapeHtml(item)}</span>
        <button type="button" class="text-btn" data-list-remove="${idx}" aria-label="${escapeHtml(t(lang, "remove"))}">✕</button>
      </li>
    `
    )
    .join("");
}

let revealObs = null;

export function revealVisibleNow() {
  const vh = window.innerHeight || document.documentElement.clientHeight || 900;
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
    const parentHidden = el.closest("[hidden]");
    if (parentHidden) return;
    const rect = el.getBoundingClientRect();
    if (rect.top <= vh + 60) {
      el.classList.add("is-visible");
      if (revealObs) revealObs.unobserve(el);
    } else if (revealObs) {
      revealObs.observe(el);
    }
  });
}

export function initRevealObserver() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  document.documentElement.classList.add("js-reveal");
  revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "0px 0px 40px 0px" }
  );
  revealVisibleNow();
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val ?? "";
}
