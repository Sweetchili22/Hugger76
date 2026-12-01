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
   ========================================================= */
const PRODUCTS = [
  // ----- UNIFORMS: SCHOOL -----
  { id: "s1", collection: "uniforms", category: "School", name: "Polo & Blouse School Uniform",   price: 0, image: "school-polo-blouse.jpg",   featured: 1,  date: "2026-10-01", note: "Embroidered school logo" },
  { id: "s2", collection: "uniforms", category: "School", name: "Skirts, Pants & Shorts",          price: 0, image: "school-bottoms.jpg",       featured: 6,  date: "2026-09-12", note: "Pleated or straight cut" },
  { id: "s3", collection: "uniforms", category: "School", name: "PE Shirts & Jogging Pants",       price: 0, image: "school-pe.jpg",            featured: 11, date: "2026-08-20", note: "Printed or embroidered" },
  { id: "s4", collection: "uniforms", category: "School", name: "Faculty & Staff Uniforms",        price: 0, image: "school-faculty.jpg",       featured: 14, date: "2026-07-02", note: "Blazers, vests, polos" },

  // ----- UNIFORMS: MEDICAL -----
  { id: "h1", collection: "uniforms", category: "Medical", name: "Scrub Suits",                    price: 0, image: "medical-scrubs.jpg",       featured: 2,  date: "2026-10-12", note: "Hospital colour coding" },
  { id: "h2", collection: "uniforms", category: "Medical", name: "Doctor's Lab Coats",             price: 0, image: "medical-labcoat.jpg",      featured: 7,  date: "2026-09-18", note: "Name & department embroidery" },
  { id: "h3", collection: "uniforms", category: "Medical", name: "Nurse Uniforms",                 price: 0, image: "medical-nurse.jpg",        featured: 12, date: "2026-08-05", note: "Dress or tunic & pants" },

  // ----- UNIFORMS: CORPORATE -----
  { id: "c1", collection: "uniforms", category: "Corporate", name: "Office Blazers & Vests",       price: 0, image: "corporate-blazer.jpg",     featured: 3,  date: "2026-10-20", note: "Men's & women's cuts" },
  { id: "c2", collection: "uniforms", category: "Corporate", name: "Corporate Polo & Blouses",     price: 0, image: "corporate-polo.jpg",       featured: 8,  date: "2026-09-25", note: "Company logo embroidery" },
  { id: "c3", collection: "uniforms", category: "Corporate", name: "Bank & Front-Desk Sets",       price: 0, image: "corporate-frontdesk.jpg",  featured: 13, date: "2026-06-14", note: "Coordinated full sets" },

  // ----- UNIFORMS: HOSPITALITY -----
  { id: "r1", collection: "uniforms", category: "Hospitality", name: "Chef Coats & Aprons",        price: 0, image: "hospitality-chef.jpg",     featured: 4,  date: "2026-11-02", note: "Heat-resistant fabrics" },
  { id: "r2", collection: "uniforms", category: "Hospitality", name: "Hotel & Restaurant Staff",   price: 0, image: "hospitality-staff.jpg",    featured: 9,  date: "2026-08-28", note: "Waitstaff, housekeeping, front office" },

  // ----- UNIFORMS: INDUSTRIAL / SECURITY -----
  { id: "i1", collection: "uniforms", category: "Industrial", name: "Work Shirts & Coveralls",     price: 0, image: "industrial-coverall.jpg",  featured: 5,  date: "2026-10-30", note: "Reflective tape options" },
  { id: "i2", collection: "uniforms", category: "Industrial", name: "Security Guard Uniforms",     price: 0, image: "industrial-security.jpg",  featured: 10, date: "2026-07-19", note: "Patches & badges sewn on" },

  // ----- CUSTOM TAILORING -----
  { id: "b1", collection: "custom", category: "Barong",      name: "Piña Barong Tagalog",             price: 14500, image: "custom-barong-pina.jpg",   featured: 1, date: "2026-09-12" },
  { id: "b2", collection: "custom", category: "Barong",      name: "Jusi Barong, Hand-Embroidered",   price: 9800,  image: "custom-barong-jusi.jpg",   featured: 2, date: "2026-08-20" },
  { id: "b3", collection: "custom", category: "Barong",      name: "Linen Polo Barong",               price: 4200,  image: "custom-polo-barong.jpg",   featured: 4, date: "2026-11-02" },
  { id: "f1", collection: "custom", category: "Filipiniana", name: "Modern Filipiniana Top",          price: 6800,  image: "custom-filipiniana.jpg",   featured: 3, date: "2026-10-05" },
  { id: "f2", collection: "custom", category: "Filipiniana", name: "Butterfly-Sleeve Terno Dress",    price: 16500, image: "custom-terno.jpg",         featured: 6, date: "2026-08-11" },
  { id: "t1", collection: "custom", category: "Suits",       name: "Made-to-Measure Suit",            price: 18500, image: "custom-suit.jpg",          featured: 5, date: "2026-10-01" },
  { id: "t2", collection: "custom", category: "Suits",       name: "Wedding Entourage Sets",          price: 0,     image: "custom-entourage.jpg",     featured: 7, date: "2026-05-10" },
  { id: "t3", collection: "custom", category: "Alterations", name: "Alterations & Repairs",           price: 0,     image: "custom-alterations.jpg",   featured: 8, date: "2026-04-01" },
];

const peso = n => "₱" + n.toLocaleString("en-PH");
