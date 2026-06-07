import { createClient } from './server';
import { Product, ProductWithRelations } from '@/types/schema';

export interface ProductFilterParams {
  query?: string;
  category?: string;
  fabric?: string[];
  occasion?: string[];
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'rating';
  page?: number;
  limit?: number;
}

export interface PaginatedProducts {
  data: ProductWithRelations[];
  count: number;
  totalPages: number;
  currentPage: number;
}

export async function getProducts(params: ProductFilterParams): Promise<PaginatedProducts> {
  const supabase = await createClient();
  
  const page = params.page || 1;
  const limit = params.limit || 12;
  const offset = (page - 1) * limit;
  
  let queryBuilder = supabase
    .from('products')
    .select('*, images:product_images(*), variants:product_variants(*), category:categories(*)', { count: 'exact' })
    .eq('is_active', true);

  // Search
  if (params.query) {
    queryBuilder = queryBuilder.ilike('name', `%${params.query}%`);
  }

  // Filters
  if (params.category) {
    // Assuming the frontend passed the category slug, we need to join or filter by it.
    // Supabase allows filtering on foreign tables: 'categories.slug'.
    // Note: To use this cleanly, the inner join on categories must match.
    queryBuilder = queryBuilder.eq('categories.slug', params.category).not('categories', 'is', null);
  }
  
  if (params.fabric && params.fabric.length > 0) {
    queryBuilder = queryBuilder.in('fabric', params.fabric);
  }
  
  // Occasion is an array column, we can use the overlaps operator 'cd' or 'cs'
  if (params.occasion && params.occasion.length > 0) {
    queryBuilder = queryBuilder.overlaps('occasion', params.occasion);
  }
  
  if (params.minPrice !== undefined) {
    queryBuilder = queryBuilder.gte('price', params.minPrice);
  }
  
  if (params.maxPrice !== undefined) {
    queryBuilder = queryBuilder.lte('price', params.maxPrice);
  }

  // Sort
  switch (params.sortBy) {
    case 'price_asc':
      queryBuilder = queryBuilder.order('price', { ascending: true });
      break;
    case 'price_desc':
      queryBuilder = queryBuilder.order('price', { ascending: false });
      break;
    case 'newest':
      queryBuilder = queryBuilder.order('created_at', { ascending: false });
      break;
    case 'rating':
      queryBuilder = queryBuilder.order('avg_rating', { ascending: false });
      break;
    default:
      queryBuilder = queryBuilder.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
  }

  // Pagination
  queryBuilder = queryBuilder.range(offset, offset + limit - 1);

  const { data, error, count } = await queryBuilder;

  if (error) {
    console.error('Error fetching products:', error);
    throw new Error('Failed to fetch products');
  }

  return {
    data: data as unknown as ProductWithRelations[],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  };
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('products')
    .select('*, images:product_images(*), variants:product_variants(*, inventory(*)), category:categories(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    console.error('Error fetching product by slug:', error);
    throw new Error('Failed to fetch product details');
  }

  return data as unknown as ProductWithRelations;
}
