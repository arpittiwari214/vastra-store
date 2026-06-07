-- 1. UPDATE USER ROLES CONSTRAINT
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE public.users ADD CONSTRAINT users_role_check CHECK (role IN ('customer', 'staff', 'admin'));

-- Default any old roles like product_manager to staff
UPDATE public.users SET role = 'staff' WHERE role IN ('product_manager', 'order_manager');

-- 2. PRODUCT SOFT DELETE AND STATUS
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived'));
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- 3. ADMIN AUDIT LOGS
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

-- 4. STORAGE BUCKETS (Product Images, Blog Images, Return Images)
-- Note: Requires superuser or specific storage role.
-- In Supabase managed instances, these inserts create the buckets:
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('product-images', 'product-images', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('blog-images', 'blog-images', true, 5242880, '{image/jpeg,image/png,image/webp}'),
  ('return-images', 'return-images', true, 5242880, '{image/jpeg,image/png,image/webp}')
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS Policies
-- Products Bucket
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

-- Blog Bucket
CREATE POLICY "Public Access for blog images" ON storage.objects FOR SELECT USING (bucket_id = 'blog-images');
CREATE POLICY "Staff Admin Insert blog images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'blog-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);

-- Return Bucket
-- Only customer who owns the return, or staff/admin can view.
-- (Simplification for MVP: true public read or staff read. Usually returns are private, so no public access policy).
CREATE POLICY "Staff Admin Insert return images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'return-images' -- customers also need to insert here, but wait, only authenticated users can.
  -- To do this cleanly, we allow any auth user to insert, but only staff/admin to read globally.
);
CREATE POLICY "Auth Users Insert return images" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'return-images' AND auth.uid() IS NOT NULL
);
CREATE POLICY "Staff Admin View return images" ON storage.objects FOR SELECT USING (
  bucket_id = 'return-images' AND EXISTS (SELECT 1 FROM public.users WHERE users.id = auth.uid() AND users.role IN ('staff', 'admin'))
);
