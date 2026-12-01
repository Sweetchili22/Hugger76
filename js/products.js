/* =========================================================
   Product catalogue — edit this list to change what shows on
   the Men / Women / Sale pages.

   image:   file name inside /images/products/ (add your photo
            with that exact name and it appears automatically)
   price:   number in pesos (shown as ₱). Use 0 for "Price on request".
   sale:    optional sale price
   ========================================================= */
const PRODUCTS = [
  // ----- MEN -----
  { id: "m1", name: "Classic Two-Piece Suit",      type: "Suits",    gender: "men",   price: 18500, image: "men-suit-classic.jpg",   featured: 1, date: "2026-10-01" },
  { id: "m2", name: "Piña Barong Tagalog",          type: "Barong",   gender: "men",   price: 14500, image: "men-barong-pina.jpg",    featured: 2, date: "2026-09-12" },
  { id: "m3", name: "Jusi Barong, Hand-Embroidered", type: "Barong",  gender: "men",   price: 9800,  image: "men-barong-jusi.jpg",    featured: 3, date: "2026-08-20" },
  { id: "m4", name: "Linen Polo Barong",            type: "Barong",   gender: "men",   price: 4200,  image: "men-polo-barong.jpg",    featured: 4, date: "2026-11-02" },
  { id: "m5", name: "Single-Breasted Blazer",       type: "Suits",    gender: "men",   price: 11500, image: "men-blazer.jpg",         featured: 5, date: "2026-07-15" },
  { id: "m6", name: "Tailored Dress Shirt",         type: "Shirts",   gender: "men",   price: 2400,  image: "men-dress-shirt.jpg",    featured: 6, date: "2026-10-22" },
  { id: "m7", name: "Pleated Wool Trousers",        type: "Trousers", gender: "men",   price: 3600,  image: "men-trousers.jpg",       featured: 7, date: "2026-06-30" },
  { id: "m8", name: "Linen Camp-Collar Shirt",      type: "Shirts",   gender: "men",   price: 2200,  image: "men-camp-shirt.jpg",     featured: 8, date: "2026-11-18", sale: 1700 },
  { id: "m9", name: "Three-Piece Wedding Suit",     type: "Suits",    gender: "men",   price: 24000, image: "men-wedding-suit.jpg",   featured: 9, date: "2026-05-10" },

  // ----- WOMEN -----
  { id: "w1", name: "Modern Filipiniana Top",       type: "Filipiniana", gender: "women", price: 6800,  image: "women-filipiniana-top.jpg", featured: 1, date: "2026-10-05" },
  { id: "w2", name: "Tailored Blazer",              type: "Suits",       gender: "women", price: 9500,  image: "women-blazer.jpg",          featured: 2, date: "2026-09-01" },
  { id: "w3", name: "Butterfly-Sleeve Terno Dress",  type: "Filipiniana", gender: "women", price: 16500, image: "women-terno.jpg",          featured: 3, date: "2026-08-11" },
  { id: "w4", name: "Linen Button-Down Blouse",     type: "Shirts",      gender: "women", price: 2600,  image: "women-blouse.jpg",          featured: 4, date: "2026-11-09" },
  { id: "w5", name: "High-Waist Wide-Leg Trousers", type: "Trousers",    gender: "women", price: 3400,  image: "women-trousers.jpg",        featured: 5, date: "2026-07-21", sale: 2600 },
  { id: "w6", name: "Two-Piece Pantsuit",           type: "Suits",       gender: "women", price: 15500, image: "women-pantsuit.jpg",        featured: 6, date: "2026-10-28" },
];

const peso = n => "₱" + n.toLocaleString("en-PH");
