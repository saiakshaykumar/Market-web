/**
 * ============================================================================
 * PER-CLIENT STORE CONFIGURATION (The ONLY file you need to edit per store)
 * ============================================================================
 * Replace the values below with your shop's real details.
 * Leave optional fields (like sinceYear, stats, testimonials, upiQrImage)
 * empty or false if you do not have real verified data yet.
 */
export const CONFIG = {
  // Basic Store Identity
  shopName: "Sai Saritha",
  shopName_te: "సాయి సరిత",
  shopSubtitle: "GENERAL KIRANA STORE",
  shopSubtitle_te: "జనరల్ కిరాణా స్టోర్",
  shopShortInitials: "SS",
  tagline: "Fresh everyday groceries, honest rates, and doorstep delivery you can rely on.",
  tagline_te: "ప్రతిరోజూ తాజా సరుకులు, నిజాయితీ ధరలు మరియు నమ్మకమైన హోమ్ డెలివరీ.",

  // Location & Establishment
  area: "Kothagudem",
  area_te: "కొత్తగూడెం",
  city: "Telangana",
  city_te: "తెలంగాణ",
  // Set to a real year number (e.g. 2012) to display "Since 2012", or null to hide.
  sinceYear: null,

  // Contact & WhatsApp
  phone: "+91 98493 44514",
  // WhatsApp number with country code, digits only (no +, spaces, or dashes)
  whatsappNumber: "919989506850",
  whatsappDisplay: "+91 99895 06850",
  address: "Nethaji Market, Kothagudem, Telangana 507101",
  address_te: "నేతాజీ మార్కెట్, కొత్తగూడెం, తెలంగాణ 507101",
  openingHours: "Mon – Sun · 7:00 AM – 10:00 PM",
  openingHours_te: "సోమ – ఆది · ఉదయం 7:00 – రాత్రి 10:00",
  mapsEmbedUrl: "https://www.google.com/maps?q=Nethaji+Market+Kothagudem+Telangana&output=embed",
  mapsLinkUrl: "https://www.google.com/maps/search/?api=1&query=Nethaji+Market+Kothagudem+Telangana",

  // Delivery & Order Rules
  deliveryAreas: "Kothagudem town and nearby colonies",
  deliveryAreas_te: "కొత్తగూడెం పట్టణం మరియు సమీప కాలనీలు",
  minOrder: 200,
  deliveryCharge: 20,
  // Set to a number (e.g. 500) for free delivery above that subtotal, or null if deliveryCharge always applies
  freeDeliveryAbove: 500,

  // Payment Modes
  paymentModes: {
    upi: true,
    cod: true,
    qr: true,
  },
  upiId: "saisarithakirana@upi",
  // Optional: path to your store's real UPI QR image (e.g., "photos/upi-qr.webp")
  upiQrImage: "",

  // Live Google Sheet CSV URL (File -> Share -> Publish to web -> CSV)
  // Leave empty ("") to use the built-in sample catalog (data/products.json)
  sheetCsvUrl: "",

  // Design Tokens (CSS variable overrides)
  brandColors: {
    primary: "#F97316",
    primaryDark: "#EA580C",
    gold: "#C9A227",
    bg: "#FFFBF5",
    ink: "#1A1A1A",
    muted: "#595959",
    whatsapp: "#25D366",
  },

  // Authentic Local Photography (placed in /photos, WebP < 200 KB)
  heroImage: "photos/hero-store.webp",
  deliveryImage: "photos/delivery-service.webp",

  // Store Categories (matches product `category` column in Google Sheet)
  categories: [
    {
      id: "Rice & Grains",
      name_en: "Rice & Grains",
      name_te: "బియ్యం & ధాన్యాలు",
      sub_en: "Everyday staples",
      sub_te: "రోజువారీ బియ్యం",
      image: "photos/cat-rice.webp",
    },
    {
      id: "Dal & Pulses",
      name_en: "Dal & Pulses",
      name_te: "పప్పులు",
      sub_en: "Protein rich",
      sub_te: "నాణ్యమైన పప్పు దినుసులు",
      image: "photos/cat-dal.webp",
    },
    {
      id: "Cooking Oil & Ghee",
      name_en: "Cooking Oil & Ghee",
      name_te: "వంట నూనె & నెయ్యి",
      sub_en: "Pure & fresh",
      sub_te: "స్వచ్ఛమైన నూనెలు",
      image: "photos/cat-oil.webp",
    },
    {
      id: "Spices & Masala",
      name_en: "Spices & Masala",
      name_te: "మసాలాలు & కారం",
      sub_en: "Aromatic blends",
      sub_te: "సుగంధ ద్రవ్యాలు",
      image: "photos/cat-spices.webp",
    },
    {
      id: "Atta, Flour & Sugar",
      name_en: "Atta, Flour & Sugar",
      name_te: "పిండి, చక్కెర & ఉప్పు",
      sub_en: "Freshly milled",
      sub_te: "గోధుమ పిండి & చక్కెర",
      image: "photos/cat-atta.webp",
    },
    {
      id: "Tea, Coffee & Dairy",
      name_en: "Tea, Coffee & Dairy",
      name_te: "టీ, కాఫీ & పాలు",
      sub_en: "Morning fresh",
      sub_te: "ఉదయం పానీయాలు",
      image: "photos/cat-dairy.webp",
    },
    {
      id: "Snacks & Biscuits",
      name_en: "Snacks & Biscuits",
      name_te: "స్నాక్స్ & బిస్కెట్లు",
      sub_en: "Tea-time treats",
      sub_te: "చిరుతిళ్లు",
      image: "photos/cat-snacks.webp",
    },
    {
      id: "Household & Care",
      name_en: "Household & Care",
      name_te: "ఇంటి శుభ్రత & సబ్బులు",
      sub_en: "Clean & daily care",
      sub_te: "డిటర్జెంట్లు & వ్యక్తిగత సంరక్షణ",
      image: "photos/cat-household.webp",
    },
  ],

  // Optional Stats Row (Honesty Rule: stays hidden unless showStats is true and stats[] has real entries)
  showStats: false,
  stats: [
    // Example when you have real verified numbers:
    // { value: "500+", label_en: "Products in Stock", label_te: "అందుబాటులో ఉన్న వస్తువులు" },
  ],

  // Optional Testimonials Carousel (Honesty Rule: stays hidden unless showTestimonials is true and testimonials[] has real entries)
  showTestimonials: false,
  testimonials: [
    // Example when you have real customer reviews:
    // {
    //   name: "Suresh Kumar",
    //   role_en: "Local Restaurant Owner",
    //   role_te: "స్థానిక హోటల్ యజమాని",
    //   quote_en: "Reliable delivery and honest wholesale rates.",
    //   quote_te: "సమయానికి డెలివరీ మరియు సరసమైన హోల్‌సేల్ ధరలు.",
    //   rating: 5,
    // },
  ],

  // Set to false when going live with your real store details & Sheet URL
  demoMode: true,

  // SEO Site URL (used for canonical & Open Graph metadata)
  siteUrl: "",
};
