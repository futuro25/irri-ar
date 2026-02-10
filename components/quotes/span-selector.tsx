"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Trash2 } from "lucide-react"
import { SPAN_LENGTHS, OVERHANG_LENGTHS, type PivotConfig } from "@/lib/calculations/pivot"

interface SpanSelectorProps {
  config: PivotConfig
  onAddSpan: (type: "8-5/8" | "6-5/8", length: number) => void
  onRemoveSpan: (type: "8-5/8" | "6-5/8", index: number) => void
  onUpdateOverhang: (length: number | undefined) => void
}

export function SpanSelector({ config, onAddSpan, onRemoveSpan, onUpdateOverhang }: SpanSelectorProps) {
  const totalLength =
    config.spans_8_5_8.reduce((a, b) => a + b, 0) +
    config.spans_6_5_8.reduce((a, b) => a + b, 0) +
    (config.overhang || 0)

  return (
    <div className="space-y-4">
      {/* 8-5/8" Spans */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Tramos 8-5/8"</CardTitle>
              <CardDescription>Diámetro mayor, más cercanos al pivote</CardDescription>
            </div>
            <Badge variant="secondary">{config.spans_8_5_8.length} tramos</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {config.spans_8_5_8.map((length, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex-1 p-2 bg-muted rounded-lg text-sm">
                Tramo {index + 1}: <span className="font-mono font-medium">{length}m</span> (
                {(length * 3.28084).toFixed(1)} ft)
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemoveSpan("8-5/8", index)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            {SPAN_LENGTHS["8-5/8"].map((length) => (
              <Button key={length} variant="outline" size="sm" onClick={() => onAddSpan("8-5/8", length)}>
                <Plus className="mr-1 h-3 w-3" />
                {length}m
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 6-5/8" Spans */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Tramos 6-5/8"</CardTitle>
              <CardDescription>Diámetro menor, más alejados del pivote</CardDescription>
            </div>
            <Badge variant="secondary">{config.spans_6_5_8.length} tramos</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {config.spans_6_5_8.map((length, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex-1 p-2 bg-muted rounded-lg text-sm">
                Tramo {config.spans_8_5_8.length + index + 1}: <span className="font-mono font-medium">{length}m</span>{" "}
                ({(length * 3.28084).toFixed(1)} ft)
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemoveSpan("6-5/8", index)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div className="flex gap-2">
            {SPAN_LENGTHS["6-5/8"].map((length) => (
              <Button key={length} variant="outline" size="sm" onClick={() => onAddSpan("6-5/8", length)}>
                <Plus className="mr-1 h-3 w-3" />
                {length}m
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Overhang */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Voladizo (5-9/16")</CardTitle>
          <CardDescription>Extensión final del sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={config.overhang?.toString() || "none"}
            onValueChange={(v) => onUpdateOverhang(v === "none" ? undefined : Number(v))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sin voladizo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Sin voladizo</SelectItem>
              {OVERHANG_LENGTHS.map((length) => (
                <SelectItem key={length} value={length.toString()}>
                  {length}m ({(length * 3.28084).toFixed(1)} ft)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <span className="font-medium">Longitud Total:</span>
            <span className="text-xl font-bold font-mono">
              {totalLength.toFixed(2)}m ({(totalLength * 3.28084).toFixed(1)} ft)
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
