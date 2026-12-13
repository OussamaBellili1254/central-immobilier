-- CENTRAL IMMOBILIER - Initial schema
-- Production-ready schema for properties, images, inquiries, site settings, and admin profiles.
-- Safe to run in Supabase SQL editor or as a migration.

begin;

-- Extensions
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Utility: updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (linked to auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_email_idx on public.profiles(email);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Prevent role self-escalation: only keep role changes when performed by service_role
-- (service_role bypasses RLS; this trigger is an extra guard).
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Allow when there is no authenticated user context (service_role / SQL editor)
  if auth.uid() is null then
    return new;
  end if;

  -- If an authenticated user tries to change role, block it.
  if new.role is distinct from old.role then
    raise exception 'Changing role is not allowed.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_role_escalation();

-- ---------------------------------------------------------------------------
-- Admin helper (SECURITY DEFINER to avoid RLS recursion)
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Auto-create profile on auth user creation
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin_email boolean;
begin
  is_admin_email := lower(new.email) = lower('oussamabellili@outlook.com');

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when is_admin_email then 'admin' else 'user' end
  )
  on conflict (id) do update
    set email = excluded.email,
        role = case
          when lower(excluded.email) = lower('oussamabellili@outlook.com') then 'admin'
          else public.profiles.role
        end,
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Properties
-- ---------------------------------------------------------------------------
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  transaction_type text not null check (transaction_type in ('vente', 'location')),
  category text not null check (category in (
    'appartement',
    'villa',
    'duplex_triplex',
    'bureau',
    'depot',
    'local_commercial',
    'local_industriel',
    'terrain_agricole',
    'terrain_constructible'
  )),
  price numeric(12,2) not null default 0 check (price >= 0),
  city text not null,
  neighborhood text,
  address text,
  surface_m2 numeric(10,2) check (surface_m2 is null or surface_m2 >= 0),
  bedrooms integer check (bedrooms is null or bedrooms >= 0),
  bathrooms integer check (bathrooms is null or bathrooms >= 0),
  living_rooms integer check (living_rooms is null or living_rooms >= 0),
  floor integer,
  total_floors integer,
  parking boolean not null default false,
  elevator boolean not null default false,
  furnished boolean not null default false,
  garden boolean not null default false,
  terrace boolean not null default false,
  swimming_pool boolean not null default false,
  central_heating boolean not null default false,
  air_conditioning boolean not null default false,
  publication_status text not null default 'draft' check (publication_status in ('draft', 'published')),
  availability_status text not null default 'available' check (availability_status in ('available', 'sold', 'rented')),
  is_featured boolean not null default false,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists properties_slug_idx on public.properties(slug);
create index if not exists properties_publication_idx on public.properties(publication_status);
create index if not exists properties_availability_idx on public.properties(availability_status);
create index if not exists properties_transaction_idx on public.properties(transaction_type);
create index if not exists properties_category_idx on public.properties(category);
create index if not exists properties_city_idx on public.properties(city);
create index if not exists properties_price_idx on public.properties(price);
create index if not exists properties_featured_idx on public.properties(is_featured);
create index if not exists properties_created_at_idx on public.properties(created_at desc);
create index if not exists properties_public_listing_idx
  on public.properties(publication_status, availability_status, created_at desc);

drop trigger if exists trg_properties_updated_at on public.properties;
create trigger trg_properties_updated_at
before update on public.properties
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Property images
-- ---------------------------------------------------------------------------
create table if not exists public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null,
  url text not null,
  is_cover boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists property_images_property_idx on public.property_images(property_id);
create index if not exists property_images_sort_idx on public.property_images(property_id, sort_order);
create index if not exists property_images_cover_idx on public.property_images(property_id, is_cover);

-- ---------------------------------------------------------------------------
-- Inquiries (contact / estimation requests)
-- ---------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  full_name text not null,
  phone text not null,
  email text,
  message text not null,
  inquiry_type text not null default 'contact' check (inquiry_type in ('contact', 'visit', 'estimation', 'general')),
  status text not null default 'new' check (status in ('new', 'contacted', 'completed')),
  source_page text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists inquiries_status_idx on public.inquiries(status);
create index if not exists inquiries_created_at_idx on public.inquiries(created_at desc);
create index if not exists inquiries_property_idx on public.inquiries(property_id);

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at
before update on public.inquiries
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Site settings (single-row table keyed by "main")
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique default 'main',
  agency_name text not null default 'CENTRAL IMMOBILIER',
  phone text not null default '+216 00 000 000',
  phone_secondary text,
  email text not null default 'oussamabellili@outlook.com',
  whatsapp text not null default '+21600000000',
  address text not null default 'Tunis',
  city text not null default 'Tunisie',
  description text not null default 'CENTRAL IMMOBILIER est une agence immobilière basée en Tunisie, spécialisée dans la vente et la location de biens résidentiels et professionnels.',
  facebook_url text,
  instagram_url text,
  linkedin_url text,
  tiktok_url text,
  map_url text,
  hero_title text not null default 'Votre projet immobilier commence ici.',
  hero_subtitle text not null default 'Découvrez une sélection de biens immobiliers en vente et en location en Tunisie.',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

insert into public.site_settings (key)
values ('main')
on conflict (key) do nothing;

-- If the admin auth user already exists, ensure their profile exists and is admin.
insert into public.profiles (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data ->> 'full_name', ''), 'admin'
from auth.users
where lower(email) = lower('oussamabellili@outlook.com')
on conflict (id) do update
set role = 'admin',
    email = excluded.email,
    updated_at = now();

-- ---------------------------------------------------------------------------
-- Grants (required alongside RLS for Supabase anon/authenticated roles)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.properties to anon, authenticated;
grant insert, update, delete on public.properties to authenticated;

grant select on public.property_images to anon, authenticated;
grant insert, update, delete on public.property_images to authenticated;

grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;

grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

grant select, update on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.inquiries enable row level security;
alter table public.site_settings enable row level security;

-- PROFILES
drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "Profiles are updatable by owner" on public.profiles;
create policy "Profiles are updatable by owner"
on public.profiles
for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- No direct insert/delete policies for profiles: created by trigger.

-- PROPERTIES
drop policy if exists "Published properties are publicly readable" on public.properties;
create policy "Published properties are publicly readable"
on public.properties
for select
to anon, authenticated
using (publication_status = 'published' or public.is_admin());

drop policy if exists "Admins can insert properties" on public.properties;
create policy "Admins can insert properties"
on public.properties
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update properties" on public.properties;
create policy "Admins can update properties"
on public.properties
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete properties" on public.properties;
create policy "Admins can delete properties"
on public.properties
for delete
to authenticated
using (public.is_admin());

-- PROPERTY IMAGES
drop policy if exists "Images for published properties are publicly readable" on public.property_images;
create policy "Images for published properties are publicly readable"
on public.property_images
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.properties p
    where p.id = property_images.property_id
      and p.publication_status = 'published'
  )
  or public.is_admin()
);

drop policy if exists "Admins can insert property images" on public.property_images;
create policy "Admins can insert property images"
on public.property_images
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update property images" on public.property_images;
create policy "Admins can update property images"
on public.property_images
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete property images" on public.property_images;
create policy "Admins can delete property images"
on public.property_images
for delete
to authenticated
using (public.is_admin());

-- INQUIRIES
drop policy if exists "Anyone can submit an inquiry" on public.inquiries;
create policy "Anyone can submit an inquiry"
on public.inquiries
for insert
to anon, authenticated
with check (
  length(trim(full_name)) > 0
  and length(trim(phone)) > 0
  and length(trim(message)) > 0
);

drop policy if exists "Admins can read inquiries" on public.inquiries;
create policy "Admins can read inquiries"
on public.inquiries
for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
on public.inquiries
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete inquiries" on public.inquiries;
create policy "Admins can delete inquiries"
on public.inquiries
for delete
to authenticated
using (public.is_admin());

-- SITE SETTINGS
drop policy if exists "Site settings are publicly readable" on public.site_settings;
create policy "Site settings are publicly readable"
on public.site_settings
for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
on public.site_settings
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
on public.site_settings
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Admins can delete site settings" on public.site_settings;
create policy "Admins can delete site settings"
on public.site_settings
for delete
to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage bucket for property images
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'property-images',
  'property-images',
  true,
  15728640, -- 15 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/jpg']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies (on storage.objects)
drop policy if exists "Public read property images" on storage.objects;
create policy "Public read property images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'property-images');

drop policy if exists "Admins can upload property images" on storage.objects;
create policy "Admins can upload property images"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'property-images' and public.is_admin());

drop policy if exists "Admins can update property images" on storage.objects;
create policy "Admins can update property images"
on storage.objects
for update
to authenticated
using (bucket_id = 'property-images' and public.is_admin())
with check (bucket_id = 'property-images' and public.is_admin());

drop policy if exists "Admins can delete property images storage" on storage.objects;
create policy "Admins can delete property images storage"
on storage.objects
for delete
to authenticated
using (bucket_id = 'property-images' and public.is_admin());

commit;
