import { CONFIG } from "./config.js";
import { t } from "./i18n.js";
import { formatINR } from "./ui.js";

const CART_STORAGE_KEY = "kirana_cart_v1";
const LIST_STORAGE_KEY = "kirana_shopping_list_v1";
const MAX_WA_URL_LEN = 1800;

export function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.id && Number(item.qty) > 0)
      .map((item) => ({ id: String(item.id), qty: Math.floor(Number(item.qty)) }));
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

export function getCartQuantities(cart) {
  const map = {};
  for (const item of cart) {
    map[item.id] = (map[item.id] || 0) + item.qty;
  }
  return map;
}

export function addToCart(cart, productId) {
  const next = [...cart];
  const idx = next.findIndex((i) => i.id === productId);
  if (idx >= 0) {
    next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
  } else {
    next.push({ id: productId, qty: 1 });
  }
  saveCart(next);
  return next;
}

export function decrementCart(cart, productId) {
  const next = [];
  for (const item of cart) {
    if (item.id === productId) {
      if (item.qty > 1) next.push({ ...item, qty: item.qty - 1 });
    } else {
      next.push(item);
    }
  }
  saveCart(next);
  return next;
}

export function removeFromCart(cart, productId) {
  const next = cart.filter((i) => i.id !== productId);
  saveCart(next);
  return next;
}

export function clearCart() {
  saveCart([]);
  return [];
}

export function computeCartSummary(cart, products, orderType = "delivery") {
  const productById = new Map(products.map((p) => [p.id, p]));
  const items = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const entry of cart) {
    const prod = productById.get(entry.id);
    if (!prod || !prod.in_stock) continue;
    const lineTotal = prod.price * entry.qty;
    subtotal += lineTotal;
    itemCount += entry.qty;
    items.push({
      product: prod,
      qty: entry.qty,
      lineTotal,
    });
  }

  let deliveryFee = 0;
  if (orderType === "delivery" && subtotal > 0) {
    const qualifiesFree =
      CONFIG.freeDeliveryAbove && subtotal >= Number(CONFIG.freeDeliveryAbove);
    deliveryFee = qualifiesFree ? 0 : Number(CONFIG.deliveryCharge) || 0;
  }

  const minOrder = Number(CONFIG.minOrder) || 0;
  const belowMinOrder =
    orderType === "delivery" && minOrder > 0 && subtotal > 0 && subtotal < minOrder;
  const amountToMin = Math.max(0, minOrder - subtotal);
  const amountToFree =
    orderType === "delivery" && CONFIG.freeDeliveryAbove
      ? Math.max(0, Number(CONFIG.freeDeliveryAbove) - subtotal)
      : 0;

  return {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    belowMinOrder,
    amountToMin,
    amountToFree,
  };
}

export function buildSafeWhatsAppUrl(message) {
  const base = `https://wa.me/${CONFIG.whatsappNumber}?text=`;
  const fullUrl = `${base}${encodeURIComponent(message)}`;
  if (fullUrl.length <= MAX_WA_URL_LEN) {
    return { url: fullUrl, text: message, tooLong: false };
  }
  const truncated = `${message.slice(0, 900)}\n...`;
  return {
    url: `${base}${encodeURIComponent(truncated)}`,
    text: message,
    tooLong: true,
  };
}

export function buildWhatsAppOrderMessage(summary, customer, lang) {
  const isTe = lang === "te";
  const shop = isTe && CONFIG.shopName_te ? CONFIG.shopName_te : CONFIG.shopName;
  const modeLabel =
    customer.orderType === "pickup" ? t(lang, "modePickup") : t(lang, "modeDelivery");

  const lines = [
    isTe ? `నమస్కారం ${shop}, కొత్త కిరాణా ఆర్డర్:` : `Hello ${shop}, new grocery order:`,
    "",
    `${t(lang, "yourName")}: ${customer.name}`,
    `${t(lang, "phoneNumber")}: ${customer.phone}`,
    `${isTe ? "విధానం" : "Order Type"}: ${modeLabel}`,
  ];

  if (customer.orderType === "delivery" && customer.address) {
    lines.push(`${t(lang, "deliveryAddress")}: ${customer.address}`);
  }

  lines.push(`${t(lang, "paymentMode")}: ${customer.paymentMode}`);
  if (customer.note) {
    lines.push(`${t(lang, "orderNoteShort")}: ${customer.note}`);
  }

  lines.push("", isTe ? "సరుకుల వివరాలు:" : "Items:");
  summary.items.forEach((item, index) => {
    const pName =
      isTe && item.product.name_te ? item.product.name_te : item.product.name_en;
    lines.push(
      `${index + 1}. ${pName} (${item.product.unit}) — ${item.qty} x ${formatINR(item.product.price)} = ${formatINR(item.lineTotal)}`
    );
  });

  lines.push(
    "",
    `${t(lang, "subtotal")}: ${formatINR(summary.subtotal)}`,
    `${t(lang, "deliveryFee")}: ${summary.deliveryFee === 0 ? t(lang, "freeLabel") : formatINR(summary.deliveryFee)}`,
    `${t(lang, "estimatedTotal")}: ${formatINR(summary.total)}`
  );

  return lines.join("\n");
}

export function buildWhatsAppOrderUrl(summary, customer, lang) {
  const fullMsg = buildWhatsAppOrderMessage(summary, customer, lang);
  const direct = buildSafeWhatsAppUrl(fullMsg);
  if (!direct.tooLong) return direct;

  // Try compact format before truncating
  const compactLines = [
    `Order - ${CONFIG.shopName}`,
    `${customer.name} (${customer.phone}) | ${customer.orderType} | ${customer.paymentMode}`,
    customer.address ? `Addr: ${customer.address}` : "",
    ...summary.items.map(
      (it, idx) =>
        `${idx + 1}. ${it.product.name_en} (${it.product.unit}) ${it.qty}x${it.product.price}=${it.lineTotal}`
    ),
    `Total: ${formatINR(summary.total)}`,
  ].filter(Boolean);

  const compactAttempt = buildSafeWhatsAppUrl(compactLines.join("\n"));
  return {
    ...compactAttempt,
    text: fullMsg,
  };
}

// Smart Shopping List persistence
export function loadShoppingList() {
  try {
    const raw = localStorage.getItem(LIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function saveShoppingList(list) {
  try {
    localStorage.setItem(LIST_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

export function buildWhatsAppListUrl(list, lang) {
  const isTe = lang === "te";
  const shop = isTe && CONFIG.shopName_te ? CONFIG.shopName_te : CONFIG.shopName;
  const header = isTe
    ? `నమస్కారం ${shop}, నా షాపింగ్ జాబితా:`
    : `Hello ${shop}, here is my grocery list:`;
  const numbered = list.map((line, i) => `${i + 1}. ${line}`);
  return buildSafeWhatsAppUrl([header, "", ...numbered].join("\n"));
}

export function buildWhatsAppContactUrl({ name, phone, message }, lang) {
  const isTe = lang === "te";
  const shop = isTe && CONFIG.shopName_te ? CONFIG.shopName_te : CONFIG.shopName;
  const lines = [
    isTe ? `నమస్కారం ${shop},` : `Hello ${shop},`,
    `${t(lang, "yourName")}: ${name}`,
    `${t(lang, "phoneNumber")}: ${phone}`,
    `${isTe ? "సందేశం" : "Message"}: ${message}`,
  ];
  return buildSafeWhatsAppUrl(lines.join("\n"));
}
