-- =====================================================
-- SEED PRODUCT CATEGORIES
-- =====================================================

INSERT INTO public.product_categories (code, name_es, name_en, sort_order) VALUES
  ('PIVOT_STRUCTURE', 'Estructura de Pivote', 'Pivot Structure', 1),
  ('PIVOT_MOBILE', 'Pivote Móvil', 'Mobile Pivot', 2),
  ('PIVOT_ANCHORING', 'Anclaje de Pivote', 'Pivot Anchoring', 3),
  ('CONTROL_PANELS', 'Paneles de Control', 'Control Panels', 4),
  ('PANEL_OPTIONS', 'Opciones de Panel', 'Panel Options', 5),
  ('SPANS', 'Tramos', 'Spans', 6),
  ('JOINTS', 'Juntas', 'Joints', 7),
  ('CABLES', 'Cables', 'Cables', 8),
  ('OVERHANG', 'Voladizos', 'Overhang Pipe', 9),
  ('TOWER_CONTROLS', 'Controles de Torre', 'Tower Controls', 10),
  ('WHEEL_SETS', 'Juego de Ruedas', 'Wheel Sets', 11),
  ('TOWER_STRUCTURE', 'Estructura de Torre', 'Tower Structure', 12),
  ('CENTER_DRIVE', 'Motorreductor Central', 'Center Drive', 13),
  ('FINAL_DRIVE', 'Caja Reductora Final', 'Final Drive', 14),
  ('END_GUN', 'Cañón de Punta', 'End Gun Modules', 15),
  ('SYSTEM_OPTIONS', 'Opciones de Sistema', 'System Options', 16),
  ('TELEMETRY', 'Telemetría', 'Telemetry', 17),
  ('SPRINKLER_SENNINGER', 'Aspersores Senninger', 'Senninger Sprinklers', 20),
  ('SPRINKLER_KOMET', 'Aspersores Komet', 'Komet Sprinklers', 21),
  ('SPRINKLER_NELSON', 'Aspersores Nelson', 'Nelson Sprinklers', 22),
  ('PRESSURE_REG', 'Reguladores de Presión', 'Pressure Regulators', 23),
  ('WEIGHTS', 'Pesos', 'Weights', 24),
  ('HOSE_DROPS', 'Bajantes de Manguera', 'Hose Drops', 25)
ON CONFLICT (code) DO UPDATE SET
  name_es = EXCLUDED.name_es,
  name_en = EXCLUDED.name_en,
  sort_order = EXCLUDED.sort_order;
