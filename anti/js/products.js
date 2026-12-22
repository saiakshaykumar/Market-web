import { CONFIG } from "./config.js";

const CACHE_STORAGE_KEY = "kirana_products_cache_v1";

export function parseCsv(text) {
  const clean = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && next === "\n") i++;
      row.push(field.trim());
      field = "";
      if (row.some((cell) => cell !== "")) {
        rows.push(row);
      }
      row = [];
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== "")) {
      rows.push(row);
    }
  }

  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const items = [];

  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = cells[idx] ?? "";
    });
    if (!obj.id && !obj.name_en) continue;
    items.push(normalizeProduct(obj, r));
  }

  return items;
}

function parseBool(val, defaultVal = false) {
  if (typeof val === "boolean") return val;
  const s = String(val ?? "").trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(s)) return true;
  if (["false", "0", "no", "n"].includes(s)) return false;
  return defaultVal;
}

function parseMoney(val) {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const cleaned = String(val ?? "").replace(/[₹,\s]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function normalizeProduct(raw, fallbackIdx = 0) {
  const price = parseMoney(raw.price);
  const mrpRaw = parseMoney(raw.mrp);
  const mrp = mrpRaw > price ? mrpRaw : price;

  return {
    id: String(raw.id || `ITEM_${fallbackIdx}`).trim(),
    name_en: String(raw.name_en || raw.name || "Unnamed Item").trim(),
    name_te: String(raw.name_te || "").trim(),
    category: String(raw.category || "General").trim(),
    unit: String(raw.unit || "1 pc").trim(),
    price,
    mrp,
    in_stock: parseBool(raw.in_stock, true),
    image: String(raw.image || "").trim(),
    is_deal: parseBool(raw.is_deal, false),
    deal_valid_till: String(raw.deal_valid_till || "").trim(),
    is_bestseller: parseBool(raw.is_bestseller, false),
  };
}

function readCachedCatalog() {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.products) || parsed.products.length === 0) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedCatalog(products, updatedAt) {
  try {
    localStorage.setItem(
      CACHE_STORAGE_KEY,
      JSON.stringify({ products, updatedAt })
    );
  } catch {
    // ignore storage quota errors
  }
}

async function fetchWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timer);
  }
}

export async function loadProducts(sheetUrlOverride = null) {
  const sheetUrl = (sheetUrlOverride ?? CONFIG.sheetCsvUrl ?? "").trim();

  if (sheetUrl) {
    try {
      const sep = sheetUrl.includes("?") ? "&" : "?";
      const busted = `${sheetUrl}${sep}_cb=${Date.now()}`;
      const res = await fetchWithTimeout(busted, 8000);
      const csvText = await res.text();
      const parsed = parseCsv(csvText);
      if (parsed.length > 0) {
        const updatedAt = new Date().toISOString();
        writeCachedCatalog(parsed, updatedAt);
        return { products: parsed, updatedAt, source: "sheet" };
      }
      throw new Error("Sheet CSV returned 0 valid rows");
    } catch (err) {
      console.warn("Google Sheet fetch failed, falling back:", err);
      const cached = readCachedCatalog();
      if (cached) {
        return {
          products: cached.products.map((p, i) => normalizeProduct(p, i)),
          updatedAt: cached.updatedAt || new Date().toISOString(),
          source: "cache",
        };
      }
    }
  }

  if (window.location.protocol === "file:" && Array.isArray(window.__KIRANA_FILE_PRODUCTS__)) {
    return {
      products: window.__KIRANA_FILE_PRODUCTS__.map((p, i) => normalizeProduct(p, i)),
      updatedAt: new Date().toISOString(),
      source: "catalog",
    };
  }

  try {
    const res = await fetchWithTimeout("data/products.json", 8000);
    const json = await res.json();
    const products = Array.isArray(json)
      ? json.map((p, i) => normalizeProduct(p, i))
      : [];
    return {
      products,
      updatedAt: new Date().toISOString(),
      source: sheetUrl ? "fallback" : "catalog",
    };
  } catch (err) {
    console.error("Fallback products.json failed:", err);
    if (Array.isArray(window.__KIRANA_FILE_PRODUCTS__)) {
      return {
        products: window.__KIRANA_FILE_PRODUCTS__.map((p, i) => normalizeProduct(p, i)),
        updatedAt: new Date().toISOString(),
        source: "catalog",
      };
    }
    const cached = readCachedCatalog();
    if (cached) {
      return {
        products: cached.products.map((p, i) => normalizeProduct(p, i)),
        updatedAt: cached.updatedAt,
        source: "cache",
      };
    }
    return { products: [], updatedAt: new Date().toISOString(), source: "empty" };
  }
}

export function parseDealExpiryEnd(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || "").trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const dt = new Date(year, month - 1, day, 23, 59, 59, 999);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

export function isDealActive(product, now = new Date()) {
  if (!product.is_deal || !product.in_stock) return false;
  const end = parseDealExpiryEnd(product.deal_valid_till);
  return end !== null && end.getTime() > now.getTime();
}

export function getActiveDeals(products, now = new Date()) {
  return products.filter((p) => isDealActive(p, now));
}

export function getBestSellers(products) {
  return products.filter((p) => p.is_bestseller);
}

export function getNearestDealExpiry(deals) {
  let nearest = null;
  for (const d of deals) {
    const end = parseDealExpiryEnd(d.deal_valid_till);
    if (end && (!nearest || end.getTime() < nearest.getTime())) {
      nearest = end;
    }
  }
  return nearest;
}

export function buildCategoriesList(configCategories, products) {
  const list = Array.isArray(configCategories) ? [...configCategories] : [];
  const seen = new Set(list.map((c) => c.id));
  for (const p of products) {
    if (p.category && !seen.has(p.category)) {
      seen.add(p.category);
      list.push({
        id: p.category,
        name_en: p.category,
        name_te: p.category,
        sub_en: "",
        sub_te: "",
        image: "",
      });
    }
  }
  return list;
}
