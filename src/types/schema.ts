export interface Category {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  color: string | null;
  color_code: string | null;
  sku: string;
  price_adjustment: number;
  created_at: string;
  updated_at: string;
  inventory?: Inventory;
}

export interface Inventory {
  id: string;
  variant_id: string;
  quantity: number;
  low_stock_threshold: number;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  fabric: string | null;
  work_type: string | null;
  occasion: string[] | null;
  length: string | null;
  blouse_included: boolean;
  origin_region: string | null;
  care_instructions: string | null;
  price: number;
  compare_at_price: number | null;
  gst_rate: number;
  avg_rating: number;
  total_reviews: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_best_seller: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  created_at: string;
  updated_at: string;
  
  // Relations
  category?: Category;
  images?: ProductImage[];
  variants?: ProductVariant[];
}

export type ProductWithRelations = Product & {
  category: Category | null;
  images: ProductImage[];
  variants: ProductVariant[];
};

export type ProductListItem = Pick<Product, 'id' | 'name' | 'slug' | 'price' | 'compare_at_price' | 'avg_rating' | 'is_new_arrival' | 'is_best_seller'> & {
  images: Pick<ProductImage, 'url' | 'is_primary'>[];
};
