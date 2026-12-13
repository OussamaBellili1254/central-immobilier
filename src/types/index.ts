export type TransactionType = 'vente' | 'location';

export type PropertyCategory =
  | 'appartement'
  | 'villa'
  | 'duplex_triplex'
  | 'bureau'
  | 'depot'
  | 'local_commercial'
  | 'local_industriel'
  | 'terrain_agricole'
  | 'terrain_constructible';

export type PublicationStatus = 'draft' | 'published';
export type AvailabilityStatus = 'available' | 'sold' | 'rented';
export type InquiryStatus = 'new' | 'contacted' | 'completed';
export type InquiryType = 'contact' | 'visit' | 'estimation' | 'general';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'admin' | 'user';
  created_at: string;
  updated_at: string;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  transaction_type: TransactionType;
  category: PropertyCategory;
  price: number;
  city: string;
  neighborhood: string | null;
  address: string | null;
  surface_m2: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  living_rooms: number | null;
  floor: number | null;
  total_floors: number | null;
  parking: boolean;
  elevator: boolean;
  furnished: boolean;
  garden: boolean;
  terrace: boolean;
  swimming_pool: boolean;
  central_heating: boolean;
  air_conditioning: boolean;
  publication_status: PublicationStatus;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  // joined
  property_images?: PropertyImage[];
}

export interface PropertyImage {
  id: string;
  property_id: string;
  storage_path: string;
  url: string;
  is_cover: boolean;
  sort_order: number;
  created_at: string;
}

export interface Inquiry {
  id: string;
  property_id: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  message: string;
  inquiry_type: InquiryType;
  status: InquiryStatus;
  source_page: string | null;
  created_at: string;
  updated_at: string;
  // joined
  property?: Pick<Property, 'id' | 'title' | 'slug'> | null;
}

export interface SiteSettings {
  id: string;
  key: string;
  agency_name: string;
  phone: string;
  phone_secondary: string | null;
  email: string;
  whatsapp: string;
  address: string;
  city: string;
  description: string;
  facebook_url: string | null;
  instagram_url: string | null;
  linkedin_url: string | null;
  tiktok_url: string | null;
  map_url: string | null;
  hero_title: string;
  hero_subtitle: string;
  updated_at: string;
}

export interface PropertyFilters {
  transaction?: TransactionType | '';
  category?: PropertyCategory | '';
  city?: string;
  neighborhood?: string;
  minPrice?: string;
  maxPrice?: string;
  minSurface?: string;
  maxSurface?: string;
  bedrooms?: string;
  bathrooms?: string;
  furnished?: boolean | '';
  parking?: boolean | '';
  q?: string;
  sort?: 'recent' | 'price_asc' | 'price_desc' | 'surface_desc';
  page?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
}
