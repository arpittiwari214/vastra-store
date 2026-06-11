import { ProductWithRelations, ProductListItem } from '@/types/schema';
import { createAdminClient } from './server';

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

export async function getProducts(params: ProductFilterParams = {}): Promise<PaginatedProducts> {
  const supabase = createAdminClient();
  const page = params.page || 1;
  const limit = params.limit || 12;
  const offset = (page - 1) * limit;

  // Build query
  let query = supabase
    .from('products')
    .select(`
      id, name, slug, price, compare_at_price, avg_rating, is_new_arrival, is_best_seller,
      product_images ( url, is_primary )
    `, { count: 'exact' })
    .eq('is_active', true)
    .is('deleted_at', null);

  // Filter by category slug
  if (params.category) {
    const { data: cat } = await supabase
      .from('categories')
      .select('id')
      .eq('slug', params.category)
      .single();

    if (cat) {
      query = query.eq('category_id', cat.id);
    }
  }

  // Search by name/description/fabric
  if (params.query) {
    query = query.or(`name.ilike.%${params.query}%,description.ilike.%${params.query}%,fabric.ilike.%${params.query}%`);
  }

  // Filter by fabric
  if (params.fabric && params.fabric.length > 0) {
    query = query.in('fabric', params.fabric);
  }

  // Filter by price range
  if (params.minPrice !== undefined) {
    query = query.gte('price', params.minPrice);
  }
  if (params.maxPrice !== undefined) {
    query = query.lte('price', params.maxPrice);
  }

  // Sorting
  switch (params.sortBy) {
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    case 'rating':
      query = query.order('avg_rating', { ascending: false });
      break;
    case 'newest':
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  // Pagination
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching products:', error);
    return { data: [], count: 0, totalPages: 0, currentPage: page };
  }

  // Transform to match ProductListItem shape
  const products: ProductListItem[] = (data || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compare_at_price: p.compare_at_price,
    avg_rating: p.avg_rating,
    is_new_arrival: p.is_new_arrival,
    is_best_seller: p.is_best_seller,
    images: (p.product_images || []).map((img: any) => ({
      url: img.url,
      is_primary: img.is_primary,
    })),
  }));

  const totalCount = count || 0;

  return {
    data: products,
    count: totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
  };
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('products')
    .select(`
      *,
      category:categories ( * ),
      images:product_images ( * ),
      variants:product_variants (
        *,
        inventory ( * )
      )
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    console.error('Error fetching product by slug:', error);
    return null;
  }

  if (!data) return null;

  // Transform the response to match ProductWithRelations
  return {
    id: data.id,
    category_id: data.category_id,
    name: data.name,
    slug: data.slug,
    short_description: data.short_description,
    description: data.description,
    fabric: data.fabric,
    work_type: data.work_type,
    occasion: data.occasion,
    length: data.length,
    blouse_included: data.blouse_included,
    origin_region: data.origin_region,
    care_instructions: data.care_instructions,
    price: data.price,
    compare_at_price: data.compare_at_price,
    gst_rate: data.gst_rate,
    avg_rating: data.avg_rating,
    total_reviews: data.total_reviews,
    is_featured: data.is_featured,
    is_new_arrival: data.is_new_arrival,
    is_best_seller: data.is_best_seller,
    is_active: data.is_active,
    seo_title: data.seo_title,
    seo_description: data.seo_description,
    seo_keywords: data.seo_keywords,
    created_at: data.created_at,
    updated_at: data.updated_at,
    category: data.category || null,
    images: (data.images || []).sort((a: any, b: any) => {
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return a.display_order - b.display_order;
    }),
    variants: (data.variants || []).map((v: any) => ({
      ...v,
      inventory: Array.isArray(v.inventory) ? v.inventory[0] || null : v.inventory,
    })),
  };
}
