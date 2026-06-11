-- ============================================================================
-- VASTRA STORE — COMBINED DATABASE SETUP
-- Run this entire file in the Supabase SQL Editor (one shot)
-- ============================================================================

-- ==========================================================================
-- MIGRATION 00001: INITIAL SCHEMA
-- ==========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 1. USERS
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'product_manager', 'order_manager')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. CATEGORIES
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_description TEXT,
  description TEXT,
  fabric TEXT,
  work_type TEXT,
  occasion TEXT[],
  length TEXT,
  blouse_included BOOLEAN DEFAULT TRUE,
  origin_region TEXT,
  care_instructions TEXT,
  price NUMERIC(10,2) NOT NULL,
  compare_at_price NUMERIC(10,2),
  gst_rate NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  avg_rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  total_reviews INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_new_arrival BOOLEAN NOT NULL DEFAULT FALSE,
  is_best_seller BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  meta_title TEXT,
  meta_description TEXT,
  keywords TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PRODUCT IMAGES
CREATE TABLE public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PRODUCT VARIANTS
CREATE TABLE public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  color TEXT,
  color_code TEXT,
  sku TEXT UNIQUE NOT NULL,
  price_adjustment NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. INVENTORY
CREATE TABLE public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL UNIQUE REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ADDRESSES
CREATE TABLE public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  address_line_1 TEXT NOT NULL,
  address_line_2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. COUPONS
CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL,
  min_order_value NUMERIC(10,2) DEFAULT 0,
  max_discount NUMERIC(10,2),
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  usage_limit INTEGER,
  usage_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. ORDERS
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1000;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
BEGIN
  RETURN 'VST-' || TO_CHAR(NOW(), 'YYYY') || '-' ||
         LPAD(nextval('order_number_seq')::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL DEFAULT generate_order_number(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  guest_email TEXT,
  order_token TEXT UNIQUE NOT NULL DEFAULT gen_random_uuid()::TEXT,
  address_id UUID REFERENCES public.addresses(id) ON DELETE SET NULL,
  shipping_address_snapshot JSONB NOT NULL,
  coupon_id UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN (
      'pending_payment', 'payment_confirmed', 'processing',
      'shipped', 'out_for_delivery', 'delivered',
      'return_requested', 'returned', 'cancelled'
    )),
  payment_method TEXT CHECK (payment_method IN ('razorpay', 'cod')),
  subtotal NUMERIC(10,2) NOT NULL,
  discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  shipping_fee NUMERIC(10,2) NOT NULL DEFAULT 0,
  gst_rate NUMERIC(5,2) NOT NULL DEFAULT 0,
  gst_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10,2) NOT NULL,
  seller_gstin TEXT,
  invoice_number TEXT UNIQUE,
  invoice_url TEXT,
  shipping_option TEXT CHECK (shipping_option IN ('standard', 'express')),
  tracking_number TEXT,
  courier_name TEXT,
  estimated_delivery_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT order_must_have_owner CHECK (
    user_id IS NOT NULL OR guest_email IS NOT NULL
  )
);
CREATE INDEX idx_orders_user      ON public.orders(user_id);
CREATE INDEX idx_orders_status    ON public.orders(status);
CREATE INDEX idx_orders_number    ON public.orders(order_number);
CREATE INDEX idx_orders_token     ON public.orders(order_token);
CREATE INDEX idx_orders_guest     ON public.orders(guest_email);
CREATE INDEX idx_orders_created   ON public.orders(created_at DESC);

-- 10. ORDER ITEMS
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10,2) NOT NULL,
  total_price NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. PAYMENTS
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE CASCADE,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  amount NUMERIC(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'captured', 'failed', 'refunded')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. REVIEWS
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. WISHLISTS
CREATE TABLE public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- 14. CART ITEMS
CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_token TEXT,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cart_must_have_owner CHECK (
    session_token IS NOT NULL OR user_id IS NOT NULL
  )
);
CREATE INDEX idx_cart_session ON public.cart_items(session_token);
CREATE INDEX idx_cart_user    ON public.cart_items(user_id);
CREATE INDEX idx_cart_product ON public.cart_items(product_id);

-- 15. RETURNS
CREATE TABLE public.returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  return_number TEXT UNIQUE NOT NULL,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE RESTRICT,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  guest_email TEXT,
  reason TEXT NOT NULL
    CHECK (reason IN (
      'wrong_item', 'damaged', 'quality_issue',
      'changed_mind', 'other'
    )),
  notes TEXT,
  image_urls TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN (
      'requested', 'under_review', 'approved',
      'rejected', 'picked_up', 'completed', 'refunded'
    )),
  admin_notes TEXT,
  refund_amount NUMERIC(10,2),
  refund_method TEXT
    CHECK (refund_method IN (
      'original_payment', 'bank_transfer', 'store_credit'
    )),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT return_must_have_owner CHECK (
    user_id IS NOT NULL OR guest_email IS NOT NULL
  )
);
CREATE INDEX idx_returns_order  ON public.returns(order_id);
CREATE INDEX idx_returns_user   ON public.returns(user_id);
CREATE INDEX idx_returns_status ON public.returns(status);
CREATE INDEX idx_returns_date   ON public.returns(requested_at DESC);

-- 16. NEWSLETTER SUBSCRIBERS
CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  source TEXT DEFAULT 'website'
    CHECK (source IN ('website', 'checkout_prompt', 'popup', 'blog')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribed_at TIMESTAMPTZ
);
CREATE INDEX idx_newsletter_email  ON public.newsletter_subscribers(email);
CREATE INDEX idx_newsletter_active ON public.newsletter_subscribers(is_active);

-- 17. BLOG CATEGORIES
CREATE TABLE public.blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_blog_cat_slug ON public.blog_categories(slug);

-- 18. BLOG POSTS
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT,
  content_json JSONB,
  cover_image TEXT,
  author_name TEXT NOT NULL DEFAULT 'Vastra Team',
  tags TEXT[] DEFAULT '{}',
  reading_time_minutes INTEGER DEFAULT 5,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_desc TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_blog_slug      ON public.blog_posts(slug);
CREATE INDEX idx_blog_published ON public.blog_posts(is_published, published_at DESC);
CREATE INDEX idx_blog_category  ON public.blog_posts(category_id);
CREATE INDEX idx_blog_tags      ON public.blog_posts USING GIN(tags);

-- TRIGGERS & FUNCTIONS
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER AS $$
DECLARE v_product_id UUID;
BEGIN
  v_product_id := COALESCE(NEW.product_id, OLD.product_id);
  UPDATE public.products SET
    avg_rating = COALESCE(
      (SELECT ROUND(AVG(rating)::NUMERIC, 2) FROM public.reviews WHERE product_id = v_product_id AND is_approved = TRUE), 0.00),
    total_reviews = (SELECT COUNT(*) FROM public.reviews WHERE product_id = v_product_id AND is_approved = TRUE),
    updated_at = NOW()
  WHERE id = v_product_id;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_rating
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION public.update_product_rating();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_users     BEFORE UPDATE ON public.users     FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_categories BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_products  BEFORE UPDATE ON public.products  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_variants  BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_inventory BEFORE UPDATE ON public.inventory FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_addresses BEFORE UPDATE ON public.addresses FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_coupons   BEFORE UPDATE ON public.coupons   FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_orders    BEFORE UPDATE ON public.orders    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_payments  BEFORE UPDATE ON public.payments  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_reviews   BEFORE UPDATE ON public.reviews   FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_cart_items BEFORE UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_returns   BEFORE UPDATE ON public.returns   FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_updated_at_blog_posts BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ROW LEVEL SECURITY
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('admin', 'staff')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Public can view active categories" ON public.categories FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin can write categories" ON public.categories FOR ALL USING (public.is_admin());
CREATE POLICY "Public can view active products" ON public.products FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin can write products" ON public.products FOR ALL USING (public.is_admin());
CREATE POLICY "Public can view product images" ON public.product_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND (is_active = TRUE OR public.is_admin()))
);
CREATE POLICY "Admin can write product images" ON public.product_images FOR ALL USING (public.is_admin());
CREATE POLICY "Public can view variants" ON public.product_variants FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND (is_active = TRUE OR public.is_admin()))
);
CREATE POLICY "Admin can write variants" ON public.product_variants FOR ALL USING (public.is_admin());
CREATE POLICY "Admin only inventory" ON public.inventory FOR ALL USING (public.is_admin());
CREATE POLICY "Public can view inventory" ON public.inventory FOR SELECT USING (TRUE);
CREATE POLICY "User manage own addresses" ON public.addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admin view all addresses" ON public.addresses FOR SELECT USING (public.is_admin());
CREATE POLICY "Public read active coupons" ON public.coupons FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin write coupons" ON public.coupons FOR ALL USING (public.is_admin());
CREATE POLICY "User read own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users can insert own orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin update orders" ON public.orders FOR UPDATE USING (public.is_admin());
CREATE POLICY "User read own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "Users can insert own order items" ON public.order_items FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
);
CREATE POLICY "User read own payments" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "Users can insert own payments" ON public.payments FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
);
CREATE POLICY "Admin update payments" ON public.payments FOR UPDATE USING (public.is_admin());
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (is_approved = TRUE OR public.is_admin() OR auth.uid() = user_id);
CREATE POLICY "User insert own review" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin update reviews" ON public.reviews FOR UPDATE USING (public.is_admin());
CREATE POLICY "User delete own review" ON public.reviews FOR DELETE USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "User manage own wishlist" ON public.wishlists FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User manage own cart" ON public.cart_items FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "User read own returns" ON public.returns FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "User insert own returns" ON public.returns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin update returns" ON public.returns FOR UPDATE USING (public.is_admin());
CREATE POLICY "Public insert newsletter" ON public.newsletter_subscribers FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin read newsletter" ON public.newsletter_subscribers FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin update newsletter" ON public.newsletter_subscribers FOR UPDATE USING (public.is_admin());
CREATE POLICY "Public read blog categories" ON public.blog_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin write blog categories" ON public.blog_categories FOR ALL USING (public.is_admin());
CREATE POLICY "Public read published blog posts" ON public.blog_posts FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin write blog posts" ON public.blog_posts FOR ALL USING (public.is_admin());

-- ==========================================================================
-- MIGRATION 00002: SCHEMA FIXES
-- ==========================================================================

ALTER TABLE public.orders
ADD COLUMN delivered_at TIMESTAMPTZ,
ADD COLUMN cancelled_at TIMESTAMPTZ;

ALTER TABLE public.order_items
ADD COLUMN gst_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00,
ADD COLUMN gst_amount NUMERIC(10,2) NOT NULL DEFAULT 0.00;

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

-- ==========================================================================
-- MIGRATION 00003: PRODUCT SEO FIELDS
-- ==========================================================================

ALTER TABLE public.products RENAME COLUMN meta_title TO seo_title;
ALTER TABLE public.products RENAME COLUMN meta_description TO seo_description;
ALTER TABLE public.products RENAME COLUMN keywords TO seo_keywords;

-- ==========================================================================
-- MIGRATION 00004: CATEGORY SEO
-- ==========================================================================

ALTER TABLE public.categories
ADD COLUMN seo_title TEXT,
ADD COLUMN seo_description TEXT;

-- ==========================================================================
-- MIGRATION 00005: PAYMENT ARCHITECTURE
-- ==========================================================================

ALTER TABLE public.orders ADD COLUMN idempotency_key TEXT UNIQUE;
ALTER TABLE public.orders ADD COLUMN expires_at TIMESTAMPTZ;

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check CHECK (status IN (
  'pending_payment', 'pending_confirmation', 'payment_confirmed', 'processing',
  'shipped', 'out_for_delivery', 'delivered',
  'return_requested', 'returned', 'cancelled'
));

CREATE TABLE public.order_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('order_created', 'payment_initiated', 'payment_verified', 'payment_failed')),
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_order_audit_logs_order ON public.order_audit_logs(order_id);
ALTER TABLE public.order_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin read audit logs" ON public.order_audit_logs FOR SELECT USING (public.is_admin());

-- ==========================================================================
-- MIGRATION 00006: AUTH SCHEMA (FIXED: uses full_name instead of first_name/last_name)
-- ==========================================================================

CREATE OR REPLACE FUNCTION public.claim_guest_orders()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.orders
    SET user_id = NEW.id
    WHERE guest_email = NEW.email AND user_id IS NULL;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.claim_guest_orders();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created_profile ON auth.users;
CREATE TRIGGER on_auth_user_created_profile
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==========================================================================
-- MIGRATION 00007: ADMIN RBAC SCHEMA
-- ==========================================================================

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE public.users ADD CONSTRAINT users_role_check CHECK (role IN ('customer', 'staff', 'admin'));

UPDATE public.users SET role = 'staff' WHERE role IN ('product_manager', 'order_manager');

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived'));
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_admin ON public.admin_audit_logs(admin_id);
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view all audit logs" ON public.admin_audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role = 'admin')
);

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-images', 'product-images', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('blog-images', 'blog-images', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('return-images', 'return-images', true, 5242880, '{image/jpeg,image/png,image/webp}')
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS Policies
CREATE POLICY "Public Access for product images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Staff Admin Insert product images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'product-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);
CREATE POLICY "Staff Admin Update product images" ON storage.objects FOR UPDATE USING (
  bucket_id = 'product-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);
CREATE POLICY "Staff Admin Delete product images" ON storage.objects FOR DELETE USING (
  bucket_id = 'product-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);
CREATE POLICY "Public Access for blog images" ON storage.objects FOR SELECT USING (bucket_id = 'blog-images');
CREATE POLICY "Staff Admin Insert blog images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'blog-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);
CREATE POLICY "Auth Users Insert return images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'return-images' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Staff Admin View return images" ON storage.objects FOR SELECT USING (
  bucket_id = 'return-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);

-- ==========================================================================
-- MIGRATION 00008: ADVANCED OPS SCHEMA
-- ==========================================================================

ALTER TABLE public.inventory DROP CONSTRAINT IF EXISTS inventory_quantity_check;
ALTER TABLE public.inventory ADD CONSTRAINT inventory_quantity_check CHECK (quantity >= 0);

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  change_amount INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('sale', 'return', 'restock', 'manual_adjustment', 'correction')),
  admin_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin Staff View Inventory Movements" ON public.inventory_movements FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff'))
);

CREATE OR REPLACE FUNCTION process_order_inventory()
RETURNS TRIGGER AS $$
DECLARE
  item RECORD;
  current_qty INTEGER;
BEGIN
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    FOR item IN SELECT product_id, variant_id, quantity FROM public.order_items WHERE order_id = NEW.id LOOP
      SELECT quantity INTO current_qty FROM public.inventory WHERE variant_id = item.variant_id;
      IF current_qty < item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for variant %', item.variant_id;
      END IF;
      UPDATE public.inventory SET quantity = quantity - item.quantity WHERE variant_id = item.variant_id;
      INSERT INTO public.inventory_movements (product_variant_id, previous_quantity, new_quantity, change_amount, reason)
      VALUES (item.variant_id, current_qty, current_qty - item.quantity, -item.quantity, 'sale');
    END LOOP;
  END IF;
  IF NEW.status IN ('cancelled', 'refunded', 'return_approved') AND OLD.status NOT IN ('cancelled', 'refunded', 'return_approved') THEN
    FOR item IN SELECT product_id, variant_id, quantity FROM public.order_items WHERE order_id = NEW.id LOOP
      SELECT quantity INTO current_qty FROM public.inventory WHERE variant_id = item.variant_id;
      UPDATE public.inventory SET quantity = quantity + item.quantity WHERE variant_id = item.variant_id;
      INSERT INTO public.inventory_movements (product_variant_id, previous_quantity, new_quantity, change_amount, reason)
      VALUES (item.variant_id, current_qty, current_qty + item.quantity, item.quantity, 'return');
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_order_inventory ON public.orders;
CREATE TRIGGER trigger_order_inventory
AFTER UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION process_order_inventory();

ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS maximum_discount NUMERIC(10,2);
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS per_customer_limit INTEGER DEFAULT 1;

-- ==========================================================================
-- MIGRATION 00009: PAYMENT EVENTS
-- ==========================================================================

CREATE TABLE IF NOT EXISTS public.payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin view payment events" ON public.payment_events FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff'))
);

-- ==========================================================================
-- SEED DATA
-- ==========================================================================

INSERT INTO public.categories (name, slug, description) VALUES
  ('Banarasi', 'banarasi', 'Traditional Banarasi silk sarees with intricate zari work from Varanasi'),
  ('Kanjeevaram', 'kanjeevaram', 'Authentic Kanjeevaram pure silk sarees from Kanchipuram'),
  ('Chiffon', 'chiffon', 'Light and elegant chiffon sarees for everyday wear and parties'),
  ('Georgette', 'georgette', 'Flowing georgette sarees with rich embroidery and prints'),
  ('Cotton', 'cotton', 'Comfortable handloom cotton sarees for casual and office wear'),
  ('Tissue', 'tissue', 'Shimmering tissue sarees for festive and special occasions'),
  ('Net', 'net', 'Delicate net sarees with embroidery for parties and receptions')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_categories (name, slug, description) VALUES
  ('Saree Care Guide', 'saree-care-guide', 'How to wash, store, and maintain your sarees'),
  ('Styling Tips', 'styling-tips', 'How to drape and style sarees for different occasions'),
  ('Fabric Guide', 'fabric-guide', 'Deep dives into Banarasi, Kanjeevaram, Chiffon and more'),
  ('Festival Special', 'festival-special', 'Saree picks and styling ideas for festivals and weddings'),
  ('Brand Stories', 'brand-stories', 'Artisan stories, craft heritage, and behind the scenes')
ON CONFLICT (slug) DO NOTHING;

-- ==========================================================================
-- SEED: SAMPLE PRODUCTS (with variants and inventory)
-- ==========================================================================

DO $$
DECLARE
  cat_banarasi UUID;
  cat_kanjeevaram UUID;
  cat_chiffon UUID;
  cat_cotton UUID;
  cat_georgette UUID;
  p1 UUID; p2 UUID; p3 UUID; p4 UUID; p5 UUID; p6 UUID; p7 UUID; p8 UUID;
  v1 UUID; v2 UUID; v3 UUID; v4 UUID; v5 UUID; v6 UUID; v7 UUID; v8 UUID;
  v9 UUID; v10 UUID; v11 UUID; v12 UUID;
BEGIN
  SELECT id INTO cat_banarasi FROM public.categories WHERE slug = 'banarasi';
  SELECT id INTO cat_kanjeevaram FROM public.categories WHERE slug = 'kanjeevaram';
  SELECT id INTO cat_chiffon FROM public.categories WHERE slug = 'chiffon';
  SELECT id INTO cat_cotton FROM public.categories WHERE slug = 'cotton';
  SELECT id INTO cat_georgette FROM public.categories WHERE slug = 'georgette';

  -- Product 1: Royal Banarasi Silk
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_banarasi, 'Royal Banarasi Silk Saree', 'royal-banarasi-silk-saree',
    'Exquisite handwoven Banarasi silk with gold zari border',
    'This magnificent Banarasi silk saree is handwoven by master artisans of Varanasi. Featuring intricate gold zari work with traditional motifs, this saree is perfect for weddings and festive celebrations. The rich silk fabric drapes beautifully and the detailed pallu showcases centuries-old weaving techniques passed down through generations.',
    'Pure Silk', 'Zari Work', ARRAY['Wedding', 'Festive', 'Reception'], '5.5 meters', true, 'Varanasi, Uttar Pradesh',
    'Dry clean only. Store in muslin cloth. Avoid direct sunlight.',
    12999.00, 15999.00, 12.00, true, false, true, true)
  RETURNING id INTO p1;

  -- Product 2: Kanjeevaram Temple Border
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_kanjeevaram, 'Kanjeevaram Temple Border Saree', 'kanjeevaram-temple-border-saree',
    'Traditional Kanjeevaram silk with iconic temple border design',
    'An authentic Kanjeevaram silk saree featuring the iconic temple border design in pure gold zari. Handwoven in Kanchipuram using traditional techniques, this saree represents the pinnacle of South Indian silk weaving. The contrast pallu adds a dramatic touch, making it ideal for traditional ceremonies and cultural events.',
    'Pure Silk', 'Temple Border', ARRAY['Wedding', 'Puja', 'Traditional'], '6.3 meters', true, 'Kanchipuram, Tamil Nadu',
    'Dry clean recommended. Store flat with silica gel packets.',
    18500.00, 22000.00, 12.00, true, true, false, true)
  RETURNING id INTO p2;

  -- Product 3: Pastel Chiffon
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_chiffon, 'Pastel Chiffon Floral Saree', 'pastel-chiffon-floral-saree',
    'Lightweight chiffon saree with delicate floral prints',
    'A beautiful lightweight chiffon saree in soft pastel shades with hand-painted floral motifs. Perfect for casual gatherings, office wear, and light celebrations. The flowing fabric ensures comfort throughout the day while maintaining an elegant silhouette.',
    'Pure Chiffon', 'Printed', ARRAY['Casual', 'Office', 'Party'], '5.5 meters', false, 'Surat, Gujarat',
    'Hand wash in cold water. Hang dry. Iron on low heat.',
    2499.00, 3499.00, 12.00, false, true, false, true)
  RETURNING id INTO p3;

  -- Product 4: Handloom Cotton
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_cotton, 'Handloom Cotton Tant Saree', 'handloom-cotton-tant-saree',
    'Traditional Bengali tant cotton saree for everyday elegance',
    'A classic handloom cotton tant saree from Bengal, known for its lightweight texture and breathable comfort. Features traditional woven borders and a matching pallu. Ideal for daily wear, office settings, and casual outings during warmer months.',
    'Pure Cotton', 'Handloom Woven', ARRAY['Daily Wear', 'Office', 'Casual'], '5.5 meters', false, 'Shantipur, West Bengal',
    'Machine wash cold. Tumble dry low. Iron on medium heat.',
    899.00, 1299.00, 5.00, false, false, true, true)
  RETURNING id INTO p4;

  -- Product 5: Georgette Embroidered
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_georgette, 'Georgette Sequin Party Saree', 'georgette-sequin-party-saree',
    'Stunning georgette saree with sequin and thread work',
    'A show-stopping georgette saree embellished with sequins and intricate thread embroidery. The shimmer and sparkle make it perfect for evening parties, cocktail events, and festive celebrations. Comes with a matching embroidered blouse piece.',
    'Georgette', 'Sequin & Thread Work', ARRAY['Party', 'Cocktail', 'Festive'], '5.5 meters', true, 'Mumbai, Maharashtra',
    'Dry clean only. Handle sequins with care.',
    5999.00, 7499.00, 12.00, true, true, false, true)
  RETURNING id INTO p5;

  -- Product 6: Banarasi Organza
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_banarasi, 'Banarasi Organza Saree', 'banarasi-organza-saree',
    'Luxurious Banarasi organza with delicate gold zari jaal',
    'A stunning Banarasi organza saree featuring an all-over gold zari jaal pattern. The sheer organza fabric creates a contemporary look while maintaining traditional Banarasi craftsmanship. Perfect for engagement parties, sangeet ceremonies, and festive occasions.',
    'Organza', 'Zari Jaal', ARRAY['Engagement', 'Sangeet', 'Festive'], '5.5 meters', true, 'Varanasi, Uttar Pradesh',
    'Dry clean only. Store in breathable garment bag.',
    8999.00, 11999.00, 12.00, false, true, true, true)
  RETURNING id INTO p6;

  -- Product 7: Tussar Silk
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_banarasi, 'Tussar Silk Saree with Madhubani Art', 'tussar-silk-madhubani-saree',
    'Hand-painted Madhubani art on luxurious tussar silk',
    'A unique tussar silk saree featuring authentic hand-painted Madhubani artwork by local artisans of Bihar. Each piece is one-of-a-kind, showcasing traditional folklore motifs including peacocks, lotuses, and geometric patterns. The natural golden sheen of tussar silk provides a perfect canvas for the vibrant Madhubani art.',
    'Tussar Silk', 'Hand Painted', ARRAY['Cultural', 'Art Exhibition', 'Festive'], '5.5 meters', false, 'Madhubani, Bihar',
    'Dry clean only. Do not fold on painted areas.',
    6500.00, 8000.00, 12.00, true, false, false, true)
  RETURNING id INTO p7;

  -- Product 8: Cotton Linen
  INSERT INTO public.products (id, category_id, name, slug, short_description, description, fabric, work_type, occasion, length, blouse_included, origin_region, care_instructions, price, compare_at_price, gst_rate, is_featured, is_new_arrival, is_best_seller, is_active)
  VALUES (gen_random_uuid(), cat_cotton, 'Cotton Linen Blend Saree', 'cotton-linen-blend-saree',
    'Eco-friendly cotton-linen blend for modern everyday style',
    'A contemporary cotton-linen blend saree with minimalist striped design. The blend of cotton and linen provides breathability and a natural texture. Perfect for the modern woman who values comfort and sustainability in her everyday wardrobe.',
    'Cotton-Linen Blend', 'Woven Stripes', ARRAY['Daily Wear', 'Office', 'Brunch'], '5.5 meters', false, 'Mangalagiri, Andhra Pradesh',
    'Machine wash cold. Line dry. Iron on medium heat.',
    1599.00, 1999.00, 12.00, false, true, false, true)
  RETURNING id INTO p8;

  -- VARIANTS for each product
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p1, 'Royal Red', '#8B0000', 'VST-BNR-001-RED') RETURNING id INTO v1;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p1, 'Deep Purple', '#4B0082', 'VST-BNR-001-PUR') RETURNING id INTO v2;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p2, 'Temple Gold', '#DAA520', 'VST-KNJ-001-GLD') RETURNING id INTO v3;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p2, 'Emerald Green', '#006400', 'VST-KNJ-001-GRN') RETURNING id INTO v4;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p3, 'Blush Pink', '#FFB6C1', 'VST-CHF-001-PNK') RETURNING id INTO v5;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p3, 'Lavender', '#E6E6FA', 'VST-CHF-001-LAV') RETURNING id INTO v6;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p4, 'Off White', '#FAF0E6', 'VST-COT-001-WHT') RETURNING id INTO v7;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p5, 'Midnight Blue', '#191970', 'VST-GRG-001-BLU') RETURNING id INTO v8;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p5, 'Wine Red', '#722F37', 'VST-GRG-001-WIN') RETURNING id INTO v9;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p6, 'Champagne Gold', '#F7E7CE', 'VST-BNR-002-GLD') RETURNING id INTO v10;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p7, 'Natural Gold', '#D4A017', 'VST-TSR-001-GLD') RETURNING id INTO v11;
  INSERT INTO public.product_variants (id, product_id, color, color_code, sku) VALUES
    (gen_random_uuid(), p8, 'Sage Green', '#9DC183', 'VST-COT-002-GRN') RETURNING id INTO v12;

  -- INVENTORY for each variant
  INSERT INTO public.inventory (variant_id, quantity, low_stock_threshold) VALUES
    (v1, 15, 3), (v2, 8, 3), (v3, 12, 3), (v4, 6, 3),
    (v5, 25, 5), (v6, 20, 5), (v7, 30, 5), (v8, 10, 3),
    (v9, 7, 3), (v10, 18, 3), (v11, 5, 2), (v12, 22, 5);

  -- PRODUCT IMAGES (using local placeholder paths — replace with real URLs after upload)
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, display_order) VALUES
    (p1, '/images/banarasi.png', 'Royal Banarasi Silk Saree - Front View', true, 0),
    (p1, '/images/fabric.png', 'Royal Banarasi Silk Saree - Detail', false, 1),
    (p2, '/images/kanjeevaram.png', 'Kanjeevaram Temple Border - Front View', true, 0),
    (p2, '/images/fabric.png', 'Kanjeevaram Temple Border - Zari Detail', false, 1),
    (p3, '/images/chiffon.png', 'Pastel Chiffon Floral - Front View', true, 0),
    (p4, '/images/cotton.png', 'Handloom Cotton Tant - Front View', true, 0),
    (p5, '/images/model.png', 'Georgette Sequin Party Saree - Model', true, 0),
    (p5, '/images/fabric.png', 'Georgette Sequin Party - Sequin Detail', false, 1),
    (p6, '/images/banarasi.png', 'Banarasi Organza - Front View', true, 0),
    (p7, '/images/fabric.png', 'Tussar Silk Madhubani - Art Detail', true, 0),
    (p8, '/images/cotton.png', 'Cotton Linen Blend - Front View', true, 0);

  -- Seed a coupon
  INSERT INTO public.coupons (code, discount_type, discount_value, min_order_value, max_discount, valid_from, valid_until, usage_limit, is_active) VALUES
    ('VASTRA10', 'percentage', 10.00, 999.00, 500.00, NOW(), NOW() + INTERVAL '1 year', 1000, true),
    ('WELCOME500', 'fixed', 500.00, 2999.00, NULL, NOW(), NOW() + INTERVAL '6 months', 500, true);
END $$;

-- ==========================================================================
-- DONE! Your Vastra database is fully set up.
-- ==========================================================================
