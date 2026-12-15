import type { PropertyCategory, TransactionType, AvailabilityStatus, PublicationStatus, InquiryStatus } from '@/types';

export const BRAND = {
  name: 'CENTRAL IMMOBILIER',
  shortName: 'Central Immobilier',
  tagline: 'Votre projet immobilier commence ici.',
  subtitle: 'Découvrez une sélection de biens immobiliers en vente et en location en Tunisie.',
  email: 'oussamabellili@outlook.com',
  phone: '+216 20 320 948',
  whatsapp: '+21620320948',
  address: 'Tunis, Tunisie',
  city: 'Tunis',
};

export const BRAND_LOGO_SRC = '/central-immobilier-logo.png';
export const BRAND_LOGO_ALT = 'CENTRAL IMMOBILIER';

export const CATEGORIES: { value: PropertyCategory; label: string; singular: string }[] = [
  { value: 'appartement', label: 'Appartements', singular: 'Appartement' },
  { value: 'villa', label: 'Villas', singular: 'Villa' },
  { value: 'duplex_triplex', label: 'Duplex & Triplex', singular: 'Duplex / Triplex' },
  { value: 'bureau', label: 'Bureaux', singular: 'Bureau' },
  { value: 'depot', label: 'Dépôts', singular: 'Dépôt' },
  { value: 'local_commercial', label: 'Locaux commerciaux', singular: 'Local commercial' },
  { value: 'local_industriel', label: 'Locaux industriels', singular: 'Local industriel' },
  { value: 'terrain_agricole', label: 'Terrains agricoles', singular: 'Terrain agricole' },
  { value: 'terrain_constructible', label: 'Terrains constructibles', singular: 'Terrain constructible' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.value, c])) as Record<
  PropertyCategory,
  (typeof CATEGORIES)[number]
>;

export const TRANSACTION_TYPES: { value: TransactionType; label: string }[] = [
  { value: 'vente', label: 'Vente' },
  { value: 'location', label: 'Location' },
];

export const TRANSACTION_LABEL: Record<TransactionType, string> = {
  vente: 'Vente',
  location: 'Location',
};

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  available: 'Disponible',
  sold: 'Vendu',
  rented: 'Loué',
};

export const PUBLICATION_LABEL: Record<PublicationStatus, string> = {
  draft: 'Brouillon',
  published: 'Publié',
};

export const INQUIRY_STATUS_LABEL: Record<InquiryStatus, string> = {
  new: 'Nouveau',
  contacted: 'Contacté',
  completed: 'Clôturé',
};

export const CITIES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'La Marsa',
  'Carthage',
  'Sidi Bou Saïd',
  'Le Kram',
  'La Goulette',
  'Bardo',
  'Manouba',
  'Lac 1',
  'Lac 2',
  'Les Berges du Lac',
  'Jardins de Carthage',
  'Menzah',
  'Ennasr',
  'Aouina',
  'Soukra',
  'Raoued',
  'Gammarth',
  'Hammamet',
  'Nabeul',
  'Sousse',
  'Monastir',
  'Sfax',
  'Bizerte',
  'Autre',
];

export const BEDROOM_OPTIONS = ['1', '2', '3', '4', '5', '6+'];
export const BATHROOM_OPTIONS = ['1', '2', '3', '4+'];

export const SORT_OPTIONS = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'surface_desc', label: 'Surface décroissante' },
];

export const PROPERTY_FEATURES = [
  { key: 'parking', label: 'Parking', icon: 'Car' },
  { key: 'elevator', label: 'Ascenseur', icon: 'ArrowUpDown' },
  { key: 'furnished', label: 'Meublé', icon: 'Sofa' },
  { key: 'garden', label: 'Jardin', icon: 'Trees' },
  { key: 'terrace', label: 'Terrasse', icon: 'Sun' },
  { key: 'swimming_pool', label: 'Piscine', icon: 'Waves' },
  { key: 'central_heating', label: 'Chauffage central', icon: 'Flame' },
  { key: 'air_conditioning', label: 'Climatisation', icon: 'Snowflake' },
] as const;

export type FeatureKey = (typeof PROPERTY_FEATURES)[number]['key'];

export const ADMIN_EMAIL = 'oussamabellili@outlook.com';

export const PAGE_SIZE = 12;
