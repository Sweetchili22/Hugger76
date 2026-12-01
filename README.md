# Hugger Tailoring '76 — Website

Static website (HTML/CSS/JS). No build step — open `index.html` in a browser.

## Pages
- `index.html` — home: hero slideshow, Shop Men / Shop Women / Archive Sale tiles, story, services, process
- `men.html`, `women.html`, `sale.html` — collections with sort + category filter
- `about.html` — story, timeline, values
- `contact.html` — shop details, booking form, FAQs

## Adding your photos
Drop photos into `images/` using these exact names; until then a neutral placeholder shows.

| Folder | Files |
|---|---|
| `images/hero/` | `hero-1a.jpg`, `hero-1b.jpg`, `hero-2a.jpg`, `hero-2b.jpg`, `hero-3.jpg` (wide), `hero-4a.jpg`, `hero-4b.jpg`, `hero-5.jpg` (wide) |
| `images/tiles/` | `tile-men.jpg`, `tile-women.jpg`, `tile-sale.jpg` |
| `images/about/` | `workshop.jpg`, `about-main.jpg` |
| `images/products/` | names listed in `js/products.js` (e.g. `men-suit-classic.jpg`) |

Portrait photos (4:5) work best for products; landscape or portrait both work for hero slides.

## Things to edit
- **Products & prices:** `js/products.js` (add `sale: 1700` to put an item on the Sale page)
- **Address, phone, email, hours:** `contact.html` (marked `TODO`)
- **Booking email:** `data-email` on the form in `contact.html`
- **Instagram / Facebook links:** top of `js/main.js`
- **History timeline:** `about.html`
- **Header / footer:** `js/main.js` (shared by every page)

## Going live
Upload the whole folder to any static host (Netlify, GitHub Pages, Vercel, Hostinger, cPanel).
