"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Loader2, Save } from "lucide-react"

interface ProductEditFormProps {
  product: any
  categories: any[]
}

export function ProductEditForm({ product, categories }: ProductEditFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      part_number: formData.get("part_number") as string,
      description_es: formData.get("description_es") as string,
      description_en: (formData.get("description_en") as string) || null,
      category_id: (formData.get("category_id") as string) || null,
      list_price_usd: Number(formData.get("list_price_usd")),
      dealer_discount: Number(formData.get("dealer_discount")),
      is_active: formData.get("is_active") === "on",
    }

    const supabase = createClient()

    const { error } = await supabase.from("products").update(data).eq("id", product.id)

    if (error) {
      setError("Error al actualizar el producto")
      setLoading(false)
      return
    }

    router.push("/dashboard/products")
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">{error}</div>}

      <Card>
        <CardHeader>
          <CardTitle>Información General</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="part_number">Código de Parte *</Label>
              <Input id="part_number" name="part_number" defaultValue={product.part_number} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category_id">Categoría</Label>
              <Select name="category_id" defaultValue={product.category_id || ""}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name_es}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description_es">Descripción (Español) *</Label>
            <Textarea id="description_es" name="description_es" defaultValue={product.description_es} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description_en">Descripción (Inglés)</Label>
            <Textarea id="description_en" name="description_en" defaultValue={product.description_en || ""} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Precios</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="list_price_usd">Precio Lista (USD) *</Label>
              <Input
                id="list_price_usd"
                name="list_price_usd"
                type="number"
                step="0.01"
                min="0"
                defaultValue={product.list_price_usd}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dealer_discount">Descuento Dealer (%)</Label>
              <Input
                id="dealer_discount"
                name="dealer_discount"
                type="number"
                step="0.01"
                min="0"
                max="100"
                defaultValue={product.dealer_discount}
              />
            </div>
          </div>

          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">
              Precio Neto:{" "}
              <span className="font-mono font-bold text-foreground">
                ${((product.list_price_usd * (100 - product.dealer_discount)) / 100).toFixed(2)} USD
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="is_active">Producto Activo</Label>
              <p className="text-sm text-muted-foreground">Los productos inactivos no aparecen en las cotizaciones</p>
            </div>
            <Switch id="is_active" name="is_active" defaultChecked={product.is_active} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Guardar Cambios
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
