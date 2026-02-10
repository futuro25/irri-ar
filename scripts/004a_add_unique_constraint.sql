-- Add UNIQUE constraint to part_number in products table
ALTER TABLE public.products ADD CONSTRAINT products_part_number_unique UNIQUE (part_number);
