ALTER TABLE public.products ADD COLUMN IF NOT EXISTS mrp_inr INTEGER;

UPDATE public.products SET price_inr = 799, mrp_inr = 999
WHERE slug IN ('aipan-coaster-set','mandala-wall-panel','gond-canvas-kit');

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS shipping_name TEXT,
  ADD COLUMN IF NOT EXISTS shipping_phone TEXT,
  ADD COLUMN IF NOT EXISTS shipping_email TEXT,
  ADD COLUMN IF NOT EXISTS shipping_address1 TEXT,
  ADD COLUMN IF NOT EXISTS shipping_address2 TEXT,
  ADD COLUMN IF NOT EXISTS shipping_city TEXT,
  ADD COLUMN IF NOT EXISTS shipping_state TEXT,
  ADD COLUMN IF NOT EXISTS shipping_pincode TEXT,
  ADD COLUMN IF NOT EXISTS shipping_country TEXT DEFAULT 'India';