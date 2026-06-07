import { createClient } from './server';
import { ProductWithRelations, ProductListItem } from '@/types/schema';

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
  data: ProductListItem[];
  count: number;
  totalPages: number;
  currentPage: number;
}

export async function getProducts(params: ProductFilterParams): Promise<PaginatedProducts> {
  const supabase = await createClient();
  
  const page = params.page || 1;
  const limit = params.limit || 12;
  const offset = (page - 1) * limit;
  
  // Lightweight query for listing pages
  let queryBuilder = supabase
    .from('products')
    .select('id, name, slug, price, compare_at_price, avg_rating, is_new_arrival, is_best_seller, images:product_images(url, is_primary), categories!inner(slug)', { count: 'exact' })
    .eq('is_active', true);

  // Search using Full Text Search instead of ilike
  if (params.query) {
    queryBuilder = queryBuilder.textSearch('name', params.query, { type: 'websearch' });
  }

  // Filters
  if (params.category) {
    queryBuilder = queryBuilder.eq('categories.slug', params.category);
  }
  
  if (params.fabric && params.fabric.length > 0) {
    queryBuilder = queryBuilder.in('fabric', params.fabric);
  }
  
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
    data: data as unknown as ProductListItem[],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  };
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const supabase = await createClient();
  
  // Full detail query for PDP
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
