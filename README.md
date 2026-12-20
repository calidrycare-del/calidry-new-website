# Calidry · Kochi

The static website contains 64 pages, including the 34-article blog, pickup directory, service descriptions, shoe laundry guide and pricing estimator. The production domain is https://www.calidry.care. See KOCHI-SEO.md for the search and local business plan.

## Home and booking

The first visit shows a warm white shirt on burgundy. Subsequent visits cycle through the rain, the olive linen scene and Sunday Breeze. Reloads and internal links keep the current scene within a 30-minute session. The direct link /?welcome=sunday-breeze opens the folded shirts. If browser storage is unavailable, the standard entrance uses burgundy.

Only the selected portrait or landscape artwork loads. The silent eight-second film stops off screen. Visitors who prefer reduced motion, use a supported data-saver setting or have autoplay blocked can use the page with a still image. The original Calidry logo accompanies Kochi Round, adapted from DM Sans to approximate the lettering on the printed card. Font credits and licence are in static/media.

The price calculator estimates standard charges. Booking carries the selected items, quantities, prices and estimated total into the request. Long lists are shortened and flagged for review. Changing service clears an unrelated quote. Today and Tomorrow use Kochi time. The form asks for service, locality and pickup date. The minimum date is today in Kochi. A service selected on another page or a group of services from the price estimator can fill the first field. Customers tap Continue to WhatsApp, review their message and tap Send. The team arranges the exact time and address in the chat. The team confirms pickup and the final price. There is no checkout, payment processing or automatic sending. WhatsApp drafts include a short reference. Staff can log it after a customer confirms. See [WHATSAPP.md](WHATSAPP.md) for the optional private matching service and import steps. Measurement is off by default.

## Build and test

Use Node 22 or 24 at the extracted project root. There are no external dependencies. The build recreates dist from static and src. Keep manual changes in the source files.

- Run `CALIDRY_PRODUCTION=0 npm run build` for a private test version.
- Run `CALIDRY_PRODUCTION=1 npm run build` for an indexable export. Outside Vercel a plain build defaults to production.
- On Vercel, set the framework to Other. The build command is `npm run build` and the output directory is `dist`. Keep Vercel system environment variables available. Only VERCEL_ENV=production creates an indexable Vercel build.
- Serve dist from the web root. Opening a file directly will break absolute asset paths. Use HTTPS for the deployed website.
- The build tests site links, prices, request text, the visit sequence, structured data, canonical URLs and redirects. Only canonical pages appear in the sitemap. Vercel handles permanent redirects and static fallback pages cover the same ten paths on other hosts.

## Release

1. Check the production branch for independent edits, verification files and existing tracking tags. Keep a previous deployment available for rollback.
2. Inspect a Vercel preview on a real iPhone and Android device. Check video playback, screen rotation, the onscreen keyboard and the destination of a draft request. Confirm the WhatsApp number, service prices, review excerpts and collection terms with the shop.
3. On the public domain, verify the pricing and shoe care redirects, robots.txt and sitemap.xml. Submit https://www.calidry.care/sitemap.xml in Search Console after launch. Do not submit a private preview.
4. The site exposes pickup_started, whatsapp_pickup_draft_opened, whatsapp_draft_reopened, whatsapp_enquiry, call_clicked and estimate_item_added in the data layer. No new tracking tags have been installed. Measure confirmed pickups separately from draft openings.

## Google Maps photographs and reviews

The homepage, About and Reviews pages use selected excerpts from the ten most recent five-star written reviews found on Google Maps on 20 December 2026. Each name and excerpt links to the original review. Google showed 4.5 stars and 211 reviews across all ratings when checked. The rating and review ages are dated snapshots. Refresh them in src/data.json when new reviews arrive. The site does not request API credentials or run background synchronisation.

Public author icons load from Google, falling back to initials if an image is unavailable. The original shop photograph by thomas thumpassery is linked at https://maps.app.goo.gl/KPFXjzZxx8mPXVFe7. The three garment photos are credited to Prajitha Mohandas and behanan ben through their linked reviews. Before public promotion, confirm reuse permissions for third-party content and retain the attributions.

## Content updates

Edit src/data.json for prices and services, src/journal.json for articles, src/decisions.json for care guides and src/places.json for pickup notes. Adjust any worked examples and specialist tables when prices change. Run the build again after each change.

## Pickup localities

The single list in `src/data.json` drives the booking dropdown, searchable pickup areas and home picker. The pickup area selection lasts for the current tab session. Links such as `/scheduleourservices?area=Marine%20Drive&service=shoecare` preselect a listed locality and service. Unlisted locations can be checked on WhatsApp. Notes in `src/places.json` provide directions only and never add a new area to the service list. Free collection and delivery still depend on the exact address being within 10 km of Padivattom.

## Blog and icon

The original article stays at its /post URL. Its text comes from src/content.json. src/journal.json supplies the first twenty guides, src/extras.cjs contains three further articles, and src/reader.cjs supplies those 24 articles’ picture choices, questions and checklist. The ordering in those files controls article associations in src/care.cjs. Keep the legacy post at index 20. src/brand.svg frames the original mark with a white outline. Its PNG and ICO exports are included in static.

The Latest 10 filter uses the records in src/collection.cjs. These connect the new article texts, search terms, service links and reading suggestions. Four estimators in src/features.cjs read rates from src/data.json at build time. Six other articles use expandable guides. Edit the prose examples separately if rates change. The monthly quote is a user-editable comparison example. Calidry does not advertise that subscription on these pages.

Each of the new posts contains a cover and two inline visuals. Four cover photos from Wikimedia Commons are bundled as downloaded JPEGs in static/media, with credits and licensing in src/photography.json. Keep the licence and attribution links on the Blog and the articles. The Fort Kochi piece draws from published reporting and links to the original photo essay. The two contemporary images in the body are marked as illustrations.
