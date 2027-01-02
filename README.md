# Bilingual Landing Page Template

A one-page website for a small business in English and Arabic, with proper right-to-left layout. Fill in one file, `site.json`, with your name, services and prices, opening hours, WhatsApp number and map link, and host it free on GitHub Pages.

**Live demo:** https://itsmefaijas.github.io/bilingual-landing-template/ (a sample page for a made-up laundry)

## Features

- English and Arabic with a one-tap switch; the visitor's choice is remembered
- Services and prices with the right decimals for each currency (3 for RO, KWD, BHD); the Omani rial shows as RO
- Opening hours with an "Open now / Closed now" badge worked out in the business's own time zone (late-night hours past midnight work too)
- The week starts on Saturday for Gulf currencies, and today is highlighted
- WhatsApp, call and directions buttons
- Visitors can pick services with + and − and send a ready order on WhatsApp with the total
- Service groups with tabs, a search box, notes, "from" prices and a "Popular" mark
- Optional sections: an offer banner with an end date, "why choose us" features, a photo gallery and questions and answers (also given to search engines as FAQ data)
- Holiday closures: list dates when you are closed and the badge says so, and points to the next opening time
- Share button, your own accent colour, and an editor at `#edit` that updates the page as you type and downloads your new `site.json`
- Search engines get schema.org `LocalBusiness` data automatically
- Safe: all text is inserted as text, links are checked, and mistakes in `site.json` are explained on the page

## Make it yours

1. Fork this repository.
2. Edit `site.json`: `name`, `tagline`, `about` and `address` take `{ "en": "…", "ar": "…" }`; `hours` uses `"08:00-22:00"` per day (`sun` … `sat`), `"closed"` or two ranges like `"08:00-12:00,16:00-22:00"`.
   Optional: `services[].category`, `note`, `popular`, `from`; `features`, `faq`, `gallery` (https photos), `offer` with `until`, `closures` like `[{ "date": "2027-03-20", "note": { "en": "Eid" } }]` and `accent`.
3. In Settings → Pages, deploy from `main`.

## Run locally

Serve the folder (for example `npx serve`) so `site.json` can load. Tests: `node --test`.

## License

MIT © Faijas · AutoTechServe
