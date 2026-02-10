"use client"

import { Button } from "@/components/ui/button"
import { Copy } from "lucide-react"
import { recotizeQuote } from "@/app/actions/quotes"
import { useState } from "react"

interface RecotizeButtonProps {
  quoteId: string
}

export function RecotizeButton({ quoteId }: RecotizeButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleRecotize = async () => {
    if (confirm("¿Desea crear una nueva cotización con las mismas características pero con precios actualizados?")) {
      setLoading(true)
      try {
        await recotizeQuote(quoteId)
      } catch (error) {
        console.error("Error al recotizar:", error)
        alert("Error al recotizar: " + (error instanceof Error ? error.message : "Error desconocido"))
        setLoading(false)
      }
    }
  }

  return (
    <Button variant="ghost" size="icon" onClick={handleRecotize} disabled={loading} title="Recotizar">
      <Copy className="h-4 w-4" />
      <span className="sr-only">Recotizar</span>
    </Button>
  )
}
