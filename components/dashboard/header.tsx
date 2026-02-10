"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { logout } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLanguage } from "@/lib/i18n/context"
import { useIsMobile } from "@/hooks/use-mobile"
import { LogOut, User, Settings, Globe, Menu } from "lucide-react"
import { DashboardSidebar } from "./sidebar"

interface HeaderProps {
  user: {
    id: string
    full_name: string | null
    email: string
    role: string
  }
}

export function DashboardHeader({ user }: HeaderProps) {
  const { t, language, setLanguage } = useLanguage()
  const isMobile = useIsMobile()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <>
      <header className="h-16 border-b bg-card flex items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-3">
          {/* Hamburger menu button for mobile/tablet */}
          {isMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden"
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Abrir menú</span>
            </Button>
          )}
          <h2 className="text-lg font-semibold">
            {t("auth.welcome")}, {user.full_name || user.email}
          </h2>
        </div>

      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        {/* <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Globe className="h-5 w-5" />
              <span className="sr-only">Cambiar idioma</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Idioma / Language</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setLanguage("es")} className={language === "es" ? "bg-accent" : ""}>
              Español
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage("en")} className={language === "en" ? "bg-accent" : ""}>
              English
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu> */}

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-sm font-medium text-primary-foreground">
                  {user.full_name?.[0] || user.email[0].toUpperCase()}
                </span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{user.full_name || user.email}</p>
                <p className="text-xs text-muted-foreground">{user.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/dashboard/profile")} className="group">
              <User className="mr-2 h-4 w-4 group-hover:text-white" />
              Mi Perfil
            </DropdownMenuItem>
            {user.role === "admin" && (
              <DropdownMenuItem onClick={() => router.push("/dashboard/settings")} className="group">
                <Settings className="mr-2 h-4 w-4 group-hover:text-white" />
                Configuración
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => logout()} className="text-destructive focus:text-destructive group">
              <LogOut className="mr-2 h-4 w-4 group-hover:text-white" />
              <p className="text-sm font-medium group-hover:text-white">{t("auth.logout")}</p>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      </header>

      {/* Mobile Sidebar */}
      {isMobile && (
        <DashboardSidebar user={user} open={sidebarOpen} onOpenChange={setSidebarOpen} />
      )}
    </>
  )
}
