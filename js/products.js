/* =========================================================
   Catalogue — edit this list to change what shows on the
   Uniforms and Custom Tailoring pages.

   collection: "uniforms" or "custom"
   category:   the filter button it appears under
   image:      file name inside /images/products/ (add your photo
               with that exact name and it appears automatically)
   price:      number in pesos, shown as "From ₱…". Use 0 to show
               "Request a quote" instead.
   unit:       optional, e.g. "set" or "pc" → "From ₱850 / set"

   Product page extras (all optional):
   gallery:    more photos, e.g. ["school-polo-blouse-2.jpg", "school-polo-blouse-3.jpg"]
               If left out, the page looks for <image>-2.jpg … -5.jpg automatically.
   sizes:      ready-made sizes you have available, e.g. ["S","M","L"].
               Leave out to use the defaults below. Use [] for custom-made only.
   soldOut:    ready-made sizes currently out of stock, e.g. ["XL","2XL"]
   custom:     false if this item is ready-made only (default: custom-made also offered)
   measure:    which measurements to ask for when a customer sends their own:
               "top", "bottom", "full" (top + bottom), "dress", or "none"
   details:    { Fabric: "...", Design: "...", Care: "..." } — overrides
               the defaults below line by line
   ========================================================= */
const PRODUCTS = [
  // ----- UNIFORMS: SCHOOL -----
  { id: "s1", measure: "top", collection: "uniforms", category: "School", name: "Polo & Blouse School Uniform",   price: 0, image: "school-polo-blouse.jpg",   featured: 1,  date: "2026-10-01", note: "Embroidered school logo" },
  { id: "s2", measure: "bottom", collection: "uniforms", category: "School", name: "Skirts, Pants & Shorts",          price: 0, image: "school-bottoms.jpg",       featured: 6,  date: "2026-09-12", note: "Pleated or straight cut" },
  { id: "s3", measure: "full", collection: "uniforms", category: "School", name: "PE Shirts & Jogging Pants",       price: 0, image: "school-pe.jpg",            featured: 11, date: "2026-08-20", note: "Printed or embroidered" },
  { id: "s4", measure: "top", collection: "uniforms", category: "School", name: "Faculty & Staff Uniforms",        price: 0, image: "school-faculty.jpg",       featured: 14, date: "2026-07-02", note: "Blazers, vests, polos" },

  // ----- UNIFORMS: MEDICAL -----
  { id: "h1", measure: "full", collection: "uniforms", category: "Medical", name: "Scrub Suits",                    price: 0, image: "medical-scrubs.jpg",       featured: 2,  date: "2026-10-12", note: "Hospital colour coding" },
  { id: "h2", measure: "top", collection: "uniforms", category: "Medical", name: "Doctor's Lab Coats",             price: 0, image: "medical-labcoat.jpg",      featured: 7,  date: "2026-09-18", note: "Name & department embroidery" },
  { id: "h3", measure: "full", collection: "uniforms", category: "Medical", name: "Nurse Uniforms",                 price: 0, image: "medical-nurse.jpg",        featured: 12, date: "2026-08-05", note: "Dress or tunic & pants" },

  // ----- UNIFORMS: CORPORATE -----
  { id: "c1", measure: "top", collection: "uniforms", category: "Corporate", name: "Office Blazers & Vests",       price: 0, image: "corporate-blazer.jpg",     featured: 3,  date: "2026-10-20", note: "Men's & women's cuts" },
  { id: "c2", measure: "top", collection: "uniforms", category: "Corporate", name: "Corporate Polo & Blouses",     price: 0, image: "corporate-polo.jpg",       featured: 8,  date: "2026-09-25", note: "Company logo embroidery" },
  { id: "c3", measure: "full", collection: "uniforms", category: "Corporate", name: "Bank & Front-Desk Sets",       price: 0, image: "corporate-frontdesk.jpg",  featured: 13, date: "2026-06-14", note: "Coordinated full sets" },

  // ----- UNIFORMS: HOSPITALITY -----
  { id: "r1", measure: "top", collection: "uniforms", category: "Hospitality", name: "Chef Coats & Aprons",        price: 0, image: "hospitality-chef.jpg",     featured: 4,  date: "2026-11-02", note: "Heat-resistant fabrics" },
  { id: "r2", measure: "full", collection: "uniforms", category: "Hospitality", name: "Hotel & Restaurant Staff",   price: 0, image: "hospitality-staff.jpg",    featured: 9,  date: "2026-08-28", note: "Waitstaff, housekeeping, front office" },

  // ----- UNIFORMS: INDUSTRIAL / SECURITY -----
  { id: "i1", measure: "full", collection: "uniforms", category: "Industrial", name: "Work Shirts & Coveralls",     price: 0, image: "industrial-coverall.jpg",  featured: 5,  date: "2026-10-30", note: "Reflective tape options" },
  { id: "i2", measure: "full", collection: "uniforms", category: "Industrial", name: "Security Guard Uniforms",     price: 0, image: "industrial-security.jpg",  featured: 10, date: "2026-07-19", note: "Patches & badges sewn on" },

  // ----- MEN & WOMEN (sold in sizes) -----
  { id: "b1", measure: "top", collection: "custom", category: "Barong",      name: "Piña Barong Tagalog",             price: 14500, image: "custom-barong-pina.jpg",   featured: 1, date: "2026-09-12", soldOut: ["2XL"] },
  { id: "b2", measure: "top", collection: "custom", category: "Barong",      name: "Jusi Barong, Hand-Embroidered",   price: 9800,  image: "custom-barong-jusi.jpg",   featured: 2, date: "2026-08-20" },
  { id: "b3", measure: "top", collection: "custom", category: "Barong",      name: "Linen Polo Barong",               price: 4200,  image: "custom-polo-barong.jpg",   featured: 4, date: "2026-11-02" },
  { id: "f1", measure: "top", collection: "custom", category: "Filipiniana", name: "Modern Filipiniana Top",          price: 6800,  image: "custom-filipiniana.jpg",   featured: 3, date: "2026-10-05" },
  { id: "f2", measure: "dress", collection: "custom", category: "Filipiniana", name: "Butterfly-Sleeve Terno Dress",    price: 16500, image: "custom-terno.jpg",         featured: 6, date: "2026-08-11" },
  { id: "t1", measure: "full", collection: "custom", category: "Suits",       name: "Classic Suit",                    price: 18500, image: "custom-suit.jpg",          featured: 5, date: "2026-10-01" },
  { id: "t2", measure: "full", collection: "custom", category: "Suits",       name: "Wedding Entourage Sets",          price: 0,     image: "custom-entourage.jpg",     featured: 7, date: "2026-05-10" },
];

const peso = n => "₱" + n.toLocaleString("en-PH");

/* ---------- Defaults for product pages ----------
   TODO: adjust to match your actual fabrics and sizing. */
const SIZE_DEFAULTS = {
  uniforms: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
  custom: ["S", "M", "L", "XL", "2XL"],
};

const DETAIL_DEFAULTS = {
  uniforms: {
    Fabric: "Choice of uniform-grade fabrics — we'll recommend one for your use and budget.",
    Customization: "Your colours, logo embroidery or printing, name tags and patches.",
    Sizes: "Ready-made in XS–3XL, or custom-made to each person's measurements. On-site measuring available.",
    "Lead time": "Depends on quantity — tell us your deadline when you request a quote.",
  },
  custom: {
    Fabric: "Quality fabrics chosen for comfort and a clean finish.",
    Sizes: "S, M, L, XL and 2XL. Not sure of your size? Visit our Kalibo shop to try one on.",
    Care: "Dry clean or gentle hand wash. Do not bleach. Iron on low to medium heat.",
  },
};

/* ---------- Size charts (Men & Women) ----------
   Measurements in inches for each size: [value per column].
   TODO: replace these sample numbers with your actual measurements.
   A product can also have its own chart: sizeChart: { cols: [...], rows: { S: [...], ... } } */
const SIZE_CHARTS = {
  barong: {
    cols: ["Chest", "Shoulder", "Length", "Sleeve"],
    rows: { S: [38, 17, 28, 24], M: [40, 17.5, 29, 24.5], L: [42, 18, 30, 25], XL: [44, 18.5, 31, 25.5], "2XL": [46, 19, 32, 26] },
  },
  poloBarong: {
    cols: ["Chest", "Shoulder", "Length", "Sleeve"],
    rows: { S: [38, 17, 27, 8], M: [40, 17.5, 28, 8.5], L: [42, 18, 29, 9], XL: [44, 18.5, 30, 9], "2XL": [46, 19, 31, 9.5] },
  },
  filipinianaTop: {
    cols: ["Bust", "Waist", "Shoulder", "Length"],
    rows: { S: [33, 27, 14, 20], M: [35, 29, 14.5, 21], L: [37, 31, 15, 22], XL: [39, 33, 15.5, 23], "2XL": [41, 35, 16, 24] },
  },
  dress: {
    cols: ["Bust", "Waist", "Hip", "Length"],
    rows: { S: [33, 27, 36, 58], M: [35, 29, 38, 59], L: [37, 31, 40, 60], XL: [39, 33, 42, 60], "2XL": [41, 35, 44, 61] },
  },
  suit: {
    cols: ["Chest", "Waist", "Jacket length", "Pants length"],
    rows: { S: [38, 30, 29, 40], M: [40, 32, 30, 41], L: [42, 34, 30.5, 41.5], XL: [44, 36, 31, 42], "2XL": [46, 38, 31.5, 42.5] },
  },
};
function sizeChartFor(p) {
  if (p.sizeChart && p.sizeChart.cols) return p.sizeChart;
  if (p.collection !== "custom") return null;
  if (p.category === "Suits") return SIZE_CHARTS.suit;
  if (p.measure === "dress") return SIZE_CHARTS.dress;
  if (p.category === "Filipiniana") return SIZE_CHARTS.filipinianaTop;
  if (p.category === "Barong") return /polo/i.test(p.name) ? SIZE_CHARTS.poloBarong : SIZE_CHARTS.barong;
  return null;
}

const CATEGORY_DETAILS = {
  Medical: { Fabric: "Easy-care, breathable fabrics that hold up to frequent washing." },
  Hospitality: { Fabric: "Durable, stain-resistant fabrics suited to kitchens and service areas." },
  Industrial: { Fabric: "Heavy-duty fabrics; reflective tape and reinforced stitching on request." },
  Barong: { Fabric: "Piña, jusi, or linen — sheer barong are worn over a camisa de chino." },
};

/* ---------- Measurements ----------
   Shown on product pages ("Send your measurements") and in the
   How to Measure guide on the contact page. */
const MEASUREMENTS = {
  height:    ["Height",               "Stand straight against a wall, without shoes."],
  neck:      ["Neck",                 "Around the base of the neck, with one finger inside the tape."],
  shoulder:  ["Shoulder width",       "Across the back, from the tip of one shoulder bone to the other."],
  chest:     ["Chest / Bust",         "Around the fullest part of the chest, under the arms, tape level."],
  waist:     ["Waist",                "Around the natural waist, just above the navel."],
  hip:       ["Hip",                  "Around the fullest part of the hips and seat, feet together."],
  sleeve:    ["Sleeve length",        "From the shoulder tip down to the wrist bone (or where you want it to end)."],
  arm:       ["Upper arm",            "Around the fullest part of the upper arm, arm relaxed."],
  topLength: ["Top length",           "From the base of the neck at the back down to where the hem should fall."],
  thigh:     ["Thigh",                "Around the fullest part of the thigh."],
  inseam:    ["Inseam",               "From the crotch down the inside of the leg to the ankle."],
  length:    ["Pants / skirt length", "From the waist down the side of the leg to where the hem should fall."],
  dressLength: ["Dress length",       "From the top of the shoulder near the neck down to where the hem should fall."],
};

const MEASURE_SETS = {
  top:    ["neck", "shoulder", "chest", "waist", "hip", "sleeve", "arm", "topLength"],
  bottom: ["waist", "hip", "thigh", "inseam", "length"],
  full:   ["height", "neck", "shoulder", "chest", "waist", "hip", "sleeve", "arm", "topLength", "thigh", "inseam", "length"],
  dress:  ["height", "shoulder", "chest", "waist", "hip", "sleeve", "arm", "dressLength"],
  none:   [],
};
