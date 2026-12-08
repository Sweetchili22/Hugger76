# Hugger Tailoring '76 — Website

Uniform supplier (schools, hospitals, corporate, hospitality, industrial) and custom tailoring (barong, Filipiniana, suits).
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
| `images/about/` | `about-main.jpg` (family & sewers, wide 16:10) |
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

## Connected to the management system
Orders (checkout) and quote requests (contact form) are saved straight into the
Hugger management system's Supabase database (`web_orders`), and products are read
live from `web_products` — edit them in the management system → **Website** page.
If the database can't be reached, the site falls back to `js/products.js` and to email.
Connection settings: `DB` near the top of `js/main.js` (public publishable key only).

## Customer accounts (Clerk)

Customers can create an account and sign in (header person icon → `account.html`).
Signed-in customers get their name/email filled in at checkout and see the orders placed on that device.

- Put the Clerk **publishable** key (`pk_...`) in `js/clerk-config.js`. Never put the secret key (`sk_...`) in this website.
- Leave the key empty to hide accounts; shopping still works.
- Clerk does not run from `file://`. Test locally with a web server, e.g. `npx serve .`, then open http://localhost:3000.
