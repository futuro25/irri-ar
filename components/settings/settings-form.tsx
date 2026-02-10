"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, Save } from "lucide-react"
import { useRouter } from "next/navigation"

interface SettingsFormProps {
  settings: Record<string, any>
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    const updates = [
      { key: "gross_margin", value: { value: Number(formData.get("gross_margin")) } },
      { key: "bank_subsidy", value: { value: Number(formData.get("bank_subsidy")) } },
      { key: "dealer_discount", value: { value: Number(formData.get("dealer_discount")) } },
      { key: "iva_equipment", value: { value: Number(formData.get("iva_equipment")) } },
      { key: "iva_freight", value: { value: Number(formData.get("iva_freight")) } },
      {
        key: "connection_kit_prices",
        value: {
          "6": Number(formData.get("kit_6")),
          "8": Number(formData.get("kit_8")),
        },
      },
    ]

    for (const update of updates) {
      await supabase.from("settings").upsert({ key: update.key, value: update.value }, { onConflict: "key" })
    }

    setLoading(false)
    setSuccess(true)
    router.refresh()

    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Márgenes y Descuentos</CardTitle>
          <CardDescription>Configure los márgenes de ganancia y descuentos aplicables</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="gross_margin">Margen Bruto (%)</Label>
              <Input
                id="gross_margin"
                name="gross_margin"
                type="number"
                step="0.01"
                defaultValue={settings.gross_margin?.value || 37}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bank_subsidy">Quebranto Banco (%)</Label>
              <Input
                id="bank_subsidy"
                name="bank_subsidy"
                type="number"
                step="0.01"
                defaultValue={settings.bank_subsidy?.value || 1}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dealer_discount">Descuento Dealer (%)</Label>
              <Input
                id="dealer_discount"
                name="dealer_discount"
                type="number"
                step="0.01"
                defaultValue={settings.dealer_discount?.value || 25}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Impuestos (IVA)</CardTitle>
          <CardDescription>Tasas de IVA para equipos y servicios</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="iva_equipment">IVA Equipo (%)</Label>
              <Input
                id="iva_equipment"
                name="iva_equipment"
                type="number"
                step="0.01"
                defaultValue={settings.iva_equipment?.value || 10.5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="iva_freight">IVA Flete/Armado (%)</Label>
              <Input
                id="iva_freight"
                name="iva_freight"
                type="number"
                step="0.01"
                defaultValue={settings.iva_freight?.value || 21}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kit de Conexión Flexible</CardTitle>
          <CardDescription>Precios de los kits de conexión por tamaño</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="kit_6">Kit 6" (USD)</Label>
              <Input
                id="kit_6"
                name="kit_6"
                type="number"
                step="0.01"
                defaultValue={settings.connection_kit_prices?.["6"] || 1400}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kit_8">Kit 8" (USD)</Label>
              <Input
                id="kit_8"
                name="kit_8"
                type="number"
                step="0.01"
                defaultValue={settings.connection_kit_prices?.["8"] || 1600}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Guardar Configuración
        </Button>
        {success && <span className="text-sm text-green-600">Configuración guardada correctamente</span>}
      </div>
    </form>
  )
}
