-- Add auto-generated receipt numbers to fee payments
CREATE SEQUENCE IF NOT EXISTS public.fee_receipt_seq START 1001;

ALTER TABLE public.fee_payments
  ADD COLUMN IF NOT EXISTS receipt_no text;

ALTER TABLE public.fee_payments
  ALTER COLUMN receipt_no SET DEFAULT 'RCP-' || lpad(nextval('public.fee_receipt_seq')::text, 6, '0');

-- Backfill existing rows that have no receipt number yet
UPDATE public.fee_payments
  SET receipt_no = 'RCP-' || lpad(nextval('public.fee_receipt_seq')::text, 6, '0')
  WHERE receipt_no IS NULL;

-- Ensure uniqueness going forward
CREATE UNIQUE INDEX IF NOT EXISTS fee_payments_receipt_no_key ON public.fee_payments (receipt_no);

-- Allow authenticated users (who create payments) to draw from the sequence
GRANT USAGE, SELECT ON SEQUENCE public.fee_receipt_seq TO authenticated;
GRANT ALL ON SEQUENCE public.fee_receipt_seq TO service_role;