import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { redirect } from "next/navigation"
import { QuoteWizard } from "@/components/quotes/quote-wizard"

export const dynamic = "force-dynamic"

async function getData(userId: string, userRole: string) {
  const supabase = await createClient()

  console.log("[v0] Wizard getData - userId:", userId, "userRole:", userRole)

  // Get clients - non-admin users see only their clients, admins see all
  let clientsQuery = supabase.from("clients").select("id, name, cuit").order("name")

  if (userRole !== "admin") {
    clientsQuery = clientsQuery.eq("created_by", userId)
    console.log("[v0] Filtering clients by created_by:", userId)
  } else {
    console.log("[v0] Not filtering clients - user is admin")
  }

  const [clientsResult, productsResult, categoriesResult, spanConfigsResult, settingsResult] = await Promise.all([
    clientsQuery,
    supabase.from("products").select("*, product_categories(*)").order("part_number"),
    supabase.from("product_categories").select("*").order("sort_order"),
    supabase.from("span_configurations").select("*").order("length_m", { ascending: false }),
    supabase.from("settings").select("*"),
  ])

  console.log("[v0] Clients found:", clientsResult.data?.length, "error:", clientsResult.error)

  const settings: Record<string, any> = {}
  settingsResult.data?.forEach((s) => {
    settings[s.key] = s
  })

  return {
    clients: clientsResult.data || [],
    products: productsResult.data || [],
    categories: categoriesResult.data || [],
    spanConfigs: spanConfigsResult.data || [],
    settings,
  }
}

export default async function QuoteWizardPage() {
  const user = await getCurrentUser()

  console.log("[v0] QuoteWizardPage - user:", user?.id, "role:", user?.role)

  if (!user) {
    redirect("/login")
  }

  const { clients, products, categories, spanConfigs, settings } = await getData(user.id, user.role)

  return (
    <div className="space-y-6">
      <QuoteWizard
        clients={clients}
        products={products}
        categories={categories}
        spanConfigs={spanConfigs}
        settings={settings}
        currentUserId={user.id}
      />
    </div>
  )
}
