-- =====================================================
-- SEED PRODUCTS - LISTA 9500P
-- =====================================================

-- First, get category IDs into variables using DO block
DO $$
DECLARE
  cat_pivot_structure uuid;
  cat_pivot_mobile uuid;
  cat_pivot_anchoring uuid;
  cat_control_panels uuid;
  cat_panel_options uuid;
  cat_spans uuid;
  cat_joints uuid;
  cat_cables uuid;
  cat_overhang uuid;
  cat_tower_controls uuid;
  cat_wheel_sets uuid;
  cat_tower_structure uuid;
  cat_center_drive uuid;
  cat_final_drive uuid;
  cat_end_gun uuid;
  cat_system_options uuid;
  cat_telemetry uuid;
BEGIN
  -- Get category IDs
  SELECT id INTO cat_pivot_structure FROM product_categories WHERE code = 'PIVOT_STRUCTURE';
  SELECT id INTO cat_pivot_mobile FROM product_categories WHERE code = 'PIVOT_MOBILE';
  SELECT id INTO cat_pivot_anchoring FROM product_categories WHERE code = 'PIVOT_ANCHORING';
  SELECT id INTO cat_control_panels FROM product_categories WHERE code = 'CONTROL_PANELS';
  SELECT id INTO cat_panel_options FROM product_categories WHERE code = 'PANEL_OPTIONS';
  SELECT id INTO cat_spans FROM product_categories WHERE code = 'SPANS';
  SELECT id INTO cat_joints FROM product_categories WHERE code = 'JOINTS';
  SELECT id INTO cat_cables FROM product_categories WHERE code = 'CABLES';
  SELECT id INTO cat_overhang FROM product_categories WHERE code = 'OVERHANG';
  SELECT id INTO cat_tower_controls FROM product_categories WHERE code = 'TOWER_CONTROLS';
  SELECT id INTO cat_wheel_sets FROM product_categories WHERE code = 'WHEEL_SETS';
  SELECT id INTO cat_tower_structure FROM product_categories WHERE code = 'TOWER_STRUCTURE';
  SELECT id INTO cat_center_drive FROM product_categories WHERE code = 'CENTER_DRIVE';
  SELECT id INTO cat_final_drive FROM product_categories WHERE code = 'FINAL_DRIVE';
  SELECT id INTO cat_end_gun FROM product_categories WHERE code = 'END_GUN';
  SELECT id INTO cat_system_options FROM product_categories WHERE code = 'SYSTEM_OPTIONS';
  SELECT id INTO cat_telemetry FROM product_categories WHERE code = 'TELEMETRY';

  -- PIVOT STRUCTURE
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395011', 'Punto Pivote 8-5/8" Standard', '8-5/8" Standard Pivot Point', 8690.00, cat_pivot_structure, '{"diameter": "8-5/8", "type": "standard"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395010', 'Punto Pivote 6-5/8" Standard', '6-5/8" Standard Pivot Point', 7690.00, cat_pivot_structure, '{"diameter": "6-5/8", "type": "standard"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- MOBILE PIVOTS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395211', '9503MP Pivote Móvil 3 Ruedas 8-5/8"', '9503MP 3-Wheel Towable 8-5/8"', 19250.00, cat_pivot_mobile, '{"diameter": "8-5/8", "wheels": 3}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395210', '9503MP Pivote Móvil 3 Ruedas 6-5/8"', '9503MP 3-Wheel Towable 6-5/8"', 17750.00, cat_pivot_mobile, '{"diameter": "6-5/8", "wheels": 3}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395221', '9504MP Pivote Móvil 4 Ruedas 8-5/8"', '9504MP 4-Wheel Towable 8-5/8"', 22940.00, cat_pivot_mobile, '{"diameter": "8-5/8", "wheels": 4}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395220', '9504MP Pivote Móvil 4 Ruedas 6-5/8"', '9504MP 4-Wheel Towable 6-5/8"', 21440.00, cat_pivot_mobile, '{"diameter": "6-5/8", "wheels": 4}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- ANCHORING
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395301', 'Anclaje Non-Tow (Fijo)', 'Non-Tow Anchoring', 1090.00, cat_pivot_anchoring, '{"type": "fixed"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('395302', 'Anclaje Tow (Patines)', 'Tow Anchoring (Skids)', 2350.00, cat_pivot_anchoring, '{"type": "skids"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- CONTROL PANELS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392512', 'Panel 712C 380V/50Hz', '712C Panel 380V/50Hz', 4090.00, cat_control_panels, '{"model": "712C", "voltage": "380V", "frequency": "50Hz"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392712', 'Panel FieldVISION 380V/50Hz', 'FieldVISION Panel 380V/50Hz', 6250.00, cat_control_panels, '{"model": "FieldVISION", "voltage": "380V", "frequency": "50Hz"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392012', 'Panel 500 380V/50Hz', '500 Panel 380V/50Hz', 2490.00, cat_control_panels, '{"model": "500", "voltage": "380V", "frequency": "50Hz"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- PANEL OPTIONS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392518', 'Opción Stop-in-Slot 712C', 'Stop-in-Slot Option 712C', 680.00, cat_panel_options, '{"for_panel": "712C"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392516', 'Opción Chemigation 712C', 'Chemigation Option 712C', 265.00, cat_panel_options, '{"for_panel": "712C"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392517', 'Opción Variable Speed Control 712C', 'Variable Speed Control 712C', 550.00, cat_panel_options, '{"for_panel": "712C"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392718', 'Opción Stop-in-Slot FieldVISION', 'Stop-in-Slot Option FieldVISION', 395.00, cat_panel_options, '{"for_panel": "FieldVISION"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('392720', 'Opción Variable Rate Irrigation FieldVISION', 'VRI Option FieldVISION', 1490.00, cat_panel_options, '{"for_panel": "FieldVISION"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- SPANS 8-5/8"
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394181', 'Tramo 8-5/8" x 201ft (61.28m)', '8-5/8" x 201ft Span', 6540.00, cat_spans, '{"diameter": "8-5/8", "length_ft": 201, "length_m": 61.28}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394171', 'Tramo 8-5/8" x 179ft (54.57m)', '8-5/8" x 179ft Span', 5890.00, cat_spans, '{"diameter": "8-5/8", "length_ft": 179, "length_m": 54.57}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394161', 'Tramo 8-5/8" x 157ft (47.87m)', '8-5/8" x 157ft Span', 5240.00, cat_spans, '{"diameter": "8-5/8", "length_ft": 157, "length_m": 47.87}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- SPANS 6-5/8"
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394180', 'Tramo 6-5/8" x 201ft (61.28m)', '6-5/8" x 201ft Span', 5290.00, cat_spans, '{"diameter": "6-5/8", "length_ft": 201, "length_m": 61.28}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394170', 'Tramo 6-5/8" x 179ft (54.57m)', '6-5/8" x 179ft Span', 4765.00, cat_spans, '{"diameter": "6-5/8", "length_ft": 179, "length_m": 54.57}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394160', 'Tramo 6-5/8" x 157ft (47.87m)', '6-5/8" x 157ft Span', 4240.00, cat_spans, '{"diameter": "6-5/8", "length_ft": 157, "length_m": 47.87}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- JOINTS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394301', 'Junta Standard (Intermedia) 8-5/8"', 'Standard Joint 8-5/8"', 510.00, cat_joints, '{"diameter": "8-5/8", "type": "standard"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394300', 'Junta Standard (Intermedia) 6-5/8"', 'Standard Joint 6-5/8"', 440.00, cat_joints, '{"diameter": "6-5/8", "type": "standard"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394311', 'Junta Reducción 8-5/8" a 6-5/8"', 'Reducer Joint 8-5/8" to 6-5/8"', 540.00, cat_joints, '{"type": "reducer", "from": "8-5/8", "to": "6-5/8"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394321', 'Junta Última Torre 8-5/8"', 'Last Tower Joint 8-5/8"', 850.00, cat_joints, '{"diameter": "8-5/8", "type": "last_tower"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394320', 'Junta Última Torre 6-5/8"', 'Last Tower Joint 6-5/8"', 780.00, cat_joints, '{"diameter": "6-5/8", "type": "last_tower"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- CABLES
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394400', 'Cable 10 Hilos (por tramo)', '10-Wire Cable (per span)', 290.00, cat_cables, '{"wires": 10}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- OVERHANG
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394422', 'Voladizo 22ft (6.7m) 5-9/16"', '22ft Overhang 5-9/16"', 1190.00, cat_overhang, '{"length_ft": 22, "length_m": 6.7, "diameter": "5-9/16"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394444', 'Voladizo 44ft (13.4m) 5-9/16"', '44ft Overhang 5-9/16"', 2180.00, cat_overhang, '{"length_ft": 44, "length_m": 13.4, "diameter": "5-9/16"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394466', 'Voladizo 66ft (20.1m) 5-9/16"', '66ft Overhang 5-9/16"', 3090.00, cat_overhang, '{"length_ft": 66, "length_m": 20.1, "diameter": "5-9/16"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('394488', 'Voladizo 88ft (26.8m) 5-9/16"', '88ft Overhang 5-9/16"', 3990.00, cat_overhang, '{"length_ft": 88, "length_m": 26.8, "diameter": "5-9/16"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- TOWER CONTROLS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393211', 'Control de Torre Standard 380V/50Hz', 'Standard Tower Control 380V/50Hz', 980.00, cat_tower_controls, '{"type": "standard"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393221', 'Control de Torre N-Última 380V/50Hz', 'N-Last Tower Control 380V/50Hz', 980.00, cat_tower_controls, '{"type": "n_last"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393231', 'Control de Torre Última 380V/50Hz', 'Last Tower Control 380V/50Hz', 1250.00, cat_tower_controls, '{"type": "last"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- WHEEL SETS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393420', 'Juego de Ruedas 11.2x24', '11.2x24 Wheel Set', 1590.00, cat_wheel_sets, '{"size": "11.2x24"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393440', 'Juego de Ruedas 14.9x24', '14.9x24 Wheel Set', 1890.00, cat_wheel_sets, '{"size": "14.9x24"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393460', 'Juego de Ruedas 16.9x24', '16.9x24 Wheel Set', 2190.00, cat_wheel_sets, '{"size": "16.9x24"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- TOWER STRUCTURE
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393101', 'Estructura de Torre A-Frame', 'A-Frame Tower Structure', 2650.00, cat_tower_structure, '{"type": "a_frame"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- CENTER DRIVE
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393501', 'Motorreductor Central 43 RPM 1.5HP', 'Center Drive 43 RPM 1.5HP', 2290.00, cat_center_drive, '{"rpm": 43, "hp": 1.5}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393502', 'Motorreductor Central 59 RPM 1.5HP', 'Center Drive 59 RPM 1.5HP', 2290.00, cat_center_drive, '{"rpm": 59, "hp": 1.5}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- FINAL DRIVE
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393601', 'Caja Reductora Final 40:1', 'Final Drive 40:1', 1890.00, cat_final_drive, '{"ratio": "40:1"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('393602', 'Caja Reductora Final 50:1', 'Final Drive 50:1', 1890.00, cat_final_drive, '{"ratio": "50:1"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- END GUN
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('396101', 'Módulo End Gun Komet 101', 'Komet 101 End Gun Module', 1490.00, cat_end_gun, '{"brand": "Komet", "model": "101"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('396102', 'Módulo End Gun Senninger SR100', 'Senninger SR100 End Gun Module', 1290.00, cat_end_gun, '{"brand": "Senninger", "model": "SR100"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('396120', 'Booster 3HP para End Gun', '3HP End Gun Booster', 1890.00, cat_end_gun, '{"type": "booster", "hp": 3}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- SYSTEM OPTIONS
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('396201', 'Luz Estroboscópica', 'Strobe Light', 185.00, cat_system_options, '{"type": "strobe_light"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('396202', 'Alineación por Cable', 'Cable Alignment', 290.00, cat_system_options, '{"type": "cable_alignment"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('396203', 'Alineación Larga', 'Long Alignment', 450.00, cat_system_options, '{"type": "long_alignment"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

  -- TELEMETRY
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('397101', 'FieldNET Pivot Control GSM', 'FieldNET Pivot Control GSM', 3950.00, cat_telemetry, '{"type": "GSM", "brand": "FieldNET"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('397102', 'FieldNET Pivot Control Ethernet', 'FieldNET Pivot Control Ethernet', 2890.00, cat_telemetry, '{"type": "Ethernet", "brand": "FieldNET"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();
  
  INSERT INTO products (part_number, description_es, description_en, list_price_usd, category_id, specifications) VALUES
  ('397103', 'GPS Guidance Package', 'GPS Guidance Package', 4250.00, cat_telemetry, '{"type": "GPS"}')
  ON CONFLICT (part_number) DO UPDATE SET list_price_usd = EXCLUDED.list_price_usd, updated_at = NOW();

END $$;
