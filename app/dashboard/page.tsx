import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { FileText, Users, Package, Plus, ArrowRight } from "lucide-react"

async function getDashboardStats() {
  const supabase = await createClient()

  const [quotesResult, clientsResult, productsResult] = await Promise.all([
    supabase.from("quotes").select("id, status", { count: "exact" }),
    supabase.from("clients").select("id", { count: "exact" }),
    supabase.from("products").select("id", { count: "exact" }),
  ])

  const quotes = quotesResult.data || []
  const totalQuotes = quotesResult.count || 0
  const pendingQuotes = quotes.filter((q) => q.status === "draft" || q.status === "sent").length
  const approvedQuotes = quotes.filter((q) => q.status === "approved").length

  return {
    totalQuotes,
    pendingQuotes,
    approvedQuotes,
    totalClients: clientsResult.count || 0,
    totalProducts: productsResult.count || 0,
  }
}

async function getRecentQuotes() {
  const supabase = await createClient()

  const { data } = await supabase
    .from("quotes")
    .select("id, quote_number, status, grand_total_usd, created_at, clients(name)")
    .order("created_at", { ascending: false })
    .limit(5)

  return data || []
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  const stats = await getDashboardStats()
  const recentQuotes = await getRecentQuotes()

  const isAdmin = user?.role === "admin"

  const statCards = [
    {
      title: "Cotizaciones Totales",
      value: stats.totalQuotes,
      icon: FileText,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
    },
    {
      title: "Cotizaciones Pendientes",
      value: stats.pendingQuotes,
      icon: FileText,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "Cotizaciones Aprobadas",
      value: stats.approvedQuotes,
      icon: FileText,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Clientes Totales",
      value: stats.totalClients,
      icon: Users,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
  ]

  const statusColors: Record<string, string> = {
    draft: "bg-muted text-muted-foreground",
    sent: "bg-chart-2/10 text-chart-2",
    approved: "bg-success/10 text-success",
    rejected: "bg-destructive/10 text-destructive",
    expired: "bg-muted text-muted-foreground",
  }

  const statusLabels: Record<string, string> = {
    draft: "Borrador",
    sent: "Enviada",
    approved: "Aprobada",
    rejected: "Rechazada",
    expired: "Vencida",
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Panel Principal</h1>
          <p className="text-muted-foreground">Resumen de actividad y acciones rápidas</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/quotes/new">
            <Plus className="mr-2 h-4 w-4" />
            Nueva Cotización
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Quotes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold">Cotizaciones Recientes</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/quotes">
                Ver todas
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentQuotes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No hay cotizaciones aún</p>
                <Button variant="link" asChild className="mt-2">
                  <Link href="/dashboard/quotes/new">Crear primera cotización</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentQuotes.map((quote: any) => (
                  <Link
                    key={quote.id}
                    href={`/dashboard/quotes/${quote.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="font-medium">{quote.quote_number}</p>
                      <p className="text-sm text-muted-foreground">{quote.clients?.name || "Sin cliente"}</p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${statusColors[quote.status]}`}
                      >
                        {statusLabels[quote.status]}
                      </span>
                      {quote.grand_total_usd && (
                        <p className="text-sm font-medium mt-1">
                          ${Number(quote.grand_total_usd).toLocaleString("es-AR")} USD
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start h-auto py-4 bg-transparent" asChild>
              <Link href="/dashboard/quotes/new">
                <div className="p-2 rounded-lg bg-primary/10 mr-4">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Nueva Cotización</p>
                  <p className="text-sm text-muted-foreground">Crear una cotización de pivote</p>
                </div>
              </Link>
            </Button>

            <Button variant="outline" className="w-full justify-start h-auto py-4 bg-transparent" asChild>
              <Link href="/dashboard/clients/new">
                <div className="p-2 rounded-lg bg-chart-2/10 mr-4">
                  <Users className="h-5 w-5 text-chart-2" />
                </div>
                <div className="text-left">
                  <p className="font-medium">Nuevo Cliente</p>
                  <p className="text-sm text-muted-foreground">Agregar un cliente al sistema</p>
                </div>
              </Link>
            </Button>

            {isAdmin && (
              <Button variant="outline" className="w-full justify-start h-auto py-4 bg-transparent" asChild>
                <Link href="/dashboard/products">
                  <div className="p-2 rounded-lg bg-chart-3/10 mr-4">
                    <Package className="h-5 w-5 text-chart-3" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium">Ver Productos</p>
                    <p className="text-sm text-muted-foreground">Consultar lista de precios</p>
                  </div>
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {isAdmin && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold">Resumen de Productos</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/products">
                Ver catálogo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
              <div className="p-3 rounded-lg bg-primary/10">
                <Package className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats.totalProducts}</p>
                <p className="text-muted-foreground">Productos cargados en el sistema</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
