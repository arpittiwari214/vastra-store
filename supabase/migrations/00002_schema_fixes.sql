-- 00002_schema_fixes.sql
-- V1.1 Migration: Applies audit fixes to the database

-- ==============================================================================
-- 1. MISSING FIELDS ADDITIONS
-- ==============================================================================

ALTER TABLE public.orders
ADD COLUMN delivered_at TIMESTAMPTZ,
ADD COLUMN cancelled_at TIMESTAMPTZ;

-- To support proper Indian GST invoice generation at the line-item level
ALTER TABLE public.order_items
ADD COLUMN gst_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00,
ADD COLUMN gst_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00;

-- ==============================================================================
-- 2. PERFORMANCE: FOREIGN KEY INDEXES
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON public.addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_address ON public.orders(address_id);
CREATE INDEX IF NOT EXISTS idx_orders_coupon ON public.orders(coupon_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON public.order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant ON public.order_items(variant_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON public.reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_order ON public.reviews(order_id);
CREATE INDEX IF NOT EXISTS idx_wishlists_user ON public.wishlists(user_id);
CREATE INDEX IF NOT EXISTS idx_wishlists_product ON public.wishlists(product_id);

-- ==============================================================================
-- 3. SECURITY / RLS HARDENING
-- ==============================================================================

-- Drop the overly permissive public insert policies from initial schema
DROP POLICY IF EXISTS "Anyone can insert order" ON public.orders;
DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
DROP POLICY IF EXISTS "Anyone can insert payments" ON public.payments;

-- Re-create them with stricter rules: 
-- Logged in users can insert their own records.
-- Guest orders will now ONLY be inserted via the Next.js API using the Supabase Service Role Key 
-- (which bypasses RLS entirely), ensuring malicious actors cannot spam orders via the public client API.

CREATE POLICY "Users can insert own orders" ON public.orders 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own order items" ON public.order_items 
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
);

CREATE POLICY "Users can insert own payments" ON public.payments 
FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
);
