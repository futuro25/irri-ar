// Pivot Irrigation System Calculations (Based on Hazen-Williams formula)

export interface SpanConfig {
  type: "8-5/8" | "6-5/8" | "overhang"
  length_m: number
  length_ft: number
  diameter_mm: number
  outlets: number
}

export interface PivotConfig {
  // Equipment Configuration
  equipmentType: "fixed" | "mobile"
  pyramidSize: "6-5/8" | "8-5/8"
  mobilityType?: "skids" | "3W" | "4W"
  controlPanel: "500C" | "FieldVISION" | "712C"
  telemetry?: "GSM" | "Ethernet" | "FieldNET" | "PivotControl"
  alignmentType: "long" | "cable"
  sprinklerType: "I-Wob" | "KometTwister" | "LDN" | "R3030"
  endGun?: "Nelson75" | "Nelson100" | "Komet101" | "SR100"
  wheelSize: "11.2x24" | "14.9x24"
  connectionKit?: "6" | "8" | "none"

  // Span Configuration
  spans_8_5_8: number[] // Array of span lengths in meters
  spans_6_5_8: number[] // Array of span lengths in meters
  overhang?: number // Overhang length in meters (6.7, 13.4, 20.1, 26.8)

  // Agronomic Parameters
  applicationRate_mm: number // mm/day (typically 5-8)
  operatingHours: number // hours per day (typically 21-23)
}

export interface PivotCalculations {
  // Dimensions
  totalLength_m: number
  totalLength_ft: number
  gunReach_m: number
  totalReach_m: number
  spanCount: number

  // Areas (hectares)
  areaUnderStructure_ha: number
  areaUnderGun_ha: number
  totalArea_ha: number

  // Flow rates
  flowRate_m3h: number
  flowRate_lps: number
  flowRate_gpm: number

  // Pressure
  pressure_m: number
  pressure_psi: number
  pressure_bar: number

  // Power
  power_hp: number
  power_kw: number

  // Time
  revolutionTime_hours: number
  speed_mh: number
}

// Span lengths available (in meters)
export const SPAN_LENGTHS = {
  "8-5/8": [61.28, 54.57, 47.87],
  "6-5/8": [61.28, 54.57, 47.87],
}

// Overhang lengths available (in meters)
export const OVERHANG_LENGTHS = [6.7, 13.4, 20.1, 26.8]

// Pipe diameters in mm
export const PIPE_DIAMETERS = {
  "8-5/8": 219.1, // mm
  "6-5/8": 168.3, // mm
  "5-9/16": 141.3, // mm (overhang)
}

// Constants for Hazen-Williams
const C_FACTOR = 130 // Hazen-Williams coefficient for galvanized steel
const PIVOT_HEIGHT = 3.5 // meters - pivot center height

// Gun specifications
const GUN_SPECS: Record<string, { reach_m: number; flow_gpm: number; pressure_psi: number }> = {
  Nelson75: { reach_m: 25, flow_gpm: 75, pressure_psi: 50 },
  Nelson100: { reach_m: 30, flow_gpm: 100, pressure_psi: 55 },
  Komet101: { reach_m: 28, flow_gpm: 90, pressure_psi: 50 },
  SR100: { reach_m: 32, flow_gpm: 110, pressure_psi: 60 },
}

export function calculatePivot(config: PivotConfig): PivotCalculations {
  // Calculate total length
  const length_8_5_8 = config.spans_8_5_8.reduce((sum, len) => sum + len, 0)
  const length_6_5_8 = config.spans_6_5_8.reduce((sum, len) => sum + len, 0)
  const overhangLength = config.overhang || 0

  const totalLength_m = length_8_5_8 + length_6_5_8 + overhangLength
  const totalLength_ft = totalLength_m * 3.28084

  // Gun reach
  const gunReach_m = config.endGun ? GUN_SPECS[config.endGun]?.reach_m || 0 : 0
  const totalReach_m = totalLength_m + gunReach_m

  // Span count
  const spanCount = config.spans_8_5_8.length + config.spans_6_5_8.length + (config.overhang ? 1 : 0)

  // Calculate areas (circular)
  const areaUnderStructure_ha = (Math.PI * Math.pow(totalLength_m, 2)) / 10000
  const areaUnderGun_ha = gunReach_m > 0 ? (Math.PI * Math.pow(totalReach_m, 2)) / 10000 - areaUnderStructure_ha : 0
  const totalArea_ha = areaUnderStructure_ha + areaUnderGun_ha

  // Calculate flow rate based on application rate and area
  // Q = (Area * Application Rate * 10) / Operating Hours
  const flowRate_m3h = (totalArea_ha * config.applicationRate_mm * 10) / config.operatingHours
  const flowRate_lps = flowRate_m3h / 3.6
  const flowRate_gpm = flowRate_m3h * 4.403

  // Calculate pressure using Hazen-Williams
  // Friction loss: hf = 10.67 * L * Q^1.852 / (C^1.852 * D^4.87)
  let totalFrictionLoss = 0

  // Friction loss in 8-5/8" spans
  if (length_8_5_8 > 0) {
    const D1 = PIPE_DIAMETERS["8-5/8"] / 1000 // Convert to meters
    const Q1 = flowRate_m3h / 3600 // Convert to m³/s
    const hf1 = (10.67 * length_8_5_8 * Math.pow(Q1, 1.852)) / (Math.pow(C_FACTOR, 1.852) * Math.pow(D1, 4.87))
    totalFrictionLoss += hf1
  }

  // Friction loss in 6-5/8" spans
  if (length_6_5_8 > 0) {
    const D2 = PIPE_DIAMETERS["6-5/8"] / 1000
    const remainingFlow = flowRate_m3h * (1 - length_8_5_8 / totalLength_m) // Approximate remaining flow
    const Q2 = remainingFlow / 3600
    const hf2 = (10.67 * length_6_5_8 * Math.pow(Q2, 1.852)) / (Math.pow(C_FACTOR, 1.852) * Math.pow(D2, 4.87))
    totalFrictionLoss += hf2
  }

  // Friction loss in overhang
  if (overhangLength > 0) {
    const D3 = PIPE_DIAMETERS["5-9/16"] / 1000
    const remainingFlow = flowRate_m3h * 0.1 // Last 10% approximately
    const Q3 = remainingFlow / 3600
    const hf3 = (10.67 * overhangLength * Math.pow(Q3, 1.852)) / (Math.pow(C_FACTOR, 1.852) * Math.pow(D3, 4.87))
    totalFrictionLoss += hf3
  }

  // Add sprinkler pressure requirement (typically 10-15 psi = 7-10 m)
  const sprinklerPressure_m = 10

  // Add elevation (pivot height)
  const elevationHead = PIVOT_HEIGHT

  // Total pressure
  const pressure_m = totalFrictionLoss + sprinklerPressure_m + elevationHead
  const pressure_psi = pressure_m * 1.422
  const pressure_bar = pressure_m / 10.197

  // Calculate power
  // P (kW) = Q (m³/h) * H (m) * ρ (kg/m³) * g (m/s²) / (3600 * 1000 * η)
  const efficiency = 0.7 // Pump efficiency
  const power_kw = (flowRate_m3h * pressure_m * 1000 * 9.81) / (3600 * 1000 * efficiency)
  const power_hp = power_kw * 1.341

  // Calculate revolution time
  // Circumference at outer end / speed
  const circumference_m = 2 * Math.PI * totalLength_m
  // Speed based on application rate: speed = application_depth / (flow_per_unit_area * time_factor)
  const speed_mh = circumference_m / ((config.applicationRate_mm / flowRate_m3h) * totalArea_ha * 10)
  const revolutionTime_hours = circumference_m / speed_mh

  return {
    totalLength_m: Math.round(totalLength_m * 100) / 100,
    totalLength_ft: Math.round(totalLength_ft * 100) / 100,
    gunReach_m: Math.round(gunReach_m * 100) / 100,
    totalReach_m: Math.round(totalReach_m * 100) / 100,
    spanCount,
    areaUnderStructure_ha: Math.round(areaUnderStructure_ha * 100) / 100,
    areaUnderGun_ha: Math.round(areaUnderGun_ha * 100) / 100,
    totalArea_ha: Math.round(totalArea_ha * 100) / 100,
    flowRate_m3h: Math.round(flowRate_m3h * 100) / 100,
    flowRate_lps: Math.round(flowRate_lps * 100) / 100,
    flowRate_gpm: Math.round(flowRate_gpm * 100) / 100,
    pressure_m: Math.round(pressure_m * 100) / 100,
    pressure_psi: Math.round(pressure_psi * 100) / 100,
    pressure_bar: Math.round(pressure_bar * 100) / 100,
    power_hp: Math.round(power_hp * 100) / 100,
    power_kw: Math.round(power_kw * 100) / 100,
    revolutionTime_hours: Math.round(revolutionTime_hours * 100) / 100,
    speed_mh: Math.round(speed_mh * 100) / 100,
  }
}

// Generate quote number
export function generateQuoteNumber(): string {
  const date = new Date()
  const year = date.getFullYear().toString().slice(-2)
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0")
  return `PRO-${year}${month}-${random}`
}
