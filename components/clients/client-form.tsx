"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface ClientFormProps {
  client?: {
    id: string
    name: string
    cuit: string | null
    address: string | null
    city: string | null
    province: string | null
    phone: string | null
    email: string | null
    notes: string | null
  }
  currentUserId: string
}

export function ClientForm({ client, currentUserId }: ClientFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  console.log("[v0] ClientForm mounted, currentUserId:", currentUserId)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      cuit: (formData.get("cuit") as string) || null,
      address: (formData.get("address") as string) || null,
      city: (formData.get("city") as string) || null,
      province: (formData.get("province") as string) || null,
      phone: (formData.get("phone") as string) || null,
      email: (formData.get("email") as string) || null,
      notes: (formData.get("notes") as string) || null,
    }

    console.log("[v0] Submitting client data:", data)
    console.log("[v0] Current user ID for created_by:", currentUserId)

    const supabase = createClient()

    try {
      if (client) {
        console.log("[v0] Updating existing client:", client.id)
        const { error: updateError } = await supabase.from("clients").update(data).eq("id", client.id)
        if (updateError) {
          console.log("[v0] Update error:", updateError)
          setError("Error al actualizar el cliente: " + updateError.message)
          setLoading(false)
          return
        }
        console.log("[v0] Client updated successfully")
      } else {
        console.log("[v0] Creating new client with created_by:", currentUserId)
        const insertData = {
          ...data,
          created_by: currentUserId,
        }
        console.log("[v0] Insert data:", insertData)

        const { error: insertError } = await supabase.from("clients").insert(insertData)

        console.log("[v0] Insert result - error:", insertError)

        if (insertError) {
          console.log("[v0] Insert error:", insertError)
          setError("Error al crear el cliente: " + insertError.message)
          setLoading(false)
          return
        }
        console.log("[v0] Client created successfully")
      }

      window.location.href = "/dashboard/clients"
    } catch (err) {
      setError("Error inesperado: " + (err as Error).message)
      setLoading(false)
    }
  }

  if (!currentUserId) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">
            Error: No se pudo obtener el usuario actual. Por favor, inicie sesión nuevamente.
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg">{error}</div>}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre / Razón Social *</Label>
              <Input id="name" name="name" defaultValue={client?.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cuit">CUIT</Label>
              <Input id="cuit" name="cuit" defaultValue={client?.cuit || ""} placeholder="XX-XXXXXXXX-X" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Dirección</Label>
            <Input id="address" name="address" defaultValue={client?.address || ""} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="city">Ciudad</Label>
              <Input id="city" name="city" defaultValue={client?.city || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="province">Provincia</Label>
              <Input id="province" name="province" defaultValue={client?.province || ""} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" name="phone" type="tel" defaultValue={client?.phone || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue={client?.email || ""} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea id="notes" name="notes" defaultValue={client?.notes || ""} rows={3} />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {client ? "Actualizar Cliente" : "Crear Cliente"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
