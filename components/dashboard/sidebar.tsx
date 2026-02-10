"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/i18n/context"
import { useIsMobile } from "@/hooks/use-mobile"
import { FileText, Users, Package, Settings, ListOrdered, UserCog, Wand2, Building2 } from "lucide-react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { VisuallyHidden } from "@radix-ui/react-visually-hidden"

interface SidebarProps {
  user: {
    id: string
    full_name: string | null
    email: string
    role: string
  }
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function DashboardSidebar({ user, open, onOpenChange }: SidebarProps) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const isMobile = useIsMobile()
  const [internalOpen, setInternalOpen] = useState(false)
  
  // Use controlled state if provided, otherwise use internal state
  const sidebarOpen = open !== undefined ? open : internalOpen
  const setSidebarOpen = onOpenChange || setInternalOpen

  const isAdmin = user.role === "admin"

  const dealerItems = [
    { href: "/dashboard/quotes", label: t("nav.quotes"), icon: FileText },
    // { href: "/dashboard/quotes/new", label: "Nueva Cotización", icon: FileText },
    { href: "/dashboard/quotes/wizard", label: "Cotización Guiada", icon: Wand2 },
    { href: "/dashboard/clients", label: t("nav.clients"), icon: Users },
  ]

  const adminItems = [
    { href: "/dashboard/quotes", label: t("nav.quotes"), icon: FileText },
    // { href: "/dashboard/quotes/new", label: "Nueva Cotización", icon: FileText },
    { href: "/dashboard/quotes/wizard", label: "Cotización Guiada", icon: Wand2 },
    { href: "/dashboard/clients", label: t("nav.clients"), icon: Users },
    { href: "/dashboard/products", label: t("nav.products"), icon: Package },
    { href: "/dashboard/price-lists", label: t("nav.price_lists"), icon: ListOrdered },
  ]

  const adminOnlyItems = [
    { href: "/dashboard/users", label: t("nav.users"), icon: UserCog },
    { href: "/dashboard/dealers", label: "Distribuidores", icon: Building2 },
    { href: "/dashboard/settings", label: t("nav.settings"), icon: Settings },
  ]

  const navItems = isAdmin ? adminItems : dealerItems

  const roleLabel = user.role === "admin" ? "Administrador" : user.role === "dealer" ? "Distribuidor" : user.role

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <Link href="/dashboard/quotes" className="flex items-center gap-3" onClick={() => isMobile && setSidebarOpen(false)}>
          {/* <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
            <svg
              className="h-5 w-5 text-sidebar-primary-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>
          <span className="text-xl font-bold">IRRI-AR</span> */}

          <img decoding="async" src="https://sp-ao.shortpixel.ai/client/to_auto,q_glossy,ret_img,w_300,h_102/https://irri-ar.com.ar/wp-content/uploads/2025/03/Logoweb.png" width="170" alt="Irri Ar" id="logo" />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard/quotes/new" &&
              item.href !== "/dashboard/quotes/wizard" &&
              pathname.startsWith(item.href) &&
              !pathname.includes("/new") &&
              !pathname.includes("/wizard"))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}

        {isAdmin && (
          <>
            <div className="pt-4 pb-2 px-3">
              <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">
                Administración
              </p>
            </div>
            {adminOnlyItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              )
            })}
          </>
        )}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-sidebar-accent flex items-center justify-center">
            <span className="text-sm font-medium">{user.full_name?.[0] || user.email[0].toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.full_name || user.email}</p>
            <p className="text-xs text-sidebar-foreground/50">{roleLabel}</p>
          </div>
        </div>
      </div>
    </>
  )

  // Mobile/Tablet: Show as Sheet from right
  if (isMobile) {
    return (
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="right" className="w-80 p-0 bg-sidebar text-sidebar-foreground h-screen">
          <VisuallyHidden>
            <SheetTitle>Menú de navegación</SheetTitle>
          </VisuallyHidden>
          <aside className="w-full h-screen bg-sidebar text-sidebar-foreground flex flex-col">
            {sidebarContent}
          </aside>
        </SheetContent>
      </Sheet>
    )
  }

  // Desktop: Show as regular sidebar
  return (
    <aside className="w-64 h-screen bg-sidebar text-sidebar-foreground flex flex-col">
      {sidebarContent}
    </aside>
  )
}
