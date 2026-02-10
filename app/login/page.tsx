import { LoginForm } from "@/components/auth/login-form"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function LoginPage() {
  const user = await getCurrentUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-sidebar flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3">
            <img decoding="async" src="https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_300,h_102/https://irri-ar.com.ar/wp-content/uploads/2025/03/Logoweb.png" width="250" alt="Irri Ar" id="logo" />
          </div>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl font-bold text-sidebar-foreground leading-tight text-balance">
            Sistema de Cotizaciones para Equipos de Riego
          </h1>
          <p className="text-lg text-sidebar-foreground/70 max-w-md">
            Gestione sus cotizaciones de pivotes de riego de manera eficiente. Cree presupuestos precisos con cálculos
            automáticos.
          </p>
        </div>

        <div className="text-sm text-sidebar-foreground/50">
          &copy; {new Date().getFullYear()} IRRI-AR. Todos los derechos reservados.
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center justify-center">
            <img decoding="async" src="https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_300,h_102/https://irri-ar.com.ar/wp-content/uploads/2025/03/Logoweb.png" width="200" alt="Irri Ar" id="logo" />
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  )
}
