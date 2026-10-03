# Calidry website update — 3 October 2026

This is the updated upload package, not confirmation that the live website has changed.

## Upload only 8 files

1. Keep a backup of the current GitHub repository before replacing files.
2. Extract the OUTER `Calidry-Vercel-Upload-Under-100-Files.zip` once.
3. Upload its contents to the root of `calidrycare-del/calidry-new-website`, retaining the `scripts` folder. Replace same-named files; do not delete unrelated repository files.
4. **Do not extract `calidry-static-site.zip` or `calidry-source.zip` for upload.** Keeping these inner archives compressed is how this stays below 100 uploaded files.
5. Use Vercel Framework Preset **Other**, Build Command `npm run build`, Output Directory `dist`, and the repository root as Root Directory. Leave the existing domain connection in place. If dashboard overrides disagree, correct those overrides before deploying.
6. Commit the uploaded changes to trigger the existing Vercel integration, or redeploy that commit in the existing project. Check for **Ready** before testing.

The website's individual pages, JavaScript, styles, fonts and pictures are all inside the static-site archive. Vercel expands them at build time. `calidry-source.zip` contains the editable project for future changes; it is not extracted into the public website.

## What changed

- `contact@calidry.care` and +91 73018 18183 retained; standard service prices retained.
- Wash & Fold express: **24 hours only, 50% extra**, now ₹157.50/kg from the unchanged ₹105/kg standard rate. Phone confirmation is required. Standard delivery remains 1–2 days. Other services retain their existing express surcharges.
- Richer professional design across the homepage and inner pages: mint, lavender, warm amber and peach panels; layered service cards; a clear express price feature; improved keyboard focus contrast.
- The source archive includes desktop and mobile design previews in `design-previews/`.
- Pricing tabs now show only the selected service's express options. Darning has no express option.
- WhatsApp review step accurately explains opening a draft and pressing Send in WhatsApp; improved phone validation and accessible field errors.
- Policies no longer require a website account. Original substantive terms retained; browser session-storage description corrected. This is not a legal compliance certification.
- Public-domain sharing images and structured-data images; all 19 existing sitemap routes retained.
- Improved laundry, dry-cleaning and shoe-care pages for Kochi/Ernakulam with useful questions, prices, pickup coverage and related links, without fabricated locations or reviews.
- Shoe-care article revised to remove unsupported guarantees and add manufacturer guidance.
- Higher-contrast form text and placeholders; visible Pause/Play motion controls; existing mobile-safe input sizes retained.
- Compatible Next.js build update; clean URLs retained, legacy `/faq` redirects to `/help`.

## Verification and limits

All 19 old exported pages matched the live site before changes. The updated source passed the Next.js webpack production build, TypeScript, lint and regression checks for metadata, one H1 per page, crawl files, internal assets/links, structured-data syntax, express eligibility, FAQ search, form validation and WhatsApp message encoding. Production dependency audit reported no known vulnerabilities at the check time.

The updated static site passed 31 local Chromium layout checks: all 19 sitemap pages at 390px, plus Home, Prices, Pickup and Help at 320px, 768px and 1440px. No document overflow, clipped main-content elements, missing loaded images or browser errors were reported. Desktop and mobile screenshots were reviewed. The live booking selector was checked locally: Wash & Fold shows only 24 hours with +50%. **Actual iPhone Safari/Android device behaviour and the production deployment still need a final check after upload.** No real WhatsApp request was sent; no booking consent was accepted. Live DNS, mailbox delivery, Google Business Profile and Search Console were not modified.

## After deployment

- Open Home, Prices, Wash & Fold, Dry Cleaning, Shoe Care, Help and Pickup on desktop and phone.
- Check menu, price tabs, gallery controls, FAQ search (`payment`), page refresh and no horizontal scrolling.
- In Prices, Wash & Fold must show **24-hour express only, +50% (₹157.50/kg)**; Darning must show no express option.
- Check the pickup form with your own details. Review the WhatsApp draft before sending any real request; make sure the phone destination is +91 73018 18183.
- Check `/aboutus`, `/washandfold`, `/drycleaning`, `/shoecare`, `/sitemap.xml` and `/robots.txt`; an unknown page must show the genuine 404, not the homepage.
- Inspect the three service URLs in Search Console and submit the sitemap after deployment. Ranking changes are not guaranteed or immediate.

## Details still needed from the owner

Opening/holiday hours; express collection cutoff and when the 24-hour clock starts; any minimum order/weight and tax treatment; actual mailbox provider. Do not guess these or reset DNS. Missing MX from the prior audit remains a separate delivery concern even though the written email address is correct.

See `SEO-NEXT-STEPS.md` for the local growth plan.
