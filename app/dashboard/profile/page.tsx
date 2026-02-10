import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/server"
import { PasswordChangeForm } from "@/components/users/password-change-form"
import { Lock } from "lucide-react"

async function getUserProfile(userId: string) {
  const supabase = await createClient()
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).single()
  return data
}

export default async function ProfilePage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const profile = await getUserProfile(user.id)

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Mi Perfil</h1>
        <p className="text-muted-foreground">Gestiona tu información personal</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información Personal</CardTitle>
          <CardDescription>Tu información de perfil</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Nombre Completo</Label>
            <Input
              id="full_name"
              name="full_name"
              value={profile?.full_name || ""}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">El nombre no se puede modificar</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={profile?.email || user.email}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">El email no se puede modificar</p>
          </div>

          {profile?.company_name && (
            <div className="space-y-2">
              <Label htmlFor="company_name">Nombre de Empresa</Label>
              <Input
                id="company_name"
                name="company_name"
                value={profile.company_name || ""}
                disabled
                className="bg-muted"
              />
            </div>
          )}

          {profile?.phone && (
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={profile.phone || ""}
                disabled
                className="bg-muted"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Cambiar Contraseña
          </CardTitle>
          <CardDescription>Actualiza tu contraseña de acceso</CardDescription>
        </CardHeader>
        <CardContent>
          <PasswordChangeForm userId={user.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Información de Cuenta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium">Rol</p>
              <p className="text-sm text-muted-foreground">
                {user.role === "admin" ? "Administrador" : user.role === "dealer" ? "Distribuidor" : user.role}
              </p>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium">Estado</p>
              <p className="text-sm text-muted-foreground">
                {profile?.is_active ? "Activo" : "Inactivo"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
