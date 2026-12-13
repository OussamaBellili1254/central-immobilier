import { useCallback, useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Property, PropertyFilters, PaginatedResult } from '@/types';
import { PAGE_SIZE } from '@/lib/constants';

export function usePublicProperties(filters: PropertyFilters) {
  const [result, setResult] = useState<PaginatedResult<Property>>({
    data: [],
    count: 0,
    page: 1,
    pageSize: PAGE_SIZE,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const page = filters.page && filters.page > 0 ? filters.page : 1;
      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('properties')
        .select('*, property_images(*)', { count: 'exact' })
        .eq('publication_status', 'published')
        .eq('availability_status', 'available');

      if (filters.transaction) query = query.eq('transaction_type', filters.transaction);
      if (filters.category) query = query.eq('category', filters.category);
      if (filters.city) query = query.ilike('city', filters.city);
      if (filters.neighborhood) query = query.ilike('neighborhood', `%${filters.neighborhood}%`);
      if (filters.minPrice) query = query.gte('price', Number(filters.minPrice));
      if (filters.maxPrice) query = query.lte('price', Number(filters.maxPrice));
      if (filters.minSurface) query = query.gte('surface_m2', Number(filters.minSurface));
      if (filters.maxSurface) query = query.lte('surface_m2', Number(filters.maxSurface));
      if (filters.bedrooms) {
        if (filters.bedrooms === '6+') query = query.gte('bedrooms', 6);
        else query = query.eq('bedrooms', Number(filters.bedrooms));
      }
      if (filters.bathrooms) {
        if (filters.bathrooms === '4+') query = query.gte('bathrooms', 4);
        else query = query.eq('bathrooms', Number(filters.bathrooms));
      }
      if (filters.furnished === true || filters.furnished === 'true' as any) {
        query = query.eq('furnished', true);
      }
      if (filters.parking === true || filters.parking === 'true' as any) {
        query = query.eq('parking', true);
      }
      if (filters.q) {
        const q = filters.q.trim();
        if (q) {
          // Search in title, city, neighborhood, description
          query = query.or(
            `title.ilike.%${escapeLike(q)}%,city.ilike.%${escapeLike(q)}%,neighborhood.ilike.%${escapeLike(q)}%,description.ilike.%${escapeLike(q)}%`
          );
        }
      }

      // Sort
      switch (filters.sort) {
        case 'price_asc':
          query = query.order('price', { ascending: true });
          break;
        case 'price_desc':
          query = query.order('price', { ascending: false });
          break;
        case 'surface_desc':
          query = query.order('surface_m2', { ascending: false, nullsFirst: false });
          break;
        case 'recent':
        default:
          query = query.order('created_at', { ascending: false });
          break;
      }

      query = query.range(from, to);

      const { data, error: qError, count } = await query;
      if (qError) throw qError;

      setResult({
        data: (data as Property[]) || [],
        count: count || 0,
        page,
        pageSize: PAGE_SIZE,
      });
    } catch (err: any) {
      console.error('[usePublicProperties]', err);
      setError('Impossible de charger les biens pour le moment.');
    } finally {
      setLoading(false);
    }
  }, [
    filters.transaction,
    filters.category,
    filters.city,
    filters.neighborhood,
    filters.minPrice,
    filters.maxPrice,
    filters.minSurface,
    filters.maxSurface,
    filters.bedrooms,
    filters.bathrooms,
    filters.furnished,
    filters.parking,
    filters.q,
    filters.sort,
    filters.page,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...result, loading, error, refetch: fetchData };
}

function escapeLike(value: string): string {
  // Escape % and _ and commas/parentheses which break the .or() syntax
  return value
    .replace(/\\/g, '\\\\')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_')
    .replace(/,/g, ' ')
    .replace(/\(/g, ' ')
    .replace(/\)/g, ' ');
}
