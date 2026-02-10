import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { QuoteActions } from "@/components/quotes/quote-actions"

async function getQuote(id: string) {
  const supabase = await createClient()

  const { data: quote } = await supabase.from("quotes").select("*, clients(*)").eq("id", id).single()

  if (!quote) return null

  const { data: items } = await supabase.from("quote_items").select("*").eq("quote_id", id).order("sort_order")

  const { data: spans } = await supabase.from("quote_spans").select("*").eq("quote_id", id).order("span_number")

  return { ...quote, items: items || [], spans: spans || [] }
}

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const staticRoutes = ["new", "wizard"]
  if (staticRoutes.includes(id)) {
    notFound()
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(id)) {
    notFound()
  }

  const quote = await getQuote(id)

  if (!quote) {
    notFound()
  }

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    sent: "bg-blue-100 text-blue-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    expired: "bg-gray-100 text-gray-500",
  }

  const statusLabels: Record<string, string> = {
    draft: "Borrador",
    sent: "Enviada",
    approved: "Aprobada",
    rejected: "Rechazada",
    expired: "Vencida",
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(price)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/quotes">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{quote.quote_number}</h1>
              <Badge className={statusColors[quote.status]}>{statusLabels[quote.status]}</Badge>
            </div>
            <p className="text-muted-foreground">Creada el {new Date(quote.created_at).toLocaleDateString("es-AR")}</p>
          </div>
        </div>
        <QuoteActions quote={quote} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Client Info */}
          <Card>
            <CardHeader>
              <CardTitle>Datos del Cliente</CardTitle>
            </CardHeader>
            <CardContent>
              {quote.clients ? (
                <div className="grid gap-2 md:grid-cols-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Nombre</p>
                    <p className="font-medium">{quote.clients.name}</p>
                  </div>
                  {quote.clients.cuit && (
                    <div>
                      <p className="text-sm text-muted-foreground">CUIT</p>
                      <p className="font-medium">{quote.clients.cuit}</p>
                    </div>
                  )}
                  {quote.clients.email && (
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-medium">{quote.clients.email}</p>
                    </div>
                  )}
                  {quote.clients.phone && (
                    <div>
                      <p className="text-sm text-muted-foreground">Teléfono</p>
                      <p className="font-medium">{quote.clients.phone}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">Sin cliente asignado</p>
              )}
            </CardContent>
          </Card>

          {/* Equipment Config */}
          <Card>
            <CardHeader>
              <CardTitle>Configuración del Equipo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Tipo</p>
                  <p className="font-medium capitalize">{quote.equipment_type === "fixed" ? "Fijo" : "Móvil"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pirámide</p>
                  <p className="font-medium">{quote.pyramid_size}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Panel de Control</p>
                  <p className="font-medium">{quote.control_panel}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tipo de Aspersor</p>
                  <p className="font-medium">{quote.sprinkler_type}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rueda</p>
                  <p className="font-medium">{quote.wheel_size}</p>
                </div>
                {quote.telemetry && (
                  <div>
                    <p className="text-sm text-muted-foreground">Telemetría</p>
                    <p className="font-medium">{quote.telemetry}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader>
              <CardTitle>Productos ({quote.items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {quote.items.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No hay productos en esta cotización</p>
              ) : (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Código</TableHead>
                        <TableHead>Descripción</TableHead>
                        <TableHead className="text-center">Cant.</TableHead>
                        <TableHead className="text-right">Precio Lista</TableHead>
                        <TableHead className="text-right">Desc.</TableHead>
                        <TableHead className="text-right">Total Neto</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quote.items.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-mono text-sm">{item.part_number}</TableCell>
                          <TableCell>{item.description}</TableCell>
                          <TableCell className="text-center">{item.quantity}</TableCell>
                          <TableCell className="text-right font-mono">{formatPrice(item.list_price_usd)}</TableCell>
                          <TableCell className="text-right">{item.discount_percent}%</TableCell>
                          <TableCell className="text-right font-mono font-medium">
                            {formatPrice(item.extended_net_usd)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Technical Specs */}
          <Card>
            <CardHeader>
              <CardTitle>Especificaciones Técnicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Longitud:</span>
                <span className="font-mono">{quote.total_length_m}m</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Área Total:</span>
                <span className="font-mono font-medium">{quote.total_area_ha} ha</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Caudal:</span>
                <span className="font-mono">{quote.flow_rate_m3h} m³/h</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Presión:</span>
                <span className="font-mono">{quote.pressure_psi} PSI</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Potencia:</span>
                <span className="font-mono">{quote.power_kw} KW</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tiempo Revolución:</span>
                <span className="font-mono">{quote.revolution_time_hours}h</span>
              </div>
            </CardContent>
          </Card>

          {/* Totals */}
          <Card>
            <CardHeader>
              <CardTitle>Resumen de Precios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Lista USD:</span>
                <span className="font-mono">{formatPrice(Number(quote.total_list_usd) || 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Neto USD:</span>
                <span className="font-mono">{formatPrice(Number(quote.total_net_usd) || 0)}</span>
              </div>
              {quote.freight_usd && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Flete:</span>
                  <span className="font-mono">{formatPrice(Number(quote.freight_usd))}</span>
                </div>
              )}
              {quote.installation_usd && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Armado:</span>
                  <span className="font-mono">{formatPrice(Number(quote.installation_usd))}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>TOTAL:</span>
                <span className="font-mono text-lg">{formatPrice(Number(quote.grand_total_usd) || 0)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
