# How wheresmymouse.com counts visitors and downloads

Written before adding source tracking, to record how it worked up to then (v1.4.3, Oct 2026).

## Where it runs

- **Hosting:** Cloudflare Workers with static assets (`wrangler.jsonc`). `site/` is served as static files; `worker/index.js` only runs first for `/download`, `/download.zip` and `/api/*`.
- **Storage:** a Cloudflare D1 (SQLite) database, `wheresmymouse-stats`. Schema in `worker/schema.sql`.

## What gets recorded

**Page views and visitors.** Every public page (home, recipes, guides) ends with:

```html
<script>navigator.sendBeacon && navigator.sendBeacon('/api/hit');</script>
```

The worker handles `POST /api/hit` (`countView` in `worker/index.js`):

1. Adds 1 to `daily` for `(today, 'view')`.
2. Hashes `SALT | day | IP | user agent` with SHA-256 and inserts the hash into `seen`. If the hash is new today, adds 1 to `(today, 'visitor')`. So a visitor is one browser on one IP, once per UTC day, without cookies.
3. On about 2% of hits, deletes `seen` rows from earlier days.

The beacon has no body, so nothing about where the visitor came from reaches the worker.

**Downloads.** Every Download button links to `https://wheresmymouse.com/download` (or `/download.zip`). The worker adds 1 to `(today, 'download')` in the background (`ctx.waitUntil`) and immediately 302-redirects to `github.com/andrewkamphey/WheresMyMouse/releases/latest/download/WheresMyMouse.dmg` (or `.zip`). The README links straight to GitHub Releases, so those downloads were never counted here.

**Bots** are skipped by a user agent regex (`BOT` in `worker/index.js`).

## Tables

| Table | Holds |
|---|---|
| `daily (day, metric, n)` | One row per UTC day and metric: `view`, `visitor`, `download` |
| `seen (day, h)` | Salted visitor hashes, meant to be kept for the current day only |

## The stats page

`site/stats.html` (served at `/stats`) fetches `GET /api/stats`, which returns every `daily` row from the last 800 days. The page draws the tiles, the visitor and download bar charts (30 days, 90 days, by month) and the table in the browser. It also adds up `download_count` from the GitHub Releases API for the all-time total, which includes downloads from before site tracking began.

## Also on the site

Every page except `/stats` also loads Google Analytics 4 (`G-M5TJXXCL2K`) and sends a GA `download` event on Download clicks. That is separate from the D1 counts and not used by `/stats`.

## Gaps found while reading

- **No source data** of any kind: no referrer, UTM tags, landing page, country, device or file.
- **No `SALT` secret is set** on the worker (`wrangler secret list` is empty), so the hash uses the fallback salt `'wmm'`, which is in this public repo.
- **`seen` keeps old hashes.** The 2% prune hadn't run yet: on 30 Oct 2026 it still held all 72 hashes back to 21 Oct, the day tracking started.
- **`scripts/build_recipes.py` has drifted from `site/recipes.html`.** Regenerating would drop the `/api/hit` beacon (and other hand edits), so recipes visits would stop being counted.

Tracking started on **21 Oct 2026**. On 30 Oct it had 82 page views, 72 visitor-days and 62 downloads.

## Mac App Store numbers (added 12 Nov 2026)

The **Mac App Store** section of `/stats` comes from Apple, never from the app (its privacy label is Data Not Collected). It's a port of Keychain Maker's `worker/asc.js`; both apps are on the same team, so the issuer, vendor number (95000657) and API key are shared.

- **Cron:** `wrangler.jsonc` runs the worker's `scheduled` handler daily at 15:00 UTC, after Apple's report for the day before is out (5 am Pacific). `pullAppStore` in `worker/asc.js` signs an ES256 JWT with WebCrypto and reads the Summary Sales Report for each of the last 7 days it hasn't read yet. The vendor's report also holds Keychain Maker's rows; only app ID 6828732862 and the `com.wheresmymouse.appstore.unlock` purchase are kept.
- **Tables** (`worker/schema.sql`; `worker/add-appstore.sql` adds them to the existing database): `asc_sales (day, country, kind, units, proceeds, currency)` with kind `download`, `redownload`, `update` or `unlock` (refunds are negative units); `asc_days`, the days already read, including days with no sales; `asc_views`, impressions and product page views.
- **Impressions and page views** need an ongoing analytics report request for the app, created once with an Admin key (`POST /v1/analyticsReportRequests`, `accessType: ONGOING`). Until one exists the cron logs "no ongoing analytics report request" and the page leaves those columns out.
- **Secrets:** `ASC_KEY_ID` and `ASC_PRIVATE_KEY` (the `.p8` file), a key with the Sales role. Of the keys in `~/.appstoreconnect/private_keys/`, `3BPPVNZYLF` has it; `USUNWDH9Z9` (the upload key) gets 403. Without the secrets the cron logs a line and does nothing.
- **Page:** `GET /api/appstore` returns every day's totals across countries, the views, and the newest report day. `/stats` shows 30-day tiles, downloads and unlocks charts that follow the range buttons, and a table by period. Apple's days are Pacific time and a day or two behind, so periods end at the newest report, not today. Proceeds stay in each payout currency.
- **Testing:** `npx wrangler dev --test-scheduled`, then open `/__scheduled` (put the secrets in `.dev.vars`).
