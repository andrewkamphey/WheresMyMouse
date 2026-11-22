-- Adds the Mac App Store tables to a stats database created before 12 Nov 2026. Run once:
--   npx wrangler d1 execute wheresmymouse-stats --remote --file worker/add-appstore.sql
-- Safe before or after deploying the worker: until it runs, /api/appstore returns no data and /stats
-- says there are no reports yet. Tables are documented in worker/schema.sql.

CREATE TABLE IF NOT EXISTS asc_sales (
  day      TEXT NOT NULL,
  country  TEXT NOT NULL DEFAULT '',
  kind     TEXT NOT NULL,
  units    INTEGER NOT NULL DEFAULT 0,
  proceeds REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (day, country, kind, currency)
);
CREATE TABLE IF NOT EXISTS asc_days (day TEXT PRIMARY KEY, fetched TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS asc_views (day TEXT PRIMARY KEY, impressions INTEGER NOT NULL DEFAULT 0, page_views INTEGER NOT NULL DEFAULT 0);
