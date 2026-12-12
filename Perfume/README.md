# Darat Al Misk | دارة المسك

A bilingual (English and Arabic) perfume store, built as a front-end portfolio project with plain HTML, CSS and JavaScript. No frameworks, no build step and no backend.

> Darat Al Misk is a fictional brand. Products, prices, offers and stores are not real, and nothing can be bought.

## Features

- **Full store flow:** home page, shop with filters and sorting, product pages with sizes, cart, wishlist, demo checkout and order confirmation.
- **English and Arabic** with a full right-to-left layout, switched without reloading.
- **Search** by name or notes, by **barcode** (camera or typed number) and by **voice** in browsers that support it.
- **Find a store** with a Google map that only loads after the visitor clicks.
- **My device** page instead of a fake sign-in: it shows what the site saved in the browser and lets the visitor clear it.
- Information pages: about, contact, FAQ, shipping and returns, privacy and terms, plus a 404 page.

## Security and privacy choices

- A strict **Content Security Policy** on every page: scripts only from this site, no inline scripts or styles. The store page alone allows frames from `https://www.google.com` for the map.
- Page content is written with `textContent` and `createElement`, never `innerHTML`.
- Everything read from the address bar or from browser storage is checked against a whitelist before it is used. Prices always come from the product list, never from storage.
- **No accounts and no fake login.** The cart and wishlist live in `localStorage`, the last demo order in `sessionStorage`.
- Checkout, contact and newsletter forms send and store nothing. Their fields have no `name`, so personal details can never end up in a URL. The checkout never asks for card numbers.
- No API keys, cookies, analytics or ads.

## Accessibility

Skip link, keyboard-friendly menus and dialogs, native `<dialog>` and `<details>`, visible focus styles, screen reader labels, live status messages, and reduced motion support.

## Run it locally

Open the folder in VS Code and use the **Live Server** extension, or run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. Camera barcode search needs `localhost` or `https`.

## Publish on GitHub Pages

1. Create a new repository and upload all the files in this folder.
2. In the repository, go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Project structure

```
index.html, shop.html, product.html, wishlist.html, checkout.html, order.html,
account.html, about.html, contact.html, faq.html, shipping.html, privacy.html,
terms.html, stores.html, 404.html
css/style.css
js/i18n.js        translations and language switching
js/products.js    product data and the product card
js/cart.js        cart panel and saved cart
js/main.js        menu, hero slider, back to top, demo forms
js/search.js      barcode and voice search
js/wishlist.js    hearts and the wishlist page
js/shop.js, product.js, checkout.js, order.js, stores.js, account.js   page scripts
assets/images/
```

## Credits

Fonts: Cormorant Garamond, Amiri and Tajawal from Google Fonts. Photos are used for demonstration only and belong to their owners.

Built by Omar Sharif.

## Licence

Code released under the [MIT Licence](LICENSE).
