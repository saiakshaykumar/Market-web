# Shopkeeper Guide — Managing Your Store Without a Developer

Welcome! Your kirana store website is designed so **you can update prices, stock, and daily deals yourself from Google Sheets** on your phone or computer. No coding is needed.

---

## 1. How to Update Prices, Stock, or Deals

Open your store's Google Sheet (the one linked to the website). Each row is one item in your shop:

| Column | What to enter | Example |
|---|---|---|
| `id` | Unique short code | `RICE01` |
| `name_en` | Item name in English | `Sona Masoori Rice` |
| `name_te` | Item name in Telugu (optional) | `సోనా మసూరి బియ్యం` |
| `category` | Category name (must match your store categories) | `Rice & Grains` |
| `unit` | Pack size / weight | `25 kg Bag` |
| `price` | Your selling price (numbers only) | `1380` |
| `mrp` | Printed MRP (numbers only) | `1520` |
| `in_stock` | `TRUE` if available, `FALSE` if out of stock | `TRUE` |
| `image` | Photo filename in `/photos/` or leave blank | *(blank)* |
| `is_deal` | `TRUE` to show in Daily Deals, else `FALSE` | `TRUE` |
| `deal_valid_till` | Last date of deal (`YYYY-MM-DD`) | `2026-12-31` |
| `is_bestseller` | `TRUE` to feature in Best Sellers | `TRUE` |

**Tips:**
- To mark an item **Out of Stock**, simply change `in_stock` from `TRUE` to `FALSE`. It will turn grey on the website so customers cannot order it.
- To run a **Daily Deal**, set `is_deal` to `TRUE` and put a future end date like `2026-12-31` in `deal_valid_till`. Once that date passes, the deal hides automatically!
- Leave `image` blank if you don't have a photo of that item—the website automatically shows a clean letter badge instead of a wrong photo.
- Changes in Google Sheets usually appear on your website within **1 to 5 minutes** when customers refresh the page.

---

## 2. How to Connect Your Google Sheet (One-Time Setup)

1. Open your Google Sheet (you can import `data/products-template.csv` to start fast).
2. Click **File → Share → Publish to web**.
3. Under **Link**, pick your sheet tab and change *Web page* to **Comma-separated values (.csv)**.
4. Click **Publish** and copy the link.
5. Open `js/config.js`, paste that link inside `sheetCsvUrl: "..."`, and set `demoMode: false`.

---

## 3. How Customers Order on WhatsApp

- **Cart Orders:** Customers tap `+ Add` on products, open their Basket, enter their Name, Phone, Address (or choose Store Pickup), and tap **Send Order on WhatsApp**. You receive a neat numbered bill with quantities, prices, and total on WhatsApp!
- **Typed Lists:** Customers who prefer typing can use the **Smart Shopping List** section to type items like *"Toor Dal 2kg"* and send the list straight to your WhatsApp.

---

## 4. Add the Website to Your Phone Home Screen

1. Open your live website in **Chrome** on your Android phone (or **Safari** on iPhone).
2. Tap the browser menu (`⋮` in Chrome or the Share icon in Safari).
3. Tap **Add to Home screen** (or **Install app**).
4. Your shop icon (`SS`) will now sit on your phone home screen like an app for quick checking and sharing with customers!
