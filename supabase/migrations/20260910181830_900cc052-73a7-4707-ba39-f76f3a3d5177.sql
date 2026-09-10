ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'online';
CREATE INDEX IF NOT EXISTS orders_payment_method_idx ON public.orders (payment_method);