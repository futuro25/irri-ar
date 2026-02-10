import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { UserCheck, UserX, Building2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

async function getDealers() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "dealer")
    .order("created_at", { ascending: false })
  return data || []
}

export default async function DealersPage() {
  const currentUser = await getCurrentUser()

  if (currentUser?.role !== "admin") {
    redirect("/dashboard")
  }

  const dealers = await getDealers()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            Distribuidores
          </h1>
          <p className="text-muted-foreground">Listado de todos los distribuidores del sistema</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Distribuidor</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Empresa</TableHead>
                  <TableHead className="font-semibold">Teléfono</TableHead>
                  <TableHead className="font-semibold">Estado</TableHead>
                  <TableHead className="font-semibold">Fecha de Creación</TableHead>
                  <TableHead className="font-semibold text-center">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dealers.map((dealer: any) => (
                  <TableRow key={dealer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                            {dealer.full_name?.[0] || dealer.email?.[0]?.toUpperCase() || "D"}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{dealer.full_name || "Sin nombre"}</p>
                          <p className="text-sm text-muted-foreground">@{dealer.username || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{dealer.email}</TableCell>
                    <TableCell>
                      {dealer.company_name || (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {dealer.phone || (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {dealer.is_active ? (
                        <span className="flex items-center gap-1 text-green-600">
                          <UserCheck className="h-4 w-4" />
                          Activo
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <UserX className="h-4 w-4" />
                          Inactivo
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(dealer.created_at).toLocaleDateString("es-AR")}
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/clients?dealer=${dealer.id}`}>
                          <Users className="mr-2 h-4 w-4" />
                          Ver Clientes
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {dealers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No hay distribuidores registrados
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
