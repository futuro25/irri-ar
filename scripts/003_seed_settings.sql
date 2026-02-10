-- =====================================================
-- SEED DEFAULT SETTINGS
-- =====================================================

INSERT INTO public.settings (key, value) VALUES
  ('company', '{
    "name": "IRRI-AR",
    "cuit": "30-70978189-4",
    "ing_brutos": "",
    "address": "",
    "phone": "",
    "email": "",
    "logo_url": ""
  }'::jsonb),
  ('tax_rates', '{
    "iva_equipment": 10.5,
    "iva_freight": 21,
    "iva_installation": 21
  }'::jsonb),
  ('defaults', '{
    "dealer_discount": 25,
    "gross_margin": 37,
    "bank_subsidy": 1,
    "quote_validity_days": 30,
    "connection_kit_6": 1400,
    "connection_kit_8": 1600
  }'::jsonb),
  ('hazen_williams', '{
    "c_coefficient": 140,
    "application_rate_default": 6.5
  }'::jsonb)
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  updated_at = NOW();
