-- 1. Update orders table with new fields for payment architecture
ALTER TABLE public.orders ADD COLUMN idempotency_key TEXT UNIQUE;
ALTER TABLE public.orders ADD COLUMN expires_at TIMESTAMPTZ;

-- 2. Update status constraint to include 'pending_confirmation' for COD
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check CHECK (status IN (
  'pending_payment', 'pending_confirmation', 'payment_confirmed', 'processing',
  'shipped', 'out_for_delivery', 'delivered',
  'return_requested', 'returned', 'cancelled'
));

-- 3. Create Audit Logs Table
CREATE TABLE public.order_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('order_created', 'payment_initiated', 'payment_verified', 'payment_failed')),
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_order_audit_logs_order ON public.order_audit_logs(order_id);

-- Enable RLS
ALTER TABLE public.order_audit_logs ENABLE ROW LEVEL SECURITY;

-- Service role bypasses RLS, so this is fine for backend API usage.
-- We can add a select policy for admins.
CREATE POLICY "Admin read audit logs" ON public.order_audit_logs FOR SELECT USING (public.is_admin());
