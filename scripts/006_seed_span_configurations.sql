-- =====================================================
-- SEED SPAN CONFIGURATIONS
-- =====================================================

INSERT INTO public.span_configurations (name, length_m, length_ft, diameter, outlets, spacing_m, product_id)
SELECT 
  s.name,
  s.length_m,
  s.length_ft,
  s.diameter,
  s.outlets,
  s.spacing_m,
  p.id
FROM (VALUES
  -- 8-5/8" SPANS
  ('Tramo 8-5/8" x 201''', 61.28, 201, '8-5/8', 21, 2.92, '394181'),
  ('Tramo 8-5/8" x 179''', 54.57, 179, '8-5/8', 19, 2.87, '394171'),
  ('Tramo 8-5/8" x 157''', 47.87, 157, '8-5/8', 17, 2.82, '394161'),
  
  -- 6-5/8" SPANS
  ('Tramo 6-5/8" x 201''', 61.28, 201, '6-5/8', 21, 2.92, '394180'),
  ('Tramo 6-5/8" x 179''', 54.57, 179, '6-5/8', 19, 2.87, '394170'),
  ('Tramo 6-5/8" x 157''', 47.87, 157, '6-5/8', 17, 2.82, '394160'),
  
  -- 5-9/16" OVERHANG
  ('Voladizo 22'' (6.7m)', 6.7, 22, '5-9/16', 3, 2.23, '394422'),
  ('Voladizo 44'' (13.4m)', 13.4, 44, '5-9/16', 6, 2.23, '394444'),
  ('Voladizo 66'' (20.1m)', 20.1, 66, '5-9/16', 9, 2.23, '394466'),
  ('Voladizo 88'' (26.8m)', 26.8, 88, '5-9/16', 12, 2.23, '394488')
) AS s(name, length_m, length_ft, diameter, outlets, spacing_m, part_number)
LEFT JOIN public.products p ON p.part_number = s.part_number
ON CONFLICT DO NOTHING;
