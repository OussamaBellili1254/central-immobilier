import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE_URL = (process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://central-immobilier.vercel.app').replace(/\/$/, '');
const SITE_NAME = 'CENTRAL IMMOBILIER';
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop';

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toAbsoluteUrl(url) {
  if (!url) return SITE_URL;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function formatPrice(price, transactionType) {
  if (price === null || price === undefined || Number.isNaN(Number(price))) return 'Prix sur demande';
  const formatted = new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 0 }).format(Number(price));
  return `${formatted} DT${transactionType === 'location' ? ' / mois' : ''}`;
}

function propertyLocation(city, neighborhood) {
  if (neighborhood && String(neighborhood).trim()) return `${neighborhood}, ${city}`;
  return city || 'Tunisie';
}

function categorySingular(category) {
  const map = {
    appartement: 'Appartement',
    villa: 'Villa',
    duplex_triplex: 'Duplex / Triplex',
    bureau: 'Bureau',
    depot: 'Dépôt',
    local_commercial: 'Local commercial',
    local_industriel: 'Local industriel',
    terrain_agricole: 'Terrain agricole',
    terrain_constructible: 'Terrain constructible',
  };
  return map[category] || 'Bien immobilier';
}

function categoryLabel(category) {
  const map = {
    appartement: 'Appartements',
    villa: 'Villas',
    duplex_triplex: 'Duplex & Triplex',
    bureau: 'Bureaux',
    depot: 'Dépôts',
    local_commercial: 'Locaux commerciaux',
    local_industriel: 'Locaux industriels',
    terrain_agricole: 'Terrains agricoles',
    terrain_constructible: 'Terrains constructibles',
  };
  return map[category] || 'Biens immobiliers';
}

function txLabel(tx) {
  return tx === 'location' ? 'Location' : 'Vente';
}

function buildMetaTags({ title, description, canonical, image, type = 'website', noindex = false, jsonLd = [] }) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Agence immobilière en Tunisie`;
  const canonicalUrl = toAbsoluteUrl(canonical || '/');
  const imageUrl = toAbsoluteUrl(image || DEFAULT_IMAGE);
  const robots = noindex
    ? 'noindex, nofollow, noarchive'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];

  const tags = [
    `<title>${escapeHtml(fullTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
    `<meta name="googlebot" content="${escapeHtml(robots)}" />`,
    `<meta name="author" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta name="geo.region" content="TN" />`,
    `<meta name="geo.placename" content="Tunis" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    `<meta property="og:locale" content="fr_TN" />`,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    ...items.filter(Boolean).map((item) => `<script type="application/ld+json">${JSON.stringify(item)}</script>`),
  ];

  return { tags: tags.join('\n    '), fullTitle, canonicalUrl };
}

function injectHtml(template, { title, description, canonical, image, type, noindex, jsonLd, bodyContent }) {
  const { tags } = buildMetaTags({ title, description, canonical, image, type, noindex, jsonLd });

  let html = template;
  // Replace title
  html = html.replace(/<title>[^<]*<\/title>/i, '');
  // Remove existing meta/links that we'll replace
  html = html.replace(/<meta\s+name="description"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="robots"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="googlebot"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="author"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="geo\.[^"]+"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="keywords"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+property="og:[^"]+"[^>]*>\s*/gi, '');
  html = html.replace(/<meta\s+name="twitter:[^"]+"[^>]*>\s*/gi, '');
  html = html.replace(/<link\s+rel="canonical"[^>]*>\s*/gi, '');

  html = html.replace('</head>', `    ${tags}\n  </head>`);

  // Inject prerendered content into #root for crawlers (React createRoot will replace it on mount)
  if (bodyContent) {
    html = html.replace('<div id="root"></div>', `<div id="root">${bodyContent}</div>`);
  }
  return html;
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeRouteHtml(route, html) {
  const clean = route === '/' ? '' : route.replace(/^\/+|\/+$/g, '');
  const outDir = clean ? path.join(DIST, clean) : DIST;
  ensureDir(outDir);
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log(`[prerender] wrote ${route}`);
}

function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/central-immobilier-logo.png`,
    logo: `${SITE_URL}/central-immobilier-logo.png`,
    telephone: '+216 20 320 948',
    email: 'oussamabellili@outlook.com',
    description: "CENTRAL IMMOBILIER est une agence immobilière en Tunisie spécialisée dans la vente et la location de biens résidentiels et professionnels.",
    areaServed: [{ '@type': 'Country', name: 'Tunisia' }, { '@type': 'City', name: 'Tunis' }],
    address: { '@type': 'PostalAddress', addressLocality: 'Tunis', addressCountry: 'TN' },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+216 20 320 948',
      email: 'oussamabellili@outlook.com',
      contactType: 'customer service',
      availableLanguage: ['fr', 'ar'],
      areaServed: 'TN',
    },
  };
}

function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: 'fr-TN',
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

function webPageSchema({ name, description, path, type = 'WebPage' }) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${toAbsoluteUrl(path)}#webpage`,
    url: toAbsoluteUrl(path),
    name,
    description,
    inLanguage: 'fr-TN',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
  };
}

function propertySchema(property, imageUrl) {
  const category = categorySingular(property.category);
  const location = propertyLocation(property.city, property.neighborhood);
  const url = toAbsoluteUrl(`/biens/${property.slug}`);
  const desc = (property.description || '').trim() || `${category} ${property.transaction_type === 'location' ? 'à louer' : 'à vendre'} à ${location}. ${formatPrice(property.price, property.transaction_type)}.`;
  const images = (property.property_images || [])
    .slice()
    .sort((a, b) => (a.is_cover === b.is_cover ? (a.sort_order || 0) - (b.sort_order || 0) : a.is_cover ? -1 : 1))
    .map((img) => img.url)
    .filter(Boolean);
  const mainImage = imageUrl || images[0] || `${SITE_URL}/central-immobilier-logo.png`;

  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    url,
    name: property.title,
    description: desc,
    image: images.length > 0 ? images : [mainImage],
    datePosted: property.published_at || property.created_at,
    dateModified: property.updated_at,
    inLanguage: 'fr-TN',
    mainEntityOfPage: url,
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'TND',
      price: property.price,
      availability: property.availability_status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
      seller: { '@id': `${SITE_URL}/#organization` },
    },
    about: {
      '@type': property.category === 'appartement' || property.category === 'duplex_triplex' ? 'Apartment' : property.category === 'villa' ? 'House' : 'Place',
      name: property.title,
      description: desc,
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.neighborhood || property.city,
        addressRegion: property.city,
        addressCountry: 'TN',
      },
      ...(property.surface_m2 ? { floorSize: { '@type': 'QuantitativeValue', value: property.surface_m2, unitCode: 'MTK' } } : {}),
      ...(property.bedrooms != null ? { numberOfBedrooms: property.bedrooms, numberOfRooms: property.bedrooms } : {}),
      ...(property.bathrooms != null ? { numberOfBathroomsTotal: property.bathrooms } : {}),
    },
    provider: { '@id': `${SITE_URL}/#organization` },
  };
}

function navHtml() {
  return `
    <header>
      <a href="/">${escapeHtml(SITE_NAME)}</a>
      <nav>
        <a href="/">Accueil</a>
        <a href="/biens">Nos biens</a>
        <a href="/biens?transaction=vente">Vente</a>
        <a href="/biens?transaction=location">Location</a>
        <a href="/confier-mon-bien">Confier mon bien</a>
        <a href="/a-propos">À propos</a>
        <a href="/contact">Contact</a>
      </nav>
    </header>`;
}

function footerHtml() {
  return `
    <footer>
      <p>${escapeHtml(SITE_NAME)} — Agence immobilière en Tunisie</p>
      <p>Téléphone : +216 20 320 948</p>
      <p>Email : oussamabellili@outlook.com</p>
      <p>Tunis, Tunisie</p>
      <p><a href="https://wa.me/21620320948">WhatsApp</a></p>
    </footer>`;
}

async function fetchPublishedProperties() {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    console.warn('[prerender] Supabase env vars missing; skipping property prerender.');
    return [];
  }
  const endpoint =
    `${url}/rest/v1/properties` +
    `?select=id,title,slug,description,transaction_type,category,price,city,neighborhood,address,surface_m2,bedrooms,bathrooms,publication_status,availability_status,published_at,created_at,updated_at,property_images(id,url,is_cover,sort_order)` +
    `&publication_status=eq.published` +
    `&order=updated_at.desc` +
    `&limit=5000`;

  try {
    const response = await fetch(endpoint, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
    });
    if (!response.ok) {
      console.error('[prerender] Supabase query failed', response.status, await response.text().catch(() => ''));
      return [];
    }
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn('[prerender] Could not fetch properties from Supabase; continuing without property prerender.', err?.message || err);
    return [];
  }
}

function buildPropertyBody(property) {
  const category = categorySingular(property.category);
  const catLabel = categoryLabel(property.category);
  const location = propertyLocation(property.city, property.neighborhood);
  const tx = property.transaction_type === 'location' ? 'à louer' : 'à vendre';
  const price = formatPrice(property.price, property.transaction_type);
  const images = (property.property_images || [])
    .slice()
    .sort((a, b) => (a.is_cover === b.is_cover ? (a.sort_order || 0) - (b.sort_order || 0) : a.is_cover ? -1 : 1));
  const cover = images[0]?.url || '';

  const details = [
    ['Type', category],
    ['Transaction', txLabel(property.transaction_type)],
    ['Prix', price],
    ['Ville', property.city || '—'],
    ['Quartier', property.neighborhood || '—'],
    property.surface_m2 ? ['Surface', `${property.surface_m2} m²`] : null,
    property.bedrooms != null ? ['Chambres', String(property.bedrooms)] : null,
    property.bathrooms != null ? ['Salles de bain', String(property.bathrooms)] : null,
  ].filter(Boolean);

  const detailsHtml = details
    .map(([label, value]) => `<li><strong>${escapeHtml(label)} :</strong> ${escapeHtml(value)}</li>`)
    .join('');

  const similarLinks = `
    <p><a href="/biens?category=${encodeURIComponent(property.category)}">Voir d'autres ${escapeHtml(catLabel.toLowerCase())}</a></p>
    <p><a href="/biens?transaction=${encodeURIComponent(property.transaction_type)}">Voir les biens en ${escapeHtml(property.transaction_type)}</a></p>
    <p><a href="/biens?city=${encodeURIComponent(property.city || '')}">Voir les biens à ${escapeHtml(property.city || 'Tunis')}</a></p>`;

  return `
    ${navHtml()}
    <main>
      <nav aria-label="Fil d'Ariane">
        <a href="/">Accueil</a> / <a href="/biens">Nos biens</a> / <a href="/biens?category=${encodeURIComponent(property.category)}">${escapeHtml(catLabel)}</a> / <span>${escapeHtml(property.title)}</span>
      </nav>
      <article>
        <p>${escapeHtml(category)} ${escapeHtml(tx)}</p>
        <h1>${escapeHtml(property.title)}</h1>
        <p>${escapeHtml(location)}</p>
        <p><strong>${escapeHtml(price)}</strong></p>
        ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(property.title)} - ${escapeHtml(category)} ${escapeHtml(tx)} à ${escapeHtml(location)}" width="1200" height="800" />` : ''}
        ${property.description ? `<h2>Description</h2><p>${escapeHtml(property.description)}</p>` : ''}
        <h2>Caractéristiques</h2>
        <ul>${detailsHtml}</ul>
        <h2>Contacter CENTRAL IMMOBILIER</h2>
        <p>Ce bien vous intéresse ? Contactez CENTRAL IMMOBILIER pour plus d'informations ou pour organiser une visite.</p>
        <p><a href="tel:+21620320948">+216 20 320 948</a></p>
        <p><a href="https://wa.me/21620320948">WhatsApp</a></p>
        <p><a href="mailto:oussamabellili@outlook.com">oussamabellili@outlook.com</a></p>
        <p><a href="/contact">Page contact</a></p>
        <h2>Biens similaires</h2>
        ${similarLinks}
      </article>
    </main>
    ${footerHtml()}`;
}

function buildFixedPages(template, properties) {
  const org = organizationSchema();
  const site = websiteSchema();

  const pages = [
    {
      route: '/',
      title: 'Agence immobilière en Tunisie — Vente et location à Tunis',
      description: "CENTRAL IMMOBILIER, agence immobilière en Tunisie. Découvrez des appartements, villas, bureaux, locaux et terrains à vendre ou à louer à Tunis et partout en Tunisie.",
      canonical: '/',
      image: DEFAULT_IMAGE,
      type: 'website',
      jsonLd: [
        org,
        site,
        webPageSchema({
          name: 'Agence immobilière en Tunisie — CENTRAL IMMOBILIER',
          description: "CENTRAL IMMOBILIER, agence immobilière en Tunisie. Achat, vente et location de biens immobiliers à Tunis et partout en Tunisie.",
          path: '/',
        }),
        breadcrumbSchema([{ name: 'Accueil', path: '/' }]),
      ],
      bodyContent: `
        ${navHtml()}
        <main>
          <h1>CENTRAL IMMOBILIER — Agence immobilière en Tunisie</h1>
          <p>Votre projet immobilier commence ici. CENTRAL IMMOBILIER accompagne les particuliers et les professionnels pour l'achat, la vente et la location de biens immobiliers en Tunisie.</p>
          <h2>Nos types de biens</h2>
          <ul>
            <li><a href="/biens?category=appartement">Appartements</a></li>
            <li><a href="/biens?category=villa">Villas</a></li>
            <li><a href="/biens?category=duplex_triplex">Duplex &amp; Triplex</a></li>
            <li><a href="/biens?category=bureau">Bureaux</a></li>
            <li><a href="/biens?category=local_commercial">Locaux commerciaux</a></li>
            <li><a href="/biens?category=local_industriel">Locaux industriels</a></li>
            <li><a href="/biens?category=terrain_agricole">Terrains agricoles</a></li>
            <li><a href="/biens?category=terrain_constructible">Terrains constructibles</a></li>
          </ul>
          <h2>Biens immobiliers à vendre et à louer</h2>
          <p><a href="/biens?transaction=vente">Voir les biens à vendre</a> · <a href="/biens?transaction=location">Voir les biens à louer</a> · <a href="/biens">Voir tous les biens</a></p>
          <h2>Immobilier à Tunis et en Tunisie</h2>
          <p>CENTRAL IMMOBILIER intervient notamment à Tunis, La Marsa, Carthage, Sidi Bou Saïd, Les Berges du Lac, Ariana, La Soukra, El Menzah, Ennasr, Gammarth, Hammamet et Sousse.</p>
          <ul>
            <li><a href="/biens?city=Tunis">Immobilier à Tunis</a></li>
            <li><a href="/biens?city=Ariana">Immobilier à Ariana</a></li>
            <li><a href="/biens?city=Soukra">Immobilier à La Soukra</a></li>
            <li><a href="/biens?city=Menzah">Immobilier au Menzah</a></li>
            <li><a href="/biens?city=Les+Berges+du+Lac">Immobilier aux Berges du Lac</a></li>
            <li><a href="/biens?city=Sousse">Immobilier à Sousse</a></li>
            <li><a href="/biens?city=Hammamet">Immobilier à Hammamet</a></li>
          </ul>
          <h2>Confier votre bien</h2>
          <p>Vous souhaitez vendre ou louer votre bien ? <a href="/confier-mon-bien">Confiez votre bien à CENTRAL IMMOBILIER</a> pour une estimation et un accompagnement professionnel.</p>
          <h2>Contact</h2>
          <p>Contactez notre agence pour votre projet immobilier : <a href="/contact">page contact</a>, téléphone <a href="tel:+21620320948">+216 20 320 948</a>, WhatsApp <a href="https://wa.me/21620320948">+216 20 320 948</a>.</p>
        </main>
        ${footerHtml()}`,
    },
    {
      route: '/biens',
      title: 'Biens immobiliers en Tunisie — Vente et location',
      description: "Découvrez nos biens immobiliers en Tunisie. Appartements, villas, bureaux, locaux et terrains à vendre ou à louer avec CENTRAL IMMOBILIER.",
      canonical: '/biens',
      image: DEFAULT_IMAGE,
      type: 'website',
      jsonLd: [
        org,
        webPageSchema({ name: 'Biens immobiliers en Tunisie — Vente et location', description: "Catalogue de biens immobiliers en vente et en location en Tunisie.", path: '/biens', type: 'CollectionPage' }),
        breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Nos biens', path: '/biens' }]),
      ],
      bodyContent: `
        ${navHtml()}
        <main>
          <h1>Nos biens immobiliers en Tunisie</h1>
          <p>Découvrez les biens immobiliers proposés par CENTRAL IMMOBILIER en vente et en location en Tunisie.</p>
          <p><a href="/biens?transaction=vente">Biens à vendre</a> · <a href="/biens?transaction=location">Biens à louer</a></p>
          <h2>Catégories</h2>
          <ul>
            <li><a href="/biens?category=appartement">Appartements</a></li>
            <li><a href="/biens?category=villa">Villas</a></li>
            <li><a href="/biens?category=duplex_triplex">Duplex &amp; Triplex</a></li>
            <li><a href="/biens?category=bureau">Bureaux</a></li>
            <li><a href="/biens?category=depot">Dépôts</a></li>
            <li><a href="/biens?category=local_commercial">Locaux commerciaux</a></li>
            <li><a href="/biens?category=local_industriel">Locaux industriels</a></li>
            <li><a href="/biens?category=terrain_agricole">Terrains agricoles</a></li>
            <li><a href="/biens?category=terrain_constructible">Terrains constructibles</a></li>
          </ul>
          ${properties.length > 0 ? `<h2>Biens disponibles</h2><ul>${properties.slice(0, 100).map((p) => {
            const loc = propertyLocation(p.city, p.neighborhood);
            const tx = p.transaction_type === 'location' ? 'à louer' : 'à vendre';
            return `<li><a href="/biens/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a> — ${escapeHtml(categorySingular(p.category))} ${escapeHtml(tx)} à ${escapeHtml(loc)} — ${escapeHtml(formatPrice(p.price, p.transaction_type))}</li>`;
          }).join('')}</ul>` : '<p>Contactez CENTRAL IMMOBILIER pour découvrir les opportunités disponibles.</p>'}
        </main>
        ${footerHtml()}`,
    },
    {
      route: '/a-propos',
      title: 'À propos — Agence immobilière en Tunisie',
      description: "Découvrez CENTRAL IMMOBILIER, agence immobilière en Tunisie. Une équipe engagée pour accompagner vos projets de vente, d'achat et de location avec confiance et rigueur.",
      canonical: '/a-propos',
      image: DEFAULT_IMAGE,
      type: 'website',
      jsonLd: [
        org,
        webPageSchema({ name: 'À propos de CENTRAL IMMOBILIER', description: "Découvrez CENTRAL IMMOBILIER, agence immobilière en Tunisie.", path: '/a-propos', type: 'AboutPage' }),
        breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'À propos', path: '/a-propos' }]),
      ],
      bodyContent: `
        ${navHtml()}
        <main>
          <h1>À propos de CENTRAL IMMOBILIER</h1>
          <p>CENTRAL IMMOBILIER est une agence immobilière basée en Tunisie, spécialisée dans la vente et la location de biens résidentiels et professionnels.</p>
          <p>Notre mission est d'accompagner les particuliers et les professionnels avec confiance, rigueur et une connaissance précise du marché local.</p>
          <h2>Nos services</h2>
          <ul>
            <li>Achat et location de biens immobiliers</li>
            <li>Vente et mise en valeur de votre bien</li>
            <li>Conseil et accompagnement immobilier en Tunisie</li>
          </ul>
          <p><a href="/contact">Contacter CENTRAL IMMOBILIER</a></p>
        </main>
        ${footerHtml()}`,
    },
    {
      route: '/contact',
      title: 'Contact — Agence immobilière en Tunisie',
      description: "Contactez CENTRAL IMMOBILIER pour votre projet immobilier en Tunisie. Achat, vente ou location : notre équipe vous répond par téléphone, WhatsApp ou formulaire.",
      canonical: '/contact',
      image: DEFAULT_IMAGE,
      type: 'website',
      jsonLd: [
        org,
        webPageSchema({ name: 'Contacter CENTRAL IMMOBILIER', description: "Contactez CENTRAL IMMOBILIER pour votre projet immobilier en Tunisie.", path: '/contact', type: 'ContactPage' }),
        breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Contact', path: '/contact' }]),
      ],
      bodyContent: `
        ${navHtml()}
        <main>
          <h1>Contacter CENTRAL IMMOBILIER</h1>
          <p>Notre équipe est à votre écoute pour tout projet d'achat, de vente ou de location en Tunisie.</p>
          <h2>Coordonnées</h2>
          <p>Téléphone : <a href="tel:+21620320948">+216 20 320 948</a></p>
          <p>WhatsApp : <a href="https://wa.me/21620320948">+216 20 320 948</a></p>
          <p>Email : <a href="mailto:oussamabellili@outlook.com">oussamabellili@outlook.com</a></p>
          <p>Adresse : Tunis, Tunisie</p>
        </main>
        ${footerHtml()}`,
    },
    {
      route: '/confier-mon-bien',
      title: 'Confier mon bien — Vente et location en Tunisie',
      description: "Confiez la vente ou la location de votre bien à CENTRAL IMMOBILIER. Estimation, mise en valeur et accompagnement professionnel en Tunisie.",
      canonical: '/confier-mon-bien',
      image: DEFAULT_IMAGE,
      type: 'website',
      jsonLd: [
        org,
        webPageSchema({ name: 'Confier mon bien à CENTRAL IMMOBILIER', description: "Confiez la vente ou la location de votre bien à CENTRAL IMMOBILIER en Tunisie.", path: '/confier-mon-bien', type: 'WebPage' }),
        breadcrumbSchema([{ name: 'Accueil', path: '/' }, { name: 'Confier mon bien', path: '/confier-mon-bien' }]),
      ],
      bodyContent: `
        ${navHtml()}
        <main>
          <h1>Confier mon bien à CENTRAL IMMOBILIER</h1>
          <p>Vous souhaitez vendre ou louer votre bien en Tunisie ? CENTRAL IMMOBILIER vous accompagne avec une estimation adaptée, une mise en valeur professionnelle et un suivi sérieux jusqu'à la conclusion.</p>
          <h2>Nos engagements</h2>
          <ul>
            <li>Estimation adaptée au marché tunisien</li>
            <li>Mise en valeur professionnelle de votre bien</li>
            <li>Sélection sérieuse des acquéreurs ou locataires</li>
            <li>Accompagnement jusqu'à la signature</li>
          </ul>
          <p><a href="/contact">Nous contacter</a></p>
        </main>
        ${footerHtml()}`,
    },
  ];

  for (const page of pages) {
    const html = injectHtml(template, page);
    writeRouteHtml(page.route, html);
  }
}

function buildPropertyPages(template, properties) {
  for (const property of properties) {
    if (!property.slug) continue;
    const category = categorySingular(property.category);
    const location = propertyLocation(property.city, property.neighborhood);
    const tx = property.transaction_type === 'location' ? 'à louer' : 'à vendre';
    const price = formatPrice(property.price, property.transaction_type);

    const seoTitle = `${property.title} — ${category} ${tx} à ${location}`;
    const base = `${category} ${tx} à ${location} · ${price}${property.surface_m2 ? ` · ${property.surface_m2} m²` : ''}${property.bedrooms != null ? ` · ${property.bedrooms} chambre${property.bedrooms > 1 ? 's' : ''}` : ''}`;
    const seoDescription = property.description
      ? `${base}. ${property.description.slice(0, 120).trim()}${property.description.length > 120 ? '…' : ''}`
      : `${base}. Découvrez ce bien immobilier proposé par CENTRAL IMMOBILIER en Tunisie.`;

    const images = (property.property_images || [])
      .slice()
      .sort((a, b) => (a.is_cover === b.is_cover ? (a.sort_order || 0) - (b.sort_order || 0) : a.is_cover ? -1 : 1));
    const cover = images[0]?.url || DEFAULT_IMAGE;

    const html = injectHtml(template, {
      title: seoTitle,
      description: seoDescription,
      canonical: `/biens/${property.slug}`,
      image: cover,
      type: 'article',
      jsonLd: [
        propertySchema(property, cover),
        breadcrumbSchema([
          { name: 'Accueil', path: '/' },
          { name: 'Nos biens', path: '/biens' },
          { name: categoryLabel(property.category), path: `/biens?category=${property.category}` },
          { name: property.title, path: `/biens/${property.slug}` },
        ]),
      ],
      bodyContent: buildPropertyBody(property),
    });

    writeRouteHtml(`/biens/${property.slug}`, html);
  }
}

function buildSitemapXml(properties) {
  const today = new Date().toISOString().slice(0, 10);
  const staticEntries = [
    { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'daily', priority: '1.0' },
    { loc: `${SITE_URL}/biens`, lastmod: today, changefreq: 'daily', priority: '0.9' },
    { loc: `${SITE_URL}/biens?transaction=vente`, lastmod: today, changefreq: 'daily', priority: '0.8' },
    { loc: `${SITE_URL}/biens?transaction=location`, lastmod: today, changefreq: 'daily', priority: '0.8' },
    { loc: `${SITE_URL}/confier-mon-bien`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
    { loc: `${SITE_URL}/a-propos`, lastmod: today, changefreq: 'monthly', priority: '0.6' },
    { loc: `${SITE_URL}/contact`, lastmod: today, changefreq: 'monthly', priority: '0.7' },
  ];

  const propertyEntries = properties
    .filter((p) => p && p.slug)
    .map((p) => ({
      loc: `${SITE_URL}/biens/${encodeURIComponent(p.slug)}`,
      lastmod: formatDate(p.updated_at || p.published_at) || today,
      changefreq: 'weekly',
      priority: '0.8',
    }));

  const entries = [...staticEntries, ...propertyEntries];
  const body = entries
    .map((e) =>
      [
        '  <url>',
        `    <loc>${escapeXml(e.loc)}</loc>`,
        e.lastmod ? `    <lastmod>${escapeXml(e.lastmod)}</lastmod>` : null,
        e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
        e.priority ? `    <priority>${e.priority}</priority>` : null,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n')
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

async function main() {
  loadDotEnv();

  if (!fs.existsSync(DIST)) {
    console.error('[prerender] dist/ not found. Run vite build first.');
    process.exit(1);
  }

  const templatePath = path.join(DIST, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf8');

  // Neutral SPA fallback shell for routes without a prerendered HTML file.
  // (Vercel rewrite points unknown routes here so they don't inherit home-page meta.)
  const shell = template
    .replace(/<link\s+rel="canonical"[^>]*>\s*/i, '')
    .replace(/<meta\s+property="og:url"[^>]*>\s*/i, '');
  fs.writeFileSync(path.join(DIST, 'app-shell.html'), shell, 'utf8');
  console.log('[prerender] wrote dist/app-shell.html fallback');

  const properties = await fetchPublishedProperties();
  console.log(`[prerender] published properties: ${properties.length}`);

  buildFixedPages(template, properties);
  buildPropertyPages(template, properties);

  // Static sitemap fallback (Vercel serves /sitemap.xml via /api/sitemap rewrite, but this is useful as a fallback)
  const sitemapXml = buildSitemapXml(properties);
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log('[prerender] wrote dist/sitemap.xml fallback');

  // Also write a copy of robots.txt into dist (Vite copies public/ but be explicit)
  const robotsSrc = path.join(ROOT, 'public', 'robots.txt');
  if (fs.existsSync(robotsSrc)) {
    fs.copyFileSync(robotsSrc, path.join(DIST, 'robots.txt'));
  }

  console.log('[prerender] done');
}

main().catch((err) => {
  console.error('[prerender] failed (non-fatal; SPA build remains deployable)', err);
  process.exit(0);
});
