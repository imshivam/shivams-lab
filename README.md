# Shivam's Lab

Everything I've made with Claude, in one place: apps, websites and artifacts.

Live: https://imshivam.github.io/shivams-lab/

## Add a project

1. Open `data.js` and copy an entry.
2. Change the details. `kind` is `app`, `web` or `artifact`. `updated` (YYYY-MM-DD) controls what shows under Latest.
3. Pick an icon from `icons.js`, or draw a new one there on the 100 × 100 grid.
4. Optional: add a screenshot to `assets/shots/` and set `shot`. Only use pictures without personal data, because this page is public.

The design follows Apple's Human Interface Guidelines (see `REVIEW.md`) and research into Apple's most magical motion design (see `MAGIC.md`).

When you change the site, add an entry to `changelog.js`. It feeds the Version History page (`changelog.html`).

## Wish list

`wishlist/` is a separate page: things I'd love as gifts, at https://imshivam.github.io/shivams-lab/wishlist/

- Wishes and shops live in `wishlist/wishes.js`. Each wish has a stable `id`; don't rename one after the page is shared.
- The site is published by `.github/workflows/pages.yml` (Settings → Pages → Source: GitHub Actions). If a deployment ever gets stuck, re-run "Publish site" from the Actions tab.
- Photos, link checks and prices are kept up to date by `wishlist/tools/fetch_images.py`, which GitHub Actions runs on the 1st of every month and whenever `wishes.js` changes (`.github/workflows/wishlist-photos.yml`). Each run's summary lists dead links, price changes and photos it couldn't get.
- If a shop blocks automated visits, set `photoFrom` on the wish to another shop's page for the same product. If a page's photo is wrong, set `image` to the right photo's address.
- The page has its own copy of the Lab's design system (`wishlist/base.css`), so changes to the Lab's `styles.css` can't break it.
- Its look follows the Opal app (dark only, green aurora, glass cards, mint accents, an iridescent stone): the theme lives in `wishlist/wishlist.css`.

## Subtitled films

`design-scout/` is a separate page: design and art events in London, big conferences and communities, at https://imshivam.github.io/shivams-lab/design-scout/

- A scheduled Claude task checks for new events every morning and pushes `design-scout/data.json` to a `claude/design-scout-<date>` branch. `.github/workflows/design-scout.yml` checks the file, fetches the pictures and commits both to main.
- `design-scout/tools/FORMAT.md` explains the file, and `design-scout/tools/check.py` checks it.

`subtitled/` is a separate page: subtitled film shows at London-area cinemas that fit weekday evenings and weekends, with travel times, at https://imshivam.github.io/shivams-lab/subtitled/

- `subtitled/scrape.py` reads yourlocalcinema.com and writes `subtitled/listings.json`. GitHub Actions runs it every morning (`.github/workflows/subtitled-listings.yml`). If the site can't be read, the run fails and the old listings stay.
- `subtitled/venues.json` holds each cinema's location. When a new cinema appears in the listings, add it there (OpenStreetMap has most of them), or the page leaves its shows out.
- Home and work postcodes are saved in the browser on each device, never in this repository. Travel times are worked out in the browser (TfL Journey Planner, OpenStreetMap walking routes).
- Design notes: `subtitled/DESIGN.md`. Changes: `subtitled/CHANGELOG.md`.
