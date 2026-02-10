import { createClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/auth"
import { QuoteBuilder } from "@/components/quotes/quote-builder"

async function getData() {
  try {
    const supabase = await createClient()
    const user = await getCurrentUser()

    if (!user) {
      return {
        clients: [],
        products: [],
        categories: [],
        spanConfigs: [],
        settings: {},
      }
    }

    // Get clients - admins see all, dealers see only their clients
    let clientsQuery = supabase.from("clients").select("id, name, cuit").order("name")
    
    if (user.role !== "admin") {
      clientsQuery = clientsQuery.eq("created_by", user.id)
    }

    const [clientsResult, productsResult, categoriesResult, spanConfigsResult, settingsResult] = await Promise.all([
      clientsQuery,
      supabase.from("products").select("*, product_categories(code, name_es)").eq("is_active", true),
      supabase.from("product_categories").select("*").order("sort_order"),
      supabase.from("span_configurations").select("*"),
      supabase.from("settings").select("*"),
    ])

    const settings: Record<string, any> = {}
    if (settingsResult.data) {
      settingsResult.data.forEach((s) => {
        settings[s.key] = s.value
      })
    }

    return {
      clients: clientsResult.data || [],
      products: productsResult.data || [],
      categories: categoriesResult.data || [],
      spanConfigs: spanConfigsResult.data || [],
      settings,
    }
  } catch (error) {
    console.error("[v0] Error loading data:", error)
    return {
      clients: [],
      products: [],
      categories: [],
      spanConfigs: [],
      settings: {},
    }
  }
}

export default async function NewQuotePage() {
  const data = await getData()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Nueva Cotización</h1>
        <p className="text-muted-foreground">Configure el equipo de riego y genere la cotización</p>
      </div>

      <QuoteBuilder {...data} />
    </div>
  )
}
