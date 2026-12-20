# Calidry blog publication schedule

The public blog already has 24 articles. The original publication dates could not be established from the review timestamps. These entries remain available. The next ten articles unlock on the server at 8 am India time at three-day intervals.

## Production on Vercel

Deploy the full project from the ZIP root with Vercel's system environment variables enabled, the Other framework preset, build command `npm run build` and output directory `dist`. Vercel runs the Node function build using the `vercel-build` script. Only production uses the calendar. Keep preview URLs private if forthcoming articles must stay confidential.

**Before redeploying**, set `CALIDRY_FIRST_PUBLISH` in the production project's Vercel environment to the first release date shown in the initial build log, in YYYY-MM-DD format. Reuse that value on future builds so already released articles stay live. If the first launch date is known in advance, set this once before the initial deployment. Only enter a past date if those publications actually occurred.

The default first slot is 22 December 2026 at 8 am IST. A later first production build automatically moves that to the next available 8 am IST slot. All dates below then shift together. Deploy before that first slot. The function does not store deployment history, so deploying again after a release without pinning the date would shift the calendar again.

| Planned day in India | Subject |
| --- | --- |
| 22 December 2026 | Professional shoe cleaning |
| 25 December 2026 | Curtain measurements and cost |
| 28 December 2026 | Bridal wear after the wedding |
| 31 December 2026 | Office laundry in Kakkanad |
| 3 January 2027 | Sneaker cleaning versus restoration |
| 6 January 2027 | School uniform stains |
| 9 January 2027 | Blankets and duvets |
| 12 January 2027 | People at Fort Kochi’s Dhobi Khana |
| 15 January 2027 | Leather bags |
| 18 January 2027 | Kasavu care for Onam |

## Verify the release

- `npm run build` locally produces an unrestricted static export of all 34 articles for review. A static upload of just this directory publishes everything at once.
- `CALIDRY_PRODUCTION=0 npm run build` locally gives an unindexed review copy. Run `npm run test:publication` immediately after either local build to verify all release stages.
- `VERCEL_ENV=production npm run build` simulates production packaging. Vercel rewrites serve the dated articles, Blog, sitemap and linked pages using `api/editorial.js`. The private generated file `api/_publication/edition.json` stays outside the public directory. Those routes now require the function. Other pages and media remain static. A fresh local build regenerates the complete static export.
- Check the public Blog and sitemap after the first deployment. The schedule applies automatically, even with JavaScript turned off. An early request for a forthcoming article receives an uncached 404. Published articles get the same publication date in the page and structured data.
- The slug order, minimum first date and interval are in `src/publication.json`. Keep the order and interval fixed after release. Add affected page paths to the rewrites in `vercel.json` if future edits link to a scheduled post from a previously static page.

[Vercel configuration for generated files](https://vercel.com/docs/functions/runtimes/node-js/advanced-node-configuration) · [Same-application rewrites](https://vercel.com/docs/routing/rewrites)
