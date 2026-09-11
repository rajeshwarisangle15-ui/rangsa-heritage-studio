UPDATE public.orders
SET status = 'paid',
    razorpay_order_id = 'order_TaRD46q2eov8LS',
    razorpay_payment_id = 'pay_TaREVerCMKsRdA',
    paid_at = '2026-09-10T18:47:42Z'
WHERE id = '9d753d65-42ec-4822-8065-2cbbca67ca3c'
  AND status <> 'paid';

CREATE UNIQUE INDEX IF NOT EXISTS orders_razorpay_payment_id_key
  ON public.orders (razorpay_payment_id)
  WHERE razorpay_payment_id IS NOT NULL;