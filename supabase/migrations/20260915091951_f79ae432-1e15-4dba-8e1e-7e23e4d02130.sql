CREATE OR REPLACE FUNCTION public.fill_order_item_product_name()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.product_name IS NULL THEN
    SELECT name INTO NEW.product_name FROM public.products WHERE id = NEW.product_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER order_items_fill_product_name
BEFORE INSERT ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.fill_order_item_product_name();