const SITE_URL = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://central-immobilier.vercel.app').replace(/\/$/, '');

function getSupabaseConfig() {
  const url = (
    process.env.VITE_SUPABASE_URL ||
    process.env.VITE_SUPABASE_PROJECT_URL ||
    process.env.SUPABASE_URL ||
    ''
  ).trim();
  const key = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.VITE_SUPABASE_PUBLIC_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLIC_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return { url, key };
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>` : null,
    changefreq ? `    <changefreq>${changefreq}</changefreq>` : null,
    priority ? `    <priority>${priority}</priority>` : null,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

async function fetchPublishedProperties() {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return [];

  const endpoint =
    `${url}/rest/v1/properties` +
    `?select=slug,updated_at,published_at,category,transaction_type,city` +
    `&publication_status=eq.published` +
    `&order=updated_at.desc` +
    `&limit=5000`;

  const response = await fetch(endpoint, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    console.error('[sitemap] Supabase query failed', response.status);
    return [];
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

function buildStaticEntries() {
  const today = new Date().toISOString().slice(0, 10);
  return [
    { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/biens`, lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_URL}/biens?transaction=vente`, lastmod: today, changefreq: 'daily', priority: '0.8' },
    { loc: `${SITE_URL}/biens?transaction=location`, lastmod: today, changefreq: 'daily', priority: '0.8' },
    { loc: `${SITE_URL}/confier-mon-bien`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_URL}/a-propos`, lastmod: today, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_URL}/contact`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
  ];
}

export default async function handler(req, res) {
  try {
    const properties = await fetchPublishedProperties();

    const propertyEntries = properties
      .filter((p) => p && p.slug)
      .map((p) => ({
        loc: `${SITE_URL}/biens/${encodeURIComponent(p.slug)}`,
        lastmod: formatDate(p.updated_at || p.published_at),
        changefreq: 'weekly',
        priority: '0.8',
      }));

    const entries = [...buildStaticEntries(), ...propertyEntries];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries.map(urlEntry),
      '</urlset>',
      '',
    ].join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).send(xml);
  } catch (error) {
    console.error('[sitemap] Unexpected error', error);
    // Fallback: serve a minimal static sitemap rather than a 500
    const fallback = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...buildStaticEntries().map(urlEntry),
      '</urlset>',
      '',
    ].join('\n');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    res.status(200).send(fallback);
  }
}
