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

export interface Order {
  id: string;
  order_number: string;
  user_id?: string;
  guest_email?: string;
  order_token: string;
  address_id?: string;
  shipping_address_snapshot: any;
  coupon_id?: string;
  status: 'pending_payment' | 'pending_confirmation' | 'payment_confirmed' | 'processing' | 'shipped' | 'out_for_delivery' | 'delivered' | 'return_requested' | 'returned' | 'cancelled';
  payment_method?: 'razorpay' | 'cod';
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  gst_rate: number;
  gst_amount: number;
  total_amount: number;
  seller_gstin?: string;
  invoice_number?: string;
  invoice_url?: string;
  shipping_option?: 'standard' | 'express';
  tracking_number?: string;
  courier_name?: string;
  estimated_delivery_date?: string;
  notes?: string;
  idempotency_key?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  amount: number;
  status: 'pending' | 'captured' | 'failed' | 'refunded';
  created_at: string;
  updated_at: string;
}

export interface OrderAuditLog {
  id: string;
  order_id: string;
  action: 'order_created' | 'payment_initiated' | 'payment_verified' | 'payment_failed';
  details?: any;
  created_at: string;
}
