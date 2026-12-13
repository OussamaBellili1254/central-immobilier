import type { TransactionType } from '@/types';

export function formatPrice(price: number | null | undefined, transactionType?: TransactionType): string {
  if (price === null || price === undefined || Number.isNaN(Number(price))) return 'Prix sur demande';
  const formatted = new Intl.NumberFormat('fr-TN', {
    maximumFractionDigits: 0,
  }).format(Number(price));
  const suffix = transactionType === 'location' ? ' DT / mois' : ' DT';
  return `${formatted}${suffix}`;
}

export function formatSurface(surface: number | null | undefined): string {
  if (surface === null || surface === undefined) return '';
  return `${new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 0 }).format(Number(surface))} m²`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-TN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('fr-TN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function formatRelativeDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaine${Math.floor(diffDays / 7) > 1 ? 's' : ''}`;
  return formatDateShort(dateStr);
}

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function buildPropertySlug(title: string, city: string, id: string): string {
  const base = slugify(`${title}-${city}`);
  const shortId = id.replace(/-/g, '').slice(0, 6);
  return `${base}-${shortId}` || shortId;
}

export function extractIdFromSlug(slug: string): string {
  // The short id is the last 6 chars after final dash — but we actually store full slug.
  // We'll query by slug directly; this helper is a fallback.
  const parts = slug.split('-');
  return parts[parts.length - 1] || slug;
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1).trimEnd() + '…';
}

export function getWhatsAppLink(phone: string, message?: string): string {
  const cleaned = phone.replace(/[^0-9+]/g, '').replace(/^\+/, '');
  const base = `https://wa.me/${cleaned}`;
  if (message) return `${base}?text=${encodeURIComponent(message)}`;
  return base;
}

export function getTelLink(phone: string): string {
  return `tel:${phone.replace(/\s/g, '')}`;
}

export function getMailtoLink(email: string, subject?: string): string {
  const base = `mailto:${email}`;
  if (subject) return `${base}?subject=${encodeURIComponent(subject)}`;
  return base;
}

export function propertyLocation(city: string, neighborhood?: string | null): string {
  if (neighborhood && neighborhood.trim()) return `${neighborhood}, ${city}`;
  return city;
}

export function parseNumberInput(value: string): number | null {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
