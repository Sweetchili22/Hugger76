# Hugger Tailoring '76 — Website

Uniform supplier (schools, hospitals, corporate, hospitality, industrial) and custom tailoring (barong, Filipiniana, suits, alterations).
Static site (HTML/CSS/JS). No build step — open `index.html` in a browser.

## Pages
- `index.html` — home: hero slideshow, sector tiles, why Hugger, bulk-order process, custom tailoring, client logos
- `uniforms.html` — uniform catalogue, filter by sector (links like `uniforms.html#Medical` open a filter)
- `custom.html` — custom tailoring catalogue
- `about.html` — story, timeline, values
- `contact.html` — shop details, quote / fitting request form, FAQs

## Adding your photos
Drop photos into `images/` using these exact names; until then a neutral placeholder shows.

| Folder | Files |
|---|---|
| `images/hero/` | `hero-1a.jpg`, `hero-1b.jpg`, `hero-2.jpg` (wide), `hero-3a.jpg`, `hero-3b.jpg`, `hero-4a.jpg`, `hero-4b.jpg`, `hero-5.jpg` (wide) |
| `images/tiles/` | `tile-school.jpg`, `tile-medical.jpg`, `tile-corporate.jpg`, `tile-hospitality.jpg`, `tile-industrial.jpg`, `tile-custom.jpg` |
| `images/about/` | `workshop.jpg`, `custom.jpg`, `about-main.jpg` |
| `images/clients/` | `client-1.png` … `client-6.png` (client logos, transparent PNG ideal) |
| `images/products/` | names listed in `js/products.js` (e.g. `school-polo-blouse.jpg`) |

## Things to edit
- **Products / prices:** `js/products.js` (`price: 0` shows "Request a quote")
- **Address, phone, email, hours:** `contact.html` (marked `TODO`)
- **Form email:** `data-email` on the form in `contact.html`
- **Instagram / Facebook links:** top of `js/main.js`
- **Timeline years:** `about.html` (`[Year]` placeholders)
- **Header / footer:** `js/main.js` (shared by every page)

## Going live
GitHub Pages: repo → Settings → Pages → branch `main`, folder `/ (root)`.
