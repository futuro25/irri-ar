"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calculator, Ruler, Droplets, Gauge, Zap, Clock } from "lucide-react"
import type { PivotCalculations, PivotConfig } from "@/lib/calculations/pivot"

interface CalculationsPanelProps {
  calculations: PivotCalculations
  config: PivotConfig
}

export function CalculationsPanel({ calculations, config }: CalculationsPanelProps) {
  const specs = [
    {
      icon: Ruler,
      label: "Longitud",
      values: [
        { label: "Estructura", value: `${calculations.totalLength_m}m` },
        { label: "Alcance Total", value: `${calculations.totalReach_m}m` },
        { label: "Tramos", value: calculations.spanCount.toString() },
      ],
    },
    {
      icon: Droplets,
      label: "Área Regada",
      values: [
        { label: "Bajo Estructura", value: `${calculations.areaUnderStructure_ha} ha` },
        { label: "Bajo Cañón", value: `${calculations.areaUnderGun_ha} ha` },
        { label: "Total", value: `${calculations.totalArea_ha} ha`, highlight: true },
      ],
    },
    {
      icon: Gauge,
      label: "Caudal",
      values: [
        { label: "m³/h", value: calculations.flowRate_m3h.toString() },
        { label: "l/s", value: calculations.flowRate_lps.toString() },
        { label: "GPM", value: calculations.flowRate_gpm.toString() },
      ],
    },
    {
      icon: Gauge,
      label: "Presión",
      values: [
        { label: "Metros", value: `${calculations.pressure_m}m` },
        { label: "PSI", value: calculations.pressure_psi.toString() },
        { label: "Bar", value: calculations.pressure_bar.toString() },
      ],
    },
    {
      icon: Zap,
      label: "Potencia",
      values: [
        { label: "HP", value: calculations.power_hp.toString() },
        { label: "KW", value: calculations.power_kw.toString() },
      ],
    },
    {
      icon: Clock,
      label: "Tiempo",
      values: [
        { label: "Revolución", value: `${calculations.revolutionTime_hours}h` },
        { label: "Dosis", value: `${config.applicationRate_mm}mm/día` },
      ],
    },
  ]

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Calculator className="h-5 w-5" />
          Especificaciones Técnicas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {specs.map((spec) => (
          <div key={spec.label} className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <spec.icon className="h-4 w-4" />
              {spec.label}
            </div>
            <div className="grid grid-cols-2 gap-1 text-sm">
              {spec.values.map((v) => (
                <div key={v.label} className="flex justify-between">
                  <span className="text-muted-foreground">{v.label}:</span>
                  <span className={`font-mono ${v.highlight ? "font-bold text-primary" : ""}`}>{v.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
