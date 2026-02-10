/**
 * Catalog items with qty_expr formulas
 * Based on rule_keys_mapping.json
 */

import type { CatalogItemRule } from "./quote-engine"

export const CATALOG_ITEMS: CatalogItemRule[] = [
  // === 9500P CATALOG ===

  // Pivot Structure
  {
    source: "9500p",
    part_number: "01-8057-0",
    description: 'Std CP, 8-5/8", Heavy-duty',
    qty_expr: "inputs.diameter_8_5_8",
    unit_price: 4250,
    sort_order: 1,
  },
  {
    source: "9500p",
    part_number: "01-2010-5",
    description: 'Std CP, 6-5/8", Heavy-duty',
    qty_expr: "inputs.diameter_6_5_8",
    unit_price: 3940,
    sort_order: 2,
  },

  // Mobile Pivots
  {
    source: "9500p",
    part_number: "01-8547-0",
    description: '9503 MP, 8", Mobile',
    qty_expr: "inputs.diameter_8_5_8 * inputs.mobility_3w",
    unit_price: 15100,
    sort_order: 3,
  },
  {
    source: "9500p",
    part_number: "01-2712-6",
    description: '9503 MP, 6-5/8", Mobile',
    qty_expr: "inputs.diameter_6_5_8 * inputs.mobility_3w",
    unit_price: 11360,
    sort_order: 4,
  },
  {
    source: "9500p",
    part_number: "01-3139-1",
    description: "9504MP Cart, 11.2 x 24, New",
    qty_expr: "inputs.mobility_4w",
    unit_price: 8260,
    sort_order: 5,
  },

  // Anchoring
  {
    source: "9500p",
    part_number: "01-6015-0",
    description: 'Non-Tow; 8-5/8", 8", 6-5/8", 5-9/16", Long Bolt Package',
    qty_expr: "inputs.is_fixed",
    unit_price: 210,
    sort_order: 6,
  },
  {
    source: "9500p",
    part_number: "01-2071-7",
    description: 'Tow, Heavy Duty, 8-5/8", 8", 6-5/8", 5-9/16"',
    qty_expr: "inputs.is_mobile",
    unit_price: 2670,
    sort_order: 7,
  },

  // Control Panels
  {
    source: "9500p",
    part_number: "01-7420-9",
    description: "ZIMMATIC, 712C, 30A",
    qty_expr: "inputs.panel_712c",
    unit_price: 7980,
    sort_order: 10,
  },
  {
    source: "9500p",
    part_number: "01-7421-8",
    description: "ENC POS, 700C/712C, STD.",
    // References row 19 (panel_712c item)
    qty_expr: "computed_item_19",
    unit_price: 1440,
    sort_order: 21,
  },
  {
    source: "9500p",
    part_number: "01-7422-0",
    description: "COLL RING, 10-WIRE, STD, CE",
    // References row 19 (panel_712c item)
    qty_expr: "computed_item_19",
    unit_price: 790,
    sort_order: 22,
  },
  {
    source: "9500p",
    part_number: "01-3679-6",
    description: "Pressure Transducer, 0-150#",
    // References row 19 (panel_712c item)
    qty_expr: "computed_item_19",
    unit_price: 330,
    sort_order: 23,
  },
  {
    source: "9500p",
    part_number: "01-7434-6",
    description: "PANEL MNT BRKTS STND HGT PIVOT",
    // References row 19 (panel_712c item)
    qty_expr: "computed_item_19",
    unit_price: 220,
    sort_order: 24,
  },
  {
    source: "9500p",
    part_number: "01-7446-4",
    description: "FieldVISION",
    qty_expr: "inputs.panel_fieldvision",
    unit_price: 4700,
    sort_order: 26,
  },
  {
    source: "9500p",
    part_number: "01-7421-8",
    description: "ENC POS, 700C/712C, STD.",
    // References row 26 (panel_fieldvision item)
    qty_expr: "computed_item_26",
    unit_price: 1440,
    sort_order: 28,
  },
  {
    source: "9500p",
    part_number: "01-7422-0",
    description: "COLL RING, 10-WIRE, STD, CE",
    // References row 26 (panel_fieldvision item)
    qty_expr: "computed_item_26",
    unit_price: 790,
    sort_order: 29,
  },
  {
    source: "9500p",
    part_number: "01-3679-6",
    description: "Pressure Transducer, 0-150#",
    // References row 26 (panel_fieldvision item)
    qty_expr: "computed_item_26",
    unit_price: 330,
    sort_order: 30,
  },
  {
    source: "9500p",
    part_number: "01-7434-6",
    description: "PANEL MNT BRKTS STND HGT PIVOT",
    // References row 26 (panel_fieldvision item)
    qty_expr: "computed_item_26",
    unit_price: 220,
    sort_order: 31,
  },
  {
    source: "9500p",
    part_number: "01-7420-7",
    description: "ZIMMATIC, 500C, 30A",
    qty_expr: "inputs.panel_500c",
    unit_price: 4320,
    sort_order: 33,
  },
  {
    source: "9500p",
    part_number: "01-7421-5",
    description: "Riser Bracket, 9500P/8500P",
    // References row 33 (panel_500c item)
    qty_expr: "computed_item_33",
    unit_price: 30,
    sort_order: 35,
  },
  {
    source: "9500p",
    part_number: "01-7422-0",
    description: "COLL RING, 10-WIRE, STD, CE",
    // References row 33 (panel_500c item)
    qty_expr: "computed_item_33",
    unit_price: 790,
    sort_order: 36,
  },
  {
    source: "9500p",
    part_number: "01-7429-1",
    description: "Low Pressure Switch, < 30 PSI, CE",
    qty_expr: "inputs.panel_500c",
    unit_price: 240,
    sort_order: 37,
  },
  {
    source: "9500p",
    part_number: "01-7434-6",
    description: "PANEL MNT BRKTS STND HGT PIVOT",
    // References row 33 (panel_500c item)
    qty_expr: "computed_item_33",
    unit_price: 220,
    sort_order: 38,
  },

  // Spans
  {
    source: "9500p",
    part_number: "01-8032-0",
    description: "Span, 8-5/8\", 157' (47.85 m) Solid, 10%",
    qty_expr: "inputs.span_qty_47_87m_d8_5_8",
    unit_price: 11260,
    sort_order: 20,
  },
  {
    source: "9500p",
    part_number: "01-8035-0",
    description: 'Span, 8-5/8", 179\' (54.56m) Solid, 8%, Half Pipe, 30"',
    qty_expr: "inputs.span_qty_54_57m_d8_5_8",
    unit_price: 12850,
    sort_order: 21,
  },
  {
    source: "9500p",
    part_number: "01-5399-0",
    description: "Span, 6-5/8\", 157' (47.85 m) Solid, 15%",
    qty_expr: "inputs.span_qty_47_87m_d6_5_8",
    unit_price: 7460,
    sort_order: 22,
  },
  {
    source: "9500p",
    part_number: "01-5400-0",
    description: 'Span, 6-5/8", 179\' (54.56m) Solid, 15%, Half Pipe, 30"',
    qty_expr: "inputs.span_qty_54_57m_d6_5_8",
    unit_price: 8510,
    sort_order: 23,
  },
  {
    source: "9500p",
    part_number: "01-5402-0",
    description: 'Span, 6-5/8", 201\' (61.26m) Solid, 12%, Half Pipe, 30"',
    qty_expr: "inputs.span_qty_61_28m_d6_5_8",
    unit_price: 9970,
    sort_order: 24,
  },

  // Joints
  {
    source: "9500p",
    part_number: "01-8054-0",
    description: 'Joint, 8-5/8", Tower End, Standard',
    // According to rule_keys_mapping.json: inputs.span_qty_54_57m_d8_5_8-'Lista 9500P '!A50
    // We'll use the simplified version without cross-sheet reference
    qty_expr: "inputs.span_qty_54_57m_d8_5_8",
    unit_price: 1110,
    sort_order: 47,
  },
  {
    source: "9500p",
    part_number: "01-2055-0",
    description: 'Joint, 6-5/8", Tower End, Standard',
    // According to rule_keys_mapping.json: (+inputs.span_qty_54_57m_d6_5_8+inputs.span_qty_61_28m_d6_5_8)-A52
    // A52 references row 52 (Joint, 6-5/8", Last Tower), but we'll compute it separately
    qty_expr: "inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_61_28m_d6_5_8",
    unit_price: 530,
    sort_order: 48,
  },
  {
    source: "9500p",
    part_number: "01-7043-0",
    description: 'Joint, Reduction 8-5/8" to 6-5/8", Tower End',
    qty_expr: "inputs.diameter_8_5_8",
    unit_price: 650,
    sort_order: 32,
  },
  {
    source: "9500p",
    part_number: "01-3774-5",
    description: 'Joint, 6-5/8", Last Tower',
    qty_expr:
      "inputs.overhang_qty_6_7m + inputs.overhang_qty_13_4m + inputs.overhang_qty_20_1m + inputs.overhang_qty_26_8m",
    unit_price: 500,
    sort_order: 33,
  },

  // Cables
  {
    source: "9500p",
    part_number: "01-1864-6",
    description: "Cable Span, 179' (54.56m), 12 AWG, 10 wire",
    qty_expr: "inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8",
    unit_price: 770,
    sort_order: 40,
  },
  {
    source: "9500p",
    part_number: "01-1855-4",
    description: "Cable Span, 201' (61.26m), 10 AWG, 10 wire",
    qty_expr: "inputs.span_qty_61_28m_d6_5_8",
    unit_price: 1040,
    sort_order: 41,
  },

  // Overhangs
  {
    source: "9500p",
    part_number: "01-3502-0",
    description: 'OH, 5-9/16", 22\' (6.71m), 30"',
    qty_expr: "inputs.overhang_qty_6_7m",
    unit_price: 1250,
    sort_order: 50,
  },
  {
    source: "9500p",
    part_number: "01-5412-0",
    description: 'OH, 5-9/16", 44\' (13.41m), Half Pipe, 30"',
    qty_expr: "inputs.overhang_qty_13_4m",
    unit_price: 1740,
    sort_order: 51,
  },
  {
    source: "9500p",
    part_number: "01-5414-0",
    description: 'OH, 5-9/16", 66\' (20.12m), Half Pipe, 30"',
    qty_expr: "inputs.overhang_qty_20_1m",
    unit_price: 3110,
    sort_order: 52,
  },
  {
    source: "9500p",
    part_number: "01-5415-0",
    description: 'OH, 5-9/16", 88\' (26.82m), Half Pipe, 30"',
    qty_expr: "inputs.overhang_qty_26_8m",
    unit_price: 3930,
    sort_order: 53,
  },

  // Tower Controls
  {
    source: "9500p",
    part_number: "01-4264-0",
    description: 'Tower Control, Standard; 5-9/16", 6-5/8", 8" & 8-5/8"',
    qty_expr:
      "inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_47_87m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8 + inputs.span_qty_47_87m_d8_5_8 - 2",
    unit_price: 260,
    sort_order: 60,
  },
  {
    source: "9500p",
    part_number: "01-4815-0",
    description: 'Tower Control, Next-To-Last; 5-9/16", 6-5/8", 8" & 8-5/8"',
    qty_expr: "1",
    unit_price: 340,
    sort_order: 61,
  },
  {
    source: "9500p",
    part_number: "01-4265-0",
    description: "Tower Control, Last",
    qty_expr: "1",
    unit_price: 240,
    sort_order: 62,
  },

  // Wheel Sets
  {
    source: "9500p",
    part_number: "01-1691-3",
    description: 'Wheel Set, 14.9 x 24, New, w/o Tube, 8" Lind',
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.wheel_r8",
    unit_price: 1920,
    sort_order: 70,
  },
  {
    source: "9500p",
    part_number: "01-1238-3",
    description: 'Wheel Set, 14.9 x 24, New, w/o Tube, 12" Rim',
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.wheel_r12",
    unit_price: 2360,
    sort_order: 71,
  },

  // Tower Structure
  {
    source: "9500p",
    part_number: "01-2018-8",
    description: "Tower Structure, Non-Tow",
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.is_fixed",
    unit_price: 1790,
    sort_order: 80,
  },
  {
    source: "9500p",
    part_number: "01-2020-4",
    description: "Tower Structure, Towable",
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.is_mobile",
    unit_price: 2200,
    sort_order: 81,
  },
  {
    source: "9500p",
    part_number: "16-1017-7",
    description: "Kit, shim, standard, 4 Tower",
    qty_expr: "inputs.is_fixed",
    unit_price: 63.22,
    sort_order: 82,
  },

  // Center Drive
  {
    source: "9500p",
    part_number: "01-7434-1",
    description: "Center Drive, 59 RPM, Lindsay (Includes 2 second Delays)",
    // According to rule_keys_mapping.json: ROUNDUP(+inputs.high_speed_motors_59rpm*derived.total_spans_qty/1.8,0)
    qty_expr: "ROUNDUP(inputs.high_speed_motors_59rpm * derived.total_spans_qty / 1.8, 0)",
    unit_price: 700,
    sort_order: 79,
  },
  {
    source: "9500p",
    part_number: "01-7434-0",
    description: "Center Drive, Heavy Duty, 43 RPM, Lindsay",
    // According to rule_keys_mapping.json: inputs.span_qty_61_28m_d6_5_8+inputs.span_qty_54_57m_d6_5_8+inputs.span_qty_54_57m_d8_5_8-A79
    // A79 references row 79 (Center Drive, 59 RPM), which we'll resolve
    qty_expr:
      "inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8 - computed_item_79",
    unit_price: 620,
    sort_order: 80,
  },

  // Final Drive
  {
    source: "9500p",
    part_number: "01-6245-0",
    description: "Non-Tow, AT Gearbox, Export",
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.is_fixed",
    unit_price: 1100,
    sort_order: 100,
  },
  {
    source: "9500p",
    part_number: "01-3699-4",
    description: "TOW, NON-TOW, TNT Extreme Duty",
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.is_mobile",
    unit_price: 1600,
    sort_order: 101,
  },

  // End Gun Modules
  {
    source: "9500p",
    part_number: "01-7403-6",
    description: "Komet 101 Ultra",
    qty_expr: "inputs.overhang_option_22_44 + inputs.overhang_option_66_88",
    unit_price: 1440,
    sort_order: 110,
  },
  {
    source: "9500p",
    part_number: "01-7403-1",
    description: "End Pipe/Flushout Kit, Galvanized",
    qty_expr: "inputs.overhang_option_22_44 + inputs.overhang_option_66_88 + inputs.nelson_r55i",
    unit_price: 400,
    sort_order: 111,
  },
  {
    source: "9500p",
    part_number: "01-7401-5",
    description: "Booster Pump, 130 GPM, Galvanized",
    qty_expr: "inputs.overhang_option_22_44 + inputs.overhang_option_66_88",
    unit_price: 2200,
    sort_order: 112,
  },
  {
    source: "9500p",
    part_number: "01-7402-0",
    description: "End of Overhang Mounted, 130 & 200 GPM",
    qty_expr: "inputs.overhang_option_22_44",
    unit_price: 270,
    sort_order: 113,
  },
  {
    source: "9500p",
    part_number: "01-7404-2",
    description: "Aquamatic, Galvanized Fittings",
    qty_expr: "inputs.overhang_option_22_44 + inputs.overhang_option_66_88",
    unit_price: 820,
    sort_order: 114,
  },
  {
    source: "9500p",
    part_number: "06-2088-0",
    description: "Plug, 2'', Galvanized",
    qty_expr: "inputs.overhang_option_22_44 + inputs.overhang_option_66_88",
    unit_price: 14.85,
    sort_order: 115,
  },
  {
    source: "9500p",
    part_number: "01-7403-0",
    description: "Tower Mounted, 88' O.H., Galvanized",
    qty_expr: "inputs.overhang_option_66_88",
    unit_price: 1020,
    sort_order: 116,
  },
  {
    source: "9500p",
    part_number: "16-1685-2",
    description: "Plug, 2-1/2'', Galvanized",
    qty_expr: "inputs.overhang_option_66_88",
    unit_price: 17.26,
    sort_order: 117,
  },
  {
    source: "9500p",
    part_number: "01-2253-1",
    description: "KIT,PLUMB,END,ALL OH",
    qty_expr:
      "inputs.overhang_qty_6_7m + inputs.overhang_qty_13_4m + inputs.overhang_qty_20_1m + inputs.overhang_qty_26_8m - inputs.overhang_option_22_44 - inputs.overhang_option_66_88",
    unit_price: 80,
    sort_order: 118,
  },
  {
    source: "9500p",
    part_number: "26-1286-9",
    description: 'ELBOW,STREET,2"X90 DEG.,GALV.',
    qty_expr: "inputs.nelson_r55i",
    unit_price: 300,
    sort_order: 119,
  },
  {
    source: "9500p",
    part_number: "01-7405-8",
    description: "Nelson R55I KIT",
    qty_expr: "inputs.nelson_r55i",
    unit_price: 17.51,
    sort_order: 120,
  },

  // System Options
  {
    source: "9500p",
    part_number: "01-3702-6",
    description: "Plug, Quick Drain, 20-75 PSI, Multi Pressure (Red)",
    qty_expr: "inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8",
    unit_price: 1.82,
    sort_order: 130,
  },
  {
    source: "9500p",
    part_number: "01-7506-3",
    description: 'Auto-Reverse/Auto-Stop (Low, Standard, Medium) 273"',
    qty_expr: "(inputs.panel_fieldvision + inputs.panel_712c + inputs.panel_500c) * inputs.auto_reverse_auto_stop",
    unit_price: 1410,
    sort_order: 131,
  },
  {
    source: "9500p",
    part_number: "01-2073-3",
    description: "Barricade (1)",
    qty_expr: "inputs.barricade",
    unit_price: 700,
    sort_order: 132,
  },
  {
    source: "9500p",
    part_number: "01-3264-7",
    description: 'Booster Transformer- 6-5/8" & 8"',
    qty_expr: "inputs.booster_transformer",
    unit_price: 1420,
    sort_order: 133,
  },
  {
    source: "9500p",
    part_number: "01-8237-0",
    description: "End Tower led Light",
    qty_expr: "inputs.diameter_6_5_8 + inputs.diameter_8_5_8",
    unit_price: 350,
    sort_order: 134,
  },
  {
    source: "9500p",
    part_number: "01-8236-0",
    description: "Pivot Point led Light",
    qty_expr: "inputs.diameter_6_5_8 + inputs.diameter_8_5_8",
    unit_price: 330,
    sort_order: 135,
  },

  // Alignment
  {
    source: "9500p",
    part_number: "01-2471-9",
    description: 'Alignment Package, Wire 6-5/8" & 10"',
    qty_expr:
      "((inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_47_87m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8 + inputs.span_qty_47_87m_d8_5_8) * inputs.alignment_wire - 1) * IF(inputs.alignment_wire, 1, 0)",
    unit_price: 410,
    sort_order: 140,
  },
  {
    source: "9500p",
    part_number: "01-1910-7",
    description: "Wire Alignment Cable, 179' (54.56m) Span",
    qty_expr: "(inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8) * inputs.alignment_wire",
    unit_price: 150,
    sort_order: 141,
  },
  {
    source: "9500p",
    part_number: "01-2411-5",
    description: "Wire Alignment Cable, 201' (61.26m) Span",
    qty_expr: "inputs.span_qty_61_28m_d6_5_8 * inputs.alignment_wire",
    unit_price: 160,
    sort_order: 142,
  },
  {
    source: "9500p",
    part_number: "01-3191-2",
    description: "Long System Alignment Package, Non-Wire",
    qty_expr:
      "(inputs.span_qty_61_28m_d6_5_8 + inputs.span_qty_54_57m_d6_5_8 + inputs.span_qty_54_57m_d8_5_8 - 1) * inputs.alignment_long_non_wire",
    unit_price: 350,
    sort_order: 143,
  },

  // Telemetry
  {
    source: "9500p",
    part_number: "16-0595-6",
    description: "PKG, VISN ENABLE, 4G-ATT,BG95",
    qty_expr: "inputs.fieldnet_enabled",
    unit_price: 960,
    sort_order: 126,
  },
  {
    source: "9500p",
    part_number: "19-2989-7",
    description: "Ethernet RTU VISION",
    qty_expr: null, // Conditional item, not always included
    unit_price: 695,
    sort_order: 127,
  },
  {
    source: "9500p",
    part_number: "01-2560-9",
    description: "Auto-shutdown, Auto-Reverse (Any Tower) BASIC",
    qty_expr: null, // Conditional item, not always included
    unit_price: 1400,
    sort_order: 103,
  },
  {
    source: "9500p",
    part_number: "01-4815-0",
    description: 'Tower Control, Next-To-Last; 5-9/16", 6-5/8", 8" & 8-5/8"',
    qty_expr: null, // Conditional item, typically 1
    unit_price: 340,
    sort_order: 65,
  },
  {
    source: "9500p",
    part_number: "01-4265-0",
    description: "Tower Control, Last",
    qty_expr: null, // Conditional item, typically 1
    unit_price: 240,
    sort_order: 67,
  },
  {
    source: "9500p",
    part_number: "01-5973-0",
    description: "Advanced System Alignment, Non Wire",
    qty_expr: null, // Conditional item
    unit_price: 70,
    sort_order: 121,
  },

  // === SPRINKLER CATALOG ===
  {
    source: "sprinkler",
    part_number: "179",
    description: '8-5/8"',
    qty_expr: null, // Manual entry
    unit_price: 180,
    sort_order: 5,
  },
  {
    source: "sprinkler",
    part_number: "179",
    description: '6-5/8"',
    qty_expr: null, // Manual entry
    unit_price: 120,
    sort_order: 6,
  },
  {
    source: "sprinkler",
    part_number: "201",
    description: '6-5/8"',
    qty_expr: null, // Manual entry
    unit_price: 90,
    sort_order: 7,
  },
  {
    source: "sprinkler",
    part_number: "22",
    description: '5-9/16"',
    qty_expr: null, // Manual entry
    unit_price: 30,
    sort_order: 8,
  },
  {
    source: "sprinkler",
    part_number: "44",
    description: '5-9/16"',
    qty_expr: null, // Manual entry
    unit_price: 30,
    sort_order: 9,
  },
  {
    source: "sprinkler",
    part_number: "66",
    description: '5-9/16"',
    qty_expr: null, // Manual entry
    unit_price: 30,
    sort_order: 10,
  },
  {
    source: "sprinkler",
    part_number: "88",
    description: '5-9/16"',
    qty_expr: null, // Manual entry
    unit_price: 30,
    sort_order: 11,
  },
  {
    source: "sprinkler",
    part_number: "01-8504-0",
    description: "KOMET, KPT,STANDARD,BLACK",
    // According to rule_keys_mapping.json: =+E12*'Calculo Equipo'!G11
    // E12 is total sprinklers, G11 is RTU count - simplified for now
    qty_expr: null, // Needs RTU count from inputs
    unit_price: null, // Price varies
    sort_order: 19,
  },
  {
    source: "sprinkler",
    part_number: "01-6725-0",
    description: "LDN, SINGLE PLATE, UP3",
    // According to rule_keys_mapping.json: =+E12*'Calculo Equipo'!H11
    qty_expr: null, // Needs RTU count from inputs
    unit_price: null,
    sort_order: 26,
  },
  {
    source: "sprinkler",
    part_number: "01-7376-1",
    description: "I-WOB2, STANDARD ANGLE, UP3",
    // According to rule_keys_mapping.json: =+E12*'Calculo Equipo'!F11
    qty_expr: null, // Needs RTU count from inputs
    unit_price: null,
    sort_order: 32,
  },
  {
    source: "sprinkler",
    part_number: "01-8591-0",
    description: "NELSON, R3030, ROTATOR",
    // According to rule_keys_mapping.json: =+E12*'Calculo Equipo'!I11
    qty_expr: null, // Needs RTU count from inputs
    unit_price: null,
    sort_order: 34,
  },
  {
    source: "sprinkler",
    part_number: "01-8249-0",
    description: "PRESSURE REGULATOR, PSR2",
    // According to rule_keys_mapping.json: =+A32+A26
    qty_expr: "computed_item_32 + computed_item_26",
    unit_price: null,
    sort_order: 37,
  },
  {
    source: "sprinkler",
    part_number: "01-8913-0",
    description: "KOMET,PRECISION REGULATOR, 10 PSI",
    // According to rule_keys_mapping.json: =+A19
    // A19 in sprinkler catalog refers to row 19 (KOMET, KPT,STANDARD,BLACK)
    qty_expr: "computed_item_19",
    unit_price: null,
    sort_order: 38,
  },
  {
    source: "sprinkler",
    part_number: "01-7500-4",
    description: "WEIGHT, UNIVERSAL MAG",
    // According to rule_keys_mapping.json: =+A32+A26+A34
    qty_expr: "computed_item_32 + computed_item_26 + computed_item_34",
    unit_price: null,
    sort_order: 40,
  },
  {
    source: "sprinkler",
    part_number: "0157720",
    description: "GOOSENECK, SENNINGER 180⁰, BARB, w/POLY NIPPLE",
    // According to rule_keys_mapping.json: =+A34++A32+A26+A19-A46-A47
    qty_expr: "computed_item_34 + computed_item_32 + computed_item_26 + computed_item_19 - computed_item_46 - computed_item_47",
    unit_price: null,
    sort_order: 45,
  },
  {
    source: "sprinkler",
    part_number: "0157740",
    description: 'GOOSENECK, SENNINGER 125⁰, SINGLE, 3/4" BARB,  w/NIPPLE',
    qty_expr: null,
    unit_price: null,
    sort_order: 46,
  },
  {
    source: "sprinkler",
    part_number: "0157760",
    description: 'GOOSENECK, SENNINGER 125⁰, DOUBLE, 3/4" BARB,  w/NIPPLE',
    qty_expr: null,
    unit_price: null,
    sort_order: 47,
  },
  {
    source: "sprinkler",
    part_number: "01-7415-1",
    description: 'HOSE BARB, 3/4", BARB X FNPT',
    qty_expr: null,
    unit_price: null,
    sort_order: 49,
  },
  {
    source: "sprinkler",
    part_number: "01-7415-2",
    description: 'HOSE BARB, 3/4", BARB X MNPT',
    // According to rule_keys_mapping.json: =+A34+A32+A26+A19
    qty_expr: "computed_item_34 + computed_item_32 + computed_item_26 + computed_item_19",
    unit_price: null,
    sort_order: 50,
  },
  {
    source: "sprinkler",
    part_number: "01-4410-0",
    description: 'CLAMP, HOSE 3/4", OETIKER',
    // According to rule_keys_mapping.json: =(+A34+A32+A26+A19)*2
    qty_expr: "(computed_item_34 + computed_item_32 + computed_item_26 + computed_item_19) * 2",
    unit_price: null,
    sort_order: 52,
  },
  {
    source: "sprinkler",
    part_number: "01-4496-0",
    description: 'HOSE, FLEX, BLACK, 3/4", SENNINGER, 250\' ROLL',
    // According to rule_keys_mapping.json: =+ROUNDUP(E12*2.9/75,0)
    // E12 is total sprinklers - needs to be calculated
    qty_expr: null, // Needs total sprinkler count
    unit_price: null,
    sort_order: 54,
  },
  {
    source: "sprinkler",
    part_number: "01-5591-0",
    description: 'HOSE SLING, BLACK, 3/4", TRUSS ROD',
    qty_expr: null,
    unit_price: null,
    sort_order: 58,
  },
  {
    source: "sprinkler",
    part_number: "0159150",
    description: 'BOOM,BACK, IACO, 15\' OFFSET, 6-5/8",  GALVANIZED',
    qty_expr: null,
    unit_price: null,
    sort_order: 61,
  },
]
