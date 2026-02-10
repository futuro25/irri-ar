import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { UserCheck, UserX } from "lucide-react"
import { CreateUserDialog } from "@/components/users/create-user-dialog"

async function getUsers() {
  const supabase = await createClient()
  const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false })
  return data || []
}

export default async function UsersPage() {
  const currentUser = await getCurrentUser()

  if (currentUser?.role !== "admin") {
    redirect("/dashboard")
  }

  const users = await getUsers()

  const roleLabels: Record<string, string> = {
    admin: "Administrador",
    dealer: "Distribuidor",
  }

  const roleColors: Record<string, string> = {
    admin: "bg-primary text-primary-foreground",
    dealer: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Usuarios del Sistema</h1>
          <p className="text-muted-foreground">Administradores y distribuidores</p>
        </div>
        <CreateUserDialog />
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Usuario</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Rol</TableHead>
                  <TableHead className="font-semibold">Estado</TableHead>
                  <TableHead className="font-semibold">Fecha de Creación</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: any) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {user.full_name?.[0] || user.email?.[0]?.toUpperCase() || "U"}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{user.full_name || "Sin nombre"}</p>
                          <p className="text-sm text-muted-foreground">@{user.username || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge className={roleColors[user.role] || "bg-muted text-muted-foreground"}>
                        {roleLabels[user.role] || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.is_active ? (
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
                      {new Date(user.created_at).toLocaleDateString("es-AR")}
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No hay usuarios registrados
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
