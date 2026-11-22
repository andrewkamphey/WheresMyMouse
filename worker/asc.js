// The Mac App Store's numbers for /stats, from Apple's App Store Connect API (the App Store build sends
// nothing; its privacy label is Data Not Collected). Ported from KeychainMaker's worker/asc.js, same team.
// A daily cron (wrangler.jsonc) reads the Summary Sales Report for each of the last DAYS days not read yet
// into asc_sales (worker/schema.sql), and, once an ongoing analytics report request exists for the app,
// impressions and product page views into asc_views. The API key needs the Sales role (Apple's "Sales and
// Reports"): secrets ASC_KEY_ID and ASC_PRIVATE_KEY (the .p8 file as is, or just its base64 body on one line).
const ISSUER = '24d114d7-58b8-47bf-ab34-1d75cf73f6ef';
const VENDOR = '95000657';          // the team's vendor number; its reports also hold Keychain Maker's rows
const APP_ID = '6828732862';        // Where's My Mouse? on the Mac App Store
const UNLOCK = 'com.wheresmymouse.appstore.unlock';
const UNLOCK_ID = '6828736541';     // the Unlock in-app purchase's Apple ID
const API = 'https://api.appstoreconnect.apple.com';
const DAYS = 7;   // a report missed (not out yet, Apple down) is tried again for a week

// Product Type Identifier -> kind (Apple's "Product type identifiers" page); IA3/FI3 are restores, not sales
const KINDS = { F1: 'download', '1F': 'download', 1: 'download', F3: 'redownload', '3F': 'redownload', 3: 'redownload', F7: 'update', '7F': 'update', 7: 'update', '7T': 'update' };
const isUnlock = t => /^(FI1|IA1(-M)?)$/.test(t);

const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const enc = o => b64url(new TextEncoder().encode(JSON.stringify(o)));

// ES256 JWT, 15 minutes; WebCrypto's ECDSA signature is already the raw r||s a JWT wants
export async function token(env) {
  const pem = String(env.ASC_PRIVATE_KEY).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const now = Math.floor(Date.now() / 1000);
  const data = `${enc({ alg: 'ES256', kid: env.ASC_KEY_ID, typ: 'JWT' })}.${enc({ iss: ISSUER, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' })}`;
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(data));
  return `${data}.${b64url(sig)}`;
}

// the body as text, gunzipped if it's gzip (reports are; the analytics segment URLs are too)
async function text(res) {
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf[0] !== 0x1f || buf[1] !== 0x8b) return new TextDecoder().decode(buf);
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}

const tsv = s => {
  const [head, ...lines] = s.trim().split('\n').map(l => l.replace(/\r$/, '').split('\t'));
  return lines.filter(l => l.length > 1).map(l => Object.fromEntries(head.map((h, i) => [h.trim(), (l[i] || '').trim()])));
};

// one day's Summary Sales Report -> rows for asc_sales, summed by country, kind and currency
export function salesRows(report, day) {
  const sums = {};
  for (const r of tsv(report)) {
    const t = r['Product Type Identifier'], id = r['Apple Identifier'];
    const unlock = isUnlock(t) && (r.SKU === UNLOCK || id === UNLOCK_ID);
    const kind = id === APP_ID && KINDS[t] ? KINDS[t] : unlock ? 'unlock' : null;
    if (!kind) {
      if (id === APP_ID && !/^(IA3|FI3)$/.test(t)) console.log(`asc ${day}: product type ${t} not counted`);
      continue;
    }
    const units = Number(r.Units) || 0, currency = kind === 'unlock' ? r['Currency of Proceeds'] : '';
    const k = [r['Country Code'], kind, currency].join('|');
    const s = (sums[k] ||= { day, country: r['Country Code'], kind, units: 0, proceeds: 0, currency });
    s.units += units;
    s.proceeds += units * (Number(r['Developer Proceeds']) || 0);
  }
  return Object.values(sums);
}

async function sales(env, auth, day) {
  const q = new URLSearchParams({ 'filter[vendorNumber]': VENDOR, 'filter[frequency]': 'DAILY', 'filter[reportType]': 'SALES', 'filter[reportSubType]': 'SUMMARY', 'filter[version]': '1_1', 'filter[reportDate]': day });
  const res = await fetch(`${API}/v1/salesReports?${q}`, { headers: { Authorization: `Bearer ${auth}`, Accept: 'application/a-gzip' } });
  if (res.status === 404) {
    // "There were no sales for the date specified" is a day with nothing; anything else (not out yet) is tried again
    const body = await res.text();
    if (!/no sales/i.test(body)) return console.log(`asc ${day}: not ready (${body.slice(0, 200).replace(/\s+/g, ' ')})`);
  } else if (!res.ok) {
    throw new Error(`salesReports ${day}: ${res.status} ${(await res.text()).slice(0, 300)}`);
  }
  const rows = res.ok ? salesRows(await text(res), day) : [];
  await env.DB.batch([
    env.DB.prepare('DELETE FROM asc_sales WHERE day = ?').bind(day),
    ...rows.map(r => env.DB.prepare('INSERT INTO asc_sales (day, country, kind, units, proceeds, currency) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(r.day, r.country, r.kind, r.units, Math.round(r.proceeds * 100) / 100, r.currency)),
    env.DB.prepare('INSERT OR REPLACE INTO asc_days (day, fetched) VALUES (?, ?)').bind(day, new Date().toISOString()),
  ]);
  console.log(`asc ${day}: ${rows.length} rows`);
}

// impressions and product page views from the App Store Discovery and Engagement report, when an ongoing
// request exists (creating one takes an Admin key, once: POST /v1/analyticsReportRequests { accessType: ONGOING }).
// Every daily instance not read yet is read; there are few, and a day's counts replace what was there.
async function views(env, auth) {
  const get = async path => {
    const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, { headers: { Authorization: `Bearer ${auth}` } });
    if (!res.ok) throw new Error(`${path.split('?')[0]}: ${res.status} ${(await res.text()).slice(0, 200)}`);
    return res.json();
  };
  const reqs = await get(`/v1/apps/${APP_ID}/analyticsReportRequests?filter[accessType]=ONGOING`);
  const req = reqs.data.find(r => !r.attributes.stoppedDueToInactivity);
  if (!req) return console.log('asc views: no ongoing analytics report request');
  const reports = await get(`/v1/analyticsReportRequests/${req.id}/reports?filter[category]=APP_STORE_ENGAGEMENT`);
  const report = reports.data.find(r => r.attributes.name === 'App Store Discovery and Engagement Standard');
  if (!report) return console.log('asc views: no engagement report yet');
  const { results: done } = await env.DB.prepare('SELECT day FROM asc_views').all();
  const have = new Set(done.map(r => r.day));
  const insts = await get(`/v1/analyticsReports/${report.id}/instances?filter[granularity]=DAILY&limit=${DAYS * 2}`);
  for (const inst of insts.data) {
    const day = inst.attributes.processingDate;
    if (have.has(day)) continue;
    const segs = await get(`/v1/analyticsReportInstances/${inst.id}/segments`);
    const sums = {};
    for (const seg of segs.data) {
      for (const r of tsv(await text(await fetch(seg.attributes.url)))) {
        if (r['App Apple Identifier'] && r['App Apple Identifier'] !== APP_ID) continue;
        const s = (sums[r.Date] ||= { impressions: 0, page_views: 0 });
        if (r.Event === 'Impression') s.impressions += Number(r.Counts) || 0;
        else if (r.Event === 'Page view') s.page_views += Number(r.Counts) || 0;
      }
    }
    // an instance can hold a day other than its processing date; store by the rows' own dates
    const days = Object.keys(sums).length ? sums : { [day]: { impressions: 0, page_views: 0 } };
    await env.DB.batch(Object.entries(days).map(([d, s]) =>
      env.DB.prepare('INSERT OR REPLACE INTO asc_views (day, impressions, page_views) VALUES (?, ?, ?)').bind(d, s.impressions, s.page_views)));
    console.log(`asc views ${day}: ${JSON.stringify(days)}`);
  }
}

export async function pullAppStore(env) {
  if (!env.ASC_KEY_ID || !env.ASC_PRIVATE_KEY) return console.log('asc: no ASC_KEY_ID / ASC_PRIVATE_KEY, skipped');
  const auth = await token(env);
  // Apple's day is Pacific time, so yesterday there is the newest report that can exist
  const days = Array.from({ length: DAYS }, (_, i) => new Date(Date.now() - (i + 1) * 864e5 - 8 * 36e5).toISOString().slice(0, 10));
  const { results } = await env.DB.prepare('SELECT day FROM asc_days WHERE day >= ?').bind(days[DAYS - 1]).all();
  const have = new Set(results.map(r => r.day));
  for (const day of days.reverse()) if (!have.has(day)) await sales(env, auth, day);
  await views(env, auth).catch(e => console.log(`asc views: ${e.message}`));
}

// GET /api/appstore for /stats: every report day's totals (all countries), the impressions and page views,
// and the newest report read. Before worker/add-appstore.sql has run the tables don't exist: { last: null }.
export async function appStoreStats(env) {
  try {
    const [last, sales, views] = await env.DB.batch([
      env.DB.prepare('SELECT MAX(day) AS day FROM asc_days'),
      env.DB.prepare('SELECT day, kind, currency, SUM(units) AS units, ROUND(SUM(proceeds), 2) AS proceeds FROM asc_sales GROUP BY day, kind, currency ORDER BY day'),
      env.DB.prepare('SELECT day, impressions, page_views FROM asc_views ORDER BY day'),
    ]);
    return { last: last.results[0]?.day || null, sales: sales.results, views: views.results };
  } catch (e) {
    console.error('appstore stats:', e.message);
    return { last: null, sales: [], views: [] };
  }
}
