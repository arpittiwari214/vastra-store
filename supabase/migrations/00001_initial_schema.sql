-- 00001_initial_schema.sql
-- Complete migration for Vastra V2 E-commerce Platform

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For full text search as mentioned in TRD

-- =================================================================================
-- 1. USERS (Profiles linked to auth.users)
-- =================================================================================
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'product_manager', 'order_manager')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger to automatically create a user profile when auth.users inserts a new row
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

-- =================================================================================
-- 2. CATEGORIES
-- =================================================================================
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

-- =================================================================================
-- 3. PRODUCTS
-- =================================================================================
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  short_description TEXT,
  description TEXT,
  fabric TEXT,
  work_type TEXT,
  occasion TEXT[], -- Multi-select array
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
  is_active BOOLEAN NOT NULL DEFAULT FALSE, -- Draft by default
  meta_title TEXT,
  meta_description TEXT,
  keywords TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =================================================================================
-- 4. PRODUCT IMAGES
-- =================================================================================
CREATE TABLE public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt_text TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =================================================================================
-- 5. PRODUCT VARIANTS
-- =================================================================================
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

-- =================================================================================
-- 6. INVENTORY
-- =================================================================================
CREATE TABLE public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL UNIQUE REFERENCES public.product_variants(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 3,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =================================================================================
-- 7. ADDRESSES
-- =================================================================================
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

-- =================================================================================
-- 8. COUPONS
-- =================================================================================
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

-- =================================================================================
-- 9. ORDERS
-- =================================================================================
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

-- =================================================================================
-- 10. ORDER ITEMS
-- =================================================================================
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

-- =================================================================================
-- 11. PAYMENTS
-- =================================================================================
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

-- =================================================================================
-- 12. REVIEWS
-- =================================================================================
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

-- =================================================================================
-- 13. WISHLISTS
-- =================================================================================
CREATE TABLE public.wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- =================================================================================
-- 14. CART ITEMS
-- =================================================================================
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

-- =================================================================================
-- 15. RETURNS
-- =================================================================================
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

-- =================================================================================
-- 16. NEWSLETTER SUBSCRIBERS
-- =================================================================================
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

-- =================================================================================
-- 17. BLOG CATEGORIES
-- =================================================================================
CREATE TABLE public.blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_blog_cat_slug ON public.blog_categories(slug);

-- =================================================================================
-- 18. BLOG POSTS
-- =================================================================================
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

-- =================================================================================
-- TRIGGERS & FUNCTIONS
-- =================================================================================

-- 1. Product Rating Auto-Update Trigger
CREATE OR REPLACE FUNCTION public.update_product_rating()
RETURNS TRIGGER AS $$
DECLARE
  v_product_id UUID;
BEGIN
  v_product_id := COALESCE(NEW.product_id, OLD.product_id);

  UPDATE public.products
  SET
    avg_rating = COALESCE(
      (SELECT ROUND(AVG(rating)::NUMERIC, 2)
       FROM public.reviews
       WHERE product_id = v_product_id AND is_approved = TRUE),
      0.00
    ),
    total_reviews = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE product_id = v_product_id AND is_approved = TRUE
    ),
    updated_at = NOW()
  WHERE id = v_product_id;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_product_rating
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_product_rating();

-- 2. Auto-Timestamp Update Trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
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

-- =================================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =================================================================================

-- Enable RLS on all tables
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

-- Helper to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('admin', 'product_manager', 'order_manager')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Categories
CREATE POLICY "Public can view active categories" ON public.categories FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin can write categories" ON public.categories FOR ALL USING (public.is_admin());

-- Products
CREATE POLICY "Public can view active products" ON public.products FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin can write products" ON public.products FOR ALL USING (public.is_admin());

-- Product Images
CREATE POLICY "Public can view product images" ON public.product_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND (is_active = TRUE OR public.is_admin()))
);
CREATE POLICY "Admin can write product images" ON public.product_images FOR ALL USING (public.is_admin());

-- Product Variants
CREATE POLICY "Public can view variants" ON public.product_variants FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.products WHERE id = product_id AND (is_active = TRUE OR public.is_admin()))
);
CREATE POLICY "Admin can write variants" ON public.product_variants FOR ALL USING (public.is_admin());

-- Inventory
CREATE POLICY "Admin only inventory" ON public.inventory FOR ALL USING (public.is_admin());
CREATE POLICY "Public can view inventory" ON public.inventory FOR SELECT USING (TRUE); -- Needed to check low stock

-- Addresses
CREATE POLICY "User manage own addresses" ON public.addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Admin view all addresses" ON public.addresses FOR SELECT USING (public.is_admin());

-- Coupons
CREATE POLICY "Public read active coupons" ON public.coupons FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Admin write coupons" ON public.coupons FOR ALL USING (public.is_admin());

-- Orders (API inserts guests orders via a service role or handles logic before RLS)
CREATE POLICY "User read own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Anyone can insert order" ON public.orders FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin update orders" ON public.orders FOR UPDATE USING (public.is_admin());

-- Order Items
CREATE POLICY "User read own order items" ON public.order_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "Anyone can insert order items" ON public.order_items FOR INSERT WITH CHECK (TRUE);

-- Payments
CREATE POLICY "User read own payments" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND (user_id = auth.uid() OR public.is_admin()))
);
CREATE POLICY "Anyone can insert payments" ON public.payments FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin update payments" ON public.payments FOR UPDATE USING (public.is_admin());

-- Reviews
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (is_approved = TRUE OR public.is_admin() OR auth.uid() = user_id);
CREATE POLICY "User insert own review" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin update reviews" ON public.reviews FOR UPDATE USING (public.is_admin());
CREATE POLICY "User delete own review" ON public.reviews FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- Wishlists
CREATE POLICY "User manage own wishlist" ON public.wishlists FOR ALL USING (auth.uid() = user_id);

-- Cart Items
CREATE POLICY "User manage own cart" ON public.cart_items FOR ALL USING (auth.uid() = user_id);

-- Returns
CREATE POLICY "User read own returns" ON public.returns FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "User insert own returns" ON public.returns FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admin update returns" ON public.returns FOR UPDATE USING (public.is_admin());

-- Newsletter
CREATE POLICY "Public insert newsletter" ON public.newsletter_subscribers FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Admin read newsletter" ON public.newsletter_subscribers FOR SELECT USING (public.is_admin());
CREATE POLICY "Admin update newsletter" ON public.newsletter_subscribers FOR UPDATE USING (public.is_admin());

-- Blog Categories
CREATE POLICY "Public read blog categories" ON public.blog_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin write blog categories" ON public.blog_categories FOR ALL USING (public.is_admin());

-- Blog Posts
CREATE POLICY "Public read published blog posts" ON public.blog_posts FOR SELECT USING (is_published = TRUE OR public.is_admin());
CREATE POLICY "Admin write blog posts" ON public.blog_posts FOR ALL USING (public.is_admin());

-- =================================================================================
-- SEED DATA
-- =================================================================================

INSERT INTO public.categories (name, slug, description) VALUES
  ('Banarasi', 'banarasi', 'Traditional Banarasi silk sarees'),
  ('Kanjeevaram', 'kanjeevaram', 'Authentic Kanjeevaram silk from South India'),
  ('Chiffon', 'chiffon', 'Lightweight and elegant chiffon sarees'),
  ('Georgette', 'georgette', 'Flowy georgette sarees for all occasions'),
  ('Cotton', 'cotton', 'Comfortable and breathable daily wear cottons')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_categories (name, slug, description) VALUES
  ('Saree Care Guide', 'saree-care-guide', 'How to wash, store, and maintain your sarees'),
  ('Styling Tips',     'styling-tips',     'How to drape and style sarees for different occasions'),
  ('Fabric Guide',     'fabric-guide',     'Deep dives into Banarasi, Kanjeevaram, Chiffon and more'),
  ('Festival Special', 'festival-special', 'Saree picks and styling ideas for festivals and weddings'),
  ('Brand Stories',    'brand-stories',    'Artisan stories, craft heritage, and behind the scenes')
ON CONFLICT (slug) DO NOTHING;
