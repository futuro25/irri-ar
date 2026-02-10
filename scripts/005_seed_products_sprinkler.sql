-- =====================================================
-- SEED PRODUCTS - LISTA SPRINKLER
-- =====================================================

INSERT INTO public.products (part_number, description_es, description_en, list_price_usd, category_id, specifications) 
SELECT 
  p.part_number,
  p.description_es,
  p.description_en,
  p.list_price_usd,
  c.id,
  p.specifications
FROM (VALUES
  -- SENNINGER UP3
  ('SEN-SS360', 'Senninger Super Spray 360° UP3', 'Senninger Super Spray 360° UP3', 8.50, 'SPRINKLER_SENNINGER', '{"model": "Super Spray", "angle": 360, "type": "UP3"}'::jsonb),
  ('SEN-LDN', 'Senninger LDN UP3', 'Senninger LDN UP3', 9.20, 'SPRINKLER_SENNINGER', '{"model": "LDN", "type": "UP3"}'::jsonb),
  ('SEN-IWOB', 'Senninger I-Wob UP3', 'Senninger I-Wob UP3', 12.80, 'SPRINKLER_SENNINGER', '{"model": "I-Wob", "type": "UP3"}'::jsonb),
  ('SEN-IWOB-BL', 'Senninger I-Wob Blue UP3', 'Senninger I-Wob Blue UP3', 12.80, 'SPRINKLER_SENNINGER', '{"model": "I-Wob Blue", "type": "UP3"}'::jsonb),
  ('SEN-IWOB-WH', 'Senninger I-Wob White UP3', 'Senninger I-Wob White UP3', 12.80, 'SPRINKLER_SENNINGER', '{"model": "I-Wob White", "type": "UP3"}'::jsonb),
  ('SEN-IWOB-BK', 'Senninger I-Wob Black UP3', 'Senninger I-Wob Black UP3', 12.80, 'SPRINKLER_SENNINGER', '{"model": "I-Wob Black", "type": "UP3"}'::jsonb),
  
  -- KOMET
  ('KOM-KPT', 'Komet KPT Standard', 'Komet KPT Standard', 11.50, 'SPRINKLER_KOMET', '{"model": "KPT", "type": "Standard"}'::jsonb),
  ('KOM-TWISTER', 'Komet Twister', 'Komet Twister', 13.20, 'SPRINKLER_KOMET', '{"model": "Twister"}'::jsonb),
  
  -- NELSON
  ('NEL-R3030', 'Nelson Rotator R3030', 'Nelson Rotator R3030', 14.50, 'SPRINKLER_NELSON', '{"model": "R3030", "type": "Rotator"}'::jsonb),
  ('NEL-S3030', 'Nelson Spinner S3030', 'Nelson Spinner S3030', 11.90, 'SPRINKLER_NELSON', '{"model": "S3030", "type": "Spinner"}'::jsonb),
  
  -- PRESSURE REGULATORS
  ('SEN-PSR2-10', 'Senninger PSR2 10 PSI', 'Senninger PSR2 10 PSI', 6.80, 'PRESSURE_REG', '{"brand": "Senninger", "model": "PSR2", "psi": 10}'::jsonb),
  ('SEN-PSR2-15', 'Senninger PSR2 15 PSI', 'Senninger PSR2 15 PSI', 6.80, 'PRESSURE_REG', '{"brand": "Senninger", "model": "PSR2", "psi": 15}'::jsonb),
  ('SEN-PSR2-20', 'Senninger PSR2 20 PSI', 'Senninger PSR2 20 PSI', 6.80, 'PRESSURE_REG', '{"brand": "Senninger", "model": "PSR2", "psi": 20}'::jsonb),
  ('KOM-PREC-10', 'Komet Precision 10 PSI', 'Komet Precision 10 PSI', 7.20, 'PRESSURE_REG', '{"brand": "Komet", "model": "Precision", "psi": 10}'::jsonb),
  ('KOM-PREC-15', 'Komet Precision 15 PSI', 'Komet Precision 15 PSI', 7.20, 'PRESSURE_REG', '{"brand": "Komet", "model": "Precision", "psi": 15}'::jsonb),
  
  -- WEIGHTS
  ('WEIGHT-MAG', 'Universal Mag Weight', 'Universal Mag Weight', 3.50, 'WEIGHTS', '{"type": "magnetic"}'::jsonb),
  
  -- HOSE DROPS
  ('HD-GOOSE-3/4', 'Gooseneck 3/4"', 'Gooseneck 3/4"', 8.90, 'HOSE_DROPS', '{"type": "gooseneck", "size": "3/4"}'::jsonb),
  ('HD-GOOSE-1', 'Gooseneck 1"', 'Gooseneck 1"', 9.50, 'HOSE_DROPS', '{"type": "gooseneck", "size": "1"}'::jsonb),
  ('HD-BARB-3/4', 'Barb 3/4"', 'Barb 3/4"', 2.40, 'HOSE_DROPS', '{"type": "barb", "size": "3/4"}'::jsonb),
  ('HD-CLAMP-3/4', 'Clamp 3/4"', 'Clamp 3/4"', 1.20, 'HOSE_DROPS', '{"type": "clamp", "size": "3/4"}'::jsonb),
  ('HD-HOSE-3/4', 'Hose Drop 3/4" (por metro)', 'Hose Drop 3/4" (per meter)', 4.50, 'HOSE_DROPS', '{"type": "hose", "size": "3/4"}'::jsonb),
  ('HD-SLING', 'Hose Sling', 'Hose Sling', 5.80, 'HOSE_DROPS', '{"type": "sling"}'::jsonb),
  ('HD-BOOMBACK', 'Boomback Assembly', 'Boomback Assembly', 28.50, 'HOSE_DROPS', '{"type": "boomback"}'::jsonb)
) AS p(part_number, description_es, description_en, list_price_usd, category_code, specifications)
JOIN public.product_categories c ON c.code = p.category_code
ON CONFLICT (part_number) DO UPDATE SET
  description_es = EXCLUDED.description_es,
  description_en = EXCLUDED.description_en,
  list_price_usd = EXCLUDED.list_price_usd,
  category_id = EXCLUDED.category_id,
  specifications = EXCLUDED.specifications,
  updated_at = NOW();
