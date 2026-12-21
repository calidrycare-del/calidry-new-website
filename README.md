# Calidry · Kochi

The full website contains 64 pages, including 34 blog articles, a pickup directory, service descriptions, a shoe laundry guide and a pricing estimator. The production domain is [www.calidry.care](https://www.calidry.care). See [KOCHI-SEO.md](KOCHI-SEO.md) for the search and local business plan.

## Compact upload

Upload the extracted project with the media-packs folder intact. The existing npm run build command restores the original images and videos in dist/media. To replace a photo, add its file under static/media at the same relative path.

## Photography and pickup

The nine services, eight care guides, four steps, About page, booking page and How it works page have new imagery. The sources and usage notes are in [PHOTOGRAPHS.md](PHOTOGRAPHS.md). When changing photos, update the descriptions in `src/image-alt.json`, the corresponding card and thumbnail files, and their focal points at the end of `static/home.css`.

The required Terms and Conditions checkbox starts checked. Clearing it disables the WhatsApp button and removes the current draft link. An unticked choice is kept when the pickup dialog reopens on the same page. The optional advertising preference is separate.

## This edition

This is the full Vercel source package. It preserves the 34 original article addresses and includes 136 distinct, credited blog photographs. The site has not been deployed by preparing this ZIP. In the full preview, all 34 articles are available. On Vercel production, the 24 existing articles remain visible without invented dates. The next ten open at 8 am IST every three days, beginning 22 December 2026 or the next available 8 am slot for a later first build. See [the calendar](PUBLICATION.md) before redeploying. Uploading only a local static export would display every article together.

The layout checks covered phone, tablet and desktop sizes. Search, article checklists, interactive guides and calculators were exercised in preview. A second full browser sweep after fixing the navigation margin and reserving space for images was blocked by the browser's frame restrictions. The revised Fort Kochi article was checked directly. The build tests validate the photo files and their dimensions on all articles. The publication schedule was tested locally. Live hosting and Google indexing have not been verified for this package.

## Home and booking

The first visit shows a warm white shirt on burgundy. Subsequent visits cycle through the rain, the olive linen scene and Sunday Breeze. Reloads and internal links keep the current scene within a 30-minute session. The direct link /?welcome=sunday-breeze opens the folded shirts. If browser storage is unavailable, the standard entrance uses burgundy.

Only the selected portrait or landscape artwork loads. The silent eight-second film stops off screen. Visitors who prefer reduced motion, use a supported data-saver setting or have autoplay blocked can use the page with a still image. The original Calidry logo accompanies Kochi Round, adapted from DM Sans to approximate the lettering on the printed card. Font credits and licence are in static/media.

The price calculator estimates standard charges. Booking carries the selected items, quantities, prices and estimated total into the request. Long lists are shortened and flagged for review. Changing service clears an unrelated quote. Today and Tomorrow use Kochi time. The form asks for service, locality and pickup date. The minimum date is today in Kochi. A service selected on another page or a group of services from the price estimator can fill the first field. Customers tap Continue to WhatsApp, review their message and tap Send. The team arranges the exact time and address in the chat. The team confirms pickup and the final price. There is no checkout, payment processing or automatic sending. WhatsApp drafts include a short reference. Staff can log it after a customer confirms. See [WHATSAPP.md](WHATSAPP.md) for the optional private matching service and import steps. Measurement is off by default.

## Build and test

Use Node 22 or 24 from the extracted project root. No external dependencies are required. The build recreates `dist`, so edit the source files.

- For local review, run `CALIDRY_PRODUCTION=0 npm run build` and then `npm run test:publication`. The first command builds all 34 articles with indexing disabled. The second checks the release schedule. Serve `dist` from the web root so absolute asset paths resolve.
- A plain local `npm run build` creates an indexable static export. Uploading just `dist` makes all 34 articles public immediately and omits the server functions.
- For scheduled publishing on Vercel, deploy the **full project** with the Other preset, build command `npm run build`, output directory `dist` and Vercel system environment variables enabled. Keep preview links private. Previews show all articles with indexing disabled.

The build checks links, prices, booking drafts, visit sequence, structured data, canonical URLs and redirects. Vercel handles ten permanent redirects. Other hosts have static fallback pages for the same paths.

## Publication dates

Vercel production keeps all 24 existing articles available. Their original publication dates were unverified, so the site leaves those dates blank. The ten new articles appear one at a time at 8 am IST every three days, starting 22 December 2026 or the next available morning for a later first build. The Blog, related links and sitemap update automatically.

**Before another deployment**, save the first release date from the initial production build log as `CALIDRY_FIRST_PUBLISH` in Vercel’s production environment. Keep that YYYY-MM-DD value unchanged so published articles stay available. See [PUBLICATION.md](PUBLICATION.md) for the calendar and checks.

## Release

1. Check the production branch for independent edits, verification files and existing tracking tags. Keep a previous deployment available for rollback.
2. Inspect a Vercel preview on a real iPhone and Android device. Check video playback, screen rotation, the onscreen keyboard and the destination of a draft request. Confirm the WhatsApp number, service prices, review excerpts and collection terms with the shop.
3. On the public domain, verify the pricing and shoe care redirects, robots.txt and sitemap.xml. Submit https://www.calidry.care/sitemap.xml in Search Console after launch. Do not submit a private preview.
4. The site exposes pickup_started, whatsapp_pickup_draft_opened, whatsapp_draft_reopened, whatsapp_enquiry, call_clicked and estimate_item_added in the data layer. No new tracking tags have been installed. Measure confirmed pickups separately from draft openings.

## Google Maps photographs and reviews

The homepage, About and Reviews pages use selected excerpts from the ten most recent five-star written reviews found on Google Maps on 20 December 2026. Each name and excerpt links to the original review. Google showed 4.5 stars and 211 reviews across all ratings when checked. The rating and review ages are dated snapshots. Refresh them in src/data.json when new reviews arrive. The site does not request API credentials or run background synchronisation.

Public author icons load from Google, falling back to initials if an image is unavailable. The site uses a retouched version of [thomas thumpassery’s original Padivattom shop photograph](https://maps.app.goo.gl/KPFXjzZxx8mPXVFe7). The three garment photos are credited to Prajitha Mohandas and behanan ben through their linked reviews. Before public promotion, confirm reuse permissions for third-party content and retain the attributions.

## Content updates

Edit `src/data.json` for prices and services, `src/journal.json` for the 34 articles and their research links, `src/decisions.json` for care guides and `src/places.json` for pickup notes. Adjust any worked examples and specialist tables when prices change. Run the build again after each change.

## Pickup localities

The single list in `src/data.json` drives the booking dropdown, searchable pickup areas and home picker. The pickup area selection lasts for the current tab session. Links such as `/scheduleourservices?area=Marine%20Drive&service=shoecare` preselect a listed locality and service. Unlisted locations can be checked on WhatsApp. Notes in `src/places.json` provide directions only and never add a new area to the service list. Free collection and delivery still depend on the exact address being within 10 km of Padivattom.

## Blog photography, tools and icon

Each article has its own cover photograph and three photographs in the body. All 136 photographs are bundled locally. [PHOTOGRAPHS.md](PHOTOGRAPHS.md) and `src/photography.json` list the credits and sources. When replacing an image, update its alternative text, source and licence together. Keep the visible attribution links.

Preserve the article order and existing slugs, including the original shoe guide at its `/post/` address. The article order controls related links. The release calendar in `src/publication.json` uses slugs.

The ten new articles include four estimators and six expandable guides. The estimators in `src/features.cjs` use the service catalogue at build time. The monthly quote is an editable comparison example. Calidry does not advertise a subscription on these pages.

The original brand mark has a white outline in `src/brand.svg`. Its PNG and ICO exports are included in `static`.
