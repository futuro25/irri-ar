"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Eye, FileText } from "lucide-react"
import { Spinner } from "@/components/ui/spinner"

interface Quote {
  id: string
  quote_number: string
  status: string
  grand_total_usd: number | null
  created_at: string
}

interface ClientQuotesListProps {
  clientId: string
  clientName: string
}

export function ClientQuotesList({ clientId, clientName }: ClientQuotesListProps) {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchQuotes() {
      try {
        const supabase = createClient()
        const { data, error: fetchError } = await supabase
          .from("quotes")
          .select("*")
          .eq("client_id", clientId)
          .order("created_at", { ascending: false })

        if (fetchError) {
          setError(fetchError.message)
          return
        }

        setQuotes(data || [])
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchQuotes()
  }, [clientId])

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    sent: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    approved: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    expired: "bg-gray-100 text-gray-500",
  }

  const statusLabels: Record<string, string> = {
    draft: "Borrador",
    sent: "Enviada",
    approved: "Aprobada",
    rejected: "Rechazada",
    expired: "Vencida",
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-4">
        <Spinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">Cargando cotizaciones...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 text-sm text-destructive bg-destructive/10 rounded-lg">{error}</div>
    )
  }

  if (quotes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
        <p>No hay cotizaciones para este cliente</p>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="font-semibold">Nro. Cotización</TableHead>
            <TableHead className="font-semibold">Estado</TableHead>
            <TableHead className="font-semibold text-right">Total USD</TableHead>
            <TableHead className="font-semibold">Fecha</TableHead>
            <TableHead className="font-semibold text-center">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {quotes.map((quote) => (
            <TableRow key={quote.id}>
              <TableCell className="font-medium">{quote.quote_number}</TableCell>
              <TableCell>
                <Badge className={statusColors[quote.status] || "bg-muted text-muted-foreground"}>
                  {statusLabels[quote.status] || quote.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-mono">
                {quote.grand_total_usd
                  ? `$${Number(quote.grand_total_usd).toLocaleString("en-US", { minimumFractionDigits: 2 })}`
                  : "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(quote.created_at).toLocaleDateString("es-AR")}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-center">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/dashboard/quotes/${quote.id}`}>
                      <Eye className="mr-2 h-4 w-4" />
                      Ver
                    </Link>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
