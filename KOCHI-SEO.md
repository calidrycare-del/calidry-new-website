# Calidry | Kochi search and pickup plan

Prepared 20 December 2026. These are search themes to test. Search Console data was unavailable for this review. No ranking, search volume or conversion increase is assumed. This document stays outside the public build.

## Where each search should land

| What the customer needs | Page in this release | First useful answer |
| --- | --- | --- |
| Shoe laundry, shoes laundry, shoe washing or footwear cleaning in Kochi and Ernakulam | /shoecare | Hand cleaning, four prices, turnaround, pickup radius and an option to share photos |
| White sneakers, canvas sneakers and running shoes | /care/sneaker-cleaning-kochi | Standard sneaker cost, what cleaning can change and when to ask for an assessment |
| Is my sneaker machine washable? | /blog/can-you-machine-wash-sneakers | Model and material checks before washing |
| Shoes after Kerala rain | /post/post-shoe-cleaning-kochi-kerala-guide | Drying, storage and when to ask for help |
| ഷൂ ലോൺഡ്രി, ഷൂ വാഷ് | /shoecare and the on-site rate search | Malayalam price and collection answer, plus searchable terms |
| Laundry by weight and pickup | /washandfold and /blog/laundry-cost-kochi | Price per kg and worked examples |
| Pickup from a home or office | /serviceareas and /blog/laundry-pickup-kakkanad-infopark | Address check, access details and local handover examples |
| Pattu saree, bridal gown or lehenga | /care/saree-dry-cleaning-kochi and /care/wedding-dress-dry-cleaning-kochi | Garment prices, what to include and when to contact the team |
| Steam ironing, curtains or blankets | /steampress, /care/curtain-cleaning-kochi and /care/blanket-duvet-cleaning-kochi | Rates by garment, area or weight |

The existing /shoecare address remains the main page for booking. The sneaker guide addresses narrower questions. Avoid copying a page across neighbourhood names. A pickup point is not a branch.

## Before launch

1. Confirm the footwear rates and 4–5 day standard turnaround with the Padivattom team. The live rate list was checked for this release. Confirm how the team handles a single pair, minimum orders and specialist materials before advertising any extra promise.
2. Compare the preview with the existing site. Check the WhatsApp recipient and the selected service from the price list, article and mobile Book button. Attach photos manually in WhatsApp. Never send a test booking to customers.
3. Check the 51 existing canonical URLs, the /shoe-care redirect and the homepage. Preserve existing site verification files, measurement tags and redirects. Use a private preview where possible. The noindex directive concerns search visibility only.
4. On production, check /robots.txt and /sitemap.xml and inspect /shoecare and /care/sneaker-cleaning-kochi in Search Console. Check video playback, form entry and the WhatsApp handoff on a real phone before the public release.

## Suggested Google Business Profile entries

Use the existing verified business. Keep the trading name and address accurate. Put the amount in the price field. Review and publish separately in the profile.

| Service | Standard price per pair | Suggested description |
| --- | --- | --- |
| Sneaker cleaning | ₹480 | Hand cleaning matched to the material. Send a photo of white or mixed-material sneakers so we can assess marks and loose soles. |
| Formal shoe cleaning | ₹580 | Share a photo of the finish and any damage before pickup. Standard return takes 4–5 days. |
| Sandal cleaning | ₹350 | We check straps and finishes before cleaning. Ask us to confirm collection for your address. |
| High boot cleaning | ₹880 | Send a photo of both boots, including the shaft and sole. We’ll check the material and confirm the treatment. |

If the profile needs a broader service description, use “Shoe laundry in Padivattom, Kochi. We clean footwear by hand. Free pickup and delivery within 10 km of our store. Standard return takes 4–5 days.”

## First four weeks

- Week 1. Photograph a real white sneaker, a formal shoe and a muddy pair with permission. Use the same lighting, angle and distance before and after cleaning. Remove faces, labels with personal details and order numbers. Include the type of mark, service, actual return time and any remaining wear. Keep one clear image per example on the relevant service page.
- Week 2. Offer all customers a neutral review link after delivery. Suggested message for the team to review — “How was your pickup and cleaning experience with Calidry? If you’d like to share feedback, here’s our Google review link.” Add the verified review link. Avoid rewards and requests for specific ratings or keywords.
- Week 3. Ask the team what customers most often send by WhatsApp. If the team regularly gets the same questions about muddy running shoes, school shoes or leather finishes, add an answer backed by the team’s actual process. Do not imply that repairs or whitening are included. Discuss genuine local partnerships with running clubs and apartment associations that use the service.
- Week 4. Compare the 28 days after release with the preceding 28 days. Check whether new traffic is reaching the intended page and whether it generates confirmed pickups.

## Measurement

In Search Console, filter the query report with the following regular expression, then compare pages and mobile traffic. Also review the page totals for both shoe URLs, since some queries may be omitted.

    shoe|sneaker|footwear|trainer|boot cleaning|sandal cleaning|ഷൂ|സ്നീക്ക

Track impressions, clicks, click-through rate and the landing page. Separate searches containing Calidry from discovery searches. Keep a small weekly table for shoe enquiries and confirmed pickups. If a query gets impressions and few clicks, review its title and the actual search results. If visitors arrive but do not enquire, check pricing clarity, pickup limits and photo examples. If people ask for a quote but do not book, record the reason before changing the website.

The template exposes pickup_started, whatsapp_enquiry and whatsapp_pickup_draft_opened in the data layer. A draft opening does not prove that the customer sent a message. Count confirmed pickups from the team’s booking records. Connect approved analytics separately. Do not send phone numbers, addresses, customer photos or message text to analytics.

## Reference links

- [Calidry’s live shoe service and rates](https://www.calidry.care/shoecare)
- [Local example of sports and canvas shoe laundry](https://polargroup.in/)
- [Local example of footwear by material](https://www.laundrywala.in/kochi/shoe-cleaning/)
- [Kochi question about white sneaker cleaning and price](https://www.reddit.com/r/Kochi/comments/1pi6xy1/shoe_cleaning_in_kochi/)
- [Google local visibility guidance](https://support.google.com/business/answer/7091?hl=en)
- [Editing Business Profile services](https://support.google.com/business/answer/9455399?hl=en)
- [Google guidance on doorway pages](https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse)
- [Google guidance on noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
