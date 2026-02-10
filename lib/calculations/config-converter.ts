/**
 * Converts PivotConfig to InputsJson format for quote-engine
 */
import type { PivotConfig } from "./pivot"
import type { InputsJson } from "./quote-engine"

export function pivotConfigToInputsJson(
  config: PivotConfig,
  clientName: string = "",
  clientCuit: string = "",
  bankSubsidy: number = 1
): InputsJson {
  // Determine equipment type flags
  const is_mobile = config.equipmentType === "mobile" ? 1 : 0
  const is_fixed = config.equipmentType === "fixed" ? 1 : 0

  // Determine diameter flags based on pyramid size
  const diameter_8_5_8 = config.pyramidSize === "8-5/8" ? 1 : 0
  const diameter_6_5_8 = config.pyramidSize === "6-5/8" ? 1 : 0

  // Panel flags
  const panel_500c = config.controlPanel === "500C" ? 1 : 0
  const panel_fieldvision = config.controlPanel === "FieldVISION" ? 1 : 0
  const panel_712c = config.controlPanel === "712C" ? 1 : 0

  // Mobility type flags
  const mobility_skids = config.mobilityType === "skids" ? 1 : 0
  const mobility_3w = config.mobilityType === "3W" ? 1 : 0
  const mobility_4w = config.mobilityType === "4W" ? 1 : 0

  // Wheel size flags (14.9x24 = r12, 11.2x24 = r8)
  const wheel_r8 = config.wheelSize === "11.2x24" ? 1 : 0
  const wheel_r12 = config.wheelSize === "14.9x24" ? 1 : 0

  // Alignment flags
  const alignment_long_non_wire = config.alignmentType === "long" ? 1 : 0
  const alignment_wire = config.alignmentType === "cable" ? 1 : 0

  // Count spans by length and diameter
  // Note: 8-5/8" spans don't come in 61.28m according to catalog, only 54.57m and 47.87m
  const span_qty_61_28m_d6_5_8 = config.spans_6_5_8.filter((l) => Math.abs(l - 61.28) < 0.1).length
  const span_qty_54_57m_d6_5_8 = config.spans_6_5_8.filter((l) => Math.abs(l - 54.57) < 0.1).length
  const span_qty_47_87m_d6_5_8 = config.spans_6_5_8.filter((l) => Math.abs(l - 47.87) < 0.1).length

  const span_qty_54_57m_d8_5_8 = config.spans_8_5_8.filter((l) => Math.abs(l - 54.57) < 0.1).length
  // 8-5/8" spans can be 47.87m, but catalog shows only 54.57m for 8-5/8"
  // For now, treat any 8-5/8" span that's not 54.57m as 47.87m
  const span_qty_47_87m_d8_5_8 = config.spans_8_5_8.filter(
    (l) => Math.abs(l - 54.57) >= 0.1 && Math.abs(l - 47.87) < 0.1
  ).length

  // Overhang counts
  const overhang_qty_6_7m = config.overhang && Math.abs(config.overhang - 6.7) < 0.1 ? 1 : 0
  const overhang_qty_13_4m = config.overhang && Math.abs(config.overhang - 13.4) < 0.1 ? 1 : 0
  const overhang_qty_20_1m = config.overhang && Math.abs(config.overhang - 20.1) < 0.1 ? 1 : 0
  const overhang_qty_26_8m = config.overhang && Math.abs(config.overhang - 26.8) < 0.1 ? 1 : 0

  // Overhang option flags (for end gun modules)
  const overhang_option_22_44 = overhang_qty_6_7m + overhang_qty_13_4m > 0 ? 1 : 0
  const overhang_option_66_88 = overhang_qty_20_1m + overhang_qty_26_8m > 0 ? 1 : 0

  // End gun flags
  const nelson_r55i = config.endGun === "Nelson75" || config.endGun === "Nelson100" ? 1 : 0

  // Telemetry/FieldNET
  const fieldnet_enabled =
    config.telemetry === "GSM" || config.telemetry === "Ethernet" || config.telemetry === "FieldNET" ? 1 : 0

  return {
    customer: {
      name: clientName,
      cuit: clientCuit,
    },
    flags: {
      is_mobile,
      is_fixed,
      diameter_6_5_8,
      diameter_8_5_8,
      panel_500c,
      panel_fieldvision,
      panel_712c,
      booster_transformer: 0, // Not directly configurable in PivotConfig
      fieldnet_enabled,
      auto_reverse_auto_stop: 0, // Not directly configurable
      barricade: 0, // Not directly configurable
      alignment_long_non_wire,
      alignment_wire,
      mobility_skids,
      mobility_3w,
      mobility_4w,
      wheel_r8,
      wheel_r12,
      overhang_option_22_44,
      overhang_option_66_88,
      nelson_r55i,
      high_speed_motors_59rpm: 0, // Not directly configurable
    },
    structure: {
      span_qty_61_28m_d6_5_8,
      span_qty_54_57m_d6_5_8,
      span_qty_47_87m_d6_5_8,
      span_qty_54_57m_d8_5_8,
      span_qty_47_87m_d8_5_8: 0, // 8-5/8" spans don't come in 47.87m
      overhang_qty_6_7m,
      overhang_qty_13_4m,
      overhang_qty_20_1m,
      overhang_qty_26_8m,
    },
    finance: {
      quebranto_subsidio_factor: bankSubsidy,
    },
  }
}
