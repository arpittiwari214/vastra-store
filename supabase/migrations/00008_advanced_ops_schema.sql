-- 1. INVENTORY MOVEMENTS & CONSTRAINTS
ALTER TABLE public.inventory DROP CONSTRAINT IF EXISTS inventory_quantity_check;
ALTER TABLE public.inventory ADD CONSTRAINT inventory_quantity_check CHECK (quantity >= 0);

CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  change_amount INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('sale', 'return', 'restock', 'manual_adjustment', 'correction')),
  admin_id UUID REFERENCES public.users(id) ON DELETE SET NULL, -- Can be null for automated sales
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin Staff View Inventory Movements" ON public.inventory_movements FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff'))
);

-- 2. AUTOMATED INVENTORY TRIGGER ON ORDER STATUS
CREATE OR REPLACE FUNCTION process_order_inventory()
RETURNS TRIGGER AS $$
DECLARE
  item RECORD;
  current_qty INTEGER;
BEGIN
  -- When order becomes confirmed -> deduct stock
  IF NEW.status = 'confirmed' AND OLD.status != 'confirmed' THEN
    FOR item IN SELECT product_id, variant_id, quantity FROM public.order_items WHERE order_id = NEW.id LOOP
      -- Fetch current inventory quantity
      SELECT quantity INTO current_qty FROM public.inventory WHERE variant_id = item.variant_id;
      
      -- Reject if insufficient stock (quantity >= 0 check handles this inherently, but let's be explicit)
      IF current_qty < item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for variant %', item.variant_id;
      END IF;

      -- Update Inventory
      UPDATE public.inventory SET quantity = quantity - item.quantity WHERE variant_id = item.variant_id;
      
      -- Log Movement
      INSERT INTO public.inventory_movements (product_variant_id, previous_quantity, new_quantity, change_amount, reason)
      VALUES (item.variant_id, current_qty, current_qty - item.quantity, -item.quantity, 'sale');
    END LOOP;
  END IF;

  -- When order is cancelled or refunded or return_approved -> restore stock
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

-- 3. RETURNS TABLE
CREATE TABLE IF NOT EXISTS public.returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'return_requested' CHECK (status IN ('return_requested', 'return_approved', 'returned', 'refund_initiated', 'refunded', 'rejected')),
  rma_number TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customer view own returns" ON public.returns FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Staff Admin view returns" ON public.returns FOR SELECT USING (EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff')));
CREATE POLICY "Customer insert returns" ON public.returns FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Staff Admin update returns" ON public.returns FOR UPDATE USING (EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff')));

-- 4. BLOG POSTS & CATEGORIES
CREATE TABLE IF NOT EXISTS public.blog_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT NOT NULL,
  featured_image TEXT,
  meta_title TEXT,
  meta_description TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.blog_categories(id) ON DELETE SET NULL,
  published_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public view published posts" ON public.blog_posts FOR SELECT USING (status = 'published');
CREATE POLICY "Public view blog categories" ON public.blog_categories FOR SELECT USING (true);
CREATE POLICY "Staff Admin write blog posts" ON public.blog_posts FOR ALL USING (EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff')));
CREATE POLICY "Staff Admin write blog categories" ON public.blog_categories FOR ALL USING (EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('admin', 'staff')));

-- 5. COUPON UPDATES (Ensure constraints)
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS maximum_discount NUMERIC(10,2);
ALTER TABLE public.coupons ADD COLUMN IF NOT EXISTS per_customer_limit INTEGER DEFAULT 1;
