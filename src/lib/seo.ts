import { SITE_NAME, SITE_URL, toAbsoluteUrl } from '@/components/seo/Seo';
import { BRAND } from '@/lib/constants';
import type { Property } from '@/types';
import { formatPrice, propertyLocation } from '@/lib/format';
import { CATEGORY_MAP, TRANSACTION_LABEL } from '@/lib/constants';

export const SEO_SITE_URL = SITE_URL;
export const SEO_SITE_NAME = SITE_NAME;
export const DEFAULT_OG_IMAGE =
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop';

type SiteInfo = {
  agency_name: string;
  phone: string;
  email: string;
  whatsapp: string;
  address: string;
  city: string;
  description: string;
  facebook_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  tiktok_url: string | null;
};

export function buildOrganizationSchema(settings: SiteInfo) {
  const sameAs = [settings.facebook_url, settings.instagram_url, settings.linkedin_url, settings.tiktok_url].filter(
    Boolean
  ) as string[];

  return {
    '@context': 'https://schema.org',
    '@type': ['RealEstateAgent', 'LocalBusiness'],
    '@id': `${SEO_SITE_URL}/#organization`,
    name: settings.agency_name || BRAND.name,
    url: SEO_SITE_URL,
    image: toAbsoluteUrl('/central-immobilier-logo.png'),
    logo: toAbsoluteUrl('/central-immobilier-logo.png'),
    description:
      settings.description ||
      "CENTRAL IMMOBILIER est une agence immobilière en Tunisie spécialisée dans la vente et la location de biens résidentiels et professionnels.",
    telephone: settings.phone || BRAND.phone,
    email: settings.email || BRAND.email,
    areaServed: [
      { '@type': 'Country', name: 'Tunisia' },
      { '@type': 'City', name: 'Tunis' },
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tunis',
      addressCountry: 'TN',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: settings.phone || BRAND.phone,
      email: settings.email || BRAND.email,
      contactType: 'customer service',
      availableLanguage: ['fr', 'ar'],
      areaServed: 'TN',
    },
    knowsAbout: [
      'Vente immobilière',
      'Location immobilière',
      'Appartement',
      'Villa',
      'Terrain',
      'Bureau',
      'Local commercial',
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SEO_SITE_URL}/#website`,
    url: SEO_SITE_URL,
    name: SEO_SITE_NAME,
    inLanguage: 'fr-TN',
    publisher: { '@id': `${SEO_SITE_URL}/#organization` },
  };
}

export function buildBreadcrumbSchema(items: { name: string; path: string }[]) {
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

export function buildWebPageSchema({
  name,
  description,
  path,
  type = 'WebPage',
}: {
  name: string;
  description: string;
  path: string;
  type?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${toAbsoluteUrl(path)}#webpage`,
    url: toAbsoluteUrl(path),
    name,
    description,
    inLanguage: 'fr-TN',
    isPartOf: { '@id': `${SEO_SITE_URL}/#website` },
    about: { '@id': `${SEO_SITE_URL}/#organization` },
  };
}

function propertySchemaType(category: Property['category']): string {
  switch (category) {
    case 'appartement':
    case 'duplex_triplex':
      return 'Apartment';
    case 'villa':
      return 'House';
    case 'terrain_agricole':
    case 'terrain_constructible':
      return 'Place';
    case 'bureau':
    case 'local_commercial':
    case 'local_industriel':
    case 'depot':
      return 'Place';
    default:
      return 'Residence';
  }
}

function availabilitySchema(status: Property['availability_status']): string {
  switch (status) {
    case 'available':
      return 'https://schema.org/InStock';
    case 'sold':
      return 'https://schema.org/SoldOut';
    case 'rented':
      return 'https://schema.org/SoldOut';
    default:
      return 'https://schema.org/InStock';
  }
}

export function buildPropertySchema(property: Property, imageUrl?: string) {
  const categoryLabel = CATEGORY_MAP[property.category]?.singular || property.category;
  const location = propertyLocation(property.city, property.neighborhood);
  const url = toAbsoluteUrl(`/biens/${property.slug}`);
  const description =
    property.description?.trim() ||
    `${categoryLabel} ${TRANSACTION_LABEL[property.transaction_type].toLowerCase()} à ${location}. ${formatPrice(property.price, property.transaction_type)}.`;
  const images = (property.property_images || [])
    .slice()
    .sort((a, b) => (a.is_cover === b.is_cover ? a.sort_order - b.sort_order : a.is_cover ? -1 : 1))
    .map((img) => img.url)
    .filter(Boolean);

  const mainImage = imageUrl || images[0] || toAbsoluteUrl('/central-immobilier-logo.png');

  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    url,
    name: property.title,
    description,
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
      availability: availabilitySchema(property.availability_status),
      businessFunction:
        property.transaction_type === 'location'
          ? 'http://purl.org/goodrelations/v1#LeaseOut'
          : 'http://purl.org/goodrelations/v1#Sell',
      seller: { '@id': `${SEO_SITE_URL}/#organization` },
    },
    about: {
      '@type': propertySchemaType(property.category),
      name: property.title,
      description,
      address: {
        '@type': 'PostalAddress',
        addressLocality: property.neighborhood || property.city,
        addressRegion: property.city,
        addressCountry: 'TN',
      },
      ...(property.surface_m2
        ? {
            floorSize: {
              '@type': 'QuantitativeValue',
              value: property.surface_m2,
              unitCode: 'MTK',
            },
          }
        : {}),
      ...(property.bedrooms != null ? { numberOfBedrooms: property.bedrooms, numberOfRooms: property.bedrooms } : {}),
      ...(property.bathrooms != null ? { numberOfBathroomsTotal: property.bathrooms } : {}),
    },
    provider: { '@id': `${SEO_SITE_URL}/#organization` },
  };
}
